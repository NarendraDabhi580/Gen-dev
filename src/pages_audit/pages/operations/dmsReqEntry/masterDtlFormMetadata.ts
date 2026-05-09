import { MasterDetailsMetaData, utilFunction } from "@acuteinfo/common-base";
import {
  handleDisplayMessages,
  validateHOBranch,
} from "components/utilFunction/function";
import { isEmpty } from "lodash";
import { GeneralAPI } from "registry/fns/functions";
import * as API from "../dmsReqEntry/api";
import { init } from "ace-builds/src-noconflict/ext-keybinding_menu";
import { de } from "date-fns/locale";
import { _isVisible } from "ag-grid-community";

export const masterDtlFormMetadata: MasterDetailsMetaData = {
  masterForm: {
    form: {
      name: "DmsReqEntryForm",
      label: "New Branch Banking Request",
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
        select: {
          fullWidth: true,
        },
      },
    },
    fields: [
      {
        render: { componentType: "hidden" },
        name: "REQUEST_CD",
      },
      {
        render: {
          componentType: "datePicker",
        },
        name: "TRAN_DT",
        label: "Date",
        type: "text",
        isWorkingDate: true,
        isReadOnly: true,
        GridProps: {
          xs: 12,
          sm: 6,
          md: 5,
          lg: 5,
          xl: 5,
        },
      },
      {
        render: {
          componentType: "autocomplete",
        },
        name: "FILE_TYPE",
        label: "fileType",
        placeholder: "selectFileType",
        type: "text",
        isFieldFocused: true,
        __VIEW__: { isReadOnly: true },

        options: () => [
          { label: "PDF File", value: "1" },
          { label: "Image File", value: "2" },
        ],
        _optionsKey: "getFileTypeOptions",
        fullWidth: true,
        GridProps: {
          xs: 6,
          sm: 6,
          md: 4,
          lg: 4,
          xl: 4,
        },
      },

      {
        render: { componentType: "autocomplete" },
        name: "C_DOC_CD",
        label: "operationdoccode",
        initialValue: "",
        __VIEW__: { isReadOnly: true },
        type: "text",
        fullWidth: true,
        required: true,
        placeholder: "selectoperationdoccode",
        options: () => {
          return API.getTBGdmsscrdddw();
        },
        _optionsKey: () => ["getTBGdmsscrdddw"],
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["operationcodeRequired"] }],
        },
        // isFieldFocused: true,
        GridProps: { xs: 12, sm: 6, md: 4, lg: 4, xl: 4 },
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          const options = field?.optionData ?? [];
          const selectedValue = field?.value;
          const item =
            Array.isArray(options) &&
            options.find((e) => e?.value === selectedValue);
          if (!item) {
            return {};
          }
          return {
            OFFICER_OPERATION_NAME: {
              value: item?.OFFICER_OPERATION_NAME || "",
            },
            O_DOC_CODE: {
              value: item?.O_DOC_CD || "",
            },
          };
        },

        optionsGridColDef: {
          label: {
            isVisible: false,
          },
          value: {
            isVisible: false,
          },
          COMP_CD: {
            sequence: 2,
            columnName: "COMP CD",
            alignment: "left",
            componentType: "default",
            width: 50,
            minWidth: 50,
            maxWidth: 80,
          },
          BRANCH_CD: {
            sequence: 3,
            columnName: "Branch Code",
            alignment: "left",
            componentType: "default",
            width: 50,
            minWidth: 50,
            maxWidth: 80,
          },
          C_DOC_CD: {
            sequence: 4,
            columnName: "screenDocCode",
            alignment: "left",
            componentType: "default",
            width: 110,
            minWidth: 100,
            maxWidth: 150,
          },
          O_DOC_CD: {
            sequence: 5,
            columnName: "officerDocCode",
            alignment: "left",
            componentType: "default",
            width: 110,
            minWidth: 100,
            maxWidth: 150,
          },
          OPERATION_NAME: {
            sequence: 5,
            columnName: "Operation Name",
            alignment: "left",
            componentType: "default",
            width: 110,
            minWidth: 100,
            maxWidth: 150,
          },
        },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "OFFICER_OPERATION_NAME",
        label: "OfficerScreenName",
        type: "text",
        isReadOnly: true,
        GridProps: {
          xs: 12,
          sm: 6,
          md: 5,
          lg: 5,
          xl: 5,
        },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "O_DOC_CODE",
        label: "OfficerScreenCode",
        type: "text",
        isReadOnly: true,
        GridProps: {
          xs: 12,
          sm: 6,
          md: 5,
          lg: 5,
          xl: 5,
        },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "ENTRY_DESCRIPTION",
        label: "RequestDescription",
        // placeholder: "enterRequestDescription",
        type: "text",
        maxRows: 5,
        __VIEW__: { isReadOnly: true },
        multiline: true,
        fullWidth: true,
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
          componentType: "_accountNumber",
        },
        branchCodeMetadata: {
          name: "P_BRANCH_CD",
          required: false,
          schemaValidation: {},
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
                P_BRANCH_CD: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            }

            return {
              P_ACCT_TYPE: { value: "" },
              P_ACCT_CD: { value: "" },
              CUSTOMER_ID: { value: "" },
              CONTACT2: { value: "" },
              PAN_NO: { value: "" },
            };
          },

          GridProps: { xs: 12, sm: 4, md: 3, lg: 2, xl: 2 },
          runPostValidationHookAlways: true,
        },
        accountTypeMetadata: {
          name: "P_ACCT_TYPE",
          dependentFields: ["P_BRANCH_CD"],
          validationRun: "onChange",
          required: false,
          schemaValidation: {},
          // isFieldFocused: true,
          postValidationSetCrossFieldValues: async (
            field,
            formState,
            authState,
            dependentFieldValues
          ) => {
            if (formState?.isSubmitting) return {};
            if (field?.value && !dependentFieldValues?.P_BRANCH_CD?.value) {
              let buttonName = await formState?.MessageBox({
                messageTitle: "ValidationFailed",
                message: "enterBranchCode",
                buttonNames: ["Ok"],
                icon: "ERROR",
              });

              if (buttonName === "Ok") {
                return {
                  P_BRANCH_CD: {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: true,
                  },
                  P_ACCT_TYPE: {
                    value: "",
                    isFieldFocused: false,
                    ignoreUpdate: true,
                  },
                  P_ACCT_CD: { value: "", ignoreUpdate: false },
                };
              }
            }
          },
          runPostValidationHookAlways: true,
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 2.5 },
        },
        accountCodeMetadata: {
          name: "P_ACCT_CD",
          autoComplete: "off",
          required: false,
          schemaValidation: {},
          dependentFields: ["P_BRANCH_CD", "P_ACCT_TYPE"],
          runPostValidationHookAlways: true,
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFieldsValues
          ) => {
            if (formState?.isSubmitting) return {};

            if (
              currentField.value &&
              !dependentFieldsValues?.P_ACCT_TYPE?.value
            ) {
              const btn = await formState?.MessageBox({
                messageTitle: "ValidationFailed",
                message: "enterAccountType",
                buttonNames: ["Ok"],
                icon: "ERROR",
              });

              if (btn === "Ok") {
                return {
                  P_ACCT_TYPE: {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: true,
                  },
                  P_ACCT_CD: {
                    value: "",
                    isFieldFocused: false,
                    ignoreUpdate: false,
                  },
                };
              }
              return {};
            }

            if (
              currentField?.value &&
              dependentFieldsValues?.P_BRANCH_CD?.value &&
              dependentFieldsValues?.P_ACCT_TYPE?.value
            ) {
              const reqParams = {
                COMP_CD: authState?.companyID ?? "",
                BRANCH_CD: dependentFieldsValues?.P_BRANCH_CD?.value,
                ACCT_TYPE: dependentFieldsValues?.P_ACCT_TYPE?.value,
                ACCT_CD: utilFunction.getPadAccountNumber(
                  currentField?.value,
                  dependentFieldsValues?.P_ACCT_TYPE?.optionData?.[0] ?? ""
                ),
                GD_TODAY_DT: authState?.workingDate ?? "",
                SCREEN_REF: formState?.docCD ?? "",
              };

              const postData = await GeneralAPI.getAccNoValidation(reqParams);
              const messageResult = await handleDisplayMessages(
                postData?.MSG,
                formState.MessageBox,
                {
                  onNo: () => ({}),
                  onYes: async (obj) => {
                    if (obj?.O_COLUMN_NM === "FREEZE_AC") {
                      const freezeResponse = await GeneralAPI.doAccountFreeze({
                        ENT_COMP_CD: authState?.companyID ?? "",
                        ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
                        COMP_CD: authState?.companyID ?? "",
                        BRANCH_CD:
                          dependentFieldsValues?.P_BRANCH_CD?.value ?? "",
                        ACCT_TYPE:
                          dependentFieldsValues?.P_ACCT_TYPE?.value ?? "",
                        ACCT_CD: reqParams.ACCT_CD,
                      });

                      if (freezeResponse?.error) {
                        await formState.MessageBox({
                          messageTitle: "Error",
                          message:
                            freezeResponse?.errorMessage ??
                            "Unknown error occurred",
                          icon: "ERROR",
                          buttonNames: ["Ok"],
                        });
                        return "";
                      }
                      if (freezeResponse) formState.CloseMessageBox();
                    }
                    return obj;
                  },
                }
              );

              if (!isEmpty(messageResult)) {
                return {
                  P_ACCT_CD: {
                    value: reqParams.ACCT_CD,
                    isFieldFocused: false,
                    ignoreUpdate: true,
                  },
                  ACCT_NM: { value: postData?.ACCT_NM ?? "" },
                  TRAN_BAL: { value: postData?.TRAN_BAL ?? "" },
                };
              }

              return {
                P_ACCT_CD: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
                ACCT_NM: { value: "" },
                TRAN_BAL: { value: "" },
              };
            }

            if (!currentField?.value) {
              return {
                ACCT_NM: { value: "" },
                TRAN_BAL: { value: "" },
              };
            }

            return {};
          },

          fullWidth: true,
          GridProps: { xs: 12, sm: 4, md: 3, lg: 1.7, xl: 1.7 },
        },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "ACCT_NM",
        label: "AccountHolder",
        placeholder: "AccountHolder",
        type: "text",
        isReadOnly: true,
        fullWidth: true,
        GridProps: {
          xs: 6,
          sm: 6,
          md: 4,
          lg: 4,
          xl: 4,
        },
      },
    ],
  },
  detailsGrid: {
    gridConfig: {
      dense: true,
      gridLabel: "Uploaded Documents",
      rowIdColumn: "SR_CD",
      defaultColumnConfig: { width: 350, minWidth: 300, maxWidth: 400 },
      allowColumnReordering: true,
      hideHeader: false,
      disableGroupBy: true,
      enablePagination: false,
      containerHeight: { min: "30vh", max: "30vh" },
      allowRowSelection: false,
      disableGlobalFilter: true,
      hiddenFlag: "_hidden",
      disableLoader: true,
    },
    columns: [
      {
        accessor: "NEW_SR_CD",
        columnName: "SrNo",
        componentType: "default",
        sequence: 1,
        alignment: "right",
        width: 60,
        minWidth: 50,
        maxWidth: 120,
        isAutoSequence: true,
      },
      {
        accessor: "DOC_NM",
        columnName: "DocumentName",
        componentType: "editableTextField",
        placeholder: "DocumentName",
        type: "text",
        sequence: 2,
        __VIEW__: { isReadOnly: true },
        width: 500,
        minWidth: 100,
        maxWidth: 600,
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["documentRequiredMsg"] }],
        },
      },
      {
        accessor: "DISPLAY_ORDER",
        columnName: "displayOrder",
        componentType: "editableTextField",
        placeholder: "enterDisplayOrder",
        type: "text",
        sequence: 3,
        __VIEW__: { isReadOnly: true },
        width: 100,
        minWidth: 70,
        maxWidth: 200,
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["documentRequiredMsg"] }],
        },
      },
      {
        accessor: "DOC_PATH",
        columnName: "documentPath",
        componentType: "editableTextField",
        placeholder: "enterDocumentPath",
        type: "text",
        sequence: 3,
        __VIEW__: { isReadOnly: true },
        width: 100,
        minWidth: 70,
        maxWidth: 200,
        // schemaValidation: {
        //   type: "string",
        //   rules: [{ name: "required", params: ["documentRequiredMsg"] }],
        // },
      },
      {
        accessor: "DOC_IMG",
        columnName: "",
        componentType: "icondefault",
        sequence: 4,
        alignment: "center",
        width: 50,
        minWidth: 70,
        maxWidth: 150,
        isImageURL: false,
        initialValue: "",
      },
      {
        accessor: "BRANCH_CD",
        columnName: "branchCode",
        componentType: "default",
        isVisible: false,
      },
      {
        accessor: "COMP_CD",
        columnName: "companyCode",
        componentType: "default",
        isVisible: false,
      },
      {
        accessor: "DOC_IMG_VIEW",
        columnName: "viewDocument",
        componentType: "buttonRowCell",
        buttonLabel: "View",
        sequence: 5,
        alignment: "right",
        width: 120,
        minWidth: 70,
        maxWidth: 100,
      },
      {
        columnName: "",
        componentType: "deleteRowCell",
        accessor: "_hidden",
        sequence: 9,
        width: 90,
        maxWidth: 120,
        minWidth: 90,
        shouldExclude: (initialValue, original, fullData, index) => {
          if (!Array.isArray(fullData)) return true;
          const activeRows = fullData.filter(
            (row) =>
              row &&
              !row._hidden &&
              row.SR_CD !== undefined &&
              row.SR_CD !== null
          );
          return activeRows.length === 1;
        },
      },
    ],
  },
};
