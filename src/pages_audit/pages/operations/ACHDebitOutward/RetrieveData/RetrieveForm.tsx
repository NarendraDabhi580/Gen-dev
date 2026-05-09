import {
  extractMetaData,
  FormWrapper,
  GradientButton,
  MetaDataType,
  SubmitFnType,
  utilFunction,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import { t } from "i18next";
import { AuthContext } from "pages_audit/auth";
import React, { useContext, useRef, useState } from "react";
import { RetrieveFormMetaData } from "./RetrieveFormMetaData";
import GridData from "./GridData";
import { Box } from "@mui/system";
import { useLocation } from "react-router-dom";

interface UploadImagesProps {
  handleDialogClose: () => void;
  retrieveFlag: boolean;
  MessageBox: any;
  docCD: any;
  setDefaultData: any;
  importImageRef: any;
  genSchedDataRef: any;
  screenFlag: string;
}

const RetrieveForm: React.FC<UploadImagesProps> = ({
  handleDialogClose,
  retrieveFlag,
  MessageBox,
  docCD,
  setDefaultData,
  genSchedDataRef,
  importImageRef,
  screenFlag,
}) => {
  const [formMode, setFormMode] = useState("new");
  const { authState } = useContext(AuthContext);
  const retrieveFormRef = useRef<any>(null);
  let currentPath = useLocation().pathname;

  // Define a type for the grid ref that includes fetchData
  type MyGridRefType = { fetchData: () => Promise<void> };
  const myGridRef = useRef<MyGridRefType | null>(null);
  RetrieveFormMetaData.form.label = utilFunction.getDynamicLabel(
    currentPath,
    authState?.menulistdata,
    true
  );
  // const submitHandler: SubmitFnType = async (
  //   data: any,
  //   displayData,
  //   endSubmit,
  //   setFieldError,
  //   actionFlag,
  //   _,
  //   deletedRowsWithMsg
  // ) => {
  //   endSubmit(true);
  //   const payload = {
  //     FILTER_TYPE: data?.FLAG,
  //     NACH_TRN_TYPE: "ACHD",
  //     ...(data?.FLAG === "D"
  //       ? {
  //           FROM_DT: data?.FROM_DT ?? "",
  //           TO_DT: data?.TO_DT ?? "",
  //           STATUS: data?.STATUS ?? "",
  //           UMRN: data?.UMRN ?? "",
  //         }
  //       : {
  //           COMP_CD: data?.COMP_CD ?? "",
  //           BRANCH_CD: data?.BRANCH_CD ?? "",
  //           ACCT_TYPE: data?.ACCT_TYPE ?? "",
  //           ACCT_NM: data?.ACCT_NM ?? "",
  //           ACCT_CD: data?.ACCT_CD ?? "",
  //         }),
  //   };
  //   gridDataRef.current = payload;
  //   // setTimeout(() => {
  //   if (myGridRef.current) {
  //     myGridRef.current.fetchData();
  //   }
  //   // }, 1000);

  //   endSubmit(false);
  // };
  return (
    <Dialog
      open={retrieveFlag}
      PaperProps={{
        style: {
          maxWidth: "1800px",
          width: "100%",
          padding: "10px",
        },
      }}
      fullWidth={true}
    >
      {screenFlag !== "CONFIRMATION" && (
        <FormWrapper
          key={"ach-debit" + formMode}
          metaData={
            extractMetaData(RetrieveFormMetaData, formMode) as MetaDataType
          }
          initialValues={{}}
          onSubmitHandler={() => {}}
          displayMode={""}
          ref={retrieveFormRef}
          formState={{
            MessageBox: MessageBox,
            formMode: formMode,
            docCD: docCD,
            workingDate: authState?.workingDate,
            acctDtlReqPara: {
              ACCT_CD: {
                ACCT_TYPE: "ACCT_TYPE",
                BRANCH_CD: "BRANCH_CD",
                SCREEN_REF: docCD ?? "",
              },
            },
          }}
          formStyle={{
            background: "white",
          }}
        >
          {({ isSubmitting, handleSubmit }) => (
            <GradientButton
              onClick={() => {
                handleDialogClose();
              }}
              color="primary"
              shortcut="alt"
              eventKey="x"
            >
              {t("close")}
            </GradientButton>
          )}
        </FormWrapper>
      )}

      <GridData
        setDefaultData={setDefaultData}
        importImageRef={importImageRef}
        handleDialogClose={handleDialogClose}
        myGridRef={myGridRef}
        formRef={retrieveFormRef}
        screenFlag={screenFlag}
      />
    </Dialog>
  );
};

export default RetrieveForm;
