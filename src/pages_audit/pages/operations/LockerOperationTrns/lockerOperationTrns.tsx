import {
  Alert,
  ClearCacheProvider,
  GradientButton,
  LoaderPaperComponent,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { AppBar, Grid, Toolbar, Typography, Box } from "@mui/material";
import { Theme } from "@mui/system";
import { makeStyles } from "@mui/styles";
import { AuthContext } from "pages_audit/auth";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import { t } from "i18next";
import { LockerTrnsFormView } from "./lockerTrnsForm";
import { LockerViewDetailsGrid } from "./lockerViewDetailsGrid";
import JointDetails from "../DailyTransaction/TRNHeaderTabs/JointDetails";
import { useMutation, useQuery } from "react-query";
import { getLockerOperationTrnsData, getLockerViewMst } from "./api";
import { LockerTrnsEntry } from "./lockerTrnsEntry";
import CustomerInfo from "./customerInfo";
import { GridApi } from "ag-grid-community";
import LockerDataViewForm from "./lockerDataViewForm";
export const dataContext = createContext<any>(null);

export const useTypeStyles = makeStyles((theme: Theme) => ({
  root: {
    paddingLeft: theme.spacing(1.5),
    paddingRight: theme.spacing(1.5),
    background: "var(--theme-color5)",
  },
  title: {
    flex: "1 1 100%",
    color: "var(--white)",
    letterSpacing: "1px",
    fontSize: "1.5rem",
  },
  mainContent: {
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    height: "auto",
  },
  activeView: {
    // height: "410px",
    overflowY: "auto",
  },
  entry: {
    height: "auto",
    overflowY: "scroll",
  },
}));
export interface SaveEntryHandle {
  saveEntry: (formData: any, gridData: any) => Promise<void>;
}
const LockerOperationTrns = () => {
  let currentPath = useLocation().pathname;
  const headerClasses = useTypeStyles();
  const { authState } = useContext(AuthContext);
  const gridApiRef = useRef<GridApi<any> | null>(null);
  const [flag, setFlag] = useState<any>("");
  const isRowClickedOnce = useRef<boolean>(false);
  const { MessageBox } = usePopupContext();
  const [disableButton, setDisableButton] = useState(false);
  type LockerState = {
    payload: Record<string, unknown>;
    activeView: "master" | "detail" | "joint";
    formData: Record<string, any>[];
    gridData: any[];
    isOpencustomerInfoGrid: boolean;
    visiterName: any;
    reqData: any;
  };
  const [state, setState] = useState<LockerState>({
    payload: {},
    activeView: "master",
    formData: [],
    gridData: [],
    isOpencustomerInfoGrid: false,
    visiterName: null,
    reqData: {},
  });

  const childRef = React.useRef<SaveEntryHandle>(null);
  const handleSubmit = () => {
    childRef.current?.saveEntry(state.formData, state.gridData);
  };

  const viewMasterMutation = useMutation(getLockerViewMst, {
    onError: async (error: any) => {
      let errorMsg = t("Unknownerroroccured");
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      await MessageBox({
        message: errorMsg,
        messageTitle: "Error",
        icon: "ERROR",
        buttonNames: ["Ok"],
      });
    },
    onSuccess: (data) => {
      setState((prev) => ({
        ...prev,
        activeView: "master",
        formData: data,
        visiterName: "",
      }));
      setTimeout(() => {
        const el = document.getElementById(
          "lOCKER ENTRY/REMARKS"
        ) as HTMLInputElement;
        if (!el) return;

        const val = data?.[0]?.ACCT_NM ?? "";
        const setter = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          "value"
        )?.set;
        setter?.call(el, val);
        ["input", "change", "blur"].forEach((type) =>
          el.dispatchEvent(new Event(type, { bubbles: true }))
        );
        el.focus();
        document.execCommand("insertText", false, "");
        el.blur();
      }, 200);
      isRowClickedOnce.current = false;
    },
  });

  const reqData = useMemo(
    () => ({
      COMP_CD: authState?.companyID ?? "",
      BRANCH_CD: authState?.user?.branchCode ?? "",
      ACCT_CD: state.payload?.ACCT_CD ?? "",
      ACCT_TYPE: state.payload?.ACCT_TYPE ?? "",
      WORKING_DATE: authState?.workingDate ?? "",
    }),
    [authState, state.payload]
  );

  useEffect(() => {
    if (state.payload?.ACCT_CD && state.payload?.ACCT_TYPE) {
      viewMasterMutation.mutate({
        ...reqData,
      });
    }
  }, [state.payload?.ACCT_CD, state.payload?.ACCT_TYPE, reqData]);

  interface APIError {
    error_msg?: string;
    error_detail?: string;
  }

  const { isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    APIError
  >(
    ["getLockerDetails", state.payload?.ACCT_CD, state.payload?.ACCT_TYPE],
    () => getLockerOperationTrnsData(reqData),
    {
      enabled:
        state.activeView === "detail" &&
        Boolean(state.payload?.ACCT_CD && state.payload?.ACCT_TYPE),
      onSuccess: (data) => {
        setState((prev) => ({
          ...prev,
          gridData: data,
        }));
      },
    }
  );

  const getButtonStyle = useCallback(
    (view: "master" | "detail" | "joint" | "custInfo") => ({
      border: state.activeView === view ? "2px solid white" : "none",
    }),
    [state.activeView]
  );
  const hadleDialogueClose = () => {
    setState((prev) => ({
      ...prev,
      isOpencustomerInfoGrid: false,
    }));
  };

  const contextValue = useMemo(
    () => ({
      state,
      setState,
    }),
    [state]
  );

  const handleRowClick = (e, clicked) => {
    if (isRowClickedOnce.current) {
      return;
    }
    isRowClickedOnce.current = true;
    setFlag(clicked?.data?.REF_PERSON_NAME);
    // if (clicked?.data?.REF_PERSON_NAME) {
    //   const node: any = gridApiRef.current?.getDisplayedRowAtIndex(0);
    //   node.setDataValue("REMARKS", clicked?.data?.REF_PERSON_NAME);
    // }
    document.getElementById("lOCKER ENTRY/REMARKS")?.click();
    document.getElementById("lOCKER ENTRY/REMARKS")?.focus();
  };

  const handleFormClosw = () => {
    setState((prev) => ({
      ...prev,
      visiterName: flag,
    }));
  };

  return (
    <dataContext.Provider value={contextValue}>
      <div>
        <AppBar
          position="sticky"
          sx={{ top: "40px", zIndex: 999 }}
          color="secondary"
        >
          <Toolbar className={headerClasses.root} variant="dense">
            <Typography
              className={headerClasses.title}
              color="inherit"
              variant="h6"
              component="div"
            >
              <Grid container alignItems="center" spacing={2}>
                <Grid item>
                  {utilFunction.getDynamicLabel(
                    currentPath,
                    authState?.menulistdata,
                    true
                  )}
                </Grid>
                <Grid item>
                  <GradientButton
                    shortcut="alt"
                    eventKey="v"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        activeView: "master",
                      }))
                    }
                    style={getButtonStyle("master")}
                    disabled={!state?.payload?.ACCT_TYPE}
                  >
                    {t("ViewMaster")}
                  </GradientButton>
                  <GradientButton
                    shortcut="alt"
                    eventKey="d"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        activeView: "detail",
                      }))
                    }
                    disabled={!state?.payload?.ACCT_TYPE}
                    style={getButtonStyle("detail")}
                  >
                    {t("ViewDetails")}
                  </GradientButton>
                  <GradientButton
                    shortcut="alt"
                    eventKey="j"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        activeView: "joint",
                      }))
                    }
                    disabled={!state?.payload?.ACCT_TYPE}
                    style={getButtonStyle("joint")}
                  >
                    {t("JointDetail")}
                  </GradientButton>
                  <GradientButton
                    shortcut="alt"
                    eventKey="l"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        isOpencustomerInfoGrid: true,
                      }))
                    }
                    style={getButtonStyle("custInfo")}
                  >
                    {t("operationLog")}
                  </GradientButton>
                </Grid>
              </Grid>
            </Typography>

            <GradientButton
              shortcut="alt"
              eventKey="s"
              disabled={disableButton}
              onClick={() => handleSubmit()}
            >
              {t("Save")}
            </GradientButton>
          </Toolbar>
        </AppBar>
        <Box className={headerClasses.mainContent}>
          <Box className={headerClasses.activeView}>
            {state?.activeView === "master" ? (
              // viewMasterMutation.isLoading ? (
              //   <LoaderPaperComponent />
              // ) : (`
              //   <LockerTrnsFormView data={viewMasterMutation?.data} />
              // )
              <LockerDataViewForm
                formData={viewMasterMutation?.data?.[0]}
                isLoading={viewMasterMutation.isLoading}
              />
            ) : null}

            {state?.activeView === "detail" && (
              <>
                {(isError || viewMasterMutation.isError) && (
                  <Alert
                    severity="error"
                    errorMsg={
                      error?.error_msg ||
                      viewMasterMutation?.error?.error_msg ||
                      t("Somethingwenttowrong")
                    }
                    errorDetail={
                      error?.error_detail ||
                      viewMasterMutation?.error?.error_detail ||
                      ""
                    }
                    color="error"
                  />
                )}

                <LockerViewDetailsGrid
                  data={state?.gridData}
                  refetch={refetch}
                  loading={isLoading || isFetching}
                />
              </>
            )}
            {state?.activeView === "joint" && (
              <JointDetails
                hideHeader={true}
                reqData={{
                  COMP_CD: authState?.companyID ?? "",
                  BRANCH_CD: authState?.user?.branchCode ?? "",
                  ACCT_CD: state.payload?.ACCT_CD ?? "",
                  ACCT_TYPE: state.payload?.ACCT_TYPE ?? "",
                  ACCT_NM: state.payload?.ACCT_NM ?? "",
                  BTN_FLAG: "N",
                  WORKING_DATE: authState?.workingDate ?? "",
                }}
                height={"350px"}
                handleRowClick={handleRowClick}
                handleFormClosw={handleFormClosw}
              />
            )}
          </Box>

          <Box className={headerClasses.entry}>
            <LockerTrnsEntry
              ref={childRef}
              acctData={viewMasterMutation?.data}
              setDisableButton={setDisableButton}
              disableButton={disableButton}
            />
          </Box>
        </Box>
      </div>
      {state?.isOpencustomerInfoGrid && (
        <CustomerInfo
          open={state?.isOpencustomerInfoGrid}
          closeDialog={hadleDialogueClose}
        />
      )}
    </dataContext.Provider>
  );
};

export const LockerOperationTrnsMain = () => {
  return (
    <ClearCacheProvider>
      <LockerOperationTrns />
    </ClearCacheProvider>
  );
};
