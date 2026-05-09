import React from "react";
import {
  FormWrapper,
  MetaDataType,
  extractMetaData,
  queryClient,
} from "@acuteinfo/common-base";
import { useCommonFunctions } from "../fix-deposit/function";
import { BeneficiaryAccountDetailFormMetaData } from "./metaData/beneficiaryAccountDetailFormMetaData";

const formatAmountToFixed = (value: any) => {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) {
    return value;
  }

  return numericValue.toFixed(2);
};

export const BeneficiaryDetailsSection = ({
  state,
  setState,
  onSubmitHandler,
  formData,
  myBenFormRef,
  beneficiaryDtlData,
  getIfscBankGridData,
  authState,
  MessageBox,
  setDisableBtn,
  setFocus,
  beneficiaryAmountPostValidationCalledRef,
}) => {
  const { showMessageBox } = useCommonFunctions();

  const cachedData = queryClient.getQueryData([
    "getIfscCodeList",
    authState?.companyID,
    authState?.user?.branchCode,
  ]);

  const initialValues = {
    ...beneficiaryDtlData,
    beneficiaryAcDetails: Array.isArray(
      beneficiaryDtlData?.beneficiaryAcDetails
    )
      ? beneficiaryDtlData.beneficiaryAcDetails?.map((item) => ({
          ...item,
          AMOUNT: formatAmountToFixed(item?.AMOUNT),
        }))
      : beneficiaryDtlData?.beneficiaryAcDetails,
  };

  return (
    <FormWrapper
      key={`BeneficiaryDetails${state?.formMode}${state?.beneficiaryDtlRefresh}`}
      metaData={
        extractMetaData(
          BeneficiaryAccountDetailFormMetaData,
          state?.formMode
        ) as MetaDataType
      }
      enableEnterToFocus={false}
      displayMode={state?.formMode}
      onSubmitHandler={onSubmitHandler}
      initialValues={initialValues}
      hideHeader
      formStyle={{
        background: "white",
      }}
      setDataOnFieldChange={(action, payload) => {
        if (action === "IFSC_CD") {
          setState((old) => ({ ...old, isIfscCode: payload }));
        }
        if (action === "BEN_AMOUNT_API_SUCCESS") {
          beneficiaryAmountPostValidationCalledRef.current = true;
        }
      }}
      onFormButtonClickHandel={(id) => {
        if (id === "ADDNEWROW") {
          let event: any = { preventDefault: () => {} };
          myBenFormRef?.current?.handleSubmit(event, "FINAL");
        } else if (id.endsWith(".BENEFICIARY")) {
          if (formData?.ACCT_CD?.length) {
            setState((old) => ({ ...old, isOpenAddBeneficiaryAc: true }));
          } else {
            MessageBox({
              messageTitle: "ValidationFailed",
              message: "PleaseEnterAcTypeForOrderingAcNo",
              icon: "ERROR",
            });
          }
        } else if (id.endsWith(".IFSC")) {
          if (state?.isIfscCode?.length) {
            setState((old) => ({ ...old, ifscGrid: true }));
            getIfscBankGridData.mutate({
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: authState?.user?.branchCode ?? "",
              IFSC_CODE: state?.isIfscCode ?? "",
            });
          }
        }
      }}
      ref={myBenFormRef}
      formState={{
        MessageBox,
        rtgsAcData: formData,
        isIfscCdData: cachedData,
        setDisableBtn,
        showMessageBox,
        myBenFormRef,
        setFocus,
      }}
    />
  );
};
