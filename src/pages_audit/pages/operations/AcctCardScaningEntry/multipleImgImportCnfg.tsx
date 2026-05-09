import {
  FormWrapper,
  GradientButton,
  MetaDataType,
  SubmitFnType,
  usePopupContext,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import { t } from "i18next";
import { ConfigFormMetadata } from "./imgImportConfigForm";

interface MultipleImgImportCnfgProps {
  open: boolean;
  close: any;
  updateState?: any;
  docCD: string;
}

export const MultipleImgImportCnfg: React.FC<MultipleImgImportCnfgProps> = ({
  open,
  close,
  updateState,
  docCD,
}) => {
  const { MessageBox } = usePopupContext();

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData: any,
    endSubmit,
    setFieldError
  ) => {
    updateState({ formData: data });
    endSubmit(true);
  };
  return (
    <Dialog
      open={open}
      onClose={close}
      className="Retrieve"
      PaperProps={{
        style: {
          width: "580px",
          overflow: "auto",
        },
      }}
      maxWidth="md"
    >
      <FormWrapper
        key={"multipleImgImportConfigForm"}
        metaData={ConfigFormMetadata as MetaDataType}
        initialValues={{}}
        onSubmitHandler={onSubmitHandler}
        formStyle={{
          background: "white",
        }}
        controlsAtBottom={true}
        containerstyle={{ padding: "10px" }}
        formState={{
          MessageBox: MessageBox,
          acctDtlReqPara: {
            ACCT_CD: {
              ACCT_TYPE: "ACCT_TYPE",
              BRANCH_CD: "BRANCH_CD",
              SCREEN_REF: docCD ?? "",
            },
          },
          docCD: docCD,
        }}
      >
        {({ isSubmitting, handleSubmit }) => (
          <>
            <GradientButton
              onClick={(event) => {
                handleSubmit(event, "Save");
                updateState({ isImportWindowOpen: true });
              }}
              color={"primary"}
            >
              {t("Import")}
            </GradientButton>
            <GradientButton
              onClick={close}
              disabled={isSubmitting}
              color={"primary"}
            >
              {t("exit")}
            </GradientButton>
          </>
        )}
      </FormWrapper>
    </Dialog>
  );
};
