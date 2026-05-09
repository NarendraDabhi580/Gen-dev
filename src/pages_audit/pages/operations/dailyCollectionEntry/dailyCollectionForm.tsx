import { useContext, useCallback, useMemo } from "react";
import { t } from "i18next";
import {
  FormWrapper,
  MetaDataType,
  GradientButton,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { dailyCollectionFormMetaData } from "./dailyCollectionFormMetaData";
import { useCommonFunctions } from "../fix-deposit/function";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import { AuthContext } from "pages_audit/auth";
import { CircularProgress } from "@mui/material";
import { cloneDeep } from "lodash";

interface DailyCollectionFormProps {
  formData: any;
  onSubmitHandler?: (data: any, displayData: any, endSubmit: any) => void;
  onChangeAgent?: () => void;
  getGridDataMutation: any;
  onAccountValidated?: (payload: {
    BRANCH_CD: string;
    ACCT_TYPE: string;
    ACCT_CD: string;
  }) => void;
  onInstAmtBlur?: (value: any) => void;
  onSave?: () => void;
  isSaving: boolean;
  gridDataLength: number;
  formRef: any;
  isConfirmationMode?: boolean;
  onConfirm?: () => void;
  onReject?: () => void;
  onCloseDialog?: () => void;
  isConfirming?: boolean;
  confirmGridRowData?: any;
  rejectLoading?: boolean;
  hasPopulated?: boolean;
}

export const DailyCollectionForm = ({
  formData,
  onSubmitHandler,
  onChangeAgent,
  getGridDataMutation,
  onAccountValidated,
  onInstAmtBlur,
  onSave,
  isSaving,
  gridDataLength,
  formRef,
  isConfirmationMode = false,
  onConfirm,
  onReject,
  onCloseDialog,
  isConfirming = false,
  confirmGridRowData,
  rejectLoading,
  hasPopulated = false,
}: DailyCollectionFormProps) => {
  const { showMessageBox } = useCommonFunctions();
  let currentPath = useLocation().pathname;
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(currentPath, authState?.menulistdata);
  const { MessageBox } = usePopupContext();

  const handleFormButtonClick = useCallback(
    async (id: string) => {
      if (id === "POPULATE") {
        if (gridDataLength > 0) {
          const userChoice = await MessageBox({
            messageTitle: "Confirmation",
            message: "ExistingGridDataWillBeReplaced",
            buttonNames: ["Yes", "No"],
            icon: "CONFIRM",
          });

          if (userChoice !== "Yes") return;
        }

        getGridDataMutation?.mutate({
          COMP_CD: authState?.companyID ?? "",
          AGENT_CD: formData?.AGENT_ID ?? "",
        });
      }
    },
    [
      authState?.companyID,
      formData?.AGENT_ID,
      getGridDataMutation,
      MessageBox,
      gridDataLength,
    ]
  );

  // Form label transformation for confirmation mode
  const transformedMetaData = useMemo(() => {
    const cloned: any = cloneDeep(dailyCollectionFormMetaData);
    let label = utilFunction.getDynamicLabel(
      currentPath,
      authState?.menulistdata,
      true
    );
    const label2 = `${
      confirmGridRowData?.CONFIRMED === "Y"
        ? "Confirmed"
        : "Confirmation Pending"
    }\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0Entered By: ${
      confirmGridRowData?.ENTERED_BY || ""
    }${
      confirmGridRowData?.VERIFIED_BY
        ? `\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0Confirm By: ${confirmGridRowData?.VERIFIED_BY}`
        : ""
    }`;
    cloned.form.label = isConfirmationMode ? label2 ?? "" : label ?? "";
    return cloned;
  }, [
    isConfirmationMode,
    confirmGridRowData,
    currentPath,
    authState?.menulistdata,
  ]);

  return (
    <>
      <FormWrapper
        key={`dailyCollectionForm_${formData?.AGENT_ID}_${formData?.TRAN_DT}_${formData?.AMOUNT}`}
        metaData={transformedMetaData as MetaDataType}
        initialValues={formData}
        onSubmitHandler={onSubmitHandler ?? (() => {})}
        onFormButtonClickHandel={handleFormButtonClick}
        formState={{
          showMessageBox,
          docCD,
          onAccountValidated,
          onInstAmtBlur,
          MessageBox,
          AGENT_ID: formData?.AGENT_ID,
          isSaving,
          isPopulating: getGridDataMutation.isLoading,
          isConfirmationMode,
          hasPopulated,
          workingDate: authState?.workingDate ?? "",
          acctDtlReqPara: {
            ACCT_CD: {
              ACCT_TYPE: "ACCT_TYPE",
              BRANCH_CD: "BRANCH_CD",
              SCREEN_REF: docCD ?? "",
            },
          },
          CURRENCY_CD: formData?.CURRENCY_CD ?? "",
        }}
        ref={formRef}
        formStyle={{
          background: "white",
        }}
      >
        {isConfirmationMode ? (
          <>
            <GradientButton
              onClick={onConfirm}
              disabled={
                rejectLoading ||
                isConfirming ||
                confirmGridRowData?.ALLOW_CONFIRM !== "Y"
              }
              shortcut="alt"
              eventKey="c"
            >
              {t("Confirm")}
            </GradientButton>
            <GradientButton
              onClick={onReject}
              disabled={
                rejectLoading ||
                isConfirming ||
                confirmGridRowData?.ALLOW_REJECT !== "Y"
              }
              shortcut="alt"
              eventKey="r"
            >
              {t("Reject")}
            </GradientButton>
            <GradientButton
              onClick={onCloseDialog}
              disabled={rejectLoading || isConfirming}
              shortcut="alt"
              eventKey="x"
            >
              {t("Close")}
            </GradientButton>
          </>
        ) : !isConfirmationMode ? (
          <>
            <GradientButton
              disabled={
                !formData?.AGENT_ID || isSaving || getGridDataMutation.isLoading
              }
              onClick={onSave}
              endIcon={isSaving ? <CircularProgress size={20} /> : null}
              shortcut="alt"
              eventKey="s"
            >
              {t("Save")}
            </GradientButton>
            <GradientButton
              onClick={onChangeAgent}
              disabled={isSaving || getGridDataMutation.isLoading}
              shortcut="alt"
              eventKey="r"
            >
              {t("Retrieve")}
            </GradientButton>
          </>
        ) : null}
      </FormWrapper>
    </>
  );
};
