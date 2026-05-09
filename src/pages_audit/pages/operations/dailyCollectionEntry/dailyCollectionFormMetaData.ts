import { utilFunction } from "@acuteinfo/common-base";
import { GeneralAPI } from "registry/fns/functions";
import { format } from "date-fns";

export const dailyCollectionFormMetaData = {
  form: {
    name: "dailyCollectionEntryForm",
    label: "",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 6,
          md: 3,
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
      datePicker: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: {
        componentType: "datePicker",
      },
      name: "TRAN_DT",
      label: "Date",
      placeholder: "SelectDate",
      isReadOnly: true,
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["DateisRequired"] }],
      },
      fullWidth: true,
      GridProps: { xs: 12, sm: 3, md: 2.1, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "AGENT_CD",
      label: "AgentName",
      placeholder: "AgentName",
      isReadOnly: true,
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["AgentNameisRequired"] }],
      },
      fullWidth: true,
      GridProps: { xs: 12, sm: 9, md: 3.7, lg: 3.7, xl: 3.7 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "AGENT_ACCT_TYPE",
      label: "AgentAccountType",
      placeholder: "AgentAccountType",
      isReadOnly: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["AccountTypeReqired"] }],
      },
      required: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 3, md: 1.4, lg: 1.5, xl: 1.5 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "AGENT_ACCT_CD",
      label: "AgentAccountNo",
      placeholder: "EnterAcNo",
      isReadOnly: true,
      schemaValidation: {
        type: "string",
        rules: [
          {
            name: "required",
            params: ["AccountNumberRequired"],
          },
        ],
      },
      required: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "AMOUNT",
      label: "Amount",
      dependentFields: ["AGENT_ACCT_TYPE"],
      maxLength: 11,
      FormatProps: {
        allowNegative: true,
        isAllowed: (values) => {
          return !(
            values?.value?.startsWith("0") || values?.value?.length > 11
          );
        },
      },
      fullWidth: true,
      isReadOnly(_, dependentFieldsValues, formState) {
        return (
          formState?.isConfirmationMode ||
          !formState?.AGENT_ID ||
          formState?.isSaving ||
          formState?.isPopulating
        );
      },
      StartAdornment: (dependentFields, formState) => {
        return formState.CURRENCY_CD ?? "";
      },
      GridProps: { xs: 12, sm: 5, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: { componentType: "divider" },
      name: "DIVIDER_FILTER_CRITERIA",
      label: "FilterCriteria",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      fullWidth: true,
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: { componentType: "_accountNumber" },
      branchCodeMetadata: {
        name: "BRANCH_CD",
        shouldExclude: () => true,
      },
      accountTypeMetadata: {
        name: "ACCT_TYPE",
        runPostValidationHookAlways: true,
        validationRun: "onChange",
        required: false,
        schemaValidation: {},
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          return {
            ACCT_CD: { value: "", ignoreUpdate: false },
          };
        },
        isReadOnly(_, dependentFieldsValues, formState) {
          return (
            formState?.isConfirmationMode ||
            !formState?.AGENT_ID ||
            formState?.isSaving ||
            formState?.isPopulating
          );
        },
        GridProps: { xs: 12, sm: 4, md: 1.8, lg: 1.8, xl: 1.8 },
      },
      accountCodeMetadata: {
        name: "ACCT_CD",
        label: "AccountNum",
        autoComplete: "off",
        required: false,
        schemaValidation: {},
        dependentFields: ["ACCT_TYPE", "BRANCH_CD"],
        runPostValidationHookAlways: true,
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (currentField.value && !dependentFieldsValues?.ACCT_TYPE?.value) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "enterAccountType",
              buttonNames: ["Ok"],
              icon: "ERROR",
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
            dependentFieldsValues?.BRANCH_CD?.value &&
            dependentFieldsValues?.ACCT_TYPE?.value
          ) {
            const paddedAcctCd = utilFunction.getPadAccountNumber(
              currentField?.value,
              dependentFieldsValues?.ACCT_TYPE?.optionData?.[0] ?? ""
            );
            const reqParameters = {
              BRANCH_CD: dependentFieldsValues?.BRANCH_CD?.value,
              COMP_CD: authState?.companyID ?? "",
              ACCT_TYPE: dependentFieldsValues?.ACCT_TYPE?.value,
              ACCT_CD: paddedAcctCd,
              SCREEN_REF: formState?.docCD ?? "",
              GD_TODAY_DT: authState?.workingDate ?? "",
            };
            const postData = await GeneralAPI.getAccNoValidation(reqParameters);

            let returnVal;
            for (const obj of postData?.MSG ?? []) {
              const continueProcess = await formState?.showMessageBox(obj);
              if (!continueProcess) {
              }
              if (obj?.O_STATUS === "0") {
                returnVal = currentField?.value ?? "";
              }
            }

            if (returnVal) {
              formState?.onAccountValidated?.({
                BRANCH_CD:
                  dependentFieldsValues?.BRANCH_CD?.value ??
                  authState?.user?.branchCode ??
                  "",
                ACCT_TYPE: dependentFieldsValues?.ACCT_TYPE?.value ?? "",
                ACCT_CD: paddedAcctCd,
              });
            }

            return {
              ACCT_CD: returnVal
                ? {
                    value: utilFunction.getPadAccountNumber(
                      currentField?.value,
                      dependentFieldsValues?.ACCT_TYPE?.optionData?.[0] ?? ""
                    ),
                    isFieldFocused: false,
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
              ...(returnVal
                ? {
                    INST_AMT: {
                      isFieldFocused: true,
                      ignoreUpdate: true,
                    },
                  }
                : {}),
            };
          }
          return {};
        },
        isReadOnly(_, dependentFieldsValues, formState) {
          return (
            formState?.isConfirmationMode ||
            !formState?.AGENT_ID ||
            formState?.isSaving ||
            formState?.isPopulating
          );
        },
        fullWidth: true,
        GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2.4 },
      },
    },

    {
      render: {
        componentType: "amountField",
      },
      name: "INST_AMT",
      label: "InstallmentAmount",
      dependentFields: ["ACCT_TYPE", "ACCT_CD", "BRANCH_CD"],
      runPostValidationHookAlways: true,
      validationRun: "onBlur",
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};

        if (
          currentField?.value &&
          !dependentFieldsValues?.ACCT_CD?.value?.trim()
        ) {
          let buttonName = await formState?.MessageBox({
            messageTitle: "ValidationFailed",
            message: "PleaseEnterAccountNumberFirst",
            buttonNames: ["Ok"],
            icon: "ERROR",
          });

          if (buttonName === "Ok") {
            return {
              INST_AMT: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
              ACCT_CD: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: true,
              },
            };
          }
        }

        if (
          currentField?.value &&
          dependentFieldsValues?.ACCT_TYPE?.value &&
          dependentFieldsValues?.ACCT_CD?.value
        ) {
          const paddedAcctCd = utilFunction.getPadAccountNumber(
            dependentFieldsValues?.ACCT_CD?.value,
            dependentFieldsValues?.ACCT_TYPE?.optionData?.[0] ?? {}
          );

          await formState?.onInstAmtBlur?.({
            value: currentField?.value,
            BRANCH_CD:
              dependentFieldsValues?.BRANCH_CD?.value ??
              authState?.user?.branchCode ??
              "",
            ACCT_TYPE: dependentFieldsValues?.ACCT_TYPE?.value ?? "",
            ACCT_CD: paddedAcctCd ?? "",
          });

          return {
            ACCT_CD: {
              value: "",
              isFieldFocused: false,
              ignoreUpdate: false,
            },
            INST_AMT: {
              value: "",
              isFieldFocused: false,
              ignoreUpdate: false,
            },
            ACCT_TYPE: {
              isFieldFocused: true,
              ignoreUpdate: true,
            },
          };
        }

        return {};
      },
      maxLength: 11,
      StartAdornment: (dependentFields) => {
        return dependentFields?.ACCT_TYPE?.optionData?.[0]?.CURRENCY_CD ?? "";
      },
      FormatProps: {
        allowNegative: false,
        isAllowed: (values) => {
          return !(
            values?.value?.startsWith("0") || values?.value?.length > 11
          );
        },
      },
      isReadOnly(_, dependentFieldsValues, formState) {
        return (
          formState?.isConfirmationMode ||
          !formState?.AGENT_ID ||
          formState?.isSaving ||
          formState?.isPopulating
        );
      },
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 2.2, lg: 2.2, xl: 2.2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "REMARKS",
      label: "Remarks",
      placeholder: "EnterRemarks",
      fullWidth: true,
      isReadOnly(_, dependentFieldsValues, formState) {
        return (
          formState?.isConfirmationMode ||
          !formState?.AGENT_ID ||
          formState?.isSaving ||
          formState?.isPopulating
        );
      },
      maxLength: 200,
      showMaxLength: false,
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      GridProps: { xs: 12, sm: 12, md: 4.4, lg: 4.5, xl: 4.5 },
    },
    {
      render: { componentType: "formbutton" },
      name: "POPULATE",
      label: "Populate",
      dependentFields: ["TRAN_DT", "AGENT_CD"],
      isReadOnly(_, dependentFieldsValues, formState) {
        const tranDtFormatted = dependentFieldsValues?.TRAN_DT?.value
          ? format(
              new Date(dependentFieldsValues.TRAN_DT.value),
              "dd/MMM/yyyy"
            )?.toUpperCase()
          : "";

        return (
          formState?.isConfirmationMode ||
          !formState?.AGENT_ID ||
          formState?.isSaving ||
          formState?.isPopulating ||
          formState?.hasPopulated ||
          tranDtFormatted !== formState?.workingDate?.toUpperCase()
        );
      },
      GridProps: { xs: 12, sm: 1.3, md: 1.1, lg: 1.1, xl: 1.1 },
    },
  ],
};
