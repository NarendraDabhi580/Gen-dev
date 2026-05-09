import { format, isValid } from "date-fns";
import { GeneralAPI } from "registry/fns/functions";
import { getPMISCData, getAccLoanDtl } from "./api";
import { utilFunction, GridMetaDataType } from "@acuteinfo/common-base";
import { validateHOBranch } from "components/utilFunction/function";
import { de, is } from "date-fns/locale";
import Dependencies from "pages_audit/acct_Inquiry/dependencies";
import { string } from "yup";

export const LoanRecoveryFormMetadata = {
  form: {
    name: "loanRecoveryEntry",
    label: "",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 4,
          md: 4,
        },
        container: {
          direction: "row",
          spacing: 1,
        },
      },
    },
    componentProps: {
      textField: {
        fullWidth: true,
      },
      numberFormat: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: { componentType: "_accountNumber" },
      branchCodeMetadata: {
        name: "BRANCH_CD",
        runPostValidationHookAlways: true,
        isFieldFocused: true,
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          const isHOBranch = await validateHOBranch(
            currentField,
            formState?.MessageBox,
            authState
          );
          if (isHOBranch) {
            return {
              BRANCH_CD: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: false,
              },
            };
          }
          return {
            ACCT_NM: { value: "" },
            ACCT_TYPE: { value: "" },
            ACCT_CD: { value: "", ignoreUpdate: false },
          };
        },
        GridProps: { xs: 12, sm: 6, md: 4, lg: 2.5, xl: 2.5 },
      },
      accountTypeMetadata: {
        dependentFields: ["BRANCH_CD"],
        runPostValidationHookAlways: true,
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (currentField?.displayValue !== currentField?.value) {
            return {};
          }
          if (
            currentField?.value &&
            dependentFieldValues?.BRANCH_CD?.value?.length === 0
          ) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "Alert",
              message: "EnterAccountBranch",
              buttonNames: ["Ok"],
              icon: "WARNING",
            });

            if (buttonName === "Ok") {
              return {
                ACCT_TYPE: {
                  value: "",
                  isFieldFocused: false,
                  ignoreUpdate: true,
                },
                BRANCH_CD: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          } else {
            return {
              ACCT_CD: { value: "", ignoreUpdate: false },
              ACCT_NM: { value: "" },
            };
          }
        },
        GridProps: { xs: 12, sm: 6, md: 4, lg: 2.5, xl: 2.5 },
      },
      accountCodeMetadata: {
        autoComplete: "off",
        dependentFields: ["ACCT_TYPE", "BRANCH_CD", "PAYMENT_DT", "VALUE_DT"],
        runPostValidationHookAlways: true,
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (currentField?.displayValue === "") {
            return {};
          } else if (
            currentField.value &&
            dependentFieldValues?.ACCT_TYPE?.value?.length === 0
          ) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "Alert",
              message: "EnterAccountType",
              buttonNames: ["Ok"],
              icon: "WARNING",
            });
            if (buttonName === "Ok") {
              return {
                ACCT_CD: {
                  value: "",
                  isFieldFocused: false,
                  ignoreUpdate: false,
                },
                ACCT_TYPE: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          } else if (
            currentField?.value &&
            dependentFieldValues?.BRANCH_CD?.value &&
            dependentFieldValues?.ACCT_TYPE?.value
          ) {
            const reqParameters = {
              BRANCH_CD: dependentFieldValues?.BRANCH_CD?.value ?? "",
              COMP_CD: authState?.companyID ?? "",
              ACCT_TYPE: dependentFieldValues?.ACCT_TYPE?.value ?? "",
              ACCT_CD:
                utilFunction.getPadAccountNumber(
                  currentField?.value,
                  dependentFieldValues?.ACCT_TYPE?.optionData?.[0] ?? ""
                ) ?? "",
              SCREEN_REF: formState?.docCD ?? "",
            };
            formState?.handleButtonDisable(true);
            const postData = await GeneralAPI.getAccNoValidation(reqParameters);
            let btn99, returnVal, loanData, OD_PRIN_AMT, OS_INT_AMT, CHRG_AMT;
            const getButtonName = async (obj) => {
              let btnName = await formState.MessageBox(obj);
              return { btnName, obj };
            };
            for (let i = 0; i < postData?.MSG?.length; i++) {
              if (postData?.MSG?.[i]?.O_STATUS === "999") {
                formState?.handleButtonDisable(false);
                await getButtonName({
                  messageTitle: postData?.MSG?.[i]?.O_MSG_TITLE
                    ? postData?.MSG?.[i]?.O_MSG_TITLE
                    : "ValidationFailed",
                  message: postData?.MSG?.[i]?.O_MESSAGE,
                  icon: "ERROR",
                });
                returnVal = "";
              } else if (postData?.MSG?.[i]?.O_STATUS === "9") {
                formState?.handleButtonDisable(false);
                if (btn99 !== "No") {
                  await getButtonName({
                    messageTitle: postData?.MSG?.[i]?.O_MSG_TITLE
                      ? postData?.MSG?.[i]?.O_MSG_TITLE
                      : "Alert",
                    message: postData?.MSG?.[i]?.O_MESSAGE,
                    icon: "WARNING",
                  });
                }
                returnVal = postData;
              } else if (postData?.MSG?.[i]?.O_STATUS === "99") {
                formState?.handleButtonDisable(false);
                const { btnName } = await getButtonName({
                  messageTitle: postData?.MSG?.[i]?.O_MSG_TITLE
                    ? postData?.MSG?.[i]?.O_MSG_TITLE
                    : "Confirmation",
                  message: postData?.MSG?.[i]?.O_MESSAGE,
                  buttonNames: ["Yes", "No"],
                  icon: "CONFIRM",
                });

                btn99 = btnName;
                if (btnName === "No") {
                  returnVal = "";
                }
              } else if (postData?.MSG?.[i]?.O_STATUS === "0") {
                formState?.handleButtonDisable(false);

                if (Number(postData?.LIMIT_AMT ?? 0) === 0) {
                  await getButtonName({
                    messageTitle: "ValidationFailed",
                    message: "NoDisbursementFoundforthisCustomer",
                    icon: "ERROR",
                  });
                  btn99 = "No";
                  returnVal = "";
                }

                if (btn99 !== "No") {
                  returnVal = postData;
                  const reqParameters = {
                    COMP_CD: authState?.companyID ?? "",
                    BRANCH_CD: dependentFieldValues?.BRANCH_CD?.value ?? "",
                    ACCT_TYPE: dependentFieldValues?.ACCT_TYPE?.value ?? "",
                    ACCT_CD:
                      utilFunction.getPadAccountNumber(
                        currentField?.value,
                        dependentFieldValues?.ACCT_TYPE?.optionData?.[0] ?? ""
                      ) ?? "",
                    A_ASON_DT: authState?.workingDate ?? "",
                    A_VALUE_DT: authState?.workingDate ?? "",
                  };
                  const acctLoanData = await getAccLoanDtl(reqParameters);
                  loanData = acctLoanData;
                  if (Number(loanData?.OS_PRIN_AMT ?? 0) > 0) {
                    OD_PRIN_AMT = loanData?.OS_PRIN_AMT;
                  }
                  if (Number(loanData?.OS_INT_AMT ?? 0) > 0) {
                    console.log(loanData?.OS_INT_AMT);

                    OS_INT_AMT = loanData?.OS_INT_AMT;
                  }
                  if (Number(loanData?.CHRG_AMT ?? 0) > 0) {
                    CHRG_AMT = loanData?.CHRG_AMT;
                  }
                } else {
                  returnVal = "";
                }
              }
            }
            btn99 = 0;

            return {
              ACCT_CD:
                returnVal !== ""
                  ? {
                      value: utilFunction.getPadAccountNumber(
                        currentField?.value,
                        dependentFieldValues?.ACCT_TYPE?.optionData?.[0]
                      ),
                      ignoreUpdate: true,
                      isFieldFocused: false,
                    }
                  : {
                      value: "",
                      isFieldFocused: true,
                      ignoreUpdate: false,
                    },
              ACCT_NM: {
                value: returnVal?.ACCT_NM ?? "",
                ignoreUpdate: true,
              },
              OS_PRIN_AMT: { value: loanData?.OS_PRIN_AMT ?? "" },
              OS_INT_AMT: { value: loanData?.OS_INT_AMT ?? "" },
              CHRG_AMT: { value: loanData?.CHRG_AMT ?? "" },

              REPAY_PRIN_AMT: {
                value: OD_PRIN_AMT ?? "",
                ignoreUpdate: true,
              },
              REPAY_INT_AMT: {
                value: OS_INT_AMT ?? "",
                ignoreUpdate: true,
              },
              REPAY_CHARGE_AMT: {
                value: CHRG_AMT ?? "",
                ignoreUpdate: true,
              },
              OS_BALANCE: { value: loanData?.OS_BALANCE ?? "" },
              LAST_INST_DT: { value: loanData?.LAST_INST_DT ?? "" },
              LST_PAY_DT: { value: loanData?.LST_PAY_DT ?? "" },
              VALUE_DT: { value: loanData?.LST_PAY_DT ?? "" },
              INT_RATE: { value: loanData?.INT_RATE ?? "" },
              PENAL_RATE: { value: loanData?.PENAL_RATE ?? "" },
              INST_NO: { value: loanData?.INST_NO ?? "" },
              DISB_AMT: { value: loanData?.DISB_AMT ?? "" },
              DISBURSEMENT_DT: { value: loanData?.DISBURSEMENT_DT ?? "" },
              INST_RS: { value: loanData?.EMI_AMT ?? "" },
              // PENAL_AMT: { value: loanData?.PENAL_AMT ?? "" },
              // PDD_DAYS: { value: loanData?.PDD_DAYS ?? "" },
              // PENAL_DAYS: { value: loanData?.PENAL_DAYS ?? "" },
              GUARANTEE: { value: loanData?.GUARANTEE ?? "" },
              // TOTAL_DUE: { value: loanData?.TOTAL_DUE ?? "" },
              RECOVERY_AMT: {
                value: "",
                ignoreUpdate: true,
                isFieldFocused: false,
              },
            };
          } else if (!currentField?.value) {
            formState?.handleButtonDisable(false);
            return {
              ACCT_NM: { value: "", isFieldFocused: false },
            };
          }
          return {};
        },
        fullWidth: true,
        GridProps: { xs: 12, sm: 6, md: 4, lg: 2.5, xl: 2.5 },
      },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "scheduleDTL",
      label: "GetRapaymentSchedule",
      placeholder: "",
      type: "text",
      dependentFields: ["BRANCH_CD", "ACCT_TYPE", "ACCT_CD"],
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      __VIEW__: { shouldExclude: true },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_NM",
      label: "AccountName",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 4.5, lg: 4.5, xl: 4.5 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "GUARANTEE",
      label: "Warranty",
      type: "text",
      isReadOnly: true,
      GridProps: { xs: 6, sm: 4, md: 3, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "DISB_AMT",
      label: "InitialAmount",
      type: "text",
      isReadOnly: true,
      autoComplete: "off",
      dependentFields: ["ACCT_TYPE"],
      StartAdornment: (dependentFields) => {
        return dependentFields?.ACCT_TYPE?.optionData?.[0]?.CURRENCY_CD ?? "";
      },
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "rateOfInt",
      },
      name: "PENAL_RATE",
      label: "DelinquencyRate",
      type: "text",
      isReadOnly: true,
      autoComplete: "off",
      GridProps: { xs: 2, sm: 2, md: 1, lg: 1, xl: 1 },
    },
    {
      render: {
        componentType: "rateOfInt",
      },
      name: "INT_RATE",
      label: "InterestRate",
      type: "text",
      isReadOnly: true,
      GridProps: { xs: 2, sm: 2, md: 1, lg: 1, xl: 1 },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "INST_NO",
      label: "Months",
      isReadOnly: true,
      fullWidth: true,
      GridProps: { xs: 4, sm: 4, md: 1, lg: 1, xl: 0.7 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "DISBURSEMENT_DT",
      label: "StartDate",
      format: "dd/MM/yyyy",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 4, md: 2.5, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "INST_RS",
      label: "InstallmentAmount",
      type: "text",
      isReadOnly: true,
      dependentFields: ["ACCT_TYPE"],
      StartAdornment: (dependentFields) => {
        return dependentFields?.ACCT_TYPE?.optionData?.[0]?.CURRENCY_CD ?? "";
      },
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "OS_BALANCE",
      label: "CurrentCapitalBalance",
      type: "text",
      isReadOnly: true,
      dependentFields: ["ACCT_TYPE"],
      StartAdornment: (dependentFields) => {
        return dependentFields?.ACCT_TYPE?.optionData?.[0]?.CURRENCY_CD ?? "";
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: true,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
        isAllowed: (values) => {
          if (values?.value?.length > 15) {
            return false;
          }
          return true;
        },
      },
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "divider",
        sequence: 20,
      },
      name: "paymentinformation",
      label: "PaymentInformation",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "PAYMENT_DT",
      label: "InstalmentDueDate",
      format: "dd/MM/yyyy",
      placeholder: "",
      type: "text",
      dependentFields: [
        "BRANCH_CD",
        "ACCT_TYPE",
        "ACCT_CD",
        "DISBURSEMENT_DT",
        "VALUE_DT",
      ],
      GridProps: { xs: 6, sm: 3, md: 2.5, lg: 2, xl: 2 },
      // required: true,
      // schemaValidation: {
      //   type: "string",
      //   rules: [{ name: "required", params: ["ThisFieldisrequired"] }],
      // },
      validationRun: "onChange",
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        // if (
        //   new Date(currentField?.value) <
        //   new Date(dependentFieldValues?.DISBURSEMENT_DT?.value)
        // ) {
        //   let buttonName = await formState?.MessageBox({
        //     messageTitle: "ValidationFailed",
        //     message: "PaymentDueDateShouldbegreaterthanStartDate",
        //     buttonNames: ["Ok"],
        //     icon: "ERROR",
        //   });

        //   if (buttonName === "Ok") {
        //     return {
        //       PAYMENT_DT: {
        //         value: "",
        //       },
        //     };
        //   }
        // }

        let loanData, OD_PRIN_AMT, OS_INT_AMT, CHRG_AMT;
        console.log(currentField?.value);
        const reqParameters = {
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: dependentFieldValues?.BRANCH_CD?.value ?? "",
          ACCT_TYPE: dependentFieldValues?.ACCT_TYPE?.value ?? "",
          ACCT_CD: dependentFieldValues?.ACCT_CD?.value ?? "",
          A_ASON_DT: currentField?.value ?? "",
          A_VALUE_DT: dependentFieldValues?.VALUE_DT?.value ?? "",
        };
        const acctLoanData = await getAccLoanDtl(reqParameters);
        loanData = acctLoanData;
        if (Number(loanData?.OS_PRIN_AMT ?? 0) > 0) {
          OD_PRIN_AMT = loanData?.OS_PRIN_AMT;
        }
        if (Number(loanData?.OS_INT_AMT ?? 0) > 0) {
          OS_INT_AMT = loanData?.OS_INT_AMT;
        }
        if (Number(loanData?.CHRG_AMT ?? 0) > 0) {
          CHRG_AMT = loanData?.CHRG_AMT;
        }

        return {
          OS_PRIN_AMT: { value: loanData?.OS_PRIN_AMT ?? "" },
          OS_INT_AMT: { value: loanData?.OS_INT_AMT ?? "" },
          CHRG_AMT: { value: loanData?.CHRG_AMT ?? "" },
          REPAY_PRIN_AMT: {
            value: OD_PRIN_AMT ?? "",
            ignoreUpdate: true,
          },
          REPAY_INT_AMT: {
            value: OS_INT_AMT ?? "",
            ignoreUpdate: true,
          },
          REPAY_CHARGE_AMT: {
            value: CHRG_AMT ?? "",
            ignoreUpdate: true,
          },
          OS_BALANCE: { value: loanData?.OS_BALANCE ?? "" },
          LAST_INST_DT: { value: loanData?.LAST_INST_DT ?? "" },
          LST_PAY_DT: { value: loanData?.LST_PAY_DT ?? "" },
          VALUE_DT: { value: loanData?.LST_PAY_DT ?? "" },
          INT_RATE: { value: loanData?.INT_RATE ?? "" },
          PENAL_RATE: { value: loanData?.PENAL_RATE ?? "" },
          INST_NO: { value: loanData?.INST_NO ?? "" },
          DISB_AMT: { value: loanData?.DISB_AMT ?? "" },
          DISBURSEMENT_DT: { value: loanData?.DISBURSEMENT_DT ?? "" },
          INST_RS: { value: loanData?.EMI_AMT ?? "" },
          // PENAL_AMT: { value: loanData?.PENAL_AMT ?? "" },
          // PDD_DAYS: { value: loanData?.PDD_DAYS ?? "" },
          // PENAL_DAYS: { value: loanData?.PENAL_DAYS ?? "" },
          GUARANTEE: { value: loanData?.GUARANTEE ?? "" },
          // TOTAL_DUE: { value: loanData?.TOTAL_DUE ?? "" },
          PAYMENT_TYPE: {
            value: "",
            isFieldFocused: false,
            ignoreUpdate: true,
          },
          RECOVERY_AMT: {
            value: "",
            isFieldFocused: false,
            ignoreUpdate: true,
          },
        };
      },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "PAYMENT_TYPE",
      label: "PaymentType",
      sequence: 8,
      placeholder: "Enter Payment Type",
      type: "text",
      options: () => getPMISCData("PAYMENT_TYPE"),
      _optionsKey: "paymenttype",
      // disableCaching: true,
      dependentFields: [
        "OS_PRIN_AMT",
        "PENAL_DAYS",
        "REPAY_PRIN_AMT",
        "OS_INT_AMT",
        "CHRG_AMT",
      ],
      GridProps: {
        xs: 6,
        sm: 6,
        md: 3,
        lg: 3,
        xl: 3,
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ThisFieldisrequired"] }],
      },
      validationRun: "onChange",
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (currentField?.value === "A") {
          if (
            Number(dependentFieldValues?.OS_PRIN_AMT?.value ?? 0) > 0 ||
            Number(dependentFieldValues?.PENAL_DAYS?.value ?? 0) > 0
          ) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "NotEligibleForthisPaymentType",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            if (buttonName === "Ok") {
              return {
                PAYMENT_TYPE: {
                  value: "",
                },
              };
            }
          }
        } else if (currentField?.value === "L") {
          if (Number(dependentFieldValues?.PENAL_DAYS?.value ?? 0) === 0) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "NotEligibleForthisPaymentType",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            if (buttonName === "Ok") {
              return {
                PAYMENT_TYPE: {
                  value: "",
                },
              };
            }
          }
          return {
            REPAY_PRIN_AMT: {
              value: "0.00",
              ignoreUpdate: true,
            },
            REPAY_INT_AMT: {
              value: "0.00",
              ignoreUpdate: true,
            },
            REPAY_CHARGE_AMT: {
              value: "0.00",
              ignoreUpdate: true,
            },
          };
        } else if (currentField?.value === "N") {
          if (
            Number(dependentFieldValues?.OS_PRIN_AMT?.value ?? 0) === 0 &&
            Number(dependentFieldValues?.PENAL_DAYS?.value ?? 0) === 0
          ) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "NotEligibleForthisPaymentType",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            if (buttonName === "Ok") {
              return {
                PAYMENT_TYPE: {
                  value: "",
                },
              };
            }
          }
          if (Number(dependentFieldValues?.OS_PRIN_AMT?.value ?? 0) > 0) {
            return {
              REPAY_PRIN_AMT: {
                value: dependentFieldValues?.OS_PRIN_AMT?.value ?? "",
              },
            };
          }
          return {
            REPAY_INT_AMT: {
              value: dependentFieldValues?.OS_INT_AMT?.value ?? "",
            },
            REPAY_CHARGE_AMT: {
              value: dependentFieldValues?.CHRG_AMT?.value ?? "",
            },
          };
        } else {
          return {
            REPAY_PRIN_AMT: { value: "", isReadOnly: true },
          };
        }
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "LAST_INST_DT",
      label: "DateofLastCapital",
      isReadOnly: true,
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "LST_PAY_DT",
      label: "DateofLastPayment",
      isReadOnly: true,
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "PDD_DAYS",
      label: "PDDDays",
      isReadOnly: true,
      GridProps: {
        xs: 1.5,
        sm: 1.5,
        md: 1,
        lg: 1,
        xl: 1,
      },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "PENAL_DAYS",
      label: "PenalDays",
      isReadOnly: true,
      textFieldStyle: {
        "& .MuiInputBase-input": {
          color: "rgb(255, 0, 0) !important",
          "-webkit-text-fill-color": "rgb(255, 0, 0) !important",
        },
      },
      GridProps: {
        xs: 1.5,
        sm: 1.5,
        md: 1,
        lg: 1,
        xl: 1,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "OS_PRIN_AMT",
      label: "CapitalAsOfToday",
      type: "text",
      isReadOnly: true,
      dependentFields: ["ACCT_TYPE", "PAYMENT_TYPE"],
      StartAdornment: (dependentFields) => {
        return dependentFields?.ACCT_TYPE?.optionData?.[0]?.CURRENCY_CD ?? "";
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: true,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
        isAllowed: (values) => {
          if (values?.value?.length > 15) {
            return false;
          }
          return true;
        },
      },
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (dependentFieldsValues?.PAYMENT_TYPE?.value === "C") {
          return true;
        }
        return false;
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "OS_INT_AMT",
      label: "Interest",
      type: "text",
      isReadOnly: true,
      dependentFields: ["ACCT_TYPE"],
      StartAdornment: (dependentFields) => {
        return dependentFields?.ACCT_TYPE?.optionData?.[0]?.CURRENCY_CD ?? "";
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: true,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
        isAllowed: (values) => {
          if (values?.value?.length > 15) {
            return false;
          }
          return true;
        },
      },
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "CHRG_AMT",
      label: "Charges",
      type: "text",
      dependentFields: ["ACCT_TYPE"],
      StartAdornment: (dependentFields) => {
        return dependentFields?.ACCT_TYPE?.optionData?.[0]?.CURRENCY_CD ?? "";
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: true,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
        isAllowed: (values) => {
          if (values?.value?.length > 15) {
            return false;
          }
          return true;
        },
      },
      isReadOnly: true,
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "TOTAL_DUE",
      label: "TotalDue",
      type: "text",
      dependentFields: ["ACCT_TYPE"],
      StartAdornment: (dependentFields) => {
        return dependentFields?.ACCT_TYPE?.optionData?.[0]?.CURRENCY_CD ?? "";
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: true,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
        isAllowed: (values) => {
          if (values?.value?.length > 15) {
            return false;
          }
          return true;
        },
      },
      isReadOnly: true,
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "spacer" },
      name: "SPACER1_ignoreField",
      GridProps: {
        xs: 12,
        sm: 12,
        md: 12,
        lg: 12,
        xl: 12,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "REPAY_PRIN_AMT",
      label: "RepayCapitalAmount",
      type: "text",
      maxLength: 15,
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
        isAllowed: (values) => {
          if (values?.value?.length > 15) {
            return false;
          }
          return true;
        },
      },
      dependentFields: [
        "REPAY_INT_AMT",
        "REPAY_CHARGE_AMT",
        "PENAL_AMT",
        "OS_PRIN_AMT",
        "ACCT_TYPE",
        "PAYMENT_TYPE",
        "OS_BALANCE",
      ],
      StartAdornment: (dependentFields) => {
        return dependentFields?.ACCT_TYPE?.optionData?.[0]?.CURRENCY_CD ?? "";
      },
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (
          Math.abs(Number(dependentFieldValues?.OS_BALANCE?.value ?? 0)) <
          Number(currentField?.value)
        ) {
          let buttonName = await formState?.MessageBox({
            messageTitle: "ValidationFailed",
            message:
              "RepayCapitalAmountShouldbeLessThanorEqualToCapitalAsOfToday",
            buttonNames: ["Ok"],
            icon: "ERROR",
          });

          if (buttonName === "Ok") {
            return {
              REPAY_PRIN_AMT: {
                value: "",
                isFieldFocused: true,
                // ignoreUpdate: true,
              },
            };
          }
        }
        //  else {
        // return Calculation(currentField, dependentFieldValues);
        // }
      },
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (
          dependentFieldsValues?.PAYMENT_TYPE?.value === "L" ||
          dependentFieldsValues?.PAYMENT_TYPE?.value === "C"
        ) {
          return true;
        }
        return false;
      },
    },

    {
      render: {
        componentType: "amountField",
      },
      name: "REPAY_INT_AMT",
      label: "RepayInterestAmount",
      type: "text",
      maxLength: 15,
      autoComplete: "off",
      dependentFields: [
        "REPAY_PRIN_AMT",
        "REPAY_CHARGE_AMT",
        "PENAL_AMT",
        "OS_INT_AMT",
        "ACCT_TYPE",
        "PAYMENT_TYPE",
      ],
      StartAdornment: (dependentFields) => {
        return dependentFields?.ACCT_TYPE?.optionData?.[0]?.CURRENCY_CD ?? "";
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
        isAllowed: (values) => {
          if (values?.value?.length > 15) {
            return false;
          }
          return true;
        },
      },
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
      },
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (
          dependentFieldsValues?.PAYMENT_TYPE?.value === "L" ||
          dependentFieldsValues?.PAYMENT_TYPE?.value === "A"
        ) {
          return true;
        }
        return false;
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "REPAY_CHARGE_AMT",
      label: "RepayChargeAmount",
      type: "text",
      maxLength: 15,
      dependentFields: [
        "REPAY_PRIN_AMT",
        "REPAY_INT_AMT",
        "PENAL_AMT",
        "CHRG_AMT",
        "ACCT_TYPE",
        "PAYMENT_TYPE",
      ],
      StartAdornment: (dependentFields) => {
        return dependentFields?.ACCT_TYPE?.optionData?.[0]?.CURRENCY_CD ?? "";
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
        isAllowed: (values) => {
          if (values?.value?.length > 15) {
            return false;
          }
          if (values.floatValue === 0) {
            return false;
          }
          return true;
        },
      },
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
      },
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (
          dependentFieldsValues?.PAYMENT_TYPE?.value === "L" ||
          dependentFieldsValues?.PAYMENT_TYPE?.value === "A"
        ) {
          return true;
        }
        return false;
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "PENAL_AMT",
      label: "PenalAmount",
      type: "text",
      maxLength: 15,
      isReadOnly: true,
      autoComplete: "off",
      dependentFields: ["ACCT_TYPE", "PENAL_DAYS", "PAYMENT_TYPE"],
      StartAdornment: (dependentFields) => {
        return dependentFields?.ACCT_TYPE?.optionData?.[0]?.CURRENCY_CD ?? "";
      },
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (
          !dependentFieldsValues?.PENAL_DAYS?.value ||
          dependentFieldsValues?.PENAL_DAYS?.value === "0"
        ) {
          return true;
        }
        return false;
      },
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "divider",
        sequence: 20,
      },
      name: "receivingpayment",
      label: "ReceivingPayment",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "VALUE_DT",
      label: "PaymentDate",
      GridProps: { xs: 12, sm: 4, md: 2.5, lg: 2.4, xl: 2.5 },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ThisFieldisrequired"] }],
      },
      // validationRun: "onChange",
      dependentFields: [
        "LST_PAY_DT",
        "BRANCH_CD",
        "ACCT_TYPE",
        "ACCT_CD",
        "PAYMENT_DT",
      ],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (
          new Date(currentField?.value) <
          new Date(dependentFieldValues?.LST_PAY_DT?.value)
        ) {
          let buttonName = await formState?.MessageBox({
            messageTitle: "ValidationFailed",
            message: "PaymentDateShouldbegreaterthandateoflastpaymentdate",
            buttonNames: ["Ok"],
            icon: "ERROR",
          });

          if (buttonName === "Ok") {
            return {
              VALUE_DT: {
                value: dependentFieldValues?.LST_PAY_DT?.value,
              },
            };
          }
        }
        let loanData, OD_PRIN_AMT, OS_INT_AMT, CHRG_AMT;
        const reqParameters = {
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: dependentFieldValues?.BRANCH_CD?.value ?? "",
          ACCT_TYPE: dependentFieldValues?.ACCT_TYPE?.value ?? "",
          ACCT_CD: dependentFieldValues?.ACCT_CD?.value ?? "",
          A_ASON_DT: dependentFieldValues?.PAYMENT_DT?.value ?? "",
          A_VALUE_DT: currentField?.value ?? "",
        };
        const acctLoanData = await getAccLoanDtl(reqParameters);
        loanData = acctLoanData;
        // if (Number(loanData?.OS_PRIN_AMT ?? 0) > 0) {
        //   OD_PRIN_AMT = loanData?.OS_PRIN_AMT;
        // }
        // if (Number(loanData?.OS_INT_AMT ?? 0) > 0) {
        //   OS_INT_AMT = loanData?.OS_INT_AMT;
        // }
        // if (Number(loanData?.CHRG_AMT ?? 0) > 0) {
        //   CHRG_AMT = loanData?.CHRG_AMT;
        // }

        return {
          PENAL_AMT: { value: loanData?.PENAL_AMT ?? "" },
          PDD_DAYS: { value: loanData?.PDD_DAYS ?? "" },
          PENAL_DAYS: { value: loanData?.PENAL_DAYS ?? "" },
          TOTAL_DUE: { value: loanData?.TOTAL_DUE ?? "" },
          PAYMENT_TYPE: {
            value: "",
            isFieldFocused: false,
            ignoreUpdate: true,
          },
          RECOVERY_AMT: {
            value: "",
            isFieldFocused: false,
            ignoreUpdate: true,
          },
        };
      },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "TYPE_CD",
      label: "MethodOfPayment",
      sequence: 8,
      placeholder: "EnterMethodOfPayment",
      type: "text",
      options: () => getPMISCData("PAY_METHOD"),
      _optionsKey: "getPMISCtypecode",
      disableCaching: true,
      GridProps: {
        xs: 3,
        sm: 3,
        md: 2,
        lg: 2,
        xl: 2,
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ThisFieldisrequired"] }],
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "CMP_AMT",
      label: "AmountToPay",
      type: "text",
      maxLength: 15,
      isReadOnly: true,
      autoComplete: "off",
      dependentFields: [
        "ACCT_TYPE",
        "REPAY_PRIN_AMT",
        "REPAY_INT_AMT",
        "REPAY_CHARGE_AMT",
        "PENAL_AMT",
        "PAYMENT_TYPE",
        "OS_BALANCE",
        "OS_PRIN_AMT",
      ],
      StartAdornment: (dependentFields) => {
        return dependentFields?.ACCT_TYPE?.optionData?.[0]?.CURRENCY_CD ?? "";
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        // allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
        isAllowed: (values) => {
          if (values?.value?.length > 15) {
            return false;
          }
          return true;
        },
      },
      setValueOnDependentFieldsChange: (dependentFields) => {
        let le_total_amt = 0.0;
        if (dependentFields["PAYMENT_TYPE"]?.value === "C") {
          le_total_amt =
            Math.abs(Number(dependentFields["OS_BALANCE"]?.value ?? 0)) +
            Number(dependentFields["REPAY_INT_AMT"]?.value ?? 0) +
            Number(dependentFields["REPAY_CHARGE_AMT"]?.value ?? 0) +
            Number(dependentFields["PENAL_AMT"]?.value ?? 0);
        } else {
          le_total_amt =
            Number(dependentFields["REPAY_PRIN_AMT"]?.value ?? 0) +
            Number(dependentFields["REPAY_INT_AMT"]?.value ?? 0) +
            Number(dependentFields["REPAY_CHARGE_AMT"]?.value ?? 0) +
            Number(dependentFields["PENAL_AMT"]?.value ?? 0);
        }

        return `${le_total_amt}`;
      },
      GridProps: { xs: 12, sm: 4, md: 2.5, lg: 2.25, xl: 2.25 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "RECOVERY_AMT",
      label: "PaidByCustomer",
      type: "text",
      maxLength: 15,
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
        isAllowed: (values) => {
          if (values?.value?.length > 15) {
            return false;
          }
          return true;
        },
      },
      required: true,
      dependentFields: ["CMP_AMT", "ACCT_TYPE"],
      StartAdornment: (dependentFields) => {
        return dependentFields?.ACCT_TYPE?.optionData?.[0]?.CURRENCY_CD ?? "";
      },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        const parseNumber = (val) => {
          if (val == null) return 0;
          // Trim string and parse float, then round to 2 decimals
          return Number(parseFloat(val.toString().trim()).toFixed(2));
        };

        const currentValue = parseNumber(currentField?.value);
        const dependentValue = parseNumber(
          dependentFieldValues?.CMP_AMT?.value
        );
        // if (Number((dependentFieldValues?.CMP_AMT?.value ?? 0).toString) !== Number(currentField?.value)) {
        if (currentValue !== dependentValue) {
          let buttonName = await formState?.MessageBox({
            messageTitle: "ValidationFailed",
            message: "PaidByCustomerAmountShouldbeEqualToAmountToPay",
            buttonNames: ["Ok"],
            icon: "ERROR",
          });

          if (buttonName === "Ok") {
            return {
              RECOVERY_AMT: {
                value: dependentFieldValues?.CMP_AMT?.value ?? "",
                isFieldFocused: true,
                ignoreUpdate: true,
              },
            };
          }
        }
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ThisFieldisrequired"] }],
      },
      GridProps: { xs: 12, sm: 4, md: 2.5, lg: 2.25, xl: 2.25 },
    },
    {
      render: { componentType: "_accountNumber" },
      branchCodeMetadata: {
        name: "OPP_BRANCH_CD",
        runPostValidationHookAlways: true,
        isFieldFocused: true,
        dependentFields: ["TYPE_CD"],
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          const isHOBranch = await validateHOBranch(
            currentField,
            formState?.MessageBox,
            authState
          );
          if (isHOBranch) {
            return {
              BRANCH_CD: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: false,
              },
            };
          }
          return {
            OPP_ACCT_TYPE: { value: "" },
            OPP_ACCT_CD: { value: "", ignoreUpdate: false },
          };
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          if (dependentFieldsValues?.TYPE_CD?.value === "3") {
            return false;
          } else {
            return true;
          }
        },
        GridProps: { xs: 12, sm: 6, md: 4, lg: 2.5, xl: 2.5 },
      },
      accountTypeMetadata: {
        dependentFields: ["OPP_BRANCH_CD", "TYPE_CD"],
        name: "OPP_ACCT_TYPE",
        runPostValidationHookAlways: true,
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (currentField?.displayValue !== currentField?.value) {
            return {};
          }
          if (
            currentField?.value &&
            dependentFieldValues?.OPP_BRANCH_CD?.value?.length === 0
          ) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "Alert",
              message: "EnterAccountBranch",
              buttonNames: ["Ok"],
              icon: "WARNING",
            });

            if (buttonName === "Ok") {
              return {
                OPP_ACCT_TYPE: {
                  value: "",
                  isFieldFocused: false,
                  ignoreUpdate: true,
                },
                OPP_BRANCH_CD: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          } else {
            return {
              OPP_ACCT_CD: { value: "", ignoreUpdate: false },
              OPP_ACCT_NM: { value: "" },
            };
          }
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          if (dependentFieldsValues?.TYPE_CD?.value === "3") {
            return false;
          } else {
            return true;
          }
        },
        GridProps: { xs: 12, sm: 6, md: 4, lg: 2.5, xl: 2.5 },
      },
      accountCodeMetadata: {
        autoComplete: "off",
        dependentFields: ["OPP_ACCT_TYPE", "OPP_BRANCH_CD", "TYPE_CD"],
        name: "OPP_ACCT_CD",
        runPostValidationHookAlways: true,
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (currentField?.displayValue === "") {
            return {};
          } else if (
            currentField.value &&
            dependentFieldValues?.OPP_ACCT_TYPE?.value?.length === 0
          ) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "Alert",
              message: "EnterAccountType",
              buttonNames: ["Ok"],
              icon: "WARNING",
            });
            if (buttonName === "Ok") {
              return {
                OPP_ACCT_CD: {
                  value: "",
                  isFieldFocused: false,
                  ignoreUpdate: false,
                },
                OPP_ACCT_TYPE: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          } else if (
            currentField?.value &&
            dependentFieldValues?.OPP_BRANCH_CD?.value &&
            dependentFieldValues?.OPP_ACCT_TYPE?.value
          ) {
            const reqParameters = {
              BRANCH_CD: dependentFieldValues?.OPP_BRANCH_CD?.value ?? "",
              COMP_CD: authState?.companyID ?? "",
              ACCT_TYPE: dependentFieldValues?.OPP_ACCT_TYPE?.value ?? "",
              ACCT_CD:
                utilFunction.getPadAccountNumber(
                  currentField?.value,
                  dependentFieldValues?.ACCT_TYPE?.optionData?.[0] ?? ""
                ) ?? "",
              SCREEN_REF: formState?.docCD ?? "",
            };
            formState?.handleButtonDisable(true);
            const postData = await GeneralAPI.getAccNoValidation(reqParameters);
            let btn99, returnVal, loanData;
            const getButtonName = async (obj) => {
              let btnName = await formState.MessageBox(obj);
              return { btnName, obj };
            };
            for (let i = 0; i < postData?.MSG?.length; i++) {
              if (postData?.MSG?.[i]?.O_STATUS === "999") {
                formState?.handleButtonDisable(false);
                await getButtonName({
                  messageTitle: postData?.MSG?.[i]?.O_MSG_TITLE
                    ? postData?.MSG?.[i]?.O_MSG_TITLE
                    : "ValidationFailed",
                  message: postData?.MSG?.[i]?.O_MESSAGE,
                  icon: "ERROR",
                });
                returnVal = "";
              } else if (postData?.MSG?.[i]?.O_STATUS === "9") {
                formState?.handleButtonDisable(false);
                if (btn99 !== "No") {
                  await getButtonName({
                    messageTitle: postData?.MSG?.[i]?.O_MSG_TITLE
                      ? postData?.MSG?.[i]?.O_MSG_TITLE
                      : "Alert",
                    message: postData?.MSG?.[i]?.O_MESSAGE,
                    icon: "WARNING",
                  });
                }
                returnVal = postData;
              } else if (postData?.MSG?.[i]?.O_STATUS === "99") {
                formState?.handleButtonDisable(false);
                const { btnName } = await getButtonName({
                  messageTitle: postData?.MSG?.[i]?.O_MSG_TITLE
                    ? postData?.MSG?.[i]?.O_MSG_TITLE
                    : "Confirmation",
                  message: postData?.MSG?.[i]?.O_MESSAGE,
                  buttonNames: ["Yes", "No"],
                  icon: "CONFIRM",
                });

                btn99 = btnName;
                if (btnName === "No") {
                  returnVal = "";
                }
              } else if (postData?.MSG?.[i]?.O_STATUS === "0") {
                formState?.handleButtonDisable(false);
                if (btn99 !== "No") {
                  returnVal = postData;
                } else {
                  returnVal = "";
                }
              }
            }
            btn99 = 0;

            return {
              OPP_ACCT_CD:
                returnVal !== ""
                  ? {
                      value: utilFunction.getPadAccountNumber(
                        currentField?.value,
                        dependentFieldValues?.OPP_ACCT_TYPE?.optionData?.[0]
                      ),
                      ignoreUpdate: true,
                      isFieldFocused: false,
                    }
                  : {
                      value: "",
                      isFieldFocused: true,
                      ignoreUpdate: false,
                    },
            };
          } else if (!currentField?.value) {
            formState?.handleButtonDisable(false);
          }
          return {};
        },
        fullWidth: true,
        GridProps: { xs: 12, sm: 6, md: 4, lg: 2.5, xl: 2.5 },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          if (dependentFieldsValues?.TYPE_CD?.value === "3") {
            return false;
          } else {
            return true;
          }
        },
      },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "CHEQUE_NO",
      label: "ChequeNumber",
      type: "text",
      placeholder: "EnterChequeNumber",
      maxLength: 10,
      autoComplete: "off",
      className: "textInputFromRight",
      FormatProps: {
        isAllowed: (values) => {
          if (values?.value.length > 10) {
            return false;
          }
          return true;
        },
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ChequeNumberIsRequired"] }],
      },
      dependentFields: [
        "TYPE_CD",
        "OPP_ACCT_TYPE",
        "OPP_ACCT_CD",
        "OPP_BRANCH_CD",
      ],
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (currentField?.displayValue === "") {
          return {};
        }
        if (
          Boolean(currentField.value) &&
          dependentFieldValues?.BRANCH_CD?.value?.length === 0
        ) {
          let buttonName = await formState?.MessageBox({
            messageTitle: "Alert",
            message: "EnterAccountNumber",
            buttonNames: ["Ok"],
            icon: "WARNING",
          });
          if (buttonName === "Ok") {
            return {
              BRANCH_CD: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: true,
              },
              CHEQUE_NO: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
            };
          }
        } else if (
          Boolean(currentField.value) &&
          dependentFieldValues?.ACCT_TYPE?.value?.length === 0
        ) {
          let buttonName = await formState?.MessageBox({
            messageTitle: "Alert",
            message: "EnterAccountNumber",
            buttonNames: ["Ok"],
            icon: "WARNING",
          });
          if (buttonName === "Ok") {
            return {
              ACCT_TYPE: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: true,
              },
              CHEQUE_NO: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
            };
          }
        } else if (
          Boolean(currentField.value) &&
          dependentFieldValues?.ACCT_CD?.value?.length === 0
        ) {
          let buttonName = await formState?.MessageBox({
            messageTitle: "Alert",
            message: "EnterAccountNumber",
            buttonNames: ["Ok"],
            icon: "WARNING",
          });
          if (buttonName === "Ok") {
            return {
              ACCT_CD: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: true,
              },
              CHEQUE_NO: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
            };
          }
        } else if (
          currentField?.value &&
          dependentFieldValues?.ACCT_TYPE?.value &&
          dependentFieldValues?.ACCT_CD?.value &&
          dependentFieldValues?.BRANCH_CD?.value
        ) {
          const reqParameters = {
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: dependentFieldValues["BRANCH_CD"]?.value ?? "",
            ACCT_TYPE: dependentFieldValues["ACCT_TYPE"]?.value ?? "",
            ACCT_CD: dependentFieldValues["ACCT_CD"]?.value ?? "",
            CHEQUE_NO: currentField?.value,
            SCREEN_REF: formState?.docCD ?? "",
            TYPE_CD: dependentFieldValues["TYPE_CD"]?.value ?? "",
          };
          formState?.handleButtonDisable(true);
          const postData = await GeneralAPI.getChequeNoValidation(
            reqParameters
          );

          let btn99, returnVal;

          const getButtonName = async (obj) => {
            let btnName = await formState.MessageBox(obj);
            return { btnName, obj };
          };

          for (let i = 0; i < postData.length; i++) {
            if (postData[i]?.O_STATUS === "999") {
              formState?.handleButtonDisable(false);
              await getButtonName({
                messageTitle: postData[i]?.O_MSG_TITLE ?? "ValidationFailed",
                message: postData[i]?.O_MESSAGE ?? "",
                icon: "ERROR",
              });
              returnVal = "";
            } else if (postData[i]?.O_STATUS === "9") {
              formState?.handleButtonDisable(false);
              if (btn99 !== "No") {
                await getButtonName({
                  messageTitle: postData[i]?.O_MSG_TITLE ?? "Alert",
                  message: postData[i]?.O_MESSAGE ?? "",
                  icon: "WARNING",
                });
              }
              returnVal = postData;
            } else if (postData[i]?.O_STATUS === "99") {
              formState?.handleButtonDisable(false);
              const { btnName } = await getButtonName({
                messageTitle: postData[i]?.O_MSG_TITLE ?? "Confirmation",
                message: postData[i]?.O_MESSAGE ?? "",
                buttonNames: ["Yes", "No"],
                icon: "CONFIRM",
              });
              btn99 = btnName;
              if (btnName === "No") {
                returnVal = "";
              }
            } else if (postData[i]?.O_STATUS === "0") {
              formState?.handleButtonDisable(false);
              if (btn99 !== "No") {
                returnVal = postData;
              } else {
                returnVal = "";
              }
            }
          }

          btn99 = 0;
          return {
            CHEQUE_NO:
              returnVal !== ""
                ? {
                    value: currentField?.value ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
          };
        } else if (!currentField?.value) {
          formState?.handleButtonDisable(false);
          return {
            CHEQUE_NO: { value: "", ignoreUpdate: false },
          };
        }
        return {};
      },
      GridProps: { xs: 12, sm: 4, md: 2.5, lg: 1.75, xl: 1.75 },
      shouldExclude(fieldData, dependentFields, formState) {
        if (dependentFields?.TYPE_CD?.value === "3") {
          return false;
        } else {
          return true;
        }
      },
    },

    {
      render: {
        componentType: "datePicker",
      },
      name: "CHEQUE_DT",
      label: "ChequeDate",
      dependentFields: ["TYPE_CD"],
      __NEW__: {
        validate: (value) => {
          if (Boolean(value?.value) && !isValid(value?.value)) {
            return "Mustbeavaliddate";
          }
          return "";
        },
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ChequeDateIsRequired"] }],
      },
      GridProps: { xs: 12, sm: 4, md: 2.5, lg: 2, xl: 2 },
      shouldExclude(fieldData, dependentFields, formState) {
        if (dependentFields?.TYPE_CD?.value === "3") {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      render: {
        componentType: "datetimePicker",
      },
      name: "ENTERED_DATE",
      label: "EnteredDate",
      placeholder: "",
      type: "text",
      format: "dd/MM/yyyy HH:mm:ss",
      fullWidth: true,
      isReadOnly: true,
      shouldExclude(fieldData, dependentFields, formState) {
        if (formState?.formMode === "view" || formState?.formMode === "edit") {
          return false;
        } else {
          return true;
        }
      },
      GridProps: { xs: 12, sm: 4, md: 2.5, lg: 3.6, xl: 3.5 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "TRAN_DT",
      label: "TransactionDate",
      isReadOnly: true,
      shouldExclude(fieldData, dependentFields, formState) {
        if (formState?.formMode === "view" || formState?.formMode === "edit") {
          return false;
        } else {
          return true;
        }
      },
      GridProps: { xs: 12, sm: 4, md: 2.5, lg: 2.4, xl: 2.5 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ENTERED_BY",
      label: "EnteredBy",
      type: "text",
      isReadOnly: true,
      shouldExclude(fieldData, dependentFields, formState) {
        if (formState?.formMode === "view" || formState?.formMode === "edit") {
          return false;
        } else {
          return true;
        }
      },
      GridProps: { xs: 12, sm: 4, md: 3.5, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "TRAN_CD",
    },
  ],
};
