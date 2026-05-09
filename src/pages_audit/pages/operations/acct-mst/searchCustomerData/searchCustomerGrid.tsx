import {
  ActionTypes,
  ClearCacheProvider,
  FormWrapper,
  GradientButton,
  GridMetaDataType,
  GridWrapper,
  MetaDataType,
  SubmitFnType,
  usePopupContext,
} from "@acuteinfo/common-base";
import { useCallback, useContext, useRef } from "react";
import { useMutation } from "react-query";
import * as API from "./api";
import { PaperComponent } from "../../DailyTransaction/TRN001/components";
import { AppBar, Dialog, Toolbar, Typography } from "@mui/material";
import { t } from "i18next";
import { gridMetadata, searchCustomeDataFormMetaData } from "./metadata";
import { AuthContext } from "pages_audit/auth";

const actions: ActionTypes[] = [
  {
    actionName: "close-dbl",
    actionLabel: "Close",
    multiple: undefined,
    alwaysAvailable: false,
    rowDoubleClick: true,
    shortcut: "alt",
    eventKey: "c",
  },
];
const SearchCustomerGrid = ({ open, close }) => {
  const formRef = useRef<any>(null);
  const { authState } = useContext(AuthContext);
  const { MessageBox } = usePopupContext();

  const setCurrentAction = useCallback(async (data) => {
    if (data?.name === "close") {
      close();
    } else if (data?.name === "close-dbl") {
      close("customer_id", data?.rows[0]?.data?.CUSTOMER_ID);
    }
  }, []);

  const mutation: any = useMutation(API.getCustomerOnF5, {
    onSuccess: () => {},
    onError: (error: any) => {
      let errorMsg = "Unknown Error occured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      MessageBox({
        messageTitle: "ValidationFailed",
        message: errorMsg ?? "Something went wrong!",
        icon: "ERROR",
      });
    },
  });

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit
  ) => {
    endSubmit(true);
    if (!data?.COL_NM || !data?.COL_VAL) {
      MessageBox({
        messageTitle: "ValidationFailed",
        message: "Please Enter any parameter value to search.",
        icon: "ERROR",
      });
      return;
    }
    mutation.mutate(data);
  };
  return (
    <Dialog
      open={open}
      className="acctGrid"
      PaperComponent={PaperComponent}
      id="draggable-dialog-title"
      aria-labelledby="draggable-dialog-title"
      PaperProps={{
        style: {
          maxWidth: "100%",
        },
      }}
      maxWidth="xl"
      onKeyUp={(event) => {
        if (event.key === "Escape") {
          close();
        }
      }}
    >
      <div id="draggable-dialog-title" style={{ cursor: "move" }}>
        <AppBar
          position="static"
          sx={{
            background: "var(--theme-color5)",
            width: "auto",
            margin: "10px 10px 0px 10px",
          }}
        >
          <Toolbar
            sx={{
              paddingLeft: "24px",
              paddingRight: "24px",
              minHeight: "48px !important",
            }}
          >
            <Typography
              component="span"
              variant="h5"
              sx={{
                flex: "1 1 100%",
                color: "var(--theme-color2)",
                fontSize: "1.25rem",
                letterSpacing: "0.0075em",
              }}
            >
              {t("SearchCustomerDetails")}
            </Typography>
            <div style={{ display: "flex", alignItems: "center" }}>
              <GradientButton
                onClick={() => close()}
                shortcut="alt"
                eventKey="c"
              >
                {t("Close")}
              </GradientButton>
            </div>
          </Toolbar>
        </AppBar>
      </div>
      <div
        onKeyDown={async (e: any) => {
          if (e.key !== "Enter") return;
          if (!e.target?.value?.trim()) return;
          e.preventDefault();
          formRef?.current?.handleSubmit(e, "save");
        }}
      >
        <FormWrapper
          key={`searchAcctData`}
          metaData={searchCustomeDataFormMetaData as MetaDataType}
          initialValues={[]}
          subHeaderLabel="Search Customer"
          onSubmitHandler={onSubmitHandler}
          formStyle={{
            background: "white",
            padding: "2px 10px 0px 10px",
          }}
          formState={{ authState, mutation }}
          hideHeader={true}
          onFormButtonClickHandel={() => {
            let event: any = { preventDefault: () => {} };
            formRef?.current?.handleSubmit(event, "BUTTON_CLICK");
          }}
          ref={formRef}
        ></FormWrapper>
      </div>
      <div style={{ padding: "0px 10px 10px 10px" }}>
        <GridWrapper
          key={"modeMasterGrid"}
          finalMetaData={gridMetadata as GridMetaDataType}
          data={mutation?.data ?? []}
          setData={() => null}
          actions={actions}
          loading={mutation?.isLoading || mutation?.isFetching}
          setAction={setCurrentAction}
          variant="contained"
        />
      </div>
    </Dialog>
  );
};
export const SearchCustomerGridMain = ({ open, close }) => {
  return (
    <ClearCacheProvider>
      <SearchCustomerGrid open={open} close={close} />
    </ClearCacheProvider>
  );
};
