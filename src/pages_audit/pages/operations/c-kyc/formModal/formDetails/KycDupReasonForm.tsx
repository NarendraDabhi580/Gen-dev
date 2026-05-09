import React from "react";
import { Dialog } from "@mui/material";
import { useTranslation } from "react-i18next";
import { kyc_dup_reason_form } from "./metadata/individual/kycdetails";
import {
  FormWrapper,
  GradientButton,
  MetaDataType,
} from "@acuteinfo/common-base";

interface KycDupReasonFormProps {
  dialogOpen: boolean;
  DupReasonFormubmitHandler: any;
  handleDialogClose: any;
}

const KycDupReasonForm: React.FC<KycDupReasonFormProps> = ({
  dialogOpen,
  DupReasonFormubmitHandler,
  handleDialogClose,
}) => {
  const { t } = useTranslation();
  return (
    <Dialog
      open={dialogOpen}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        style: {
          maxWidth: "55%",
        },
      }}
    >
      <FormWrapper
        key={"kyc-dup-reason-form"}
        metaData={kyc_dup_reason_form as MetaDataType}
        initialValues={{
          PAN_DUP_REASON: "",
        }}
        hideTitleBar={false}
        onSubmitHandler={DupReasonFormubmitHandler}
        formStyle={{
          minHeight: "20vh",
        }}
      >
        {({ isSubmitting, handleSubmit }) => (
          <>
            <GradientButton
              onClick={(event) => {
                handleSubmit(event, "Save");
              }}
              disabled={isSubmitting}
              color={"primary"}
              shortcut="alt"
              eventKey="s"
            >
              {t("Save")}
            </GradientButton>
            <GradientButton
              onClick={() => handleDialogClose("Clear")}
              color={"primary"}
              disabled={isSubmitting}
              shortcut="alt"
              eventKey="c"
            >
              {t("Close")}
            </GradientButton>
          </>
        )}
      </FormWrapper>
    </Dialog>
  );
};

export default KycDupReasonForm;
