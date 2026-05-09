import { GridMetaDataType, utilFunction } from "@acuteinfo/common-base";
import * as API from "../api";
import {
  handleDisplayMessages,
  validateHOBranch,
} from "components/utilFunction/function";
import { GeneralAPI } from "registry/fns/functions";
export const retrieveForm = {
  form: {
    name: "fd-printing-information",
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
    },
  },
  fields: [
    {
      render: {
        componentType: "autocomplete",
      },
      name: "PRINT_TEMPLATE",
      label: "Print Template",
      fullWidth: true,
      options: API.getFdPrintTempDdw,
      _optionsKey: () => ["getFdPrintTempDdw-FD_PRINT"],
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        if (formState?.current?.FD_ALLOW_DUPLICATE === "0") {
          return true;
        } else {
          return false;
        }
      },
      GridProps: {
        xs: 3,
        md: 3,
        sm: 3,
        lg: 3,
        xl: 3,
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "FROM",
      label: "From",
      isWorkingDate: true,
      fullWidth: true,
      format: "dd/MM/yyyy",
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        if (formState?.current?.FD_DISABLE_DATE === "Y") {
          return true;
        } else {
          return false;
        }
      },
      GridProps: {
        xs: 2,
        md: 2,
        sm: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "TO",
      label: "To",
      isWorkingDate: true,
      fullWidth: true,
      format: "dd/MM/yyyy",
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        if (formState?.current?.FD_DISABLE_DATE === "Y") {
          return true;
        } else {
          return false;
        }
      },
      GridProps: {
        xs: 2,
        md: 2,
        sm: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "Retrieve_data",
      label: "Retrieve",
      placeholder: "",
      type: "text",
      GridProps: {
        xs: 2,
        md: 2,
        sm: 2,
        lg: 2,
        xl: 2,
      },
    },
  ],
};

export const RetrieveGrid: GridMetaDataType = {
  gridConfig: {
    dense: true,
    gridLabel: "",
    rowIdColumn: "SR_NO",
    defaultColumnConfig: {
      width: 150,
      maxWidth: 250,
      minWidth: 100,
    },
    allowColumnReordering: true,
    disableSorting: false,
    hideHeader: false,
    disableGroupBy: true,
    enablePagination: true,
    pageSizes: [25, 40, 50],
    defaultPageSize: 25,
    containerHeight: {
      min: "100vh",
      max: "100vh",
    },
    occupiedHeight: {
      min: "307px",
      max: "307px",
    },
    allowFilter: false,
    allowColumnHiding: false,
    isCusrsorFocused: true,
  },
  columns: [
    {
      accessor: "ACCT_TYPE",
      columnName: "Type",
      sequence: 1,
      alignment: "left",
      componentType: "default",
      width: 80,
      minWidth: 80,
      maxWidth: 100,
    },
    {
      accessor: "ACCT_CD",
      columnName: "ACNumber",
      sequence: 2,
      alignment: "left",
      componentType: "default",
      width: 100,
      minWidth: 100,
      maxWidth: 120,
    },
    {
      accessor: "ACCT_NM",
      columnName: "AccountName",
      sequence: 3,
      alignment: "left",
      componentType: "default",
      width: 180,
      minWidth: 180,
      maxWidth: 200,
    },
    {
      accessor: "FD_NO",
      columnName: "FDNo",
      sequence: 4,
      alignment: "left",
      componentType: "default",
      width: 120,
      minWidth: 120,
      maxWidth: 150,
    },
    {
      accessor: "ENTERED_DATE",
      columnName: "EnteredDate",
      sequence: 5,
      alignment: "left",
      componentType: "date",
      width: 120,
      minWidth: 120,
      maxWidth: 150,
    },
    {
      accessor: "STATUS",
      columnName: "Status",
      alignment: "left",
      sequence: 6,
      componentType: "default",
      width: 100,
      minWidth: 100,
      maxWidth: 120,
    },
    {
      accessor: "PRINT_CNT",
      columnName: "PrintCnt",
      sequence: 7,
      alignment: "right",
      componentType: "default",
      width: 80,
      minWidth: 80,
      maxWidth: 100,
    },
    {
      accessor: "CASH_DENO_FLG",
      columnName: "CashDeno",
      sequence: 8,
      alignment: "center",
      componentType: "default",
      width: 120,
      minWidth: 120,
      maxWidth: 150,
    },
    {
      accessor: "AUTO_MANUAL",
      columnName: "Renew",
      sequence: 9,
      alignment: "left",
      componentType: "default",
      width: 80,
      minWidth: 80,
      maxWidth: 100,
    },
    {
      accessor: "PRINT_DT",
      columnName: "Print Dt",
      sequence: 10,
      alignment: "left",
      componentType: "date",
      width: 150,
      minWidth: 150,
      maxWidth: 180,
    },
  ],
};

export const fdChargesForm = {
  form: {
    name: "fdChargesInformation",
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
    },
  },
  fields: [
    {
      render: {
        componentType: "autocomplete",
      },
      name: "TYPE_CD",
      label: "Charges Through",
      fullWidth: true,
      options: API.getFdChargesDdw,
      _optionsKey: () => ["getFdChargesDdw"],
      GridProps: { xs: 2, sm: 2, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "spacer",
      },
      name: "Spacer1",
      GridProps: { xs: 10, sm: 10, md: 10, lg: 10, xl: 10 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "COMP_CD",
      defaultValue: (formState, authState) => authState?.companyID ?? "",
      ignoreInSubmit: (dependentField, formState, currentField) => {
        if (
          dependentField?.TYPE_CD?.value &&
          dependentField?.TYPE_CD?.value === "6"
        ) {
          return false;
        } else {
          return true;
        }
      },
      GridProps: { xs: 10, sm: 10, md: 10, lg: 10, xl: 10 },
    },
    {
      render: {
        componentType: "_accountNumber",
      },
      branchCodeMetadata: {
        required: false,
        schemaValidation: {},
        dependentFields: ["TYPE_CD"],
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          authState
        ) => {
          if (formState?.isSubmitting) return {};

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

          return {
            ACCT_TYPE: { value: "" },
            ACCT_CD: { value: "" },
          };
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          if (
            dependentFieldsValues?.TYPE_CD?.value &&
            dependentFieldsValues?.TYPE_CD?.value === "6"
          ) {
            return false;
          } else {
            return true;
          }
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          if (
            dependentField?.TYPE_CD?.value &&
            dependentField?.TYPE_CD?.value === "6"
          ) {
            return false;
          } else {
            return true;
          }
        },
        GridProps: { xs: 2.4, sm: 2.4, md: 2.4, lg: 2.4, xl: 12 },
        runPostValidationHookAlways: true,
      },
      accountTypeMetadata: {
        dependentFields: ["BRANCH_CD", "TYPE_CD"],
        validationRun: "onChange",
        required: false,
        schemaValidation: {},
        isFieldFocused: true,
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (field?.value && !dependentFieldValues?.BRANCH_CD?.value) {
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
                  ignoreUpdate: true,
                },
                BRANCH_CD: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
                ACCT_CD: { value: "", ignoreUpdate: false },
              };
            }
          }
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          if (
            dependentFieldsValues?.TYPE_CD?.value &&
            dependentFieldsValues?.TYPE_CD?.value === "6"
          ) {
            return false;
          } else {
            return true;
          }
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return dependentField?.TYPE_CD?.value === "4";
        },
        runPostValidationHookAlways: true,
        GridProps: { xs: 2.4, sm: 2.4, md: 2.4, lg: 2.4, xl: 12 },
      },
      accountCodeMetadata: {
        name: "ACCT_CD",
        label: "",
        required: false,
        schemaValidation: {},
        autoComplete: "off",
        dependentFields: ["BRANCH_CD", "ACCT_TYPE", "TYPE_CD"],
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (currentField?.value && !dependentFieldsValues?.ACCT_TYPE?.value) {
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
            const reqParameters = {
              COMP_CD: authState?.companyID ?? "",
              ACCT_TYPE: dependentFieldsValues?.ACCT_TYPE?.value ?? "",
              ACCT_CD: utilFunction?.getPadAccountNumber(
                currentField?.value,
                dependentFieldsValues?.ACCT_TYPE?.optionData?.[0] ?? ""
              ),
              BRANCH_CD: dependentFieldsValues?.BRANCH_CD?.value ?? "",
              GD_TODAY_DT: authState?.workingDate ?? "",
              SCREEN_REF: formState?.docCD ?? "",
            };
            let postData = await GeneralAPI.getAccNoValidation(reqParameters);
            let returnVal;
            const response: any = await handleDisplayMessages(
              postData?.MSG,
              formState?.MessageBox
            );
            if (Object.keys(response).length > 0) {
              returnVal = response;
            } else {
              returnVal = "";
            }
            console.log("response: ", response);
            return {
              ACCT_CD: returnVal
                ? {
                    value: utilFunction?.getPadAccountNumber(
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
              ACCT_NM: {
                value: postData?.ACCT_NM ?? "",
              },
            };
          } else if (!currentField?.value) {
            return {
              ACCT_NM: { value: "" },
            };
          }
          return {};
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          if (
            dependentFieldsValues?.TYPE_CD?.value &&
            dependentFieldsValues?.TYPE_CD?.value === "6"
          ) {
            return false;
          } else {
            return true;
          }
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return dependentField?.TYPE_CD?.value === "4";
        },
        GridProps: { xs: 2.4, sm: 2.4, md: 2.4, lg: 2.4, xl: 12 },
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_NM",
      label: "AccountName",
      type: "text",
      isReadOnly: true,
      dependentFields: ["TYPE_CD"],
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (
          dependentFieldsValues?.TYPE_CD?.value &&
          dependentFieldsValues?.TYPE_CD?.value === "6"
        ) {
          return false;
        } else {
          return true;
        }
      },
      ignoreInSubmit: (dependentField, formState, currentField) => {
        if (
          dependentField?.TYPE_CD?.value &&
          dependentField?.TYPE_CD?.value === "6"
        ) {
          return false;
        } else {
          return true;
        }
      },
      GridProps: { xs: 4.8, sm: 4.8, md: 4.8, lg: 4.8, xl: 12 },
    },
  ],
};
