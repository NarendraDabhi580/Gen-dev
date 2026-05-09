import { utilFunction } from "@acuteinfo/common-base";
import { handleDisplayMessages } from "components/utilFunction/function";
import { format, isValid } from "date-fns";
import { t } from "i18next";
import { getPassBookTemplate, passbookAccountDetails } from "./api";

export const PassbookPrintingInq = {
  form: {
    name: "PassbookStatementInq",
    label: "PassbookPrintingParameters",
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
          spacing: 0.5,
        },
      },
    },
    componentProps: {
      textField: { fullWidth: true },
      select: { fullWidth: true },
      datePicker: { fullWidth: true },
      numberFormat: { fullWidth: true },
      inputMask: { fullWidth: true },
      datetimePicker: { fullWidth: true },
    },
  },
  fields: [
    {
      render: { componentType: "_accountNumber" },
      branchCodeMetadata: {
        name: "BRANCH_CD",
        runPostValidationHookAlways: true,
        isFieldFocused: true,
        dependentFields: ["REPRINT"],
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          return {
            ACCT_TYPE: { value: "", ignoreUpdate: false },
            ACCT_CD: { value: "", ignoreUpdate: false },
            ACCT_CD_HIDDEN: { value: "" },
            ACCT_NM: { value: "" },
            TRAN_CD: { value: "" },
          };
        },
        isReadOnly(fieldData, dependentFieldsValues, formState) {
          if (
            Boolean(dependentFieldsValues?.REPRINT?.value) ||
            dependentFieldsValues?.REPRINT?.value !== ""
          ) {
            return true;
          } else {
            return false;
          }
        },
        fullWidth: true,
        GridProps: { xs: 12, sm: 3, md: 3, lg: 3, xl: 3 },
      },
      accountTypeMetadata: {
        name: "ACCT_TYPE",
        dependentFields: ["BRANCH_CD", "REPRINT"],
        runPostValidationHookAlways: true,
        isReadOnly(fieldData, dependentFieldsValues, formState) {
          if (
            Boolean(dependentFieldsValues?.REPRINT?.value) ||
            dependentFieldsValues?.REPRINT?.value !== ""
          ) {
            return true;
          } else {
            return false;
          }
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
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
                ACCT_TYPE: { value: "", ignoreUpdate: true },
                BRANCH_CD: { value: "", isFieldFocused: true },
              };
            }
          } else if (
            currentField?.value &&
            dependentFieldValues?.BRANCH_CD?.value
          ) {
            return {
              ACCT_CD: { value: "", ignoreUpdate: false, isFieldFocused: true },
              ACCT_CD_HIDDEN: { value: "" },
              ACCT_NM: { value: "" },
            };
          } else if (!currentField?.value) {
            return {
              ACCT_CD: { value: "", ignoreUpdate: false },
              ACCT_CD_HIDDEN: { value: "" },
              ACCT_NM: { value: "" },
              TRAN_CD: { value: "" },
            };
          }
        },
        fullWidth: true,
        GridProps: { xs: 12, sm: 3, md: 3, lg: 3, xl: 3 },
      },
      accountCodeMetadata: {
        name: "ACCT_CD",
        autoComplete: "off",
        dependentFields: [
          "ACCT_TYPE",
          "BRANCH_CD",
          "TRAN_CD",
          "HIDDEN_TRAN_CD",
          "HIDDEN_DEFAULT_LINE",
          "HIDDEN_SKIP_LINE",
          "REPRINT",
        ],
        runPostValidationHookAlways: true,
        isReadOnly(fieldData, dependentFieldsValues, formState) {
          if (
            Boolean(dependentFieldsValues?.REPRINT?.value) ||
            dependentFieldsValues?.REPRINT?.value !== "" ||
            Boolean(formState?.displayLoader)
          ) {
            return true;
          } else {
            return false;
          }
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (!currentField?.displayValue && !currentField?.value) {
            return {
              ACCT_NM: { value: "" },
              ACCT_CD_HIDDEN: { value: "" },
            };
          } else if (!currentField?.displayValue) {
            return {};
          }

          if (currentField?.value && !dependentFieldsValues?.BRANCH_CD?.value) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "Alert",
              message: "EnterAccountBranch",
              buttonNames: ["Ok"],
              icon: "WARNING",
            });

            if (buttonName === "Ok") {
              return {
                BRANCH_CD: { value: "", isFieldFocused: true },
                ACCT_CD: { value: "", ignoreUpdate: false },
                ACCT_CD_HIDDEN: { value: "" },
                ACCT_TYPE: { value: "", ignoreUpdate: false },
              };
            }
          } else if (
            currentField?.value &&
            !dependentFieldsValues?.ACCT_TYPE?.value
          ) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "Alert",
              message: "EnterAccountType",
              buttonNames: ["Ok"],
              icon: "WARNING",
            });

            if (buttonName === "Ok") {
              return {
                ACCT_TYPE: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
                ACCT_CD: { value: "", ignoreUpdate: false },
                ACCT_CD_HIDDEN: { value: "" },
              };
            }
          } else if (
            currentField?.value &&
            !dependentFieldsValues?.TRAN_CD?.value
          ) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "Alert",
              message: "SelectTemplate",
              buttonNames: ["Ok"],
              icon: "WARNING",
            });

            if (buttonName === "Ok") {
              return {
                TRAN_CD: { value: "", isFieldFocused: true },
                ACCT_CD: { value: "", ignoreUpdate: false },
                ACCT_CD_HIDDEN: { value: "" },
              };
            }
          } else if (
            currentField?.value &&
            dependentFieldsValues?.BRANCH_CD?.value &&
            dependentFieldsValues?.ACCT_TYPE?.value &&
            dependentFieldsValues?.TRAN_CD?.value &&
            (dependentFieldsValues?.HIDDEN_TRAN_CD?.value ||
              dependentFieldsValues?.HIDDEN_DEFAULT_LINE?.value ||
              dependentFieldsValues?.HIDDEN_SKIP_LINE?.value)
          ) {
            const reqParameters = {
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: dependentFieldsValues?.BRANCH_CD?.value ?? "",
              ACCT_TYPE: dependentFieldsValues?.ACCT_TYPE?.value ?? "",
              ACCT_CD:
                utilFunction.getPadAccountNumber(
                  currentField?.value,
                  dependentFieldsValues?.ACCT_TYPE?.optionData?.[0] ?? ""
                ) ?? "",
              TRAN_CD: dependentFieldsValues?.HIDDEN_TRAN_CD?.value ?? "",
              DEFAULT_LINE:
                dependentFieldsValues?.HIDDEN_DEFAULT_LINE?.value ?? "",
              SKIP_LINE: dependentFieldsValues?.HIDDEN_SKIP_LINE?.value ?? "",
              SCREEN_REF: formState?.docCD ?? "",
              WORKING_DATE: authState?.workingDate ?? "",
              USERNAME: authState?.user?.id ?? "",
              USERROLE: authState?.role ?? "",
            };
            formState.handleButonDisable(true);
            const postData = await passbookAccountDetails(reqParameters);
            formState.handleButonDisable(false);

            if (postData?.status === "999") {
              let btnName = await formState.MessageBox({
                messageTitle: "ValidationFailed",
                message: postData?.messageDetails ?? "Somethingwenttowrong",
                icon: "ERROR",
              });
              if (btnName === "Ok") {
                return {
                  ACCT_CD: {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
                  ACCT_NM: { value: "" },
                  ACCT_CD_HIDDEN: { value: "" },
                };
              }
            } else {
              let returnVal;
              if (postData?.length > 0) {
                const response = await handleDisplayMessages(
                  postData,
                  formState?.MessageBox
                );

                if (Object.keys(response).length > 0) {
                  returnVal = response;
                } else {
                  returnVal = "";
                }
              }
              formState.setDataOnFieldChange("accountFromDate", {
                PASS_BOOK_DT: returnVal?.FROM_DT ?? "",
              });
              return {
                ACCT_CD:
                  returnVal === ""
                    ? { value: "", isFieldFocused: true, ignoreUpdate: false }
                    : {
                        value: utilFunction.getPadAccountNumber(
                          currentField?.value,
                          dependentFieldsValues?.ACCT_TYPE?.optionData?.[0] ??
                            ""
                        ),
                        isFieldFocused: false,
                        ignoreUpdate: true,
                      },
                ACCT_CD_HIDDEN:
                  returnVal === ""
                    ? { value: "" }
                    : {
                        value: utilFunction.getPadAccountNumber(
                          currentField?.value,
                          dependentFieldsValues?.ACCT_TYPE?.optionData?.[0] ??
                            ""
                        ),
                      },
                ACCT_NM: { value: returnVal?.ACCT_NM ?? "" },
                PASS_BOOK_LINE: { value: returnVal?.LINE_ID ?? "" },
                LINE_ID: { value: returnVal?.LINE_ID ?? "" },
                PASS_BOOK_DT: { value: returnVal?.FROM_DT ?? "" },
                OP_DATE_HIDDEN: { value: returnVal?.OP_DATE ?? "" },
              };
            }
          } else if (!currentField?.value) {
            return {
              ACCT_NM: { value: "" },
              PASS_BOOK_LINE: { value: "" },
              LINE_ID: { value: "" },
              PASS_BOOK_DT: { value: "" },
              ACCT_CD_HIDDEN: { value: "" },
            };
          }
          return {};
        },
        fullWidth: true,
        GridProps: { xs: 12, sm: 6, md: 6, lg: 6, xl: 6 },
      },
    },
    {
      render: { componentType: "hidden" },
      name: "ACCT_CD_HIDDEN",
    },
    {
      render: { componentType: "textField" },
      name: "ACCT_NM",
      label: "AccountHolder",
      placeholder: "AccountHolder",
      isReadOnly: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: { componentType: "datePicker" },
      name: "PASS_BOOK_DT",
      label: "FromDate",
      placeholder: "DD/MM/YYYY",
      maxDate: new Date(),
      dependentFields: ["REPRINT", "PID_DESCRIPION", "OP_DATE_HIDDEN"],
      runValidationOnDependentFieldsChange: true,
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        if (
          !dependentFieldsValues?.REPRINT?.value ||
          dependentFieldsValues?.REPRINT?.value === "" ||
          dependentFieldsValues?.PID_DESCRIPION?.value !== "D"
        ) {
          return true;
        } else {
          return false;
        }
      },

      onFocus: (date) => {
        date.target.select();
      },
      validate: (columnValue, dependentFields) => {
        if (Boolean(columnValue?.value) && !isValid(columnValue?.value)) {
          return "Mustbeavaliddate";
        } else if (
          new Date(columnValue?.value) <
          new Date(dependentFields?.OP_DATE_HIDDEN?.value)
        ) {
          return `${t(`DateValidation`, {
            date: format(
              new Date(dependentFields?.OP_DATE_HIDDEN?.value),
              "dd-MM-yyyy"
            ),
          })}`;
        } else {
          return "";
        }
      },

      GridProps: { xs: 12, sm: 6, md: 6, lg: 6, xl: 6 },
    },
    {
      render: { componentType: "numberFormat" },
      name: "PASS_BOOK_LINE",
      label: "LineNo",
      fullWidth: true,
      GridProps: { xs: 6, sm: 3, md: 3, lg: 3, xl: 3 },
      dependentFields: ["PID_DESCRIPION", "TRAN_CD"],
      runValidationOnDependentFieldsChange: true,

      shouldExclude(fieldData, dependentFieldsValues, formState) {
        return dependentFieldsValues?.PID_DESCRIPION?.value !== "D";
      },
      FormatProps: {
        allowNegative: false,
        allowLeadingZeros: true,
        isAllowed: (values) => {
          if (values?.value?.length > 2) {
            return false;
          }
          return true;
        },
      },

      validate: (columnValue, dependentFields) => {
        if (
          dependentFields?.TRAN_CD?.optionData?.[0]?.DEFAULT_LINE &&
          Boolean(columnValue?.value)
        ) {
          if (
            Number(columnValue?.value) >=
              Number(dependentFields?.TRAN_CD?.optionData?.[0]?.DEFAULT_LINE) &&
            Number(columnValue?.value) <=
              Number(dependentFields?.TRAN_CD?.optionData?.[0]?.LINE_PER_PAGE)
          ) {
            return "";
          } else {
            return `${t(`LineNoValidation`, {
              from: dependentFields?.TRAN_CD?.optionData?.[0]?.DEFAULT_LINE,
              to: dependentFields?.TRAN_CD?.optionData?.[0]?.LINE_PER_PAGE,
            })}`;
          }
        }
      },
    },
    {
      render: { componentType: "spacer" },
      name: "LINE_NO_SPACER",
      GridProps: { xs: 6, sm: 3, md: 3, lg: 3, xl: 3 },
      dependentFields: ["PID_DESCRIPION"],
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        return dependentFieldsValues?.PID_DESCRIPION?.value === "D";
      },
    },
    {
      render: { componentType: "hidden" },
      name: "REPRINT_VALUE",
      dependentFields: ["REPRINT"],
      setValueOnDependentFieldsChange: (dependentFieldsValues) => {
        let value = Number(dependentFieldsValues?.REPRINT?.value);
        return value === 1 ? "Y" : "N";
      },
    },
    {
      render: { componentType: "spacer" },
      name: "REPRINT_SPACER",
      GridProps: { xs: 6, sm: 3, md: 3, lg: 3, xl: 3 },
      dependentFields: ["PID_DESCRIPION"],
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (
          dependentFieldsValues?.PID_DESCRIPION?.value !== "D" ||
          fieldData?.value !== ""
        ) {
          return false;
        } else {
          return true;
        }
      },
    },

    {
      render: { componentType: "formbutton" },
      name: "REPRINT",
      label: "Reprint",
      endsIcon: "Print",
      rotateIcon: "scale(1.4)",
      fullWidth: true,
      validationRun: "all",
      GridProps: { xs: 6, sm: 3, md: 3, lg: 3, xl: 3 },

      dependentFields: ["PID_DESCRIPION", "BRANCH_CD", "ACCT_TYPE", "ACCT_CD"],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (currentField?.value && !dependentFieldsValues?.BRANCH_CD?.value) {
          let buttonName = await formState?.MessageBox({
            messageTitle: "Alert",
            message: "EnterAccountBranch",
            buttonNames: ["Ok"],
            icon: "WARNING",
          });
          if (buttonName === "Ok") {
            return {
              BRANCH_CD: { value: "", isFieldFocused: true },
              REPRINT: { value: "" },
            };
          }
        } else if (
          currentField?.value &&
          !dependentFieldsValues?.ACCT_TYPE?.value
        ) {
          let buttonName = await formState?.MessageBox({
            messageTitle: "Alert",
            message: "EnterAccountType",
            buttonNames: ["Ok"],
            icon: "WARNING",
          });
          if (buttonName === "Ok") {
            return {
              ACCT_TYPE: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: false,
              },
              REPRINT: { value: "" },
            };
          }
        } else if (
          currentField?.value &&
          !dependentFieldsValues?.ACCT_CD?.value
        ) {
          let buttonName = await formState?.MessageBox({
            messageTitle: "Alert",
            message: "AccountNumberPlaceHolder",
            buttonNames: ["Ok"],
            icon: "WARNING",
          });
          if (buttonName === "Ok") {
            return {
              ACCT_CD: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: false,
              },
              REPRINT: { value: "" },
            };
          }
        } else if (
          currentField?.value &&
          Boolean(dependentFieldsValues?.BRANCH_CD?.value) &&
          Boolean(dependentFieldsValues?.ACCT_TYPE?.value) &&
          Boolean(dependentFieldsValues?.ACCT_CD?.value)
        ) {
          return {
            PASS_BOOK_LINE: { isFieldFocused: true },
          };
        }
        if (
          dependentFieldsValues?.PID_DESCRIPION?.value === "D" &&
          currentField?.value === "0"
        ) {
          return {
            REPRINT: { value: "" },
          };
        }
      },

      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (
          dependentFieldsValues?.PID_DESCRIPION?.value !== "D" ||
          fieldData?.value !== ""
        ) {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      render: { componentType: "radio" },
      name: "PID_DESCRIPION",
      label: "",
      RadioGroupProps: { row: true },
      defaultValue: "D",
      validationRun: "onChange",
      dependentFields: ["TRAN_CD"],
      options: [
        { label: "FrontPage", value: "F" },
        { label: "FirstPage", value: "A" },
        { label: "Detail", value: "D" },
      ],

      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};

        if (currentField?.value) {
          return { TRAN_CD: { value: "" } };
        }
      },

      GridProps: { xs: 12, sm: 6, md: 6, lg: 6, xl: 6 },
    },

    {
      render: { componentType: "autocomplete" },
      name: "TRAN_CD",
      label: "Template",
      defaultValueKey: "defaultValue",
      dependentFields: [
        "PID_DESCRIPION",
        "ACCT_TYPE",
        "BRANCH_CD",
        "ACCT_CD_HIDDEN",
      ],
      fullWidth: true,
      postValidationSetCrossFieldValues: (
        curr,
        formState,
        authState,
        dependentFields
      ) => {
        if (formState?.isSubmitting) return {};
        if (curr?.optionData?.length > 0) {
          return {
            HIDDEN_TRAN_CD: { value: curr?.optionData?.[0]?.value ?? "" },
            HIDDEN_DEFAULT_LINE: {
              value: curr?.optionData?.[0]?.DEFAULT_LINE ?? "",
            },
            HIDDEN_SKIP_LINE: { value: curr?.optionData?.[0]?.SKIP_LINE ?? "" },
            LINE_PER_PAGE: {
              value: curr?.optionData?.[0]?.LINE_PER_PAGE ?? "",
            },
            ACCT_CD: {
              isFieldFocused: Boolean(
                dependentFields?.ACCT_CD_HIDDEN?.value === ""
              ),
              ignoreUpdate: Boolean(dependentFields?.ACCT_CD_HIDDEN?.value),
            },
          };
        }
        if (!curr?.optionData) {
          return {
            HIDDEN_TRAN_CD: { value: "" },
            HIDDEN_DEFAULT_LINE: { value: "" },
            HIDDEN_SKIP_LINE: { value: "" },
            LINE_PER_PAGE: { value: "" },
          };
        }
      },
      options: async (dependentValue, formState, abcd, authState) => {
        if (dependentValue?.ACCT_TYPE?.value) {
          formState.handleButonDisable(true);
          if (formState?.divRef?.current)
            formState.divRef.current.style.display = "flex";
          try {
            const data = await getPassBookTemplate({
              COMP_CD: authState?.companyID,
              BRANCH_CD: dependentValue?.BRANCH_CD?.value,
              ACCT_TYPE: dependentValue?.ACCT_TYPE?.value,
              FLAG: "PAS" + dependentValue?.PID_DESCRIPION?.value,
            });
            return data;
          } catch (err) {
            console.log("err", err);
            return [];
          } finally {
            formState.handleButonDisable(false);
            if (formState?.divRef?.current)
              formState.divRef.current.style.display = "none";
          }
        } else {
          return [];
        }
      },
      _optionsKey: (dependentValue, __, ___, authState) => {
        return [
          "getPassBookTemplate",
          authState?.companyID,
          dependentValue?.BRANCH_CD?.value,
          dependentValue?.ACCT_TYPE?.value,
          dependentValue?.PID_DESCRIPION?.value,
        ];
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["TemplateRequired"] }],
      },
      GridProps: { xs: 12, sm: 6, md: 6, lg: 6, xl: 6 },
    },

    {
      render: { componentType: "hidden" },
      name: "ENT_BRANCH_CD",
    },
    {
      render: { componentType: "hidden" },
      name: "HIDDEN_TRAN_CD",
    },
    {
      render: { componentType: "hidden" },
      name: "HIDDEN_DEFAULT_LINE",
    },
    {
      render: { componentType: "hidden" },
      name: "HIDDEN_SKIP_LINE",
    },
    {
      render: { componentType: "hidden" },
      name: "LINE_ID",
    },
    {
      render: { componentType: "hidden" },
      name: "LINE_PER_PAGE",
    },

    {
      render: { componentType: "hidden" },
      name: "OP_DATE_HIDDEN",
    },

    {
      render: { componentType: "hidden" },
      name: "PASS_BOOK_TO_DT",
      label: "ToDate",
      placeholder: "DD/MM/YYYY",
      defaultValue: new Date(),
      format: "dd/MM/yyyy",
      isReadOnly: true,
      onFocus: (date) => {
        date.target.select();
      },

      GridProps: { xs: 12, sm: 6, md: 6, lg: 6, xl: 6 },
    },
  ],
};
