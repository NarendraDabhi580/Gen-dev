import { getAgGridSRNo } from "components/agGridTable/utils/helper";
import { format } from "date-fns";
import { GeneralAPI } from "registry/fns/functions";

export const impsGridMetadata = {
  GridMetaDataType: {
    gridLabel: "",
  },
  columns: ({ authState, docCD, onClickActionEvent }) => {
    return [
      {
        columnName: "SrNo",
        alignment: "left",
        minWidth: 50,
        maxWidth: 50,
        displayComponentType: getAgGridSRNo,
        isReadOnly: true,
        sortable: false,
      },
      {
        accessor: "REG_DT",
        columnName: "RegDate",
        alignment: "center",
        displayComponentType: "DisplayDateCell",
        isReadOnly: true,
        minWidth: 95,
        maxWidth: 150,
      },
      {
        accessor: "BRANCH_CD",
        columnName: "BranchCode",
        alignment: "left",
        isReadOnly: true,
        DisplaySelectCell: "DisplayCell",
        minWidth: 100,
        maxWidth: 150,
      },
      {
        accessor: "ACCT_TYPE",
        columnName: "AccountType",
        isReadOnly: true,
        alignment: "left",
        DisplaySelectCell: "DisplayCell",
        minWidth: 100,
        maxWidth: 150,
      },
      {
        accessor: "ACCT_CD",
        columnName: "AccountNumber",
        alignment: "left",
        isReadOnly: true,
        DisplaySelectCell: "DisplayCell",
        minWidth: 100,
        maxWidth: 150,
      },
      {
        accessor: "ACCT_NM",
        columnName: "AccountName",
        isReadOnly: true,
        alignment: "left",
        DisplaySelectCell: "DisplayCell",
        minWidth: 300,
        maxWidth: 350,
      },

      {
        sortable: false,
        isCheckBox: true,
        accessor: "IFT",
        columnName: "IFT",
        headerTooltip: "IFT",
        alignment: "center",
        minWidth: 40,
        maxWidth: 160,
        singleClickEdit: true,
        componentType: "agCheckboxCellEditor",
        displayComponentType: "agCheckboxCellRenderer",
        __VIEW__: {
          isReadOnly: true,
        },
        postValidationSetCrossAccessorValues: async ({
          newValue,
          node,
          api,
        }) => {
          await api.refreshCells({
            rowNodes: [node],
            columns: ["PERDAY_IFT_LIMIT"],
            force: true,
          });
        },
      },

      {
        accessor: "PERDAY_IFT_LIMIT",
        columnName: "IFTDailyLimit",
        componentType: "amountField",
        alignment: "right",
        maxWidth: 250,
        minWidth: 105,
        displayComponentType: "DisplayCurrencyCell",
        FormatProps: {
          preventSpecialChars: sessionStorage.getItem("specialChar") || "",
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          decimalScale: 2,
          isAllowed: ({ value }) => {
            if (value?.length > 11) {
              return false;
            }
            return true;
          },
        },
        shouldExclude: ({ node }) => {
          if (node?.data?.IFT) {
            return false;
          } else {
            return true;
          }
        },
      },

      {
        sortable: false,
        isCheckBox: true,
        accessor: "RTGS",
        columnName: "RTGS",
        headerTooltip: "RTGS",
        alignment: "center",
        minWidth: 40,
        maxWidth: 160,
        singleClickEdit: true,
        __VIEW__: {
          isReadOnly: true,
        },
        componentType: "agCheckboxCellEditor",
        displayComponentType: "agCheckboxCellRenderer",
        postValidationSetCrossAccessorValues: async ({
          newValue,
          node,
          api,
        }) => {
          api.refreshCells({
            rowNodes: [node],
            columns: ["PERDAY_RTGS_LIMIT"],
            force: true,
          });
        },
      },

      {
        accessor: "PERDAY_RTGS_LIMIT",
        columnName: "RTGSDayLimit",
        componentType: "amountField",
        alignment: "right",
        maxWidth: 250,
        minWidth: 105,
        displayComponentType: "DisplayCurrencyCell",
        FormatProps: {
          preventSpecialChars: sessionStorage.getItem("specialChar") || "",
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          decimalScale: 2,
          isAllowed: ({ value }) => {
            if (value?.length > 11) {
              return false;
            }
            return true;
          },
        },
        shouldExclude: ({ node }) => {
          if (node?.data?.RTGS) {
            return false;
          } else {
            return true;
          }
        },
      },
      {
        sortable: false,
        isCheckBox: true,
        accessor: "NEFT",
        columnName: "NEFT",
        headerTooltip: "NEFT",
        alignment: "center",
        minWidth: 40,
        maxWidth: 160,
        singleClickEdit: true,
        componentType: "agCheckboxCellEditor",
        __VIEW__: {
          isReadOnly: true,
        },
        displayComponentType: "agCheckboxCellRenderer",
        postValidationSetCrossAccessorValues: async ({
          newValue,
          node,
          api,
        }) => {
          api.refreshCells({
            rowNodes: [node],
            columns: ["PERDAY_NEFT_LIMIT"],
            force: true,
          });
        },
      },

      {
        accessor: "PERDAY_NEFT_LIMIT",
        columnName: "NEFTDayLimit",
        componentType: "amountField",
        alignment: "right",
        maxWidth: 250,
        minWidth: 105,
        displayComponentType: "DisplayCurrencyCell",
        FormatProps: {
          preventSpecialChars: sessionStorage.getItem("specialChar") || "",
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          decimalScale: 2,
          isAllowed: ({ value }) => {
            if (value?.length > 11) {
              return false;
            }
            return true;
          },
        },
        shouldExclude: ({ node }) => {
          if (node?.data?.NEFT) {
            return false;
          } else {
            return true;
          }
        },
      },
      {
        sortable: false,
        isCheckBox: true,
        accessor: "IMPS",
        columnName: "IMPS",
        headerTooltip: "IMPS",
        alignment: "center",
        minWidth: 40,
        maxWidth: 160,
        singleClickEdit: true,
        componentType: "agCheckboxCellEditor",
        __VIEW__: {
          isReadOnly: true,
        },
        displayComponentType: "agCheckboxCellRenderer",
        postValidationSetCrossAccessorValues: async ({
          newValue,
          node,
          api,
        }) => {
          api.refreshCells({
            rowNodes: [node],
            columns: ["PERDAY_P2P_LIMIT", "PERDAY_P2A_LIMIT"],
            force: true,
          });
        },
      },

      {
        accessor: "PERDAY_P2P_LIMIT",
        columnName: "IMPSP2PDayLimit",
        componentType: "amountField",
        alignment: "right",
        maxWidth: 250,
        minWidth: 135,
        displayComponentType: "DisplayCurrencyCell",
        FormatProps: {
          preventSpecialChars: sessionStorage.getItem("specialChar") || "",
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          decimalScale: 2,
          isAllowed: ({ value }) => {
            if (value?.length > 11) {
              return false;
            }
            return true;
          },
        },
        shouldExclude: ({ node }) => {
          if (node?.data?.IMPS) {
            return false;
          } else {
            return true;
          }
        },
      },

      {
        accessor: "PERDAY_P2A_LIMIT",
        columnName: "IMPSP2ADayLimit",
        componentType: "amountField",
        alignment: "right",
        maxWidth: 250,
        minWidth: 135,
        displayComponentType: "DisplayCurrencyCell",
        FormatProps: {
          preventSpecialChars: sessionStorage.getItem("specialChar") || "",
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          decimalScale: 2,
          isAllowed: ({ value }) => {
            if (value?.length > 11) {
              return false;
            }
            return true;
          },
        },
        shouldExclude: ({ node }) => {
          if (node?.data?.IMPS) {
            return false;
          } else {
            return true;
          }
        },
      },

      {
        sortable: false,
        isCheckBox: true,
        accessor: "OWN_ACT",
        columnName: "OwnAc",
        headerTooltip: "OwnAc",
        alignment: "center",
        minWidth: 60,
        maxWidth: 160,
        singleClickEdit: true,
        componentType: "agCheckboxCellEditor",
        __VIEW__: {
          isReadOnly: true,
        },
        displayComponentType: "agCheckboxCellRenderer",
        postValidationSetCrossAccessorValues: async ({
          newValue,
          node,
          api,
          context,
        }) => {
          api.refreshCells({
            rowNodes: [node],
            columns: ["PERDAY_OWN_LIMIT"],
            force: true,
          });
        },
      },
      {
        accessor: "PERDAY_OWN_LIMIT",
        columnName: "OWNDayLimit",
        componentType: "amountField",
        alignment: "right",
        maxWidth: 250,
        minWidth: 100,
        displayComponentType: "DisplayCurrencyCell",
        FormatProps: {
          preventSpecialChars: sessionStorage.getItem("specialChar") || "",
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          decimalScale: 2,
          isAllowed: ({ value }) => {
            if (value?.length > 11) {
              return false;
            }
            return true;
          },
        },
        shouldExclude: ({ node }) => {
          if (node?.data?.OWN_ACT) {
            return false;
          } else {
            return true;
          }
        },
      },
      {
        sortable: false,
        isCheckBox: true,
        accessor: "BBPS",
        columnName: "BBPS",
        headerTooltip: "BBPS",
        alignment: "center",
        minWidth: 40,
        maxWidth: 160,
        singleClickEdit: true,
        componentType: "agCheckboxCellEditor",
        __VIEW__: {
          isReadOnly: true,
        },
        displayComponentType: "agCheckboxCellRenderer",
        postValidationSetCrossAccessorValues: async ({
          newValue,
          node,
          api,
        }) => {
          api.refreshCells({
            rowNodes: [node],
            columns: ["PERDAY_BBPS_LIMIT"],
            force: true,
          });
        },
      },

      {
        accessor: "PERDAY_BBPS_LIMIT",
        columnName: "BBPSDayLimit",
        componentType: "amountField",
        alignment: "right",
        maxWidth: 250,
        minWidth: 115,
        displayComponentType: "DisplayCurrencyCell",
        FormatProps: {
          preventSpecialChars: sessionStorage.getItem("specialChar") || "",
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          decimalScale: 2,
          isAllowed: ({ value }) => {
            if (value?.length > 11) {
              return false;
            }
            return true;
          },
        },
        shouldExclude: ({ node }) => {
          if (node?.data?.BBPS) {
            return false;
          } else {
            return true;
          }
        },
      },
      {
        sortable: false,
        isCheckBox: true,
        accessor: "PG_TRN",
        columnName: "PaymentGateway",
        headerTooltip: "PaymentGateway",
        alignment: "center",
        minWidth: 120,
        maxWidth: 160,
        singleClickEdit: true,
        componentType: "agCheckboxCellEditor",
        __VIEW__: {
          isReadOnly: true,
        },
        displayComponentType: "agCheckboxCellRenderer",
        postValidationSetCrossAccessorValues: async ({
          newValue,
          node,
          api,
        }) => {
          api.refreshCells({
            rowNodes: [node],
            columns: ["PERDAY_PG_AMT"],
            force: true,
          });
        },
      },

      {
        accessor: "PERDAY_PG_AMT",
        columnName: "PGatewayDailyLimit",
        componentType: "amountField",
        alignment: "right",
        maxWidth: 250,
        minWidth: 150,
        displayComponentType: "DisplayCurrencyCell",
        FormatProps: {
          preventSpecialChars: sessionStorage.getItem("specialChar") || "",
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          decimalScale: 2,
          isAllowed: ({ value }) => {
            if (value?.length > 11) {
              return false;
            }
            return true;
          },
        },
        shouldExclude: ({ node }) => {
          if (node?.data?.PG_TRN) {
            return false;
          } else {
            return true;
          }
        },
      },

      {
        accessor: "JOINT_DETAILS",
        columnName: "JointDetails",
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        maxWidth: 150,
        minWidth: 110,
        cellClass: "numeric-cell-text-alignment",
        isReadOnly: true,
        keepOneRowOnDelete: false,
        cellRendererParams: {
          buttonName: "JointDetails",
          handleButtonClick: (params) => {
            try {
              onClickActionEvent(params);
            } catch (e) {
              console.error({ e });
            }
          },
        },
      },

      {
        accessor: "PHOTO_SIGN",
        columnName: "PhotoSign",
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        width: 100,
        maxWidth: 150,
        minWidth: 90,
        cellClass: "numeric-cell-text-alignment",
        isReadOnly: true,
        keepOneRowOnDelete: false,
        cellRendererParams: {
          buttonName: "PhotoSign",

          handleButtonClick: (params) => {
            try {
              onClickActionEvent(params);
            } catch (e) {
              console.error({ e });
            }
          },
        },
      },

      {
        accessor: "ALLOW_DELETE",
        columnName: "Action",
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        width: 100,
        maxWidth: 150,
        minWidth: 90,
        cellClass: "numeric-cell-text-alignment",
        isReadOnly: true,
        keepOneRowOnDelete: false,
        cellRendererParams: {
          buttonName: "Delete",
          handleButtonClick: (params) => {
            try {
              onClickActionEvent(params);
            } catch (e) {
              console.error({ e });
            }
          },
        },
      },
    ];
  },
};
