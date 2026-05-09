import {
  ClearCacheProvider,
  extractMetaData,
  FormWrapper,
  GradientButton,
  LoaderPaperComponent,
  MasterDetailsForm,
  MetaDataType,
  PDFViewer,
  queryClient,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import React, { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getdocCD } from "components/utilFunction/function";
import * as API from "../api";
import { useMutation, useQuery } from "react-query";
import { AuthContext } from "pages_audit/auth";
import { t } from "i18next";
import { LoanRecoveryFormMetadata } from "../loanRecoverymetadata";
import { RepaySchedule } from "../getRepaySchedule";
//import { loanRecoveryCnfMetadata } from "./LoanRecoveryCnfMetadata";

const LoanRecoveryCnfForm = ({ closeDialog, result }) => {
  let currentPath = useLocation().pathname;
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { state: rows }: any = useLocation();
  const rowsData = rows?.[0]?.data;
  const EnteredBy = rowsData?.ENTERED_BY;
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const [fileBlob, setFileBlob] = useState<any>(null);
  const [openPrint, setOpenPrint] = useState<any>(null);
  const [openForm, setOpenForm] = useState(false);
  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(["getLoanRecoveryConfTrn"], () =>
    API.getLoanRecoveryConfTrn({
      COMP_CD: rowsData?.COMP_CD ?? "",
      BRANCH_CD: rowsData?.BRANCH_CD ?? "",
      ACCT_TYPE: rowsData?.ACCT_TYPE ?? "",
      ACCT_CD: rowsData?.ACCT_CD ?? "",
      TRAN_CD: rowsData?.TRAN_CD ?? "",
    })
  );
  const reqData = {
    COMP_CD: rowsData?.COMP_CD ?? "",
    BRANCH_CD: rowsData?.BRANCH_CD ?? "",
    ACCT_TYPE: rowsData?.ACCT_TYPE ?? "",
    ACCT_CD: rowsData?.ACCT_CD ?? "",
  };
  const confirmMutation = useMutation(API.entryConfirm, {
    onSuccess: async (data, variables) => {
      MessageBox({
        message: t(
          variables?.isConfirmed ? "DataConfirmMessage" : "DataRejectMessage"
        ),
        messageTitle: "Success",
        icon: "SUCCESS",
        buttonNames: ["Ok"],
      });
      closeDialog();
      result.mutate({
        screenFlag: "loanRecoveryCFM",
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user?.branchCode,
        workingDate: authState?.workingDate ?? "",
      });
    },
    onError: async (error: any) => {
      await MessageBox({
        messageTitle: "ValidationFailed",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
  });

  const handleConfirm = async () => {
    if (
      (EnteredBy || "").toLowerCase() ===
      (authState?.user?.id || "").toLowerCase()
    ) {
      MessageBox({
        message: "NotOwnConfirm",
        messageTitle: "Warning",
        icon: "WARNING",
        buttonNames: ["Ok"],
      });
    } else {
      // const Accept = await MessageBox({
      //   messageTitle: "Confirmation",
      //   message: "RejectRequest",
      //   icon: "CONFIRM",
      //   buttonNames: ["Yes", "No"],
      //   loadingBtnName: ["Yes"],
      // });
      confirmMutation?.mutate({
        isConfirmed: true,
        COMP_CD: rowsData?.COMP_CD ?? "",
        BRANCH_CD: rowsData?.BRANCH_CD ?? "",
        ACCT_TYPE: rowsData?.ACCT_TYPE ?? "",
        ACCT_CD: rowsData?.ACCT_CD ?? "",
        TRAN_CD: rowsData?.TRAN_CD ?? "",
        CONFIRMED: "Y",
      });
    }
  };

  const handleReject = async () => {
    const Accept = await MessageBox({
      messageTitle: "Confirmation",
      message: "RejectRequest",
      icon: "CONFIRM",
      buttonNames: ["Yes", "No"],
      loadingBtnName: ["Yes"],
    });
    if (Accept === "Yes") {
      confirmMutation?.mutate({
        isConfirmed: false,
        COMP_CD: rowsData?.COMP_CD ?? "",
        BRANCH_CD: rowsData?.BRANCH_CD ?? "",
        ACCT_TYPE: rowsData?.ACCT_TYPE ?? "",
        ACCT_CD: rowsData?.ACCT_CD ?? "",
        TRAN_CD: rowsData?.TRAN_CD ?? "",
      });
    }
    CloseMessageBox();
  };

  // loanRecoveryCnfMetadata.form.label = utilFunction.getDynamicLabel(
  //   currentPath,
  //   authState?.menulistdata,
  //   true
  // );

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getLoanRecoveryConfTrn"]);
    };
  }, []);

  return (
    <>
      <Dialog
        open={true}
        fullWidth={true}
        PaperProps={{
          style: {
            maxWidth: "1335px",
          },
        }}
      >
        <FormWrapper
          key={"loanRecoveryConfirm" + data}
          metaData={
            extractMetaData(LoanRecoveryFormMetadata, "view") as MetaDataType
          }
          initialValues={{ ...rowsData }}
          onSubmitHandler={() => {}}
          displayMode={"view"}
          formStyle={{
            background: "white",
            padding: "16px",
          }}
          formState={{}}
        >
          {({ isSubmitting, handleSubmit }) => {
            return (
              <>
                <GradientButton onClick={handleConfirm} color="primary">
                  {t("Confirm")}
                </GradientButton>
                <GradientButton onClick={handleReject} color="primary">
                  {t("Reject")}
                </GradientButton>
                <GradientButton
                  onClick={() => {
                    setOpenForm(true);
                  }}
                  color="primary"
                >
                  {t("ViewRepaymentSchedule")}
                </GradientButton>
                <GradientButton onClick={closeDialog}>
                  {" "}
                  {t("Close")}
                </GradientButton>
              </>
            );
          }}
        </FormWrapper>
        {openForm && (
          <RepaySchedule
            open={openForm}
            onClose={() => setOpenForm(false)}
            reqPara={reqData}
          />
        )}
      </Dialog>
    </>
  );
};

export const LoanRecoveryCnfFormWrapper = ({ closeDialog, result }) => {
  return (
    <ClearCacheProvider>
      <LoanRecoveryCnfForm closeDialog={closeDialog} result={result} />
    </ClearCacheProvider>
  );
};
