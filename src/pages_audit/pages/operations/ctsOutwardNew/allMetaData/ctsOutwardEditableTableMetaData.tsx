import { ColDef } from "ag-grid-community";
import { handleBlurBankCode, handleBlurPayee } from "./ctsOutwardColumnHelper";
import { handleDeleteButtonClick, utilFunction } from "@acuteinfo/common-base";
import { validateChequeDate } from "utils/helper";
import {
  getAgGridSRNo,
  getGridRowData,
  updateNodeDataAndFocus,
} from "components/agGridTable/utils/helper";
import { format } from "date-fns";
import { BankMasterValidate, getBankChequeAlert } from "../api";
import { isEmpty } from "lodash";

export interface CtsOutwardColumnType {
  gridConfig: {
    gridLabel: string;
  };
  columns: (...args: any[]) => ColDef[];
}
export const ctsOutwardEditableTableMetaData: CtsOutwardColumnType = {
  gridConfig: {
    gridLabel: "Cheque Details",
  },
  columns: (
    formState,
    authState,
    setOpenAddBankForm,
    setBankData,
    setCurrentRowIndex,
    defaultView,
    data
  ) => {
    return [
      {
        columnName: "Sr.",
        headerTooltip: "Sr.No.",
        width: 40,
        maxWidth: 40,
        minWidth: 40,

        displayComponentType: getAgGridSRNo,
        isReadOnly: true,
        sortable: false,
      },
      { accessor: "CHQ_MICR_VISIBLE", isVisible: false },
      { accessor: "PAYEE_AC_MANDATORY", isVisible: false },
      { accessor: "TRAN_DT", isVisible: false },
      { accessor: "RANGE_DT", isVisible: false },
      {
        accessor: "CHEQUE_NO",
        columnName: "ChequeNo",
        headerTooltip: "ChequeNo",
        headerClass: "required",
        sequence: 2,
        minWidth: 80,
        // width: 50,
        maxWidth: 80,
        componentType: "NumberFormat",
        addNewRow: true,
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          isAllowed: (values) => {
            if (values?.value?.length > 6) {
              return false;
            }

            return true;
          },
        },
        sortable: false,
        displayComponentType: "DisplayCell",
        singleClickEdit: true,
        alignment: "right",
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["ChequeNorequired"] }],
        },
        postValidationSetCrossAccessorValues: (value: any, node: any) => {
          if (value)
            updateNodeDataAndFocus(node, {
              CHEQUE_DATE: node.data?.TRAN_DT
                ? format(new Date(node.data?.TRAN_DT), "dd/MM/yyyy")
                : "",
            });
        },
      },
      ...(data?.[0]?.ENABLE_BANK_DROPDOWN === "Y"
        ? [
            {
              accessor: "BANK_CD",
              columnName: "BankCode",
              alignment: "left",
              minWidth: 250,
              maxWidth: 300,
              componentType: "autocomplete",
              displayComponentType: "DisplaySelectCell",
              singleClickEdit: true,
              FormatProps: {
                fetchOnInputChange: true,
              },
              enableVirtualization: true,
              placeholder: "Type at least 3 characters to search...",
              options: async (params, searchText) => {
                if (
                  searchText !== "undefined" &&
                  searchText &&
                  searchText?.length >= 3
                ) {
                  return await BankMasterValidate({
                    A_ENT_COMP_CD: authState.companyID ?? "",
                    A_ENT_BRANCH_CD: authState.user.baseBranchCode ?? "",
                    A_BANK_CD:
                      searchText && Number.isNaN(Number(searchText))
                        ? ""
                        : searchText.padEnd(10, " "),
                    A_SCREEN_REF: "TRN/559",
                    USERROLE: authState?.role ?? "",
                    ENABLE_BANK_DROPDOWN:
                      data?.[0]?.ENABLE_BANK_DROPDOWN ?? "N",
                  });
                } else {
                  return [];
                }
              },
              _optionsKey: (params, _, authState, inputValue) => {
                return [
                  authState?.companyID,
                  authState?.user?.branchCode,
                  "TRN/559",
                  authState?.role,
                  inputValue,
                ];
              },
              name: "DISPLAY_BANK_CD",
              validationRun: "onBlur",
              isOption: true,
              postValidationSetCrossAccessorValues: async (
                value: any,
                node: any,
                api: any,
                accessor: any,
                onValueChange: any,
                context: any,
                dependentaccessorsValues: any
              ) => {
                try {
                  if (formState?.isSubmitting) return {};
                  const res = await formState.current.getFieldData();
                  const rowData = getGridRowData(
                    context?.gridContext?.gridApi
                  ).filter((_, index) => index !== node.rowIndex);
                  if (node?.data?.BANK_CD_OPT) {
                    let btn99, returnVal;
                    setCurrentRowIndex(node.rowIndex);

                    if (isEmpty(node?.data?.BANK_CD_OPT?.value)) {
                      let formData = {
                        A_ENT_COMP_CD: authState.companyID ?? "",
                        A_ENT_BRANCH_CD: authState.user.baseBranchCode ?? "",
                        A_BANK_CD:
                          node?.data?.BANK_CD_OPT?.label &&
                          Number.isNaN(Number(node?.data?.BANK_CD_OPT?.label))
                            ? ""
                            : node?.data?.BANK_CD_OPT?.label?.padEnd(10, " "),
                        A_SCREEN_REF: "TRN/559",
                        USERROLE: authState?.role ?? "",
                        ENABLE_BANK_DROPDOWN: "N",
                      };
                      let postData = await BankMasterValidate(formData);
                      const getButtonName = async (obj) => {
                        let btnName = await context.MessageBox(obj);
                        return { btnName, obj };
                      };

                      for (let i = 0; i < postData.length; i++) {
                        if (postData[i]?.O_STATUS === "999") {
                          const { btnName, obj } = await getButtonName({
                            messageTitle: postData[i]?.O_MSG_TITLE,
                            message: postData[i]?.O_MESSAGE,
                            icon: "ERROR",
                          });
                          returnVal = "";
                          node.setData({
                            ...node.data,
                            BANK_CD: "",
                            DISPLAY_BANK_CD: "",
                            BANK_CD_OPT: "",
                          });

                          await api.setFocusedCell(node.rowIndex, "BANK_CD");
                        } else if (postData[i]?.O_STATUS === "9") {
                          if (btn99 !== "No") {
                            const { btnName, obj } = await getButtonName({
                              messageTitle: postData[i]?.O_MSG_TITLE,
                              message: postData[i]?.O_MESSAGE,
                              icon: "WARNING",
                            });
                          }
                          returnVal = "";
                        } else if (postData[i]?.O_STATUS === "99") {
                          const { btnName, obj } = await getButtonName({
                            messageTitle: postData[i]?.O_MSG_TITLE,
                            message: postData[i]?.O_MESSAGE,
                            icon: "CONFIRM",
                            buttonNames: ["Yes", "No"],
                          });
                          btn99 = btnName;
                          if (btnName === "No") {
                            returnVal = "";
                            node.setData({
                              ...node.data,
                              BANK_CD: "",
                              DISPLAY_BANK_CD: "",
                              BANK_CD_OPT: "",
                            });
                            await api.setFocusedCell(node.rowIndex, "BANK_CD");
                          } else {
                            setOpenAddBankForm(true);
                            setBankData(postData[i]);
                            const existingLoaders = node.data?.loader || [];

                            const updatedLoader = [
                              ...existingLoaders.filter(
                                (err) => err.field !== "BANK_CD"
                              ),
                            ];

                            node.setData({
                              ...node.data,
                              loader: [
                                ...updatedLoader,
                                { field: "BANK_CD", loader: false },
                              ],
                            });
                          }
                        } else if (postData[i]?.O_STATUS === "0") {
                          // if (btn99 !== "No") {
                          returnVal = postData[i];
                        } else {
                          returnVal = "";
                        }
                      }
                    }

                    const bankCd = isEmpty(node?.data?.BANK_CD_OPT?.value)
                      ? node?.data?.BANK_CD_OPT?.label
                      : value?.value;
                    if (node.data?.["CHEQUE_NO"] && bankCd) {
                      let data = await getBankChequeAlert({
                        COMP_CD: authState.companyID ?? "",
                        BRANCH_CD:
                          res?.BRANCH_CD ?? authState.user.branchCode ?? "",
                        ACCT_TYPE: res?.ACCT_TYPE ?? "",
                        ACCT_CD: res?.ACCT_CD ?? "",
                        BANK_CD:
                          bankCd && Number.isNaN(Number(bankCd))
                            ? ""
                            : bankCd?.padEnd(10, " "),
                        TRAN_TYPE: res?.ZONE_TRAN_TYPE,
                        TRAN_DT: node.data?.TRAN_DT
                          ? format(
                              utilFunction.getParsedDate(node.data?.TRAN_DT),
                              "dd/MMM/yyyy"
                            )
                          : "",
                        CHEQUE_NO: node.data?.["CHEQUE_NO"],
                        SCREEN_REF: context?.gridContext?.docCD ?? "",
                        USERROLE: authState?.role ?? "",
                        USERNAME: authState?.user?.id ?? "",
                        TYPE_CD: res?.TYPE_CD ?? "",
                      });
                      if (data?.[0]?.O_STATUS === "99") {
                        let buttonNames = await context?.MessageBox({
                          messageTitle: "Confirmation",
                          message: data?.[0]?.O_MESSAGE,
                          buttonNames: ["Yes", "No"],
                          icon: "CONFIRM",
                        });
                        if (buttonNames === "Yes") {
                          node.setData({
                            ...node.data,
                            BANK_NM: returnVal?.BANK_NM ?? "",
                          });
                          await api.setFocusedCell(node.rowIndex, "ECS_SEQ_NO");
                          await api.startEditingCell({
                            rowIndex: node.rowIndex,
                            colKey: "ECS_SEQ_NO",
                          });
                        } else {
                          node.setData({
                            ...node.data,
                            BANK_CD: "",
                            DISPLAY_BANK_CD: "",
                            BANK_CD_OPT: "",
                            BANK_NM: "",
                          });

                          await api.setFocusedCell(node.rowIndex, "BANK_CD");
                        }
                      } else if (data?.[0]?.O_STATUS === "0") {
                        // Check for duplicate BANK_CD and CHEQUE_NO in rowData

                        const duplicateRow = rowData.find(
                          (row) =>
                            row["BANK_CD"] &&
                            row["CHEQUE_NO"] &&
                            row["BANK_CD"] === bankCd &&
                            row["CHEQUE_NO"] === node.data?.["CHEQUE_NO"]
                        );

                        if (duplicateRow) {
                          const buttonNames = await context.MessageBox({
                            messageTitle: "Confirmation",
                            message: `Same Cheque no/Bank already entered in above row(s). Are you sure to continue ?`,
                            buttonNames: ["Yes", "No"],
                            icon: "CONFIRM",
                          });
                          if (buttonNames === "Yes") {
                            node.setData({
                              ...node.data,
                              BANK_NM: returnVal?.BANK_NM ?? "",
                            });
                            await api.setFocusedCell(
                              node.rowIndex,
                              "ECS_SEQ_NO"
                            );
                            await api.startEditingCell({
                              rowIndex: node.rowIndex,
                              colKey: "ECS_SEQ_NO",
                            });
                          } else {
                            node.setData({
                              ...node.data,
                              BANK_CD: "",
                              DISPLAY_BANK_CD: "",
                              BANK_CD_OPT: "",
                              BANK_NM: "",
                            });

                            await api.setFocusedCell(node.rowIndex, "BANK_CD");
                          }
                        }
                      }
                    }
                    //   }
                    // }
                    btn99 = 0;
                    if (node?.data?.BANK_CD_OPT?.value || returnVal) {
                      return node.setData({
                        ...node.data,
                        BANK_NM: returnVal
                          ? returnVal?.BANK_NM
                          : value?.BANK_NM ?? "",
                        DISPLAY_BANK_CD: returnVal
                          ? returnVal?.DISP_VAL
                          : value?.DISP_VAL ?? "",
                        BANK_CD_OPT: {
                          label: returnVal
                            ? returnVal?.DISP_VAL
                            : value?.DISP_VAL ?? "",
                          value: returnVal
                            ? returnVal?.value
                            : value?.value ?? "",
                        },
                        BANK_CD: returnVal
                          ? returnVal?.value
                          : value?.value ?? "",
                      });
                    }
                  } else if (!value) {
                    return node.setDataValue("BANK_NM", "");
                  }
                } catch (error) {
                  console.log("error: ", error);
                }
              },
            },
          ]
        : [
            {
              accessor: "BANK_CD",
              columnName: "BankCode",
              headerTooltip: "BankCode",
              headerClass: "required",
              alignment: "left",
              sequence: 3,
              // width: 150,
              minWidth: 70,
              maxWidth: 80,
              componentType: "NumberFormat",
              singleClickEdit: true,
              displayComponentType: "DisplayCell",
              sortable: false,
              postValidationSetCrossAccessorValues: (
                value: any,
                node: any,
                api: any,
                accessor: any,
                onValueChange: any,
                context: any,
                dependentaccessorsValues: any
              ) =>
                handleBlurBankCode(
                  value,
                  node,
                  api,
                  accessor,
                  onValueChange,
                  context,
                  dependentaccessorsValues,
                  formState,
                  authState,
                  setOpenAddBankForm,
                  setBankData,
                  setCurrentRowIndex,
                  data
                ),
              FormatProps: {
                isNumber: true,
                allowNegative: false,
                allowLeadingZeros: true,
                isAllowed: (values) => {
                  if (values?.value?.length > 10) {
                    return false;
                  }
                  return true;
                },
                enablePrevRowSuggestion: true,
              },
              schemaValidation: {
                type: "string",
                rules: [{ name: "required", params: ["BankCodeRequired"] }],
              },
            },
            {
              accessor: "BANK_NM",
              columnName: "BankName",
              headerTooltip: "BankName",
              sequence: 4,
              alignment: "left",
              sortable: false,
              minWidth: 200,
              maxWidth: 270,
              isReadOnly: true,
              displayComponentType: "DisplayCell",
            },
          ]),
      {
        accessor: "errors",
        isVisible: false,
      },
      {
        accessor: "disableChequeDate",
        isVisible: false,
      },
      {
        accessor: "ECS_SEQ_NO",
        columnName: "PayeeACNo",
        headerTooltip: "PayeeACNo",
        sequence: 5,
        alignment: "right",
        sortable: false,
        minWidth: 98,
        maxWidth: 120,
        isReadOnly: false,
        componentType: "NumberFormat",
        singleClickEdit: true,
        displayComponentType: "DisplayCell",
        cellClass: "currency",
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any,
          accessor: any,
          onValueChange: any
        ) => handleBlurPayee(value, node, api, accessor, onValueChange),
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: true,
          isAllowed: (values) => {
            if (values?.value?.length > 6) {
              return false;
            }
            return true;
          },
        },

        validate: (params) => {
          const allaccessor = params.node?.data || {};

          if (allaccessor.PAYEE_AC_MANDATORY === "Y" && !params.value) {
            return "PayeeACNorequired";
          }
          return "";
        },
      },
      {
        accessor: "CHEQUE_DATE",
        columnName: "ChequeDate",
        headerTooltip: "ChequeDate",
        sequence: 6,
        alignment: "left",
        sortable: false,
        minWidth: 95,
        maxWidth: 120,
        isReadOnly: false,
        componentType: "DatePickerCell",
        singleClickEdit: true,
        displayComponentType: "DisplayDateCell",
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["ChequeDateRequired"] }],
        },

        validate: validateChequeDate,
      },
      {
        accessor: "BRANCH",
        columnName: "Description",
        headerTooltip: "Description",
        alignment: "left",
        minWidth: 120,
        maxWidth: 200,
        sortable: false,
        displayComponentType: "DisplayCell",
        componentType: "NumberFormat",
        FormatProps: {
          allowAlphaNumeric: true,
        },
      },
      {
        accessor: "CHQ_MICR_CD",
        columnName: "CHQMicr",
        headerTooltip: "CHQMicr",
        alignment: "left",
        minWidth: 70,
        maxWidth: 70,
        sortable: false,
        componentType: "NumberFormat",
        displayComponentType: "DisplayCell",
        cellClass: "currency",
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: true,
          isAllowed: (values) => {
            if (values?.value?.length > 2) {
              return false;
            }
            return true;
          },
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["CHQMicrRequired"] }],
        },
        shouldExclude: ({ node }) => {
          if (node?.data?.CHQ_MICR_VISIBLE === "N") {
            return true;
          } else {
            return false;
          }
        },
      },
      {
        accessor: "ECS_USER_NO",
        columnName: "PayeeName",
        headerTooltip: "PayeeName",
        headerClass: "required",
        alignment: "left",
        sortable: false,
        minWidth: 190,
        width: 210,
        maxWidth: 270,
        componentType: "NumberFormat",
        displayComponentType: "DisplayCell",
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["PayeeNameRequired"] }],
        },
      },
      {
        accessor: "CURRENCY_CD",
        isVisible: false,
      },
      {
        accessor: "AMOUNT",
        columnName: "ChequeAmount",
        headerTooltip: "ChequeAmount",
        headerClass: "required",
        alignment: "right",
        sortable: false,
        minWidth: 120,
        maxWidth: 200,
        componentType: "amountField",
        singleClickEdit: true,
        displayComponentType: "DisplayCurrencyCell",
        cellClass: "currency",
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          currencyRefColumn: "CURRENCY_CD",
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["AmountIsRequired"] }],
        },
      },
      {
        accessor: "DELETE_ROW",
        columnName: "Remove",
        headerTooltip: "Remove",
        sequence: 8,
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        sortable: false,
        minWidth: 120,
        maxWidth: 200,
        cellClass: "numeric-cell-text-alignment",
        isReadOnly: true,
        // pinned: "right",
        cellRendererParams: {
          disabled: defaultView === "view" || defaultView === "edit",
          buttonName: "Remove",
          handleButtonClick: handleDeleteButtonClick,
        },
      },
    ];
  },
};
