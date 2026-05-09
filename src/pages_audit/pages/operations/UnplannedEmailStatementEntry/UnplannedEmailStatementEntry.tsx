import {
  Alert,
  extractMetaData,
  FormWrapper,
  GradientButton,
  InitialValuesType,
  LoaderPaperComponent,
  MetaDataType,
  SubmitFnType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import { getdocCD } from "components/utilFunction/function";
import { AuthContext } from "pages_audit/auth";
import { useContext, useState } from "react";
import { useMutation } from "react-query";
import { useLocation } from "react-router-dom";
import * as API from "./api";
import { enqueueSnackbar } from "notistack";
import { t } from "i18next";
import { UnplannedEmailEntrymetadata } from "./UnplannedEmailEntryMetadata";
import { FormActionButtons } from "components/common/CommonButton";
import { format } from "date-fns";
const UnplannedEmailEntryForm = ({
  isDataChangedRef,
  closeDialog,
  defaultView,
  gridData,
}) => {
  const { state: rows }: any = useLocation();
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [disableButton, setDisableButton] = useState(false);
  let currentPath = useLocation().pathname;
  const docCD = getdocCD(currentPath, authState?.menulistdata);

  const mutation = useMutation(API.UnplannedEmailEntry, {
    onError: async (error: any) => {
      CloseMessageBox();
    },
    onSuccess: (msg, data) => {
      enqueueSnackbar(
        Boolean(data?._isNewRow)
          ? t("RecordInsertedMsg")
          : t("RecordUpdatedMsg"),
        {
          variant: "success",
        }
      );
      isDataChangedRef.current = true;
      CloseMessageBox();
      closeDialog();
    },
  });

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData: any,
    endSubmit,
    setFieldError
  ) => {
    endSubmit(true);
    const currentDateTime = format(new Date(), "yyyy-MM-dd HH:mm:ss.S");
    const payload = {
      _isNewRow: true,
      ...data,
      TRAN_DT: Boolean(authState?.workingDate)
        ? format(
            utilFunction.getParsedDate(authState?.workingDate),
            "dd-MM-yyyy"
          )
        : "",
      FROM_DT: Boolean(data?.FROM_DT)
        ? format(utilFunction.getParsedDate(data?.FROM_DT), "dd-MM-yyyy")
        : "",
      TO_DT: Boolean(data?.TO_DT)
        ? format(utilFunction.getParsedDate(data?.TO_DT), "dd-MM-yyyy")
        : "",
      ENTERED_DT: currentDateTime,
      REF_TRAN_CD: "0",
      MAIL_TYPE: "U",
      STATUS: "P",
      PERIOD_VALUE: "U",
      COMP_CD: authState?.companyID ?? "",
      ENTERED_BRANCH_CD: authState?.user?.branchCode ?? "",
      MAIL_MESSAGE: "",
    };
    // if (data?.length > 0) {
    const btnName = await MessageBox({
      message: "SaveData",
      messageTitle: "Confirmation",
      buttonNames: ["Yes", "No"],
      loadingBtnName: ["Yes"],
      icon: "CONFIRM",
    });
    if (btnName === "Yes") {
      mutation?.mutate(payload);
    }
    // }
  };
  const handleButtonDisable = (disable) => {
    setDisableButton(disable);
  };
  return (
    <>
      {mutation.isError && (
        <Alert
          severity="error"
          errorMsg={mutation?.error?.error_msg || t("Somethingwenttowrong")}
          errorDetail={mutation?.error?.error_detail ?? ""}
          color="error"
        />
      )}
      {gridData ? (
        <FormWrapper
          key={"categoryMasterForm" + defaultView}
          metaData={
            extractMetaData(
              UnplannedEmailEntrymetadata,
              defaultView
            ) as MetaDataType
          }
          displayMode={defaultView}
          onSubmitHandler={onSubmitHandler}
          initialValues={
            defaultView === "new"
              ? {
                  ...rows?.[0]?.data,
                  BRANCH_CD: authState?.user?.branchCode ?? "",
                }
              : { ...(rows?.[0]?.data as InitialValuesType) }
          }
          formStyle={{
            background: "white",
          }}
          formState={{
            MessageBox: MessageBox,
            formMode: defaultView,
            handleButtonDisable: handleButtonDisable,
            docCD: docCD,
            acctDtlReqPara: {
              ACCT_CD: {
                ACCT_TYPE: "ACCT_TYPE",
                BRANCH_CD: "BRANCH_CD",
                SCREEN_REF: docCD ?? "",
              },
            },
          }}
        >
          {({ isSubmitting, handleSubmit }) => (
            <>
              {defaultView !== "view" && (
                <GradientButton
                  onClick={(event) => {
                    event.preventDefault();
                    handleSubmit(event);
                  }}
                  disabled={isSubmitting || disableButton}
                  color="primary"
                  shortcut="alt"
                  eventKey="s"
                >
                  {"Save"}
                </GradientButton>
              )}
              <GradientButton
                onClick={() => closeDialog()}
                shortcut="alt"
                eventKey="c"
              >
                {t("Close")}
              </GradientButton>
            </>
          )}
        </FormWrapper>
      ) : (
        <LoaderPaperComponent />
      )}
    </>
  );
};

export const UnplannedEmailMasterFormWrapper = ({
  isDataChangedRef,
  closeDialog,
  defaultView,
  gridData,
}) => {
  return (
    <Dialog
      open={true}
      PaperProps={{
        style: {
          width: "100%",
          overflow: "auto",
        },
      }}
      maxWidth="xl"
      onKeyUp={(event) => {
        if (event.key === "Escape") {
          closeDialog();
        }
      }}
    >
      <UnplannedEmailEntryForm
        closeDialog={closeDialog}
        defaultView={defaultView}
        isDataChangedRef={isDataChangedRef}
        gridData={gridData}
      />
    </Dialog>
  );
};
