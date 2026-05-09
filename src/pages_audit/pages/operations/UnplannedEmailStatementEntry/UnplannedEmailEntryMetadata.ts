import {
  GridMetaDataType,
  lessThanDate,
  utilFunction,
} from "@acuteinfo/common-base";
import { validateHOBranch } from "components/utilFunction/function";
import { GeneralAPI } from "registry/fns/functions";
import { ValidateEmailId } from "../acct-mst/api";
import { isValid } from "date-fns";
import * as API from "./api";

export const handleDisplayMessages = async (data, formState) => {
  for (const obj of data?.MSG ?? []) {
    if (obj?.O_STATUS === "999") {
      formState?.handleButtonDisable(false);
      await formState.MessageBox({
        messageTitle: obj?.O_MSG_TITLE?.length
          ? obj?.O_MSG_TITLE
          : "ValidationFailed",
        message: obj?.O_MESSAGE ?? "",
        icon: "ERROR",
      });
      break;
    } else if (obj?.O_STATUS === "9") {
      formState?.handleButtonDisable(false);
      await formState.MessageBox({
        messageTitle: obj?.O_MSG_TITLE?.length ? obj?.O_MSG_TITLE : "Alert",
        message: obj?.O_MESSAGE ?? "",
        icon: "WARNING",
      });
      continue;
    } else if (obj?.O_STATUS === "99") {
      formState?.handleButtonDisable(false);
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
      formState?.handleButtonDisable(false);
      return data;
    }
  }
};

export const UnplannedEmailEntrymetadata = {
  form: {
    name: "UnplannedEmailEntryForm",
    label: "UnplannedEmailStatement",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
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
        GridProps: { xs: 12, sm: 4, md: 2.5, lg: 2.5, xl: 2.5 },
      },
      accountTypeMetadata: {
        name: "ACCT_TYPE",
        runExternalFunction: true,
        isFieldFocused: true,
        validationRun: "all",
        dependentFields: ["BRANCH_CD"],
        options: (dependentValue, formState, _, authState) => {
          if (dependentValue?.BRANCH_CD?.value) {
            return GeneralAPI.get_Account_Type({
              COMP_CD: authState?.companyID,
              BRANCH_CD: dependentValue?.BRANCH_CD?.value,
              USER_NAME: authState?.user?.id,
              DOC_CD: formState?.docCD,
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
            formState?.docCD,
          ];
        },
        postValidationSetCrossFieldValues: async (field, formState) => {
          if (field?.value) {
            return {
              ACCT_CD: { value: "" },
            };
          }
        },
        runPostValidationHookAlways: true,
        GridProps: { xs: 12, sm: 4, md: 2.5, lg: 2.5, xl: 2.5 },
      },
      accountCodeMetadata: {
        name: "ACCT_CD",
        render: {
          componentType: "textField",
        },
        validate: (columnValue) => {
          let regex = /^[^!&]*$/;
          if (!regex.test(columnValue.value)) {
            return "Special Characters (!, &) not Allowed";
          }
          return "";
        },
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          authState,
          dependentValue
        ) => {
          if (
            field?.value &&
            dependentValue?.BRANCH_CD?.value &&
            dependentValue?.ACCT_TYPE?.value
          ) {
            let otherAPIRequestPara = {
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: dependentValue?.BRANCH_CD?.value ?? "",
              ACCT_TYPE: dependentValue?.ACCT_TYPE?.value ?? "",
              ACCT_CD:
                utilFunction.getPadAccountNumber(
                  field?.value,
                  dependentValue?.ACCT_TYPE?.optionData?.[0]
                ) ?? "",
              GD_TODAY_DT: authState?.workingDate ?? "",
              SCREEN_REF: formState?.docCD ?? "",
            };
            formState?.handleButtonDisable(true);
            let postData = await API.validateAccountUnplannedEmail(
              otherAPIRequestPara
            );

            const returnValue = await handleDisplayMessages(
              postData,
              formState
            );
            return {
              ACCT_CD: returnValue
                ? {
                    value: utilFunction.getPadAccountNumber(
                      field?.value,
                      dependentValue?.ACCT_TYPE?.optionData?.[0]
                    ),
                    ignoreUpdate: true,
                    isFieldFocused: false,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
              ACCT_NM: { value: returnValue?.ACCT_NM ?? "" },
              MAIL_ID: { value: returnValue?.MAIL_ID ?? "" },
            };
          } else if (!field.value) {
            formState?.handleButtonDisable(false);
            return {
              ACCT_NM: { value: "" },
              MAIL_ID: { value: "" },
            };
          }
          return {};
        },
        runPostValidationHookAlways: true,
        fullWidth: true,
        GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_NM",
      label: "AccountName",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 5, lg: 5, xl: 5 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "MAIL_ID",
      label: "EmailId",
      placeholder: "EnterEmailId",
      autoComplete: "off",
      maxLength: 60,
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        ___,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (field?.value) {
          const postData = await ValidateEmailId({
            columnValue: field,
            flag: "N",
          });
          const EMAIL_ID_STATUS = postData?.[0]?.EMAIL_ID_STATUS;
          if (EMAIL_ID_STATUS === "0") {
            const btnName = await formState.MessageBox({
              messageTitle: "ValidationFailed",
              message: "PleaseEnterValidEmailID",
              icon: "ERROR",
            });
            if (btnName === "Ok") {
              return {
                MAIL_ID: {
                  value: "",
                  ignoreUpdate: false,
                  isFieldFocused: true,
                },
              };
            }
          }
        }
      },
      type: "text",
      txtTransform: "lowercase",
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      GridProps: { xs: 12, sm: 6, md: 6, lg: 6, xl: 6 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "FROM_DT",
      label: "fromDate",
      placeholder: "DD/MM/YYYY",
      format: "dd/MM/yyyy",
      required: true,
      validate: (currentField, dependentFields, formState) => {
        const fromDate = currentField?.value;
        const workingDate = formState?.workingDate;
        if (Boolean(fromDate) && !isValid(fromDate)) {
          return "Mustbeavaliddate";
        }
        if (
          lessThanDate(new Date(workingDate), new Date(fromDate), {
            ignoreTime: true,
          })
        ) {
          return "Futuredatesarenotallowed";
        }
        return "";
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["PleaseEnterFromDate"] }],
      },
      GridProps: { xs: 12, sm: 3, md: 3, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "TO_DT",
      label: "toDate",
      placeholder: "DD/MM/YYYY",
      format: "dd/MM/yyyy",
      required: true,
      dependentFields: ["FROM_DT"],
      runValidationOnDependentFieldsChange: true,
      validate: (currentField, dependentFields, formState) => {
        const toDate = currentField?.value;
        const fromDate = dependentFields?.FROM_DT?.value;
        const workingDate = formState?.workingDate;
        if (Boolean(toDate) && !isValid(toDate)) {
          return "Mustbeavaliddate";
        }
        if (
          lessThanDate(new Date(workingDate), new Date(toDate), {
            ignoreTime: true,
          })
        ) {
          return "Futuredatesarenotallowed";
        }
        if (
          lessThanDate(new Date(toDate), new Date(fromDate), {
            ignoreTime: true,
          })
        ) {
          return "dateValidationMessage";
        }
        return "";
      },

      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["PleaseEnterToDate"] }],
      },
      GridProps: { xs: 12, sm: 3, md: 3, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "datetimePicker",
      },
      name: "ENTERED_DT",
      label: "EnteredDate",
      placeholder: "EnteredDate",
      isReadOnly: true,
      shouldExclude(fieldData, dependentFields, formState) {
        if (formState?.formMode === "view" || formState?.formMode === "edit") {
          return false;
        } else {
          return true;
        }
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 3, xl: 3 },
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
      GridProps: { xs: 12, sm: 4, md: 3, lg: 3, xl: 3 },
    },
  ],
};

export const UnplannedEmailgridmetadata: GridMetaDataType = {
  gridConfig: {
    dense: false,
    gridLabel: "",
    rowIdColumn: "TRAN_CD",
    defaultColumnConfig: {
      width: 400,
      maxWidth: 450,
      minWidth: 300,
    },
    allowColumnReordering: true,
    hideHeader: false,
    disableGroupBy: true,
    enablePagination: true,
    pageSizes: [30, 40, 50],
    defaultPageSize: 30,
    containerHeight: {
      min: "100vh",
      max: "100vh",
    },
    occupiedHeight: {
      min: "215px",
      max: "215px",
    },
    isCusrsorFocused: true,
    allowRowSelection: false,
  },

  columns: [
    {
      accessor: "SR_NO",
      columnName: "SrNo",
      sequence: 1,
      alignment: "left",
      componentType: "default",
      width: 80,
      minWidth: 50,
      maxWidth: 100,
      isAutoSequence: true,
    },
    {
      accessor: "FULL_AC_NO",
      columnName: "AccountNum",
      sequence: 2,
      alignment: "left",
      componentType: "default",
      width: 200,
      minWidth: 180,
      maxWidth: 220,
    },
    {
      accessor: "ACCT_NM",
      columnName: "AccountName",
      sequence: 3,
      alignment: "left",
      componentType: "default",
      width: 250,
      minWidth: 200,
      maxWidth: 280,
    },
    {
      accessor: "MAIL_ID",
      columnName: "EmailId",
      sequence: 4,
      alignment: "left",
      componentType: "default",
      width: 220,
      minWidth: 200,
      maxWidth: 250,
    },
    {
      accessor: "FROM_DT",
      columnName: "fromDate",
      componentType: "date",
      dateFormat: "dd/MM/yyyy",
      sequence: 5,
      alignment: "center",
      width: 120,
      minWidth: 100,
      maxWidth: 150,
    },
    {
      accessor: "TO_DT",
      columnName: "GeneralToDate",
      componentType: "date",
      dateFormat: "dd/MM/yyyy",
      sequence: 6,
      alignment: "center",
      width: 120,
      minWidth: 100,
      maxWidth: 150,
    },
    {
      accessor: "ENTERED_BY",
      columnName: "enteredBy",
      sequence: 7,
      alignment: "left",
      componentType: "default",
      width: 150,
      minWidth: 130,
      maxWidth: 170,
    },
    {
      accessor: "ENTERED_DT",
      columnName: "EnteredDate",
      componentType: "date",
      dateFormat: "dd/MM/yyyy HH:mm:ss",
      sequence: 8,
      alignment: "center",
      width: 180,
      minWidth: 150,
      maxWidth: 200,
    },
  ],
};
