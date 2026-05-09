import { utilFunction } from "@acuteinfo/common-base";
import { PREVENT_SPECIAL_CHAR } from "components/utilFunction/constant";
import {
  handleDisplayMessages,
  validateHOBranch,
} from "components/utilFunction/function";
import {
  format,
  isAfter,
  isBefore,
  isEqual,
  parse,
  startOfDay,
} from "date-fns";
import { isValid } from "date-fns/esm";
import { GeneralAPI } from "registry/fns/functions";
import { is } from "date-fns/locale";
import { t } from "i18next";

const showAlert = async (
  MessageBox: any,
  messageTitle: string,
  message: string
) => {
  const btn = await MessageBox({
    messageTitle,
    message,
    buttonNames: ["Ok"],
    icon: "WARNING",
  });
  return btn === "Ok";
};
// export const handleDisplayMessages = async (data, formState) => {
//   for (const obj of data?.MSG ?? []) {
//     if (obj?.O_STATUS === "999") {
//       await formState.MessageBox({
//         messageTitle: obj?.O_MSG_TITLE?.length
//           ? obj?.O_MSG_TITLE
//           : "ValidationFailed",
//         message: obj?.O_MESSAGE ?? "",
//         icon: "ERROR",
//       });
//       break;
//     } else if (obj?.O_STATUS === "9") {
//       await formState.MessageBox({
//         messageTitle: obj?.O_MSG_TITLE?.length ? obj?.O_MSG_TITLE : "Alert",
//         message: obj?.O_MESSAGE ?? "",
//         icon: "WARNING",
//       });
//       continue;
//     } else if (obj?.O_STATUS === "99") {
//       const buttonName = await formState.MessageBox({
//         messageTitle: obj?.O_MSG_TITLE?.length
//           ? obj?.O_MSG_TITLE
//           : "Confirmation",
//         message: obj?.O_MESSAGE ?? "",
//         buttonNames: ["Yes", "No"],
//         defFocusBtnName: "Yes",
//         icon: "CONFIRM",
//       });
//       if (buttonName === "No") {
//         break;
//       }
//     } else if (obj?.O_STATUS === "0") {
//       return data;
//     }
//   }
// };
export const RetrieveFormMetaData = {
  form: {
    name: "Retrieve-ACH-Outward-Form",
    label: "achDebRegRetrieve",
    validationRun: "onBlur",
    resetFieldOnUnmount: false,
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
      select: {
        fullWidth: true,
      },
      datePicker: {
        fullWidth: true,
      },
      numberFormat: {
        fullWidth: true,
      },
      typography: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: {
        componentType: "radio",
      },
      name: "FLAG",
      shouldExclude: (fieldData) =>
        !(fieldData?.value === "D" || fieldData?.value === "A"),
      label: "Retrieve",
      RadioGroupProps: { row: true },
      defaultValue: "D",
      options: [
        { label: "ApplicationDate", value: "D" },
        { label: "AccountNum", value: "A" },
      ],
      validationRun: "onChange",
      postValidationSetCrossFieldValues: (curr) => {
        if (curr.value) {
          return {
            ACCT_TYPE: {
              value: "",
            },
            ACCT_CD: {
              value: "",
            },
            ACCT_NM: {
              value: "",
            },
          };
        }
      },
      GridProps: {
        xs: 12,
        md: 12,
        sm: 12,
      },
    },
    // {
    //   render: {
    //     componentType: "textField",
    //   },
    //   name: "COMP_CD",
    //   label: "Comp cd",
    //   placeholder: "",
    //   defaultValue: (fs, au) => {
    //     return au?.companyID;
    //   },
    //   shouldExclude: (fieldData) => !(fieldData?.value === "A"),
    //   type: "text",
    //   isReadOnly: true,
    //   GridProps: { xs: 6, sm: 3, md: 3, lg: 3, xl: 3 },
    // },
    {
      render: { componentType: "_accountNumber" },
      branchCodeMetadata: {
        name: "BRANCH_CD",
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          authState
        ) => {
          const isHOBranch = await validateHOBranch(
            field,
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
          if (field?.value) {
            return {
              ACCT_TYPE: { value: "" },
              ACCT_CD: { value: "" },
            };
          } else if (!field.value) {
            formState.setDataOnFieldChange("IS_VISIBLE", {
              IS_VISIBLE: false,
            });
            return {
              ACCT_TYPE: { value: "" },
              ACCT_CD: { value: "" },
            };
          }
        },
        dependentFields: ["FLAG"],
        shouldExclude: (fieldData, dependentFieldValues, formState) =>
          dependentFieldValues?.FLAG?.value !== "A",
        runPostValidationHookAlways: true,
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2, xl: 2 },
      },
      accountTypeMetadata: {
        name: "ACCT_TYPE",
        runExternalFunction: true,
        isFieldFocused: true,
        validationRun: "all",
        dependentFields: ["BRANCH_CD", "FLAG"],
        options: (dependentValue, formState, _, authState) => {
          if (dependentValue?.BRANCH_CD?.value) {
            return GeneralAPI.get_Account_Type({
              COMP_CD: authState?.companyID,
              BRANCH_CD: dependentValue?.BRANCH_CD?.value,
              USER_NAME: authState?.user?.id,
              DOC_CD: authState?.companyID,
            });
          } else {
            return [];
          }
        },
        _optionsKey: (dependentValue, formState, ___, authState) => {
          return [
            "get_Account_Type",
            authState?.companyID,
            dependentValue?.BRANCH_CD?.value,
            authState?.user?.id,
            authState?.companyID,
          ];
        },
        shouldExclude: (fieldData, dependentFieldValues, formState) =>
          dependentFieldValues?.FLAG?.value !== "A",
        postValidationSetCrossFieldValues: async (field, formState) => {
          formState.setDataOnFieldChange("IS_VISIBLE", {
            IS_VISIBLE: false,
          });
          if (field?.value) {
            return {
              ACCT_CD: { value: "" },
            };
          }
        },
        runPostValidationHookAlways: true,
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2, xl: 2 },
      },

      accountCodeMetadata: {
        name: "ACCT_CD",
        label: "PartyAccNum",
        autoComplete: "off",
        dependentFields: ["ACCT_TYPE", "BRANCH_CD", "FLAG"],
        runPostValidationHookAlways: true,
        shouldExclude: (fieldData, dependentFieldValues, formState) =>
          dependentFieldValues?.FLAG?.value !== "A",
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (
            currentField?.value &&
            !dependentFieldValues?.ACCT_TYPE?.value?.length
          ) {
            const okPressed = await showAlert(
              formState?.MessageBox,
              "Alert",
              "EnterAccountType"
            );
            if (okPressed) {
              return {
                ACCT_CD: {
                  value: "",
                  isFieldFocused: false,
                  ignoreUpdate: true,
                },
                ACCT_TYPE: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          }

          if (
            currentField?.value &&
            dependentFieldValues?.BRANCH_CD?.value &&
            dependentFieldValues?.ACCT_TYPE?.value
          ) {
            const reqParameters = {
              BRANCH_CD: dependentFieldValues?.BRANCH_CD?.value ?? "",
              COMP_CD: authState?.companyID ?? "",
              ACCT_TYPE: dependentFieldValues?.ACCT_TYPE?.value ?? "",
              ACCT_CD: utilFunction?.getPadAccountNumber(
                currentField?.value,
                dependentFieldValues?.ACCT_TYPE?.optionData?.[0] ?? {}
              ),
              SCREEN_REF: authState?.companyID ?? "",
            };

            const postData = await GeneralAPI?.getAccNoValidation(
              reqParameters
            );
            const response: Record<string, any> = await handleDisplayMessages(
              postData?.MSG,
              formState?.MessageBox,
              {
                onYes: () => postData,
                onNo: () => ({}),
              }
            );

            const isValidResponse = Object?.keys(response || {})?.length > 0;
            return {
              ACCT_CD: isValidResponse
                ? {
                    value: utilFunction?.getPadAccountNumber(
                      currentField?.value,
                      dependentFieldValues?.ACCT_TYPE?.optionData
                    ),
                    ignoreUpdate: true,
                    isFieldFocused: false,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
              ACCT_NM: { value: isValidResponse ? postData?.ACCT_NM : "" },
            };
          }

          if (!currentField?.value) {
            return { ACCT_NM: { value: "" } };
          }

          return {};
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["PartyAccNumRequired"] }],
        },
        placeholder: "PartyAccNum",
        fullWidth: true,
        GridProps: { xs: 12, sm: 3, md: 2.5, lg: 2, xl: 2 },
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_NM",
      label: "AccountName",
      placeholder: "AccountName",
      type: "text",
      isReadOnly: true,
      dependentFields: ["FLAG"],
      GridProps: { xs: 12, sm: 8, md: 4, lg: 3, xl: 3 },
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        dependentFieldValues?.FLAG?.value !== "A",
    },
    {
      render: { componentType: "datePicker" },
      name: "FROM_DT",
      label: "fromDate",
      placeholder: "DD/MM/YYYY",
      fullWidth: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["FromDateIsRequired"] }],
      },
      runValidationOnDependentFieldsChange: true,
      dependentFields: ["TO_DT", "FLAG"],
      required: true,
      validate: (currentField, dependentField, formState, __) => {
        if (formState?.isSubmitting) return {};
        const onlyDate = (d) => startOfDay(new Date(d));
        const enteredDate = onlyDate(currentField?.value);
        const ValidUpTo = onlyDate(dependentField?.TO_DT?.value);
        if (
          isAfter(enteredDate, ValidUpTo)
          // isEqual(enteredDate, ValidUpTo)
        ) {
          return "FromDateshouldbelessthanorequaltoToDate";
        }
        return "";
      },
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        dependentFieldValues?.FLAG?.value !== "D",
      GridProps: { xs: 6, sm: 3, md: 3, lg: 3, xl: 3 },
    },
    {
      render: { componentType: "datePicker" },
      name: "TO_DT",
      label: "GeneralToDate",
      placeholder: "DD/MM/YYYY",
      fullWidth: true,
      dependentFields: ["FLAG"],
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ToDateRequired"] }],
      },
      required: true,
      runValidationOnDependentFieldsChange: true,
      GridProps: { xs: 6, sm: 3, md: 3, lg: 3, xl: 3 },
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        dependentFieldValues?.FLAG?.value !== "D",
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "STATUS",
      label: "Status",
      defaultValueKey: "defaultValue",
      validationRun: "all",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["StatusRequired"] }],
      },
      dependentFields: ["FLAG"],
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        dependentFieldValues?.FLAG?.value !== "D",
      required: true,
      options: [
        {
          label: "All",
          value: "ALL",
          defaultValue: "ALL",
        },
        {
          label: "Accept",
          value: "A",
          defaultValue: "ALL",
        },
        {
          label: "Reject",
          value: "R",
          defaultValue: "ALL",
        },
        {
          label: "Cancel",
          value: "C",
          defaultValue: "ALL",
        },
        {
          label: "Pending",
          value: "P",
          defaultValue: "ALL",
        },
      ],
      GridProps: { xs: 6, sm: 3, md: 3, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "UMRN",
      label: "UMRN",
      placeholder: "UMRN",
      type: "text",
      maxLength: 30,
      GridProps: { xs: 12, sm: 8, md: 4, lg: 3, xl: 3 },
    },
  ],
};
