import { useContext, useRef } from "react";
import { AuthContext } from "pages_audit/auth";
import {
  FormWrapper,
  GradientButton,
  MetaDataType,
  SubmitFnType,
  usePopupContext,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import { fdChargesForm } from "./fdPrintRetrieve/retrieveFormMetadata";
import { t } from "i18next";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import { on } from "ace-builds-internal/config";
const FdPrintCharges = ({ onClose, openDialog, funcRef }) => {
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  console.log("docCD: ", docCD);
  const formRef = useRef<any>(null);
  // In your form submit handler (passed from parent via funcRef)
  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit
  ) => {
    if (data) {
      const msgBox = await MessageBox({
        message: t("doYouWantToSaveChanges"),
        messageTitle: t("Confirmation"),
        icon: "CONFIRM",
        buttonNames: ["Proceed", "Cancel"],
      });
      if (msgBox === "Proceed") {
        // Notify parent of form data and saved status
        funcRef.current?.(data, false);
        onClose();
      } else {
        // Notify parent that user cancelled
        funcRef.current?.({}, true);
        onClose();
      }
    } else {
      // No data case - treat as cancel
      funcRef.current?.({}, true);
      onClose();
    }
    endSubmit(true);
  };

  return (
    <Dialog
      open={openDialog}
      PaperProps={{
        style: {
          width: "100%",
          height: "40%",
          overflow: "auto",
        },
      }}
      maxWidth="xl"
      className="agentMstDlg"
    >
      <FormWrapper
        key={`fd-ChargeForm`}
        metaData={fdChargesForm as MetaDataType}
        initialValues={[]}
        onSubmitHandler={onSubmitHandler}
        formStyle={{
          background: "white",
        }}
        formState={{
          MessageBox: MessageBox,
          docCD: docCD,
          acctDtlReqPara: {
            ACCT_CD: {
              ACCT_TYPE: "ACCT_TYPE",
              BRANCH_CD: "ACCT_CD",
              SCREEN_REF: docCD ?? "",
            },
          },
        }}
        onFormButtonClickHandel={() => {
          let event: any = { preventDefault: () => {} };
          formRef?.current?.handleSubmit(event, "BUTTON_CLICK");
        }}
        ref={formRef}
      >
        {({ isSubmitting, handleSubmit }) => (
          <>
            <GradientButton
              onClick={(event) => {
                handleSubmit(event, "Save");
              }}
              color={"primary"}
            >
              {t("Save")}
            </GradientButton>
            <GradientButton onClick={onClose} color={"primary"}>
              {t("Close")}
            </GradientButton>
          </>
        )}
      </FormWrapper>
    </Dialog>
  );
};
export default FdPrintCharges;
