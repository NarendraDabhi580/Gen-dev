import { greaterThanDate, utilFunction } from "@acuteinfo/common-base";
import { handleDisplayMessages } from "components/utilFunction/function";
import { isValid } from "date-fns";
import { GeneralAPI } from "registry/fns/functions";

export const BalanceCertificateMetaData = {
  formConfig: {
    formMetadata: {
      form: {
        dialogSize: "lg",
        name: "retrieve-compo-retrieve-MetaData-102",
        label: "enterRetrivalPara",
        resetFieldOnUnmount: false,
        validationRun: "onBlur",
        submitAction: "home",
        render: {
          ordering: "auto",
          renderType: "simple",
          gridConfig: {
            item: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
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
          _accountNumber: {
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
              if (formState?.isSubmitting) return {};
              formState.handleButtonDisable(true);
              try {
                return {
                  ACCT_TYPE: { value: "", ignoreUpdate: false },
                  FR_ACCT_CD: { value: "", ignoreUpdate: false },
                  TO_ACCT_CD: { value: "", ignoreUpdate: false },
                  FR_ACCT_NM: { value: "", ignoreUpdate: false },
                  TO_ACCT_NM: { value: "", ignoreUpdate: false },
                };
              } catch (error: any) {
                const btn = await formState.MessageBox({
                  messageTitle: "Error",
                  message: error?.error_msg ?? "Unknownerroroccured",
                  icon: "ERROR",
                  buttonNames: ["Ok"],
                });
                if (btn === "Ok") {
                  return {
                    BRANCH_CD: {
                      value: "",
                      ignoreUpdate: false,
                      isFieldFocused: true,
                    },
                    ACCT_TYPE: { value: "", ignoreUpdate: false },
                    FR_ACCT_CD: { value: "", ignoreUpdate: false },
                    TO_ACCT_CD: { value: "", ignoreUpdate: false },
                    FR_ACCT_NM: { value: "", ignoreUpdate: false },
                    TO_ACCT_NM: { value: "", ignoreUpdate: false },
                  };
                }
              } finally {
                formState.handleButtonDisable(false);
              }
              return {};
            },

            GridProps: { xs: 12, sm: 6, md: 2, lg: 2, xl: 2 },
          },
          accountTypeMetadata: {
            name: "ACCT_TYPE",
            dependentFields: ["BRANCH_CD"],
            runPostValidationHookAlways: true,
            fullWidth: true,
            postValidationSetCrossFieldValues: async (
              currentField,
              formState,
              authState,
              dependentFieldValues
            ) => {
              if (formState?.isSubmitting) return {};

              return {
                TO_ACCT_CD: { value: "", ignoreUpdate: false },
                FR_ACCT_CD: { value: "", ignoreUpdate: false },
                FR_ACCT_NM: { value: "", ignoreUpdate: false },
                TO_ACCT_NM: { value: "", ignoreUpdate: false },
              };
            },

            GridProps: { xs: 12, sm: 6, md: 2, lg: 2, xl: 2 },
          },
          accountCodeMetadata: {
            name: "FR_ACCT_CD",
            label: "FromAccountCode",
            dependentFields: ["ACCT_TYPE", "BRANCH_CD"],
            runPostValidationHookAlways: true,
            schemaValidation: {},
            required: false,
            postValidationSetCrossFieldValues: async (
              currentField,
              formState,
              authState,
              dependentFieldValues
            ) => {
              if (formState?.isSubmitting) return {};

              if (
                currentField?.value &&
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
                    FR_ACCT_CD: {
                      value: "",
                      isFieldFocused: false,
                      ignoreUpdate: false,
                    },
                    TO_ACCT_CD: {
                      value: "",
                      isFieldFocused: false,
                      ignoreUpdate: false,
                    },
                    ACCT_TYPE: {
                      value: "",
                      isFieldFocused: true,
                      ignoreUpdate: false,
                    },
                  };
                }
              } else if (
                dependentFieldValues?.BRANCH_CD?.value &&
                dependentFieldValues?.ACCT_TYPE?.value &&
                currentField?.value
              ) {
                const reqParameters = {
                  BRANCH_CD: dependentFieldValues?.BRANCH_CD?.value ?? "",
                  ACCT_TYPE: dependentFieldValues?.ACCT_TYPE?.value ?? "",
                  ACCT_CD: utilFunction.getPadAccountNumber(
                    currentField?.value,
                    dependentFieldValues?.ACCT_TYPE?.optionData?.[0] ?? ""
                  ),
                  SCREEN_REF: formState?.docCD,
                };
                formState.handleButtonDisable(true);
                const postData = await GeneralAPI.getAccNoValidation(
                  reqParameters
                );

                formState.handleButtonDisable(false);
                const response: any = await handleDisplayMessages(
                  postData?.MSG,
                  formState?.MessageBox
                );

                if (
                  Object.keys(response).length > 0 &&
                  response?.O_STATUS === "0"
                ) {
                  return {
                    FR_ACCT_CD: {
                      value: utilFunction.getPadAccountNumber(
                        currentField?.value,
                        dependentFieldValues?.ACCT_TYPE?.optionData?.[0] ?? ""
                      ),
                      isFieldFocused: false,
                      ignoreUpdate: true,
                    },
                    TO_ACCT_CD: {
                      value: utilFunction.getPadAccountNumber(
                        currentField?.value,
                        dependentFieldValues?.ACCT_TYPE?.optionData?.[0] ?? ""
                      ),
                      isFieldFocused: true,
                      ignoreUpdate: true,
                    },
                    FR_ACCT_NM: {
                      value: postData?.ACCT_NM ?? "",
                      ignoreUpdate: false,
                      isFieldFocused: false,
                    },
                    TO_ACCT_NM: {
                      value: postData?.ACCT_NM ?? "",
                      ignoreUpdate: false,
                      isFieldFocused: false,
                    },
                  };
                } else {
                  return {
                    FR_ACCT_CD: {
                      value: "",
                      isFieldFocused: true,
                      ignoreUpdate: false,
                    },
                    TO_ACCT_CD: {
                      value: "",
                      isFieldFocused: false,
                      ignoreUpdate: false,
                    },
                    FR_ACCT_NM: {
                      value: "",
                      ignoreUpdate: true,
                      isFieldFocused: false,
                    },
                    TO_ACCT_NM: {
                      value: "",
                      ignoreUpdate: true,
                      isFieldFocused: false,
                    },
                  };
                }
              } else if (!currentField?.value) {
                return {
                  FR_ACCT_NM: { value: "", ignoreUpdate: false },
                  TO_ACCT_NM: { value: "", ignoreUpdate: false },
                };
              }
            },
            fullWidth: true,
            GridProps: { xs: 12, sm: 6, md: 4, lg: 4, xl: 3 },
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "FR_ACCT_NM",
          label: "FromAccountName",
          fullWidth: true,
          isReadOnly: true,
          GridProps: { xs: 12, sm: 6, md: 4, lg: 4, xl: 5 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "TO_ACCT_CD",
          label: "ToAccountCode",
          fullWidth: true,
          dependentFields: ["ACCT_TYPE", "BRANCH_CD", "FR_ACCT_CD"],
          addHandleKeyDownFromExtendedType: true,
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFieldValues
          ) => {
            if (formState?.isSubmitting) return {};

            if (
              dependentFieldValues?.BRANCH_CD?.value &&
              dependentFieldValues?.ACCT_TYPE?.value &&
              currentField?.value?.trim() &&
              currentField?.value !== dependentFieldValues?.FR_ACCT_CD?.value
            ) {
              const reqParameters = {
                BRANCH_CD: dependentFieldValues?.BRANCH_CD?.value ?? "",
                ACCT_TYPE: dependentFieldValues?.ACCT_TYPE?.value ?? "",
                ACCT_CD: utilFunction.getPadAccountNumber(
                  currentField?.value,
                  dependentFieldValues?.ACCT_TYPE?.optionData?.[0] ?? ""
                ),
                SCREEN_REF: formState?.docCD ?? "",
              };
              formState.handleButtonDisable(true);
              const postData = await GeneralAPI.getAccNoValidation(
                reqParameters
              );
              formState.handleButtonDisable(false);
              const response: any = await handleDisplayMessages(
                postData?.MSG,
                formState?.MessageBox
              );

              if (
                Object.keys(response).length > 0 &&
                response?.O_STATUS === "0"
              ) {
                return {
                  TO_ACCT_CD: {
                    value: utilFunction.getPadAccountNumber(
                      currentField?.value,
                      dependentFieldValues?.ACCT_TYPE?.optionData?.[0] ?? ""
                    ),
                    isFieldFocused: false,
                    ignoreUpdate: true,
                  },
                  TO_ACCT_NM: {
                    value: postData?.ACCT_NM ?? "",
                    ignoreUpdate: false,
                    isFieldFocused: false,
                  },
                };
              } else {
                return {
                  TO_ACCT_CD: {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
                  TO_ACCT_NM: {
                    value: "",
                    ignoreUpdate: false,
                    isFieldFocused: false,
                  },
                };
              }
            }
          },
          inputProps: {
            maxLength: 20,
            onInput: (event) => {
              event.target.value = event.target.value.replace(/[^0-9\s]/g, "");
            },
          },
          GridProps: { xs: 12, sm: 6, md: 1.5, lg: 1.5, xl: 1.5 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "TO_ACCT_NM",
          label: "ToAccountName",
          fullWidth: true,
          isReadOnly: true,
          GridProps: { xs: 12, sm: 6, md: 3.5, xl: 4, lg: 4 },
        },
        {
          render: { componentType: "datePicker" },
          name: "TRAN_DATE",
          label: "Date",
          placeholder: "DD/MM/YYYY",
          fullWidth: true,
          isWorkingDate: true,
          schemaValidation: {
            type: "string",
            rules: [{ name: "required", params: ["DateRequired"] }],
          },
          validate: (columnValue, _, formState) => {
            if (!columnValue?.value || !isValid(columnValue?.value)) {
              return "Mustbeavaliddate";
            } else if (
              greaterThanDate(
                new Date(columnValue?.value),
                new Date(formState?.authState?.workingDate ?? ""),
                {
                  ignoreTime: true,
                }
              )
            ) {
              return "DateShouldBeLessThanEqualToWorkingDT";
            } else {
              return "";
            }
          },
          GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
        },
        {
          render: {
            componentType: "autocomplete",
          },
          name: "PARA_VALUE",
          label: "SkipAcClosed",
          defaultValue: "N",
          options: [
            { label: "Yes", value: "Y" },
            { label: "No", value: "N" },
          ],
          required: true,
          fullWidth: true,
          schemaValidation: {
            type: "string",
            rules: [{ name: "required", params: ["Account Close Required"] }],
          },
          GridProps: { xs: 12, sm: 4, md: 1.5, lg: 1.5, xl: 1.5 },
        },

        {
          render: { componentType: "radio" },
          name: "FLAG",
          label: "Flag",
          RadioGroupProps: { row: true },
          defaultValue: "L",
          validationRun: "onChange",
          options: [
            { label: "Letter", value: "L" },
            { label: "Certificate", value: "C" },
          ],

          GridProps: { xs: 12, sm: 4, md: 2.5, lg: 2, xl: 2 },
        },
      ],
    },
  },
};
