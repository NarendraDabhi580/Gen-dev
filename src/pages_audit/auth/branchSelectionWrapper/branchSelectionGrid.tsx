import { useCallback, useContext, useEffect } from "react";
import {
  GridWrapper,
  ActionTypes,
  GridMetaDataType,
  ClearCacheProvider,
  Alert,
  queryClient,
  usePopupContext,
} from "@acuteinfo/common-base";
import {
  Avatar,
  Box,
  Button,
  Grid,
  Stack,
  Tooltip,
  tooltipClasses,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useQuery, useMutation } from "react-query";
import { NavigateFunction } from "react-router-dom";
import { useSnackbar } from "notistack";
import { t } from "i18next";
import { useStyles } from "./style";
import "./styles.css";
import { BranchSelectionGridMetaData } from "./gridMetadata";
import { AuthContext } from "../authContext";

const actions: ActionTypes[] = [
  {
    actionName: "back",
    actionLabel: "Back",
    multiple: false,
    rowDoubleClick: false,
    actionTextColor: "var(--theme-color3)",
    actionBackground: "var(--white)",
    startsIcon: "West",
    rotateIcon: "scale(1.4) rotateX(-360deg)",
  },
  {
    actionName: "proceed",
    actionLabel: "Proceed",
    multiple: false,
    rowDoubleClick: true,
    actionTextColor: "var(--white)",
    actionBackground: "var(--theme-color3)",
    onEnterSubmit: true,
    endsIcon: "East",
    rotateIcon: "scale(1.4) rotateX(-360deg)",
  },
];

const LightTooltip = styled(({ className, ...props }: any) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.common.white,
    color: "rgba(0, 0, 0, 0.87)",
    boxShadow: theme.shadows[1],
    fontSize: 13,
  },
}));

const Greetings = (userId: string) => {
  const hours = new Date().getHours();
  const greet = hours < 12 ? "morning" : hours <= 16 ? "afternoon" : "evening";

  return (
    <span>
      Good {greet} {userId},
    </span>
  );
};

interface BranchSelectionWrapperProps {
  selectionMode: "S" | "C";
  authState: any;
  isBranchSelectedFn: () => boolean;
  isLoggedInFn: () => boolean;
  logoutFn: () => void;
  branchSelectFn: Function;
  BranchSelectionGridDataApiFn: any;
  GetMenuDataApiFn: any;
  sideImage?: string;
  logos: any;
  logo?: string;
  navigate: NavigateFunction;
  dashboardUrl: string;
  loginUrl: string;
  appTranCd: string;
  enableEnterToFocus?: boolean;
}

const BranchSelectionGrid: React.FC<BranchSelectionWrapperProps> = ({
  selectionMode,
  authState,
  isBranchSelectedFn,
  isLoggedInFn,
  logoutFn,
  logos,
  logo,
  navigate,
  BranchSelectionGridDataApiFn,
  GetMenuDataApiFn,
  sideImage,
  branchSelectFn,
  dashboardUrl,
  loginUrl,
  appTranCd,
  enableEnterToFocus,
}) => {
  const classes = useStyles();
  const { MessageBox } = usePopupContext();
  const authController = useContext(AuthContext);
  const { enqueueSnackbar } = useSnackbar();
  const { data, isLoading, isFetching, isError, error, refetch } = useQuery(
    ["BranchSelectionGridData"],
    () => BranchSelectionGridDataApiFn()
  );

  useEffect(() => {
    refetch();
    return () => queryClient.removeQueries(["BranchSelectionGridData"]);
  }, []);

  useEffect(() => {
    if (!isLoggedInFn()) navigate(loginUrl);
    else if (isBranchSelectedFn() && selectionMode !== "C")
      navigate(dashboardUrl);
  }, [isLoggedInFn, isBranchSelectedFn]);
  const mutation: any = useMutation(GetMenuDataApiFn, {
    onSuccess: async (responseData: any, extraData: any) => {
      const menuList = responseData?.menulistdata ?? responseData;
      const apiMessages = Array.isArray(responseData?.messages)
        ? responseData.messages
        : [];
      const isClosedBranch = extraData?.BRANCH_STATUS === "C";

      for (const msg of apiMessages) {
        const title = msg?.TITLE || msg?.title || "Information";
        const text = msg?.TEXT || msg?.text || "";

        if (!title && !text) {
          continue;
        }

        await MessageBox({
          messageTitle: title,
          message: text,
          icon: "INFO",
          buttonNames: ["Ok"],
          defFocusBtnName: "Ok",
        });
      }

      branchSelectFn({
        menulistdata: menuList,
        branchCode: extraData?.BRANCH_CD,
        branch: extraData?.BRANCH_NM,
        baseBranchCode: extraData?.BASE_BRANCH_CD,
        isClosedBranch,
      });
    },
  });

  const mutationError = mutation.error as {
    severity: string;
    error_msg: string;
    error_detail: string;
  };

  const setCurrentAction = useCallback(
    async ({ name, rows }) => {
      if (name === "proceed") {
        if (!rows?.length) {
          enqueueSnackbar(t("PleaseSelectBranch"), { variant: "error" });
          return;
        }

        const branch = rows[0]?.data;
        const isClosedBranch = branch?.STATUS === "C";
        const isLoginAllowed = branch?.LOGIN_ALLOWED === "Y";

        if (isClosedBranch) {
          if (!isLoginAllowed) {
            await MessageBox({
              message: "BranchDayEndMessage",
              messageTitle: "BranchDayEndTitle",
              icon: "ERROR",
              defFocusBtnName: "Ok",
            });
            return;
          }

          const proceedRes = await MessageBox({
            messageTitle: "DayEndLogin",
            message: "DoYouWantToLoginInDayendMode",
            icon: "CONFIRM",
            buttonNames: ["Yes", "No"],
            defFocusBtnName: "Yes",
          });

          if (proceedRes !== "Yes") {
            return;
          }
        }

        mutation.mutate({
          BASE_COMP_CD: branch.BASE_COMP_CD ?? "",
          BASE_BRANCH_CD: branch.BASE_BRANCH_CD ?? "",
          COMP_CD: branch.COMP_CD ?? "",
          BRANCH_CD: branch.BRANCH_CD ?? "",
          GROUP_NAME: authState?.groupName ?? "",
          APP_TRAN_CD: appTranCd,
          COMP_NM: branch.COMP_NM ?? "",
          BRANCH_NM: branch.BRANCH_NM ?? "",
          BRANCH_STATUS: branch.STATUS ?? "",
          DAYEND_STATUS: branch.DAYEND_STATUS ?? "",
          EOD_RUNNING_STATUS: branch.EOD_RUNNING_STATUS ?? "",
          IS_UPD_DEF_BRANCH: authState?.user?.isUpdDefBranch ?? "",
          COMP_BASE_BRANCH_CD: branch.COMP_BASE_BRANCH_CD ?? "",
          selectionMode,
          authState,
        });
      }

      if (name === "back") {
        const res = await MessageBox({
          messageTitle: "confirmation",
          message: "AreYouSureToExit",
          icon: "CONFIRM",
          buttonNames: ["Yes", "No"],
          defFocusBtnName: "Yes",
        });

        if (res === "Yes") {
          if (selectionMode === "C") navigate(dashboardUrl, { replace: true });
          else logoutFn();
        }
      }
    },
    [mutation, authState]
  );

  useEffect(() => {
    const eligibleBranchExists = data?.some(
      (b) => b.STATUS === "O" || b.LOGIN_ALLOWED === "Y"
    );
    if (eligibleBranchExists === false) {
      enqueueSnackbar(
        "Branch is in Day End Status.~rPlease contact system Vendor.",
        {
          variant: "error",
        }
      );
      logoutFn();
    } else if (
      data?.length === 1 &&
      (data[0]?.STATUS === "O" || data[0]?.LOGIN_ALLOWED === "Y")
    ) {
      setCurrentAction({ name: "proceed", rows: [{ data: data[0] }] });
    }
  }, [JSON.stringify(data)]);

  const renderError = (err: any) => (
    <div style={{ width: "100%", paddingTop: "10px" }}>
      <Alert
        severity={err?.severity ?? "error"}
        errorMsg={err?.error_msg ?? "Error"}
        errorDetail={err?.error_detail ?? ""}
      />
    </div>
  );

  const renderHeader = () => (
    <Grid container lg={12} md={12} xl={12} xs={12}>
      {/* Profile avatar */}
      <Grid
        xs={12}
        sm={1}
        md={1}
        lg={1}
        xl={1}
        sx={{
          display: "flex",
          alignItems: "center",
          visibility: logos?.profile ? "visible" : "hidden",
        }}
      >
        <Stack direction="row" spacing={4} ml={1}>
          <Box
            className={classes.heading_user_img_border}
            sx={{ cursor: "pointer" }}
          >
            <LightTooltip
              title={
                <>
                  <div>
                    {t("UserID")}: {authState?.user?.id ?? ""}
                  </div>
                  <div>
                    {t("Role")}: {authState?.roleName ?? ""}
                  </div>
                  <div>{t("LastUnsuccessfulLogin")}: ""</div>
                </>
              }
              placement="bottom-start"
            >
              <Avatar
                className={classes.heading_user_img}
                src={authController?.getProfileImage ?? ""}
              />
            </LightTooltip>
          </Box>
        </Stack>
      </Grid>

      {/* Greetings */}
      <Grid
        xs={12}
        sm={5}
        md={5}
        lg={5}
        xl={5}
        sx={{
          justifyContent: "center",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <h1
          className="name-heading"
          style={{ fontSize: "24px", margin: "4px 0px" }}
        >
          {t("Welcome")} <span>{`${authState?.user?.name ?? ""},`}</span>
        </h1>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <h3 style={{ margin: "4px 0px" }}>
            {Greetings(authState?.user?.id ?? "")}
          </h3>
          👋
        </div>
      </Grid>

      {/* Bank logo */}
      <Grid
        xs={12}
        sm={1}
        md={1}
        lg={1}
        xl={1}
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          visibility: logos?.bank ? "visible" : "hidden",
        }}
      >
        <Avatar className={classes.heading_user_img} src={logos?.bank ?? ""} />
      </Grid>
      {/* Bank info */}
      <Grid
        xs={12}
        sm={3}
        md={3}
        lg={3}
        xl={3}
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <p className="bank-name">{`${t("BankName")}: ${
          authState?.companyName ?? ""
        }`}</p>
        <p className="emp-id">{`${t("EmpId")}: ${
          authState?.user?.employeeID ?? ""
        }`}</p>
      </Grid>
      {/* App logo */}
      <Grid
        xs={12}
        sm={3}
        md={3}
        lg={2}
        xl={2}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "right",
          visibility: logo ? "visible" : "hidden",
        }}
      >
        <img src={logo ?? ""} alt="bank_logo" className={classes.logo} />
      </Grid>
    </Grid>
  );

  return (
    <Grid container sx={{ margin: 0, padding: 0, height: "100vh" }}>
      {sideImage && (
        <Grid item lg={1} md={1} xl={1} xs={1}>
          <img className="sideImage" src={sideImage} alt="side" />
        </Grid>
      )}

      <Grid
        item
        lg={11}
        md={11}
        xl={11}
        xs={11}
        sx={{ display: "flex", justifyContent: "center" }}
      >
        <Grid
          container
          sx={{ minHeight: "100vh", padding: "10px 0" }}
          lg={11}
          md={11}
          xl={11}
          xs={11}
        >
          {renderHeader()}

          {(isError && renderError(error)) ||
            (mutation.isError && renderError(mutationError))}

          <GridWrapper
            key="branchSelection"
            finalMetaData={BranchSelectionGridMetaData as GridMetaDataType}
            data={data ?? []}
            setData={() => null}
            actions={actions}
            setAction={setCurrentAction}
            controlsAtBottom
            actionContextAtBottom
            disableMultipleRowSelect
            variant="outlined"
            loading={isLoading || isFetching || mutation.isLoading}
            defaultSelectedRowId={authState?.user?.defaultSelectBranch ?? null}
            headerToolbarStyle={{
              background: "#fff !important",
              padding: 0,
              "& .MuiTypography-root": { color: "black" },
            }}
            enableEnterToFocus={enableEnterToFocus}
          />
          {(isError || !data?.length) && (
            <Button
              sx={{
                backgroundColor: "var(--theme-color3)",
                position: "absolute",
                right: "113px",
                bottom: "20px",
                width: "7rem",
                "&:hover": { backgroundColor: "var(--theme-color3)" },
              }}
              onClick={async () => {
                const res = await MessageBox({
                  messageTitle: "confirmation",
                  message: "AreYouSureToExit",
                  icon: "CONFIRM",
                  buttonNames: ["Yes", "No"],
                  defFocusBtnName: "Yes",
                });
                if (res === "Yes") {
                  selectionMode === "C"
                    ? navigate(dashboardUrl, { replace: true })
                    : logoutFn();
                }
              }}
            >
              Back
            </Button>
          )}
        </Grid>
      </Grid>
    </Grid>
  );
};

export const BranchSelectionGridWrapper: React.FC<
  BranchSelectionWrapperProps
> = (props) => (
  <ClearCacheProvider>
    <BranchSelectionGrid {...props} />
  </ClearCacheProvider>
);
