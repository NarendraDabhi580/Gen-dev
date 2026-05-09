import { lessThanDate, utilFunction } from "@acuteinfo/common-base";
import {
  handleDisplayMessages,
  validateHOBranch,
} from "components/utilFunction/function";
import { isEmpty } from "lodash";
import { GeneralAPI } from "registry/fns/functions";
import { getPurposeApi } from "../../sharedAppEntry/api";
import {
  getCrDrOptionData,
  getPurposeOptions,
  validateCertiNo,
  validateCredit,
  validateFromNo,
} from "../api";
import { isAfter, isBefore, isValid } from "date-fns";

export const shareTransactionFormMetaData = {
  form: {
    name: "shareTransactionFormMetaData",
    label: "",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    render: {
      ordering: "sequence",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 6,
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
      inputMask: {
        fullWidth: true,
      },
      datetimePicker: {
        fullWidth: true,
      },
      Divider: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: { componentType: "_accountNumber" },
      branchCodeMetadata: {
        name: "BRANCH_CD",
        label: "Branch",
        required: false,
        placeholder: "BranchCode",
        isReadOnly(fieldData, dependentFieldsValues, formState) {
          return formState?.ALLOW_EDITBRANCH === "N";
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["BranchCodeIsRequired"] }],
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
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
        GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
      },
      accountTypeMetadata: {
        name: "ACCT_TYPE",
        label: "AccountType",
        placeholder: "AccountType",
        required: false,
        dependentFields: ["BRANCH_CD"],
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["AccountTypeIsRequired"] }],
        },
        options: (dependentValue, formState, _, authState) => {
          if (dependentValue?.BRANCH_CD?.value) {
            return GeneralAPI.get_Account_Type({
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: dependentValue?.BRANCH_CD?.value ?? "",
              USER_NAME: authState?.user?.id ?? "",
              DOC_CD: formState?.docCD ?? "",
            });
          }
          return [];
        },
        _optionsKey: (dependentValue, _, ___, authState) => {
          return [
            "get_Account_Type-GLPL",
            authState?.companyID,
            authState?.user?.id,
            dependentValue?.BRANCH_CD?.value,
            _?.docCD,
          ];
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
            !dependentFieldValues?.BRANCH_CD?.value?.trim()
          ) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "enterBranchCode",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            if (buttonName === "Ok") {
              return {
                ACCT_TYPE: {
                  value: "",
                  isFieldFocused: false,
                  ignoreUpdate: false,
                },
                BRANCH_CD: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          }
          return {
            ACCT_CD: { value: "", ignoreUpdate: false },
            ACCT_NM: { value: "" },
          };
        },
        GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
      },
      accountCodeMetadata: {
        name: "ACCT_CD",
        dependentFields: ["ACCT_TYPE", "ACCT_CD", "BRANCH_CD"],
        label: "AccountCode",
        placeholder: "AccountNumber",
        required: true,
        runPostValidationHookAlways: true,
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["AccountCodeIsRequired"] }],
        },
        inputProps: {
          onInput: (event) => {
            if (event.target.value.length > 14) {
              return;
            }
          },
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (
            currentField.value &&
            dependentFieldValues?.ACCT_TYPE?.value?.length === 0
          ) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "EnterAccountType",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });
            if (buttonName === "Ok") {
              return {
                ACCT_TYPE: {
                  value: "",
                  isFieldFocused: true,
                },
                ACCT_CD: {
                  value: "",
                  isFieldFocused: false,
                },
              };
            }
          } else if (
            currentField?.value &&
            dependentFieldValues?.BRANCH_CD?.value &&
            dependentFieldValues?.ACCT_TYPE?.value
          ) {
            const reqParameters = {
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: dependentFieldValues?.BRANCH_CD?.value ?? "",
              ACCT_TYPE: dependentFieldValues?.ACCT_TYPE?.value ?? "",
              ACCT_CD:
                utilFunction.getPadAccountNumber(
                  currentField?.value,
                  dependentFieldValues?.ACCT_TYPE?.optionData?.[0]
                ) ?? "",
              WORKING_DATE: authState?.workingDate ?? "",
              USERNAME: authState?.user?.id ?? "",
              USERROLE: authState?.role ?? "",
              SCREEN_REF: formState?.docCD ?? "",
            };

            let postData = await GeneralAPI.getAccNoValidation(reqParameters);
            const isReturn = await handleDisplayMessages(
              postData?.MSG,
              formState?.MessageBox
            );

            if (!isEmpty(isReturn)) {
              console.log(
                " dependentFieldValues?.ACCT_TYPE?.optionData?.[0]: ",
                dependentFieldValues?.ACCT_TYPE?.optionData?.[0]
              );
              formState?.setDataOnFieldChange("ACCT_DATA", {
                requestData: {
                  ACCT_CD: utilFunction.getPadAccountNumber(
                    currentField?.value,
                    dependentFieldValues?.ACCT_TYPE?.optionData?.[0]
                  ),
                  BRANCH_CD: dependentFieldValues?.BRANCH_CD?.value ?? "",
                  ACCT_TYPE: dependentFieldValues?.ACCT_TYPE?.value ?? "",
                  COMP_CD: authState?.companyID ?? "",
                  FROM_ACCT_CD: utilFunction.getPadAccountNumber(
                    currentField?.value,
                    dependentFieldValues?.ACCT_TYPE?.optionData?.[0]
                  ),
                  PARENT_TYPE:
                    dependentFieldValues?.ACCT_TYPE?.optionData?.[0]
                      ?.PARENT_TYPE ?? "",
                },
              });
              return {
                ACCT_CD: {
                  value:
                    utilFunction.getPadAccountNumber(
                      currentField?.value,
                      dependentFieldValues?.ACCT_TYPE?.optionData?.[0]
                    ) ?? {},
                  isFieldFocused: false,
                  ignoreUpdate: true,
                },

                ACCT_NM: {
                  value: postData?.ACCT_NM ?? "",
                },
                TYPE_CD: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            } else {
              return {
                ACCT_CD: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
                ACCT_NM: { value: "" },
              };
            }
          } else if (!currentField?.value) {
            formState?.setDataOnFieldChange("ACCT_DATA", {
              requestData: {},
            });
            return {
              ACCT_NM: { value: "" },
            };
          }
          return {};
        },
        fullWidth: true,
        GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_NM",
      label: "AccountName",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 7, md: 6, lg: 6, xl: 6 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "TYPE_CD",
      label: "Cr/Dr",
      placeholder: "EnterCr/Dr",
      required: true,
      dependentFields: ["ACCT_TYPE"],
      validationRun: "onChange",
      options: (_, __, ___, authState) => {
        return getCrDrOptionData({
          BRANCH_CD: authState?.user?.branchCode,
          COMP_CD: authState?.companyID,
          ACCT_TYPE: _?.ACCT_TYPE?.value,
        });
      },
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getCrDrOptionData",
          authState?.companyID,
          authState?.user?.branchCode,
          _?.ACCT_TYPE?.value,
        ];
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["CrDrIsRequired"] }],
      },
      GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};

        let selectedOption = currentField?.optionData?.[0];

        if (!selectedOption) return {};
        selectedOption = {
          ...currentField?.optionData?.[0],
          SDC: "",
          TYPE_CD: currentField?.value,
          L_INST_DT: authState?.workingDate ?? "",
          SHARE_FROM_NO_API: currentField?.optionData?.[0]?.SHARE_FROM_NO,
        };
        formState?.setDataOnFieldChange("TYPE_CD", {
          type_CD: currentField?.value,
        });

        const FIELD_KEYS = [
          "SHARE_AMT",
          "SHARE_CERTI_NO",
          "SHARE_TO_NO",
          "SHARE_PER_AMT",
          "SHARE_FROM_NO_API",

          // ✅ Flags
          "IS_PAY_NEFT_CHECKBOX",
          "IS_SHARE_PER_AMT",
          "IS_VISI_REVACCT",
          "IS_CR_AMOUNT",
          "IS_MANDATORY_AMOUNT",
          "IS_CHQ_VISIB",
          "IS_SHARE_FROM_NO",
          "IS_SHARE_TO_NO",
          "IS_NO_OF_SHARE_AMT",
          "IS_MANDATORY_CERTI_NO",
          "SDC",
          "TYPE_CD",
          "L_INST_DT",
        ];

        // ✅ Build cross-field updates dynamically
        return FIELD_KEYS.reduce((acc, key) => {
          if (key in selectedOption) {
            if (key === "SDC") {
              acc[key] = {
                value: selectedOption[key],
                ignoreUpdate: true,
                isFieldFocused: true,
              };
            } else {
              acc[key] = {
                value: selectedOption[key],
                ignoreUpdate: true,
              };
            }
          }
          return acc;
        }, {});
      },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "SDC",
      label: "Purpose",
      placeholder: "EnterPurpose",
      required: true,
      dependentFields: ["TYPE_CD"],

      options: (_, __, ___, authState) => {
        return getPurposeOptions({
          BASE_BRANCH_CD: authState?.user?.branchCode,
          BASE_COMP_CD: authState?.companyID,
          TYPE_CD: _?.TYPE_CD?.value ?? "",
        });
      },
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getPurposeOptions",
          authState?.companyID,
          authState?.user?.branchCode,
          _?.TYPE_CD?.value,
        ];
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["PurposeIsRequired"] }],
      },
      GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
      runPostValidationHookAlways: true,
      validationRun: "onChange",
      postValidationSetCrossFieldValues: async (currentField) => {
        if (currentField?.value) {
          return {
            SDC_DISPLAY: { value: currentField?.optionData?.[0]?.label ?? "" },
          };
        }
        return { SDC_DISPLAY: { value: "" } };
      },
    },
    {
      render: { componentType: "datePicker" },
      name: "L_INST_DT",
      label: "MeetingDate",
      placeholder: "DD/MM/YYYY",
      GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["MeetingDateIsRequired"] }],
      },
      required: true,
      dependentFields: ["WORKING_DT"],
      validate: (currentField, dependentField) => {
        console.log(
          "currentField, dependentField: ",
          currentField,
          dependentField
        );
        if (Boolean(currentField?.value) && !isValid(currentField?.value)) {
          return "Mustbeavaliddate";
        }
        console.log(
          new Date(currentField?.value),
          new Date(dependentField?.WORKING_DT?.value),
          isAfter(
            new Date(currentField?.value),
            new Date(dependentField?.WORKING_DT?.value)
          )
        );
        if (
          isAfter(
            new Date(currentField?.value),
            new Date(dependentField?.WORKING_DT?.value)
          )
        ) {
          return "MeetingDateShouldBeLessThanOrEqualToWorkingDate";
        }
        return "";
      },
    },
    {
      render: { componentType: "textField" },
      name: "REMARKS",
      label: "ResolutionNo",
      placeholder: "ResolutionNo",
      GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
      inputProps: {
        onInput: (event) => {
          if (event.target.value.length > 35) {
            return;
          }
        },
      },
      maxLength: 35,
    },
    {
      render: { componentType: "numberFormat" },
      name: "TRANSFER_NO",
      label: "TransferNo",
      placeholder: "TransferNo",
      GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
      FormatProps: {
        allowNegative: false,
        allowLeadingZeros: false,
        isAllowed: (values) => {
          if (values?.value?.length > 14) {
            return false;
          }
          return true;
        },
      },
    },
    {
      render: { componentType: "textField" },
      name: "ADVISE_NO",
      label: "AdviseNo",
      placeholder: "AdviseNo",
      GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
      inputProps: {
        onInput: (event) => {
          if (event.target.value.length > 20) {
            return;
          }
        },
      },
      maxLength: 20,
    },

    {
      render: {
        componentType: "divider",
      },
      name: "ShareDetails_ignoreField",
      label: "ShareDetails",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },

    {
      render: { componentType: "numberFormat" },
      name: "SHARE_CERTI_NO",
      label: "CertiNo",
      placeholder: "CertiNo",
      GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
      FormatProps: {
        allowNegative: false,
        allowLeadingZeros: false,
        isAllowed: (values) => {
          if (values?.value?.length > 10) {
            return false;
          }
          return true;
        },
      },
      dependentFields: [
        "ACCT_TYPE",
        "ACCT_CD",
        "TYPE_CD",
        "SHARE_PER_AMT",
        "IS_MANDATORY_CERTI_NO",
      ],
      validate: (currentField, dependentFields) => {
        if (
          dependentFields?.IS_MANDATORY_CERTI_NO?.value === "Y" &&
          !currentField?.value
        ) {
          return "Certi No. is required.";
        } else {
          return "";
        }
      },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (!currentField.value || formState?.isSubmitting) return {};

        const postData = await validateCertiNo({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          ACCT_TYPE: dependentFieldsValues?.ACCT_TYPE?.value ?? "",
          ACCT_CD: dependentFieldsValues?.ACCT_CD?.value ?? "",
          TYPE_CD: dependentFieldsValues?.TYPE_CD?.value ?? "",
          SHARE_CERTI_NO: currentField?.value ?? "",
          SHARE_PER_AMT: dependentFieldsValues?.SHARE_PER_AMT?.value ?? "",
          WORKING_DATE: authState?.workingDate ?? "",
          USERNAME: authState?.user?.id ?? "",
          USERROLE: authState?.role,
          SCREEN_REF: formState?.docCD,
        });

        const returnVal: any = await handleDisplayMessages(
          postData,
          formState?.MessageBox
        );
        if (isEmpty(returnVal)) {
          return {
            SHARE_CERTI_NO: {
              value: "",
              isFieldFocused: true,
              ignoreUpdate: true,
            },
            AMOUNT: {
              value: "",
            },
            SHARE_TO_NO: {
              value: "",
            },
            NO_OF_SHARE: {
              value: "",
            },
            SHARE_FROM_NO: {
              value: "",
              ignoreUpdate: true,
            },
            SHARE_PER_AMT: {
              value: "",
              isFieldFocused: false,
            },
          };
        } else {
          return {
            AMOUNT: {
              value: returnVal?.CR_AMOUNT,
              ignoreUpdate: true,
            },
            DEBIT: { value: returnVal?.DR_AMOUNT },
            SHARE_TO_NO: {
              value: returnVal?.SHARE_TO_NO,
            },
            NO_OF_SHARE: {
              value: returnVal?.NO_OF_SHARE,
            },
            SHARE_FROM_NO: {
              value: returnVal?.SHARE_FROM_NO,
              ignoreUpdate: true,
            },
            SHARE_PER_AMT: {
              value: returnVal?.SHARE_PER_AMT,
              isFieldFocused: false,
            },
          };
        }
      },
    },
    {
      render: { componentType: "numberFormat" },
      name: "SHARE_PER_AMT",
      label: "Am/sh.",
      placeholder: "Am/sh.",
      GridProps: { xs: 12, sm: 2, md: 1.5, lg: 1.5, xl: 1.5 },
      dependentFields: ["IS_SHARE_PER_AMT"],
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        console.log(
          "dependentFieldsValues?.IS_SHARE_PER_AMT?.value: ",
          dependentFieldsValues?.IS_SHARE_PER_AMT?.value
        );
        return (
          !dependentFieldsValues?.IS_SHARE_PER_AMT?.value ||
          dependentFieldsValues?.IS_SHARE_PER_AMT?.value === "DISABLE"
        );
      },
    },
    {
      render: { componentType: "numberFormat" },
      name: "NO_OF_SHARE",
      label: "NoShare",
      placeholder: "NoShare",
      GridProps: { xs: 12, sm: 2, md: 1.5, lg: 1.5, xl: 1.5 },
      dependentFields: ["IS_NO_OF_SHARE_AMT"],
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        return (
          !dependentFieldsValues?.IS_NO_OF_SHARE_AMT?.value ||
          dependentFieldsValues?.IS_NO_OF_SHARE_AMT?.value === "DISABLE"
        );
      },
    },
    {
      render: { componentType: "numberFormat" },
      name: "SHARE_FROM_NO",
      label: "FromNo",
      placeholder: "FromNo",
      GridProps: { xs: 12, sm: 2, md: 1.5, lg: 1.5, xl: 1.5 },
      FormatProps: {
        allowNegative: false,
        allowLeadingZeros: false,
        isAllowed: (values) => {
          if (values?.value?.length > 10) {
            return false;
          }
          return true;
        },
      },
      dependentFields: [
        "ACCT_TYPE",
        "TYPE_CD",
        "SHARE_PER_AMT",
        "AMOUNT",
        "IS_SHARE_FROM_NO",
      ],
      isReadOnly(_, dependentFieldsValues, __) {
        return dependentFieldsValues?.IS_SHARE_FROM_NO?.value === "DISABLE";
      },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (!currentField.value || formState?.isSubmitting) return {};
        const postData = await validateFromNo({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          ACCT_TYPE: dependentFieldsValues?.ACCT_TYPE?.value ?? "",
          // ACCT_CD: dependentFieldsValues?.ACCT_CD?.value ?? "",
          TYPE_CD: dependentFieldsValues?.TYPE_CD?.value ?? "",
          AMOUNT: dependentFieldsValues?.AMOUNT?.value ?? "",
          SHARE_FROM_NO: currentField?.value ?? "",
          SHARE_PER_AMT: dependentFieldsValues?.SHARE_PER_AMT?.value ?? "",
          WORKING_DATE: authState?.workingDate ?? "",
          USERNAME: authState?.user?.id ?? "",
          USERROLE: authState?.role,
          SCREEN_REF: formState?.docCD,
        });

        const returnVal: any = await handleDisplayMessages(
          postData,
          formState?.MessageBox
        );

        if (isEmpty(returnVal)) {
          return {
            SHARE_FROM_NO: {
              value: "",
              isFieldFocused: true,
              ignoreUpdate: false,
            },

            SHARE_TO_NO: {
              value: "",
            },
            NO_OF_SHARE: {
              value: "",
            },
          };
        } else {
          return {
            SHARE_TO_NO: {
              value: returnVal?.SHARE_TO_NO,
            },
            NO_OF_SHARE: {
              value: returnVal?.NO_OF_SHARE,
            },
          };
        }
      },
    },
    {
      render: { componentType: "numberFormat" },
      name: "SHARE_TO_NO",
      label: "ToNo",
      placeholder: "ToNo",
      GridProps: { xs: 12, sm: 2, md: 1.5, lg: 1.5, xl: 1.5 },
      dependentFields: ["IS_SHARE_TO_NO"],
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        return (
          !dependentFieldsValues?.IS_SHARE_TO_NO?.value ||
          dependentFieldsValues?.IS_SHARE_TO_NO?.value === "DISABLE"
        );
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "AMOUNT",
      fullWidth: true,
      textFieldStyle: {
        "& .MuiInputBase-input": {
          textAlign: "right",
        },
      },
      label: "Credit",
      GridProps: {
        xs: 12,
        sm: 3,
        md: 2,
        lg: 2,
        xl: 2,
      },
      dependentFields: [
        "IS_CR_AMOUNT",
        "IS_MANDATORY_AMOUNT",
        "SHARE_FROM_NO",
        "SHARE_PER_AMT",
        "SHARE_FROM_NO_API",
      ],
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        return dependentFieldsValues?.IS_CR_AMOUNT?.value === "DISABLE";
      },
      validate: (currentField, dependentFields) => {
        if (dependentFields?.IS_MANDATORY_AMOUNT?.value === "Y") {
          return "Credit is required.";
        } else {
          return "";
        }
      },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (!currentField.value || formState?.isSubmitting) return {};

        const postData = await validateCredit({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          AMOUNT: currentField?.value ?? "",
          SHARE_FROM_NO:
            Number(dependentFieldsValues?.SHARE_FROM_NO?.value ?? 0) > 0
              ? dependentFieldsValues?.SHARE_FROM_NO?.value
              : dependentFieldsValues?.SHARE_FROM_NO_API?.value,
          SHARE_PER_AMT: dependentFieldsValues?.SHARE_PER_AMT?.value ?? "",
          WORKING_DATE: authState?.workingDate ?? "",
          USERNAME: authState?.user?.id ?? "",
          USERROLE: authState?.role,
          SCREEN_REF: formState?.docCD,
        });

        const returnVal: any = await handleDisplayMessages(
          postData,
          formState?.MessageBox
        );

        if (isEmpty(returnVal)) {
          return {
            AMOUNT: {
              value: "",
              isFieldFocused: true,
              ignoreUpdate: true,
            },

            SHARE_TO_NO: {
              value: "",
            },
            NO_OF_SHARE: {
              value: "",
            },
            SHARE_FROM_NO: {
              value: "",
              ignoreUpdate: true,
            },
          };
        } else {
          return {
            SHARE_TO_NO: {
              value: returnVal?.SHARE_TO_NO,
            },
            NO_OF_SHARE: {
              value: returnVal?.NO_OF_SHARE,
            },
            SHARE_FROM_NO: {
              value: returnVal?.SHARE_FROM_NO,
              ignoreUpdate: true,
            },
          };
        }
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "DEBIT",
      fullWidth: true,
      textFieldStyle: {
        "& .MuiInputBase-input": {
          textAlign: "right",
        },
      },
      label: "Debit",
      isReadOnly: true,
      GridProps: {
        xs: 12,
        sm: 3,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "divider",
      },
      name: "OppositeAccount_ignoreField",
      label: "OppositeAccount",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
      dependentFields: ["IS_VISI_REVACCT"],
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (dependentFieldsValues?.IS_VISI_REVACCT?.value === "N") {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      render: { componentType: "checkbox" },
      name: "PAYSLIP",
      label: "Payslip",
      autoComplete: "off",
      GridProps: {
        xs: 12,
        sm: 1,
        md: 1,
        lg: 1,
        xl: 1,
      },
      dependentFields: ["IS_PAY_NEFT_CHECKBOX"],
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (dependentFieldsValues?.IS_PAY_NEFT_CHECKBOX?.value === "ENABLE") {
          return false;
        } else {
          return true;
        }
      },
      validationRun: "onChange",
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (Boolean(currentField?.value)) {
          return {
            NEFT: {
              value: false,
              ignoreUpdate: true,
            },
          };
        }
      },
    },
    {
      render: { componentType: "checkbox" },
      name: "NEFT",
      label: "NEFT",
      autoComplete: "off",
      GridProps: {
        xs: 12,
        sm: 1,
        md: 1,
        lg: 1,
        xl: 1,
      },
      dependentFields: ["IS_PAY_NEFT_CHECKBOX"],
      validationRun: "onChange",
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (dependentFieldsValues?.IS_PAY_NEFT_CHECKBOX?.value === "ENABLE") {
          return false;
        } else {
          return true;
        }
      },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (Boolean(currentField?.value)) {
          return {
            PAYSLIP: {
              value: false,
              ignoreUpdate: true,
            },
          };
        }
      },
    },

    {
      render: { componentType: "_accountNumber" },
      branchCodeMetadata: {
        name: "REV_BRANCH_CD",
        label: "AcBranch",
        required: false,
        placeholder: "BranchCode",
        dependentFields: ["IS_VISI_REVACCT"],
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          if (dependentFieldsValues?.IS_VISI_REVACCT?.value === "N") {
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
          const isHOBranch = await validateHOBranch(
            currentField,
            formState?.MessageBox,
            authState
          );
          if (isHOBranch) {
            return {
              REV_BRANCH_CD: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: false,
              },
            };
          }
          return {
            REV_ACCT_NM: { value: "" },
            REV_ACCT_TYPE: { value: "" },
            REV_ACCT_CD: { value: "", ignoreUpdate: false },
          };
        },
        schemaValidation: {},
        GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
      },
      accountTypeMetadata: {
        name: "REV_ACCT_TYPE",
        label: "AcType",
        placeholder: "AccountType",
        required: false,
        dependentFields: ["REV_BRANCH_CD", "IS_VISI_REVACCT"],

        options: (dependentValue, formState, _, authState) => {
          if (dependentValue?.REV_BRANCH_CD?.value) {
            return GeneralAPI.get_Account_Type({
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: dependentValue?.REV_BRANCH_CD?.value ?? "",
              USER_NAME: authState?.user?.id ?? "",
              DOC_CD: "REV_ACCT_TYPE",
            });
          }
          return [];
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          if (dependentFieldsValues?.IS_VISI_REVACCT?.value === "N") {
            return true;
          } else {
            return false;
          }
        },
        _optionsKey: (dependentValue, _, ___, authState) => {
          return [
            "get_Account_Type-REV_ACCT_TYPE",
            authState?.companyID,
            authState?.user?.id,
            dependentValue?.REV_BRANCH_CD?.value,
            "REV_ACCT_TYPE",
          ];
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
            !dependentFieldValues?.REV_BRANCH_CD?.value?.trim()
          ) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "enterBranchCode",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            if (buttonName === "Ok") {
              return {
                REV_ACCT_TYPE: {
                  value: "",
                  isFieldFocused: false,
                  ignoreUpdate: false,
                },
                REV_BRANCH_CD: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          }
          return {
            REV_ACCT_CD: { value: "", ignoreUpdate: false },
            REV_ACCT_NM: { value: "" },
          };
        },
        schemaValidation: {},
        GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
      },
      accountCodeMetadata: {
        name: "REV_ACCT_CD",
        label: "AcCode",
        dependentFields: [
          "REV_ACCT_TYPE",
          "REV_ACCT_CD",
          "REV_BRANCH_CD",
          "IS_VISI_REVACCT",
        ],
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          if (dependentFieldsValues?.IS_VISI_REVACCT?.value === "N") {
            return true;
          } else {
            return false;
          }
        },
        placeholder: "AccountNumber",
        required: false,
        runPostValidationHookAlways: true,
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (
            currentField.value &&
            dependentFieldValues?.REV_ACCT_TYPE?.value?.length === 0
          ) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "EnterAccountType",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });
            if (buttonName === "Ok") {
              return {
                REV_ACCT_TYPE: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
                REV_ACCT_CD: {
                  value: "",
                  isFieldFocused: false,
                  ignoreUpdate: false,
                },
              };
            }
          } else if (
            currentField?.value &&
            dependentFieldValues?.REV_BRANCH_CD?.value &&
            dependentFieldValues?.REV_ACCT_TYPE?.value
          ) {
            const reqParameters = {
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: dependentFieldValues?.REV_BRANCH_CD?.value ?? "",
              ACCT_TYPE: dependentFieldValues?.REV_ACCT_TYPE?.value ?? "",
              ACCT_CD:
                utilFunction.getPadAccountNumber(
                  currentField?.value,
                  dependentFieldValues?.REV_ACCT_TYPE?.optionData?.[0]
                ) ?? "",

              WORKING_DATE: authState?.workingDate ?? "",
              USERNAME: authState?.user?.id ?? "",
              USERROLE: authState?.role ?? "",
              SCREEN_REF: formState?.docCD ?? "",
            };

            let postData = await GeneralAPI.getAccNoValidation(reqParameters);

            const isReturn = await handleDisplayMessages(
              postData?.MSG,
              formState?.MessageBox
            );

            if (!isEmpty(isReturn)) {
              formState?.setDataOnFieldChange("OPP_ACCT_DATA", {
                oppAcctData: {
                  ACCT_CD:
                    utilFunction.getPadAccountNumber(
                      currentField?.value,
                      dependentFieldValues?.REV_ACCT_TYPE?.optionData?.[0]
                    ) ?? {},
                  BRANCH_CD: dependentFieldValues?.REV_BRANCH_CD?.value ?? "",
                  ACCT_TYPE: dependentFieldValues?.REV_ACCT_TYPE?.value ?? "",
                  COMP_CD: authState?.companyID ?? "",
                },
              });
              return {
                REV_ACCT_CD: {
                  value:
                    utilFunction.getPadAccountNumber(
                      currentField?.value,
                      dependentFieldValues?.REV_ACCT_TYPE?.optionData?.[0]
                    ) ?? {},
                  isFieldFocused: false,
                  ignoreUpdate: true,
                },

                REV_ACCT_NM: {
                  value: postData?.ACCT_NM ?? "",
                },
                CHEQUE_TYPE_CD: {
                  value: postData?.TYPE_CD ?? "",
                },
              };
            } else {
              return {
                REV_ACCT_CD: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
                REV_ACCT_NM: { value: "" },
              };
            }
          } else if (!currentField?.value) {
            formState?.setDataOnFieldChange("OPP_ACCT_DATA", {
              oppAcctData: {},
            });
            return {
              REV_ACCT_NM: { value: "" },
            };
          }
          return {};
        },
        fullWidth: true,
        schemaValidation: {},
        GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
      },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "CHEQUE_NO",
      label: "Chequeno",
      FormatProps: {
        allowNegative: false,
        allowLeadingZeros: true,
        isAllowed: (values) => {
          if (values?.value?.length > 9) {
            return false;
          }
          return true;
        },
      },
      GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
      dependentFields: [
        "IS_CHQ_VISIB",
        "REV_BRANCH_CD",
        "REV_ACCT_TYPE",
        "REV_ACCT_CD",
        "CHEQUE_TYPE_CD",
      ],
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (dependentFieldsValues?.IS_CHQ_VISIB?.value === "Y") {
          return false;
        } else {
          return true;
        }
      },
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        auth,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        const getVal = (key) => dependentFieldsValues?.[key]?.value;
        const acctCd = getVal("REV_ACCT_CD");
        const acctType = getVal("REV_ACCT_TYPE");
        const acctTypeOptions =
          dependentFieldsValues?.["REV_ACCT_TYPE"]?.optionData?.[0] ?? {};

        if (field.value && !acctCd?.length) {
          const btn = await formState?.MessageBox({
            messageTitle: "Information",
            message: "EnterAccountInformation",
            buttonNames: ["Ok"],
          });
          if (btn === "Ok") {
            return {
              CHEQUE_NO: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: true,
              },
              REV_ACCT_TYPE: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: true,
              },
            };
          }
        }

        if (field.value && acctCd?.length) {
          const paddedAcct = utilFunction.getPadAccountNumber(
            acctCd,
            acctTypeOptions
          );
          const postData = await GeneralAPI.getChequeNoValidation({
            BRANCH_CD: getVal("REV_BRANCH_CD"),
            ACCT_TYPE: acctType,
            ACCT_CD: paddedAcct,
            CHEQUE_NO: field.value,
            TYPE_CD: getVal("CHEQUE_TYPE_CD"),
            SCREEN_REF: formState?.docCD,
          });

          if (postData) {
            const msg = await handleDisplayMessages(
              postData,
              formState?.MessageBox
            );
            if (!isEmpty(msg)) {
              return {
                CHEQUE_NO: {
                  value: field?.value,
                  isFieldFocused: false,
                  ignoreUpdate: true,
                },
              };
            } else {
              return {
                CHEQUE_NO: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            }
          }
        }
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "REV_ACCT_NM",
      label: "AcName",
      isReadOnly: true,
      ignoreInSubmit: true,
      GridProps: { xs: 12, sm: 4, md: 4, lg: 4, xl: 4 },
      dependentFields: ["IS_VISI_REVACCT"],
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (dependentFieldsValues?.IS_VISI_REVACCT?.value === "N") {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "IS_CR_AMOUNT",
      ignoreInSubmit: true,
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "IS_CHQ_VISIB",
      ignoreInSubmit: true,
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "IS_MANDATORY_AMOUNT",
      ignoreInSubmit: true,
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "IS_MANDATORY_CERTI_NO",
      ignoreInSubmit: true,
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "IS_NO_OF_SHARE_AMT",
      ignoreInSubmit: true,
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "IS_PAY_NEFT_CHECKBOX",
      ignoreInSubmit: true,
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "IS_SHARE_FROM_NO",
      ignoreInSubmit: true,
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "IS_SHARE_PER_AMT",
      ignoreInSubmit: true,
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "IS_SHARE_TO_NO",
      ignoreInSubmit: true,
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "IS_VISI_REVACCT",
      ignoreInSubmit: true,
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "WORKING_DT",
      ignoreInSubmit: true,
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "CHEQUE_TYPE_CD",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "SDC_DISPLAY",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "SHARE_FROM_NO_API",
      ignoreInSubmit: true,
    },
  ],
};
