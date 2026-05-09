import {
  extractMetaData,
  FormWrapper,
  MetaDataType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { AuthContext } from "pages_audit/auth";
import { useContext, useRef, useState } from "react";
import { CtsChequeImportUtilityFormMetaData } from "./ctsChequeImportUtilityFormMetaData";
import { useLocation } from "react-router";

const CtsChequeImportUtilityForm = ({
  mutation,
  fileInputRef,
  handleFolderUpload,
  folderPath,
  formRef,
  handleClickStartImportProcessButton,
}) => {
  const { authState } = useContext(AuthContext);
  const { MessageBox } = usePopupContext();

  const formDataRef = useRef<any>(null);
  const [disableButtons, setDisableButtons] = useState(false);

  const name = utilFunction.getDynamicLabel(
    useLocation().pathname,
    authState?.menulistdata,
    true
  );

  CtsChequeImportUtilityFormMetaData.form.label = name;
  return (
    <>
      {/* Hidden folder input */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        multiple
        onChange={handleFolderUpload}
      />

      <FormWrapper
        key={"ctsChequeImportUtility" + folderPath}
        ref={formRef}
        formStyle={{}}
        initialValues={{
          COMPRESSION_RATIO: 25,
          ...formDataRef?.current,
          IMAGE_PATH: folderPath,
        }}
        metaData={
          extractMetaData(
            CtsChequeImportUtilityFormMetaData,
            ""
          ) as MetaDataType
        }
        onSubmitHandler={() => {}}
        formState={{
          MessageBox,
          disableButtons,
        }}
        onFormButtonClickHandel={async (id, dependentFields) => {
          if (id === "SELECT") {
            fileInputRef.current?.click();
            const formData = await formRef.current?.getFieldData();
            formDataRef.current = formData;
          }

          if (id === "RETRIEVE") {
            if (!dependentFields?.FILE?.value) {
              await MessageBox({
                messageTitle: "ValidationFailed",
                message: "Please Select File.",
                icon: "ERROR",
              });
            } else if (!dependentFields?.IMAGE_PATH?.value) {
              await MessageBox({
                messageTitle: "ValidationFailed",
                message: "Please Select Image Path.",
                icon: "ERROR",
              });
            } else {
              mutation.mutate({
                TRAN_DT: authState?.workingDate ?? "",
                BATCH_ID: dependentFields?.FILE?.value,
              });
            }
          }

          if (id === "IMPORT_PROCESS") {
            setDisableButtons(true);
            await handleClickStartImportProcessButton();
          }
        }}
      />
    </>
  );
};

export default CtsChequeImportUtilityForm;
