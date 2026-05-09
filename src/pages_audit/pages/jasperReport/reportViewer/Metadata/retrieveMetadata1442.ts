import {
  greaterThanDate,
  greaterThanInclusiveDate,
  utilFunction,
} from "@acuteinfo/common-base";
import { validateHOBranch } from "components/utilFunction/function";
import { isValid } from "date-fns";
import { t } from "i18next";
import { GeneralAPI } from "registry/fns/functions";

export const handleDisplayMessages = async (data, formState) => {
  for (const obj of data?.MSG ?? []) {
    if (obj?.O_STATUS === "999") {
      await formState.MessageBox({
        messageTitle: obj?.O_MSG_TITLE?.length
          ? obj?.O_MSG_TITLE
          : "ValidationFailed",
        message: obj?.O_MESSAGE ?? "",
        icon: "ERROR",
      });
      break;
    } else if (obj?.O_STATUS === "9") {
      await formState.MessageBox({
        messageTitle: obj?.O_MSG_TITLE?.length ? obj?.O_MSG_TITLE : "Alert",
        message: obj?.O_MESSAGE ?? "",
        icon: "WARNING",
      });
      continue;
    } else if (obj?.O_STATUS === "99") {
      const buttonName = await formState.MessageBox({
        messageTitle: obj?.O_MSG_TITLE?.length
          ? obj?.O_MSG_TITLE
          : "Confirmation",
        message: obj?.O_MESSAGE ?? "",
        buttonNames: ["Yes", "No"],
        defFocusBtnName: "Yes",
        icon: "CONFIRM",
      });
      if (buttonName === "No") {
        break;
      }
    } else if (obj?.O_STATUS === "0") {
      return data;
    }
  }
};

export const retrieveMetaData1442 = {
  formConfig: {
    formMetadata: {
      form: {
        name: "retrieve-compo-retrieve-MetaData-1442",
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
            postValidationSetCrossFieldValues: async (
              currentField,
              formState,
              authState
            ) => {
              if (formState?.isSubmitting) return {};
              try {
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
                  ACCT_TYPE: { value: "", ignoreUpdate: false },
                  ACCT_CD: { value: "", ignoreUpdate: false },
                  ACCT_NM: { value: "", ignoreUpdate: false },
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
                    ACCT_CD: { value: "", ignoreUpdate: false },
                    ACCT_NM: { value: "", ignoreUpdate: false },
                  };
                }
              }
              return {};
            },
            validate: (currentField) =>
              !Boolean(currentField?.value) ? "BranchCodeReqired" : "",
            schemaValidation: {},
            GridProps: { xs: 12, sm: 6, md: 4, lg: 4, xl: 4 },
          },
          accountTypeMetadata: {
            name: "ACCT_TYPE",
            dependentFields: ["BRANCH_CD"],
            isFieldFocused: true,
            runPostValidationHookAlways: true,
            postValidationSetCrossFieldValues: async (
              _currentField,
              formState
            ) => {
              if (formState?.isSubmitting) return {};

              return {
                ACCT_CD: { value: "", ignoreUpdate: false },
                ACCT_NM: { value: "", ignoreUpdate: false },
              };
            },
            validate: (currentField) =>
              !Boolean(currentField?.value) ? "AccountTypeReqired" : "",

            schemaValidation: {},
            GridProps: { xs: 12, sm: 6, md: 4, lg: 4, xl: 4 },
          },
          accountCodeMetadata: {
            name: "ACCT_CD",
            dependentFields: ["ACCT_TYPE", "BRANCH_CD"],
            runPostValidationHookAlways: true,
            required: true,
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
                    ACCT_CD: {
                      value: "",
                      isFieldFocused: false,
                      ignoreUpdate: false,
                    },
                    ACCT_TYPE: {
                      value: "",
                      isFieldFocused: true,
                      ignoreUpdate: false,
                    },
                    OP_DATE: {
                      value: "",
                      isFieldFocused: false,
                      ignoreUpdate: false,
                    },
                    FROM_DATE: {
                      value: authState.workingDate ?? "",
                      isFieldFocused: false,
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
                const postData = await GeneralAPI.getAccNoValidation(
                  reqParameters
                );
                let btn99, returnVal;
                for (let i = 0; i < postData?.MSG.length; i++) {
                  if (postData?.MSG[i]?.O_STATUS === "999") {
                    await formState.MessageBox({
                      messageTitle:
                        postData?.MSG[i]?.O_MSG_TITLE ?? "ValidationFailed",
                      message: postData?.MSG[i]?.O_MESSAGE,
                      icon: "ERROR",
                    });
                    returnVal = "";
                  } else if (postData?.MSG[i]?.O_STATUS === "99") {
                    const btnName = await formState.MessageBox({
                      messageTitle:
                        postData?.MSG[i]?.O_MSG_TITLE ?? "Confirmation",
                      message: postData?.MSG[i]?.O_MESSAGE,
                      buttonNames: ["Yes", "No"],
                      icon: "CONFIRM",
                    });
                    btn99 = btnName;
                    if (btnName === "No") {
                      returnVal = "";
                      break;
                    }
                  } else if (postData?.MSG[i]?.O_STATUS === "9") {
                    await formState.MessageBox({
                      messageTitle: postData?.MSG[i]?.O_MSG_TITLE ?? "Alert",
                      message: postData?.MSG[i]?.O_MESSAGE,
                      icon: "WARNING",
                    });
                  } else if (postData?.MSG[i]?.O_STATUS === "0") {
                    if (btn99 !== "No") {
                      returnVal = postData;
                    } else {
                      returnVal = "";
                    }
                  }
                }
                return {
                  ACCT_CD:
                    returnVal !== ""
                      ? {
                          value: utilFunction.getPadAccountNumber(
                            currentField?.value,
                            dependentFieldValues?.ACCT_TYPE?.optionData?.[0] ??
                              ""
                          ),
                          isFieldFocused: false,
                          ignoreUpdate: true,
                        }
                      : {
                          value: "",
                          isFieldFocused: true,
                          ignoreUpdate: false,
                        },
                  ACCT_NM: {
                    value: returnVal?.ACCT_NM ?? "",
                    ignoreUpdate: true,
                    isFieldFocused: false,
                  },
                  OP_DATE: {
                    value: returnVal?.OP_DATE ?? "",
                    isFieldFocused: false,
                    ignoreUpdate: false,
                  },
                  FROM_DATE: {
                    value: returnVal?.STMT_FROM_DT ?? "",
                    isFieldFocused: false,
                    ignoreUpdate: false,
                  },
                };
              } else if (!currentField?.value) {
                return {
                  ACCT_NM: { value: "", ignoreUpdate: false },
                  OP_DATE: {
                    value: "",
                    isFieldFocused: false,
                    ignoreUpdate: false,
                  },
                  FROM_DATE: {
                    value: authState?.workingDate ?? "",
                    isFieldFocused: false,
                    ignoreUpdate: false,
                  },
                };
              }
            },
            validate: (currentField) =>
              !Boolean(currentField?.value) ? "AccountNumberRequired" : "",
            schemaValidation: {},
            fullWidth: true,
            GridProps: { xs: 12, sm: 6, md: 4, lg: 4, xl: 4 },
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "ACCT_NM",
          label: "AccountName",
          placeholder: "AccountName",
          isReadOnly: true,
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
            componentType: "hidden",
          },
          name: "OP_DATE",
          label: "Opening Date",
          ignoreInSubmit: true,
          placeholder: "Opening Date",
          type: "text",
          GridProps: {
            xs: 12,
            md: 4,
            sm: 4,
          },
        },
        {
          render: {
            componentType: "datePicker",
          },
          name: "FROM_DATE",
          label: "FromDate",
          placeholder: "",
          isWorkingDate: true,
          dependentFields: ["OP_DATE", "TO_DATE"],
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFieldValues
          ) => {
            if (formState?.isSubmitting) return {};
            if (currentField?.value) {
              if (!isValid(new Date(currentField?.value))) {
                await formState?.MessageBox({
                  messageTitle: t("ValidationFailed"),
                  message: t("Mustbeavaliddate"),
                  buttonNames: ["Ok"],
                  icon: "ERROR",
                });
                return {
                  FROM_DATE: {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
                };
              } else if (
                greaterThanDate(
                  new Date(currentField?.value),
                  new Date(authState?.workingDate ?? ""),
                  {
                    ignoreTime: true,
                  }
                )
              ) {
                await formState?.MessageBox({
                  messageTitle: t("ValidationFailed"),
                  message: t("FromdateCannotBeFutureDate"),
                  buttonNames: ["Ok"],
                  icon: "ERROR",
                });
                return {
                  FROM_DATE: {
                    value: authState?.workingDate ?? "",
                    isFieldFocused: true,
                    ignoreUpdate: true,
                  },
                };
              } else if (
                greaterThanDate(
                  new Date(dependentFieldValues?.OP_DATE?.value),
                  new Date(currentField?.value)
                )
              ) {
                await formState?.MessageBox({
                  messageTitle: t("ValidationFailed"),
                  message: t("FromDateCannotBeLessThanAcOpeningDate"),
                  buttonNames: ["Ok"],
                  icon: "ERROR",
                });
                return {
                  FROM_DATE: {
                    value: dependentFieldValues?.OP_DATE?.value ?? "",
                    isFieldFocused: true,
                    ignoreUpdate: true,
                  },
                };
              } else if (
                !greaterThanInclusiveDate(
                  new Date(dependentFieldValues?.TO_DATE?.value).setHours(
                    0,
                    0,
                    0,
                    0
                  ),
                  new Date(currentField?.value).setHours(0, 0, 0, 0)
                )
              ) {
                await formState?.MessageBox({
                  messageTitle: t("ValidationFailed"),
                  message: t("FromDateCannotBeGreaterThanToDate"),
                  buttonNames: ["Ok"],
                  icon: "ERROR",
                });
                return {
                  FROM_DATE: {
                    value: dependentFieldValues?.TO_DATE?.value ?? "",
                    isFieldFocused: true,
                    ignoreUpdate: true,
                  },
                };
              }
            }
          },
          GridProps: {
            xs: 12,
            sm: 3.5,
            md: 3.5,
            lg: 3.5,
            xl: 3.5,
          },
          schemaValidation: {
            type: "string",
            rules: [{ name: "required", params: ["FromDateIsRequired"] }],
          },
        },
        {
          render: {
            componentType: "datePicker",
          },
          name: "TO_DATE",
          label: "ToDate",
          placeholder: "",
          isWorkingDate: true,
          onFocus: (date) => {
            date.target.select();
          },
          dependentFields: ["PD_DESTION", "FROM_DATE"],
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFieldValues
          ) => {
            if (formState?.isSubmitting) return {};
            if (currentField?.value) {
              if (!isValid(new Date(currentField?.value))) {
                await formState?.MessageBox({
                  messageTitle: t("ValidationFailed"),
                  message: t("Mustbeavaliddate"),
                  buttonNames: ["Ok"],
                  icon: "ERROR",
                });
                return {
                  TO_DATE: {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
                };
              } else if (
                greaterThanDate(
                  new Date(currentField?.value),
                  new Date(authState?.workingDate ?? ""),
                  {
                    ignoreTime: true,
                  }
                )
              ) {
                await formState?.MessageBox({
                  messageTitle: t("ValidationFailed"),
                  message: t("ToDateCannotBeFutureDate"),
                  buttonNames: ["Ok"],
                  icon: "ERROR",
                });
                return {
                  TO_DATE: {
                    value: authState?.workingDate ?? "",
                    isFieldFocused: true,
                    ignoreUpdate: true,
                  },
                };
              } else if (
                greaterThanDate(
                  new Date(dependentFieldValues?.FROM_DATE?.value ?? ""),
                  new Date(currentField?.value),
                  {
                    ignoreTime: true,
                  }
                )
              ) {
                await formState?.MessageBox({
                  messageTitle: t("ValidationFailed"),
                  message: t("ToDateshouldbegreaterthanorequaltoFromDate"),
                  buttonNames: ["Ok"],
                  icon: "ERROR",
                });
                return {
                  TO_DATE: {
                    value: dependentFieldValues?.FROM_DATE?.value,
                    isFieldFocused: true,
                    ignoreUpdate: true,
                  },
                };
              }
            }
          },
          GridProps: {
            xs: 12,
            sm: 3.5,
            md: 3.5,
            lg: 3.5,
            xl: 3.5,
          },
          schemaValidation: {
            type: "string",
            rules: [{ name: "required", params: ["ToDateIsRequired"] }],
          },
        },
        {
          render: {
            componentType: "select",
          },
          name: "BASE_BRANCH_CD",
          label: "SkipAcctClosed",
          options: [
            { label: "Yes", value: "Y" },
            { label: "No", value: "N" },
          ],
          defaultValue: "N",
          fullWidth: true,
          _optionsKey: "BASE_BRANCH_CD",
          GridProps: { xs: 12, md: 2.5, sm: 2.5, xl: 2.5, lg: 2.5 },
        },

        {
          render: {
            componentType: "select",
          },
          name: "PARA_CD",
          label: "OnlyTransAcct",
          options: [
            { label: "Yes", value: "Y" },
            { label: "No", value: "N" },
          ],
          fullWidth: true,
          shouldExclude(fieldData, dependent, formState) {
            if (formState?.docCD === "RPT/1442") {
              return false;
            } else {
              return true;
            }
          },
          defaultValue: "N",
          _optionsKey: "PARA_CD",
          GridProps: { xs: 12, md: 2.5, sm: 2.5, xl: 2.5, lg: 2.5 },
        },
      ],
    },
  },
};
