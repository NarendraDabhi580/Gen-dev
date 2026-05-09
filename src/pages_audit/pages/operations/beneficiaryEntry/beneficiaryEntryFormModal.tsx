import {
  extractMetaData,
  FormWrapper,
  GradientButton,
  LoaderPaperComponent,
  MetaDataType,
  usePopupContext,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import { t } from "i18next";
import { IfscAllListSearch } from "../rtgsEntry/ifscCodeAllListSearch";
import { AuditBenfiDetailFormMetadata } from "./gridMetaData";
import { useMutation } from "react-query";
import { enqueueSnackbar } from "notistack";
import { GeneralAPI } from "registry/fns/functions";
import { handleDisplayMessages } from "components/utilFunction/function";
import { useMemo } from "react";
import CommonMutationError from "utils/commonFunction";
import * as ConfirmationAPI from "./confirmation/api";

const BeneficiaryEntryFormModal = ({
  getAuditDml,
  getIfscBenAcDetail,
  retrieveDataRefresh,
  retrieveData,
  formMode,
  onSubmitHandler,
  gridData,
  MessageBox,
  setIfscAllList,
  setRetrieveData,
  setisAddOpen,
  ifscAllList,
  setRetrieveDataRefresh,
  docCD,
  authState,
  gridDataRef,
  validateRtgsBenfryMutation,
  refetch,
}) => {
  const { CloseMessageBox } = usePopupContext();
  const verifyAccount: any = useMutation(GeneralAPI.verifyAccount, {
    onError: (error: any) => {
      let errorMsg = "Unknown Error occured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
    },

    onSuccess: async (data) => {
      await handleDisplayMessages(data?.[0]?.MSG, MessageBox);
    },
  });

  const confirmation: any = useMutation(
    "doConfirmBenAccount",
    ConfirmationAPI.doConfirmBenAccount,
    {
      onSuccess: async (data) => {
        enqueueSnackbar(t("DataDeletedSuccessfully"), {
          variant: "success",
        });
        setisAddOpen(false);
        refetch();
        CloseMessageBox();
      },
      onError: (error: any) => {
        CloseMessageBox();
      },
    }
  );
  const handleOnFormButtonClick = (id, dependentFields) => {
    if (id === "Verify_ignoreField") {
      const flag =
        formMode === "new"
          ? dependentFields?.FLAG
          : dependentFields?.ACTIVE_FLAG;
      verifyAccount.mutate({
        A_ISNEWROW: formMode === "new" ? "Y" : "N",
        ENTERED_COMP_CD: authState?.companyID ?? "",
        ENTERED_BRANCH_CD: authState?.user?.branchCode ?? "",
        ACTIVE_FLAG: flag?.value ? "Y" : "N",
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: gridDataRef?.current?.BRANCH_CD || gridDataRef?.BRANCH_CD,
        ACCT_TYPE: gridDataRef?.current?.ACCT_TYPE || gridDataRef?.ACCT_TYPE,
        ACCT_CD: gridDataRef?.current?.ACCT_CD || gridDataRef?.ACCT_CD,
        A_BENF_IFSC: dependentFields?.TO_IFSCCODE?.value ?? "",
        A_BENF_ACCT: dependentFields?.TO_ACCT_NO?.value ?? "",
        DOC_CD: docCD,
      });
    }
  };

  const renderSaveButton = (handleSubmit, formMode, gridData) => {
    const showButton = formMode === "new" || gridData?.ACTIVE_FLAG === "Y";
    if (!showButton) return null;
    return (
      <GradientButton
        onClick={(event) => handleSubmit(event, "Save")}
        disabled={validateRtgsBenfryMutation?.isLoading}
        shortcut="alt"
        eventKey="s"
      >
        {t("Save")}
      </GradientButton>
    );
  };

  const handleDeleteClick = async () => {
    const buttonName = await MessageBox({
      messageTitle: "Confirmation",
      message: "AreyouSureyouwanttodeletethisrecord",
      buttonNames: ["Yes", "No"],
      loadingBtnName: ["Yes"],
      icon: "CONFIRM",
    });
    if (buttonName === "Yes") {
      confirmation.mutate({
        COMP_CD: gridData?.COMP_CD ?? "",
        BRANCH_CD: gridData?.BRANCH_CD ?? "",
        ACCT_TYPE: gridData?.ACCT_TYPE ?? "",
        ACCT_CD: gridData?.ACCT_CD ?? "",
        TRAN_CD: gridData?.TRAN_CD ?? "",
        CONFIRM: false,
        ALLOW_DELETE: gridData?.ALLOW_DELETE ?? "",
        DELETE_ROW: {
          TO_LEI_NO: gridData?.TO_LEI_NO ?? "",
          TO_EMAIL_ID: gridData?.TO_EMAIL_ID ?? "",
          REMARKS: gridData?.REMARKS ?? "",
          TO_CONTACT_NO: gridData?.TO_CONTACT_NO ?? "",
          TO_ADD1: gridData?.TO_ADD1 ?? "",
          TO_ACCT_NM: gridData?.TO_ACCT_NM ?? "",
          TO_ACCT_NO: gridData?.TO_ACCT_NO ?? "",
          TO_ACCT_TYPE: gridData?.TO_ACCT_TYPE ?? "",
          TO_IFSCCODE: gridData?.TO_IFSCCODE ?? "",
          ACCT_NM: gridData?.ACCT_NM ?? "",
        },
        _LABELS_MASTER: {
          TO_LEI_NO: "LEINo",
          TO_EMAIL_ID: "EmailID",
          REMARKS: "Remarks",
          TO_CONTACT_NO: "MobileNo",
          TO_ADD1: "Address",
          TO_ACCT_NM: "Account_Name",
          TO_ACCT_NO: "ACNumber",
          TO_ACCT_TYPE: "AcctType",
          TO_IFSCCODE: "IFSCCode",
          ACCT_NM: "AcctHolderName",
        },
      });
    }
  };

  const mutationError = useMemo(() => {
    return (
      <CommonMutationError
        errors={[validateRtgsBenfryMutation, confirmation, getAuditDml]}
      />
    );
  }, [
    validateRtgsBenfryMutation?.isError,
    confirmation?.isError,
    getAuditDml?.isError,
  ]);

  return (
    <>
      <Dialog
        open={true}
        PaperProps={{
          style: {
            width: "100%",
          },
        }}
        maxWidth="xl"
      >
        {mutationError}
        {getIfscBenAcDetail?.isLoading ? (
          <LoaderPaperComponent />
        ) : (
          <FormWrapper
            key={`BenfiDetailForm${retrieveDataRefresh}${retrieveData}`}
            metaData={
              extractMetaData(
                AuditBenfiDetailFormMetadata,
                formMode
              ) as MetaDataType
            }
            displayMode={formMode}
            onSubmitHandler={onSubmitHandler}
            initialValues={
              formMode === "edit"
                ? {
                    ...getIfscBenAcDetail?.data?.[0],
                    ...gridData,
                    INACTIVE: gridData?.ACTIVE_FLAG,
                    ACTIVE_FLAG: gridData?.ACTIVE_FLAG === "Y",
                  }
                : {
                    TO_IFSCCODE: retrieveData?.IFSC_CODE,
                  }
            }
            formStyle={{
              background: "white",
            }}
            formState={{
              MessageBox: MessageBox,
              retrieveData: retrieveData,
            }}
            setDataOnFieldChange={(action, payload) => {
              if (action === "F5") {
                setIfscAllList(true);
                setRetrieveData("");
              }
            }}
            onFormButtonClickHandel={handleOnFormButtonClick}
          >
            {({ isSubmitting, handleSubmit }) => (
              <>
                {formMode !== "new" && (
                  <GradientButton
                    disabled={confirmation.isLoading || isSubmitting}
                    onClick={handleDeleteClick}
                    shortcut="alt"
                    eventKey="d"
                  >
                    {t("Delete")}
                  </GradientButton>
                )}
                {renderSaveButton(handleSubmit, formMode, gridData)}
                <GradientButton
                  onClick={() => {
                    setisAddOpen(false);
                  }}
                  shortcut="alt"
                  eventKey="x"
                >
                  {t("Close")}
                </GradientButton>
              </>
            )}
          </FormWrapper>
        )}
      </Dialog>
      <>
        {ifscAllList ? (
          <IfscAllListSearch
            onClose={(flag, rowsData) => {
              setIfscAllList(false);
              if (flag === "action") {
                setRetrieveData(rowsData?.[0]?.data);
                setRetrieveDataRefresh((prev) => prev + 1);
              }
            }}
          />
        ) : null}
      </>
    </>
  );
};

export default BeneficiaryEntryFormModal;
