import { getIfscBankDetail, getIfscBenDetail } from "../api";
import * as API from "../api";
import { t } from "i18next";

let isBeneficiaryAccountLookupInProgress = false;

export const BeneficiaryAccountDetailFormMetaData: any = {
  form: {
    refID: 1667,
    name: "beneficiaryDtlFormMetaData",
    label: "Beneficiary Detail",
    resetFieldOnUmnount: false,
    validationRun: "onBlur",
    render: {
      ordering: "auto",
      renderType: "simple",

      gridConfig: {
        item: {
          xs: 12,
          sm: 6,
          md: 6,
        },
        container: {
          direction: "row",
          spacing: 0.5,
        },
      },
    },
    componentProps: {
      textField: {
        fullWidth: true,
      },
      select: {
        fullWidth: true,
      },
      datePicker: {
        fullWidth: true,
      },
      numberFormat: {
        fullWidth: true,
      },
      Divider: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: {
        componentType: "spacer",
      },
      name: "SPACER",
      GridProps: { xs: 12, sm: 12, md: 6, lg: 6, xl: 8 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "ORDERING_AMOUNT",
      label: "OrderingAmount",
      placeholder: "",
      isReadOnly: true,
      type: "text",
      textFieldStyle: {
        "& .MuiInputBase-root": {
          background: "var(--theme-color5)",
          color: "var(--theme-color2) !important",
        },
        "& .MuiInputBase-input": {
          background: "var(--theme-color5)",
          color: "var(--theme-color2) !important",
          "&.Mui-disabled": {
            color: "var(--theme-color2) !important",
            "-webkit-text-fill-color": "var(--theme-color2) !important",
          },
        },
      },

      GridProps: { xs: 12, sm: 6, md: 3, lg: 3, xl: 2 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "BENIFICIARY_AMOUNT",
      label: "TotalBenificiaryAmount",
      placeholder: "",
      isReadOnly: true,
      type: "text",
      validationRun: "onBlur",
      defaultValue: "0",
      textFieldStyle: {
        "& .MuiInputBase-root": {
          background: "var(--theme-color5)",
          color: "var(--theme-color2) !important",
        },
        "& .MuiInputBase-input": {
          background: "var(--theme-color5)",
          color: "var(--theme-color2) !important",
          "&.Mui-disabled": {
            color: "var(--theme-color2) !important",
            "-webkit-text-fill-color": "var(--theme-color2) !important",
          },
        },
      },

      dependentFields: ["beneficiaryAcDetails"],
      setValueOnDependentFieldsChange: (dependentFieldState) => {
        let accumulatedTakeoverLoanAmount = (
          Array.isArray(dependentFieldState?.["beneficiaryAcDetails"])
            ? dependentFieldState?.["beneficiaryAcDetails"]
            : []
        )
          ?.filter((obj) => obj != null && obj !== undefined)
          ?.reduce((accum, obj) => accum + Number(obj?.AMOUNT?.value || 0), 0);

        return accumulatedTakeoverLoanAmount;
      },
      GridProps: { xs: 12, sm: 6, md: 3, lg: 3, xl: 2 },
    },

    {
      render: {
        componentType: "hidden",
      },
      name: "TOTAL_AMOUNT",
      dependentFields: ["ORDERING_AMOUNT", "BENIFICIARY_AMOUNT"],
      setValueOnDependentFieldsChange: (dependentFields) => {
        let value =
          Number(dependentFields?.ORDERING_AMOUNT?.value) -
          Number(dependentFields?.BENIFICIARY_AMOUNT?.value);
        return value ?? "0";
      },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "TOT_CHRG_AMT",
      dependentFields: ["beneficiaryAcDetails"],
      setValueOnDependentFieldsChange: (dependentFieldState) => {
        let totalChargeAmt = (
          Array.isArray(dependentFieldState?.["beneficiaryAcDetails"])
            ? dependentFieldState?.["beneficiaryAcDetails"]
            : []
        )
          ?.filter((obj) => obj != null && obj !== undefined)
          ?.reduce(
            (accum, obj) => accum + Number(obj?.CHRG_AMT?.value || 0),
            0
          );
        return totalChargeAmt;
      },
    },

    {
      render: {
        componentType: "arrayField",
      },
      isRemoveButton: true,
      displayCountName: "Beneficiary A/C Detail",
      addRowFn: (data) => {
        const dataArray = Array.isArray(data?.beneficiaryAcDetails)
          ? data?.beneficiaryAcDetails
          : [];
        if (dataArray?.length > 0) {
          for (let i = 0; i < dataArray.length; i++) {
            const item = dataArray[i];
            if (!item.TO_ACCT_NO.trim()) {
              return {
                reason: t("PleaseEnterTheBeneficiaryAcNumber"),
              };
            }
            if (!item.AMOUNT.trim()) {
              return {
                reason: t("PleaseEnterCollateralAmt"),
              };
            }
          }

          return true;
        } else {
          return true;
        }
      },
      isScreenStyle: true,
      disagreeButtonName: "No",
      agreeButtonName: "Yes",
      errorTitle: "deleteTitle",
      name: "beneficiaryAcDetails",
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
      _fields: [
        {
          render: {
            componentType: "hidden",
          },
          name: "SR_CD",
        },
        {
          render: {
            componentType: "hidden",
          },
          name: "TRAN_CD",
        },
        {
          render: { componentType: "hidden" },
          name: "isOldRow",
        },
        {
          render: {
            componentType: "hidden",
          },
          name: "FILED_HIDDEN",
        },
        {
          render: {
            componentType: "autocomplete",
          },
          name: "TOACCTNO_ACUQID",
          label: "ACNo",
          required: true,
          defaultValue: "",
          isFieldFocused: true,
          enableVirtualized: true,
          schemaValidation: {
            type: "string",
            rules: [
              {
                name: "required",
                params: ["PleaseEnterTheBeneficiaryAcNumber"],
              },
            ],
          },
          placeholder: "EnterBeneficiaryAccountNumber",
          GridProps: { xs: 12, sm: 8, md: 5, lg: 3.5, xl: 3 },
          __EDIT__: {
            dependentFields: ["FILED_HIDDEN"],
            isReadOnly: (field, dependentField, formState) => {
              return Boolean(
                dependentField?.["beneficiaryAcDetails.FILED_HIDDEN"]?.value ===
                  "Y"
              );
            },
          },
          options: async (dependentValue, formState, _, authState) => {
            return API.getRtgsBenfDtlList({
              COMP_CD: authState?.companyID ?? "",
              WORKING_DATE: authState?.workingDate ?? "",
              BRANCH_CD:
                formState?.rtgsAcData?.PARA_BNFCRY === "Y" ||
                formState?.rtgsAcData?.PARA_BNFCRY === "D"
                  ? formState?.rtgsAcData?.BRANCH_CD ?? ""
                  : authState?.user?.branchCode ?? "",
              ACCT_TYPE:
                formState?.rtgsAcData?.PARA_BNFCRY === "Y"
                  ? formState?.rtgsAcData?.ACCT_TYPE ?? ""
                  : "",
              ACCT_CD:
                formState?.rtgsAcData?.PARA_BNFCRY === "Y"
                  ? formState?.rtgsAcData?.ACCT_CD.padStart(6, "0")?.padEnd(
                      20,
                      " "
                    ) ?? ""
                  : "",
              FLAG: formState?.rtgsAcData?.PARA_BNFCRY ?? "",
            });
          },
          _optionsKey: (_, formState, ___, authState) => {
            return [
              "getRtgsBenfDtlList",
              authState?.companyID,
              authState?.workingDate,
              formState?.rtgsAcData?.PARA_BNFCRY,
              formState?.rtgsAcData?.BRANCH_CD,
              authState?.user?.branchCode,
              formState?.rtgsAcData?.ACCT_TYPE,
              formState?.rtgsAcData?.ACCT_CD,
            ];
          },
          runPostValidationHookAlways: true,
          postValidationSetCrossFieldValues: async (
            field,
            formState,
            auth,
            dependentFieldsValues
          ) => {
            if (formState?.isSubmitting) return {};
            isBeneficiaryAccountLookupInProgress = true;
            formState?.setDisableBtn(true);

            try {
              if (
                field?.value &&
                field.optionData &&
                field.optionData.length > 0
              ) {
                let validateIFSC = await getIfscBenDetail({
                  IFSC_CODE: field.optionData[0].TO_IFSCCODE ?? "",
                  ENTRY_TYPE: formState?.rtgsAcData?.ENTRY_TYPE ?? "",
                  USERNAME: auth?.user?.id ?? "",
                  USERROLE: auth?.role ?? "",
                });
                if (validateIFSC?.[0]?.O_STATUS === "999") {
                  let buttonName = await formState.MessageBox({
                    messageTitle: validateIFSC?.[0]?.O_MSG_TITLE ?? "",
                    message: validateIFSC?.[0]?.O_MESSAGE ?? "",
                    buttonNames: ["Ok"],
                    icon: "ERROR",
                  });
                  if (buttonName === "Ok") {
                    return {
                      TO_ACCT_NO: {
                        value: "",
                      },
                      TOACCTNO_ACUQID: {
                        value: "",
                        isFieldFocused: true,
                      },
                      TO_ACCT_NM: { value: "" },
                      TO_ACCT_TYPE: {
                        value: "",
                      },
                      TO_ACCT_TYPE_DIS: {
                        value: "",
                      },
                      CONTACT_NO: {
                        value: "",
                      },
                      TO_EMAIL_ID: { value: "" },
                      TO_ADD1: { value: "" },
                      REMARKS: { value: "" },
                      TO_IFSCCODE: { value: "" },
                      BANK_NM: { value: "" },
                      BRANCH_NM: { value: "" },
                      CONTACT_DTL: { value: "" },
                      CENTRE_NM: { value: "" },
                      ADDR: { value: "" },
                      DISTRICT_NM: { value: "" },
                      STATE_NM: { value: "" },
                    };
                  }
                } else if (validateIFSC?.[0]?.O_STATUS === "0") {
                  if (field?.value && field?.optionData?.length > 0) {
                    await formState.MessageBox({
                      messageTitle: "VerificationStatus",
                      message: field?.optionData?.[0]?.BENF_STATUS ?? "",
                      icon: "WARNING",
                    });
                  }
                  let postData = await getIfscBankDetail({
                    AS_VALUE: field?.optionData[0].TO_IFSCCODE ?? "",
                    FLAG: "I",
                  });
                  return {
                    TO_ACCT_NO: {
                      value: field?.optionData?.[0]?.TO_ACCT_NO ?? "",
                    },
                    TO_ACCT_NM: { value: field.optionData[0].TO_ACCT_NM ?? "" },
                    TO_ACCT_TYPE: {
                      value: field.optionData[0].TO_ACCT_TYPE ?? "",
                    },
                    TO_ACCT_TYPE_DIS: {
                      value: field.optionData[0].TO_ACCT_TYPE_DIS ?? "",
                    },
                    CONTACT_NO: {
                      value: field.optionData[0].TO_CONTACT_NO ?? "",
                    },
                    TO_EMAIL_ID: {
                      value: field.optionData[0].TO_EMAIL_ID ?? "",
                    },
                    TO_ADD1: { value: field.optionData[0].TO_ADD1 ?? "" },
                    TO_IFSCCODE: { value: postData?.[0].IFSC_CODE ?? "" },
                    BANK_NM: { value: postData?.[0].BANK_NM ?? "" },
                    BRANCH_NM: { value: postData?.[0].BRANCH_NM ?? "" },
                    CONTACT_DTL: { value: postData?.[0].CONTACT_DTL ?? "" },
                    CENTRE_NM: { value: postData?.[0].CENTRE_NM ?? "" },
                    ADDR: { value: postData?.[0].ADD1 ?? "" },
                    DISTRICT_NM: { value: postData?.[0].DISTRICT_NM ?? "" },
                    STATE_NM: { value: postData?.[0].STATE_NM ?? "" },
                  };
                }
              } else if (!field?.value) {
                return {
                  TO_ACCT_NM: { value: "" },
                  TO_ACCT_NO: { value: "" },
                  TO_ACCT_TYPE: { value: "" },
                  TO_ACCT_TYPE_DIS: { value: "" },
                  CONTACT_NO: { value: "" },
                  TO_EMAIL_ID: { value: "" },
                  TO_ADD1: { value: "" },
                  TO_IFSCCODE: { value: "" },
                  BANK_NM: { value: "" },
                  BRANCH_NM: { value: "" },
                  CONTACT_DTL: { value: "" },
                  CENTRE_NM: { value: "" },
                  ADDR: { value: "" },
                  DISTRICT_NM: { value: "" },
                  STATE_NM: { value: "" },
                };
              }
            } catch (error: any) {
              const Msg = await formState.MessageBox({
                messageTitle: "Error",
                message: error?.error_msg ?? "Unknownerroroccured",
                icon: "ERROR",
                buttonNames: ["Ok"],
              });
              if (Msg === "Ok") {
                return {
                  TO_ACCT_NO: {
                    value: "",
                  },
                  TOACCTNO_ACUQID: { value: "", isFieldFocused: true },
                  TO_ACCT_NM: { value: "" },
                  TO_ACCT_TYPE: {
                    value: "",
                  },
                  TO_ACCT_TYPE_DIS: {
                    value: "",
                  },
                  CONTACT_NO: {
                    value: "",
                  },
                  TO_EMAIL_ID: { value: "" },
                  TO_ADD1: { value: "" },
                  REMARKS: { value: "" },
                  TO_IFSCCODE: { value: "" },
                  BANK_NM: { value: "" },
                  BRANCH_NM: { value: "" },
                  CONTACT_DTL: { value: "" },
                  CENTRE_NM: { value: "" },
                  ADDR: { value: "" },
                  DISTRICT_NM: { value: "" },
                  STATE_NM: { value: "" },
                };
              }
            } finally {
              isBeneficiaryAccountLookupInProgress = false;
              formState?.setDisableBtn(false);
            }
            return {};
          },
        },
        {
          render: {
            componentType: "hidden",
          },
          name: "TO_ACCT_NO",
        },
        {
          render: {
            componentType: "formbutton",
          },
          name: "BENEFICIARY",
          label: "Add",
          placeholder: "",
          ignoreInSubmit: true,
          iconStyle: {
            fontSize: "25px !important",
          },
          shouldExclude(_fieldData, _dependentFields, formState) {
            if (formState?.isIfscCdData?.[0]?.VISIBLE_BNFCRY_YN === "Y") {
              return false;
            } else {
              return true;
            }
          },
          __VIEW__: { render: { componentType: "hidden" } },
          GridProps: { xs: 1, sm: 4, md: 2, lg: 1, xl: 1 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "TO_ACCT_NM",
          label: "Name",
          type: "text",
          fullWidth: true,
          required: true,
          isReadOnly: true,
          GridProps: { xs: 12, sm: 7, md: 5, lg: 3, xl: 2.5 },
        },
        {
          render: {
            componentType: "hidden",
          },
          name: "TO_ACCT_TYPE",
        },

        {
          render: {
            componentType: "textField",
          },
          name: "TO_ACCT_TYPE_DIS",
          label: "AccountType",
          type: "text",
          fullWidth: true,
          required: true,
          isReadOnly: true,
          GridProps: { xs: 12, sm: 5, md: 3, lg: 2.5, xl: 1.3 },
        },

        {
          render: {
            componentType: "textField",
          },
          name: "CONTACT_NO",
          label: "MobileNo",
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: { xs: 12, sm: 3, md: 3, lg: 2, xl: 1.2 },
        },

        {
          render: {
            componentType: "textField",
          },
          name: "TO_EMAIL_ID",
          label: "EmailID",
          type: "text",
          fullWidth: true,
          required: true,
          isReadOnly: true,

          GridProps: { xs: 12, sm: 9, md: 6, lg: 3.5, xl: 3 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "TO_ADD1",
          preventSpecialChars: () => {
            return sessionStorage.getItem("specialChar") || "";
          },
          label: "Address",
          type: "text",
          fullWidth: true,
          isReadOnly: true,
          GridProps: { xs: 12, sm: 12, md: 6, lg: 4.5, xl: 3.4 },
        },
        {
          render: {
            componentType: "hidden",
          },
          name: "BENEF_REM_EDIT",
        },

        {
          render: {
            componentType: "textField",
          },
          name: "REMARKS",
          label: "Remarks",
          type: "text",
          fullWidth: true,
          placeholder: "EnterRemarks",
          dependentFields: ["BENEF_REM_EDIT"],
          isReadOnly(fieldData, dependentFieldsValues, formState) {
            if (dependentFieldsValues?.BENEF_REM_EDIT?.value === "Y") {
              return true;
            } else {
              return false;
            }
          },
          // validate: (columnValue, allField, flag) => {
          //   let regex = /^[a-zA-Z0-9 ]*$/;
          //   // special-character not allowed
          //   if (columnValue.value) {
          //     if (!regex.test(columnValue.value)) {
          //       return "PleaseEnterAlphanumericValue";
          //     }
          //   }
          //   return "";
          // },
          GridProps: { xs: 12, sm: 12, md: 6, lg: 4, xl: 3.4 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "REMITTANCE_INFO",
          label: "RemittanceInfo",
          type: "text",
          fullWidth: true,
          placeholder: "EnterTheRemittanceInfo",
          GridProps: { xs: 12, sm: 8, md: 8, lg: 9, xl: 3.2 },
          dependentFields: ["BENEF_REM_EDIT"],
          isReadOnly(fieldData, dependentFieldsValues, formState) {
            if (dependentFieldsValues?.BENEF_REM_EDIT?.value === "Y") {
              return true;
            } else {
              return false;
            }
          },
        },
        {
          render: {
            componentType: "amountField",
          },
          name: "AMOUNT",
          label: "Amount",
          placeholder: "",
          type: "text",
          required: true,
          schemaValidation: {
            type: "string",
            rules: [{ name: "required", params: ["PleaseEnterTheBenAmount"] }],
          },
          __EDIT__: {
            dependentFields: ["FILED_HIDDEN"],
            isReadOnly: (field, dependentField, formState) => {
              return Boolean(
                dependentField?.["beneficiaryAcDetails.FILED_HIDDEN"]?.value ===
                  "Y"
              );
            },
          },
          isReadOnly(fieldData, dependentFieldsValues, formState) {
            return isBeneficiaryAccountLookupInProgress;
          },
          FormatProps: {
            allowNegative: false,
          },
          AlwaysRunPostValidationSetCrossFieldValues: {
            alwaysRun: true,
            touchAndValidate: false,
          },
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            auth,
            dependentFieldsValues
          ) => {
            if (formState?.isSubmitting) return {};
            console.log(
              "Post validation called for AMOUNT field Amount",
              currentField,
              formState
            );

            formState?.setDisableBtn(true);
            if (currentField?.value) {
              let postData = await API.getRtgsAmountChargeValidation({
                COMP_CD: auth?.companyID ?? "",
                BRANCH_CD: formState?.rtgsAcData?.BRANCH_CD ?? "",
                ACCT_TYPE: formState?.rtgsAcData?.ACCT_TYPE ?? "",
                ACCT_CD: formState?.rtgsAcData?.ACCT_CD ?? "",
                DEF_TRAN_CD: formState?.rtgsAcData?.DEF_TRAN_CD ?? "",
                ENTRY_TYPE: formState?.rtgsAcData?.ENTRY_TYPE ?? "",
                AMOUNT: currentField.value ?? "",
                WORKING_DATE: auth?.workingDate ?? "",
                BASE_BRANCH_CD: auth?.user?.baseBranchCode ?? "",
                ENT_BRANCH: auth?.user?.branchCode ?? "",
                FLAG: "D",
              });

              let returnVal;
              for (const obj of postData?.[0]?.MSG ?? []) {
                const continueProcess = await formState?.showMessageBox(obj);
                if (!continueProcess) {
                  formState?.setDisableBtn(false);
                  break;
                }
                if (obj?.O_STATUS === "0") {
                  formState?.setDisableBtn(false);
                  returnVal = postData?.[0];
                }
              }
              let returnValues;
              if (returnVal) {
                returnValues = {
                  CHRG_AMT: {
                    value: returnVal?.CHRG_AMT ?? "",
                  },
                };
              } else {
                returnValues = {
                  AMOUNT: {
                    value: "",
                    isFieldFocused: true,
                  },
                  CHRG_AMT: {
                    value: "",
                  },
                };
              }
              if (returnVal) {
                formState?.setDataOnFieldChange("BEN_AMOUNT_API_SUCCESS", {
                  amount: currentField?.value ?? "",
                });
                formState?.setFocus(true);
                setTimeout(() => {
                  if (formState?.myBenFormRef?.current) {
                    formState.myBenFormRef.current
                      .getFieldData()
                      .then((fieldData) => {
                        const beneficiaryAmount = Number(
                          fieldData?.BENIFICIARY_AMOUNT ?? 0
                        );
                        const orderingAmount = Number(
                          fieldData?.ORDERING_AMOUNT ?? 0
                        );

                        if (beneficiaryAmount === orderingAmount) {
                          formState.myBenFormRef.current.handleSubmit(
                            {
                              preventDefault: () => {},
                            },
                            "AMOUNT_BLUR"
                          );
                        }
                      });
                  }
                }, 100);
                formState?.setDisableBtn(false);
              }
              return returnValues;
            }
          },
          GridProps: { xs: 12, sm: 4, md: 4, lg: 3, xl: 2 },
        },

        {
          render: {
            componentType: "hidden",
          },
          name: "CHRG_AMT",
        },

        {
          render: {
            componentType: "divider",
          },
          dividerText: "IFSC Bank Detail",
          name: "Address",
          label: "IFSCBankDetail",
          GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "TO_IFSCCODE",
          label: "IFSC",
          type: "text",
          fullWidth: true,
          required: true,
          isReadOnly: true,
          postValidationSetCrossFieldValues: async (
            field,
            formState,
            auth,
            dependentFieldsValues
          ) => {
            if (formState?.isSubmitting) return {};
            formState.setDataOnFieldChange("IFSC_CD", field?.value);
          },
          GridProps: { xs: 12, sm: 8, md: 3, lg: 2.5, xl: 2.2 },
        },
        {
          render: {
            componentType: "formbutton",
          },
          name: "IFSC",
          label: "IfscDetail",
          placeholder: "",
          iconStyle: {
            fontSize: "25px !important",
          },
          ignoreInSubmit: true,
          __VIEW__: { render: { componentType: "hidden" } },
          GridProps: { xs: 1.2, sm: 4, md: 2, lg: 1.2, xl: 1.5 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "BANK_NM",
          label: "Bank",
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: { xs: 12, sm: 6, md: 4, lg: 3.5, xl: 3.5 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "BRANCH_NM",
          label: "Branch",
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: { xs: 12, sm: 6, md: 3, lg: 3, xl: 3 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "CONTACT_DTL",
          label: "Contact",
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: { xs: 12, sm: 6, md: 3, lg: 1.8, xl: 1.8 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "CENTRE_NM",
          label: "Center",
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: { xs: 12, sm: 6, md: 3, lg: 2.5, xl: 2.5 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "ADDR",
          label: "Address",
          preventSpecialChars: () => {
            return sessionStorage.getItem("specialChar") || "";
          },
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: { xs: 12, sm: 12, md: 6, lg: 4.5, xl: 4.5 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "DISTRICT_NM",
          label: "District",
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: { xs: 12, sm: 6, md: 6, lg: 2.5, xl: 2.5 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "STATE_NM",
          label: "State",
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: { xs: 12, sm: 6, md: 6, lg: 2.5, xl: 2.5 },
        },
      ],
    },
  ],
};
