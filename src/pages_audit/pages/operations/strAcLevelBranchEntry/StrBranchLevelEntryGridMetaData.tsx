import {
  getAgGridSRNo,
  updateNodeDataAndFocus,
} from "components/agGridTable/utils/helper";
import { t } from "i18next";
import * as API from "./api";

export const StrBranchLevelEntryAgGridMetaData = {
  GridMetaDataType: {
    gridLabel: "",
  },

  columns: ({
    authState,
    handleClickGroundSuspicion,
    handleClickTransactionDetail,
    IsSuspiciousTran,
    setIsRowsData,
    strRowData,
  }) => {
    return [
      {
        accessor: "SR_NO",
        columnName: "SrNo",
        alignment: "left",
        width: 40,
        minWidth: 60,
        maxWidth: 80,
        displayComponentType: getAgGridSRNo,
        isReadOnly: true,
        sortable: false,
      },
      {
        accessor: "ACCT_BRANCH_CD",
        columnName: "Branch",
        alignment: "left",
        minWidth: 70,
        maxWidth: 80,
        displayComponentType: "DisplayCell",
        isReadOnly: true,
      },

      {
        accessor: "ACCT_TYPE",
        columnName: "AccountType",
        alignment: "left",
        minWidth: 90,
        maxWidth: 100,
        displayComponentType: "DisplayCell",
        isReadOnly: true,
      },
      {
        accessor: "ACCT_CD",
        columnName: "AccountNo",
        alignment: "left",
        minWidth: 100,
        maxWidth: 150,
        displayComponentType: "DisplayCell",
        isReadOnly: true,
      },
      {
        accessor: "ACCT_NM",
        columnName: "AccountName",
        alignment: "left",
        minWidth: 400,
        maxWidth: 450,
        displayComponentType: "DisplayCell",
        isReadOnly: true,
      },
      {
        name: "DISPLAY_SUSPICIOUS_FLAG",
        accessor: "SUSPICIOUS_FLAG",
        columnName: "SuspiciousStatus",
        alignment: "left",
        minWidth: 150,
        maxWidth: 180,
        componentType: "autocomplete",
        displayComponentType: "DisplaySelectCell",
        options: () => {
          return API.getSuspStatusData({
            COMP_CD: authState?.companyID,
            BRANCH_CD: authState?.user?.branchCode,
          });
        },
        _optionsKey: (params, _, authState) => {
          return [authState?.companyID, authState?.user?.branchCode];
        },
        isOption: true,
        validationRun: "onChange",
        FormatProps: {
          removeClearOptionIcon: true,
        },

        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,

          api: any,
          field: any,
          onValueChange: any,
          context: any,
          val: any
        ) => {
          if (value?.value === "Y") {
            setIsRowsData(node?.data);
            IsSuspiciousTran(true);
          }
          const matchedRecord = strRowData?.find(
            (o) => o.SR_NO === node?.data?.SR_NO
          );

          if (matchedRecord?.SUSPICIOUS_FLAG === "B" && value?.value === "N") {
            let buttonName = await context?.MessageBox({
              messageTitle: "DataValidationFailed",
              message: "StatusCanNotBechangedToAsperExtraction",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });
            if (buttonName === "Ok") {
              return {
                SUSPICIOUS_FLAG: {
                  value: val,
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
                DISPLAY_SUSPICIOUS_FLAG: {
                  value: context?.state?.[field]?.find((o) => o.value === val)
                    ?.label,
                  isFieldFocused: false,
                  ignoreUpdate: true,
                },
                SUSPICIOUS_FLAG_OPT: {
                  value: context?.state?.[field]?.find((o) => o.value === val),
                },
              };
            }
          }

          const data = await handleClickGroundSuspicion({ node }, false);
          updateNodeDataAndFocus(
            node,
            {
              GOS_DTL: data?.[0]?.GOS_DTL,
              REMARKS2_MANDATORY:
                node?.data?.SUSPICIOUS_FLAG_OPT?.REMARKS2_MANDATORY,
            },
            api,
            { isFieldFocused: true, focusedAccessor: "REMARKS2" }
          );

          api.refreshCells({ rowNodes: [node], columns: ["REMARKS2"] });
        },
        isReadOnly: ({ node }) => {
          if (node?.data?.DISABLE_SUSP_STATUS === "Y") {
            return true;
          } else {
            return false;
          }
        },
      },
      {
        accessor: "REASON_DESC",
        columnName: "SuspiciousReasons",
        alignment: "left",
        minWidth: 300,
        maxWidth: 350,
        componentType: "autocomplete",
        displayComponentType: "DisplaySelectCell",
        options: () => {
          return API.getSuspReasonData({
            COMP_CD: authState?.companyID,
            BRANCH_CD: authState?.user?.branchCode,
          });
        },
        _optionsKey: (params, _, authState) => {
          return [authState?.companyID, authState?.user?.branchCode];
        },
        isReadOnly: true,
      },
      {
        accessor: "GROUND_OF_SUSPICION",
        columnName: "",
        displayComponentType: "CustomButtonCellEditor",
        alignment: "center",
        minWidth: 200,
        maxWidth: 250,
        isReadOnly: true,
        cellRendererParams: {
          buttonName: t("GroundOfSuspicion"),
          handleButtonClick: (params) =>
            handleClickGroundSuspicion(params, true),
        },
      },
      {
        accessor: "TRANSACTION_DETAIL",
        columnName: "Transaction Detail",
        displayComponentType: "CustomButtonCellEditor",
        alignment: "center",
        minWidth: 250,
        maxWidth: 280,
        isReadOnly: true,
        shouldExclude: ({ node }) => {
          if (node?.data?.SUSPICIOUS_FLAG === "Y") return false;
          return node?.data?.TRN_DTL_BUT_VISIBLE !== "Y";
        },
        cellRendererParams: {
          buttonName: t("TransactionDetail"),
          handleButtonClick: handleClickTransactionDetail,
        },
      },
      {
        accessor: "ACT_FROM_DT",
        columnName: "GeneralFromDate",
        alignment: "center",
        minWidth: 140,
        maxWidth: 150,
        componentType: "DatePickerCell",
        displayComponentType: "DisplayDateCell",
        isReadOnly: true,
      },

      {
        accessor: "ACT_TO_DT",
        columnName: "GeneralToDate",
        alignment: "center",
        minWidth: 140,
        maxWidth: 150,
        componentType: "DatePickerCell",
        displayComponentType: "DisplayDateCell",
        isReadOnly: true,
      },
      {
        accessor: "TRAN_BAL",
        columnName: "Balance",
        alignment: "right",
        minWidth: 150,
        maxWidth: 250,
        displayComponentType: "DisplayCurrencyCell",
        isReadOnly: true,
      },
      {
        accessor: "PAN_NO",
        columnName: "PanNo",
        alignment: "left",
        minWidth: 130,
        maxWidth: 150,
        displayComponentType: "DisplayCell",
        isReadOnly: true,
      },
      {
        accessor: "REMARKS2",
        columnName: "InvestigationDetail",
        alignment: "left",
        minWidth: 320,
        maxWidth: 380,
        displayComponentType: "DisplayCell",
        componentType: "NumberFormat",
        validate: ({ node, value }) => {
          if (node?.data?.REMARKS2_MANDATORY === "Y" && !value) {
            return t("InvestigationDetailIsRequired");
          }
          return "";
        },
        shouldExclude: ({ node }) => {
          if (
            node?.data?.REMARKS2_VISIBLE === "Y" ||
            node?.data?.SUSPICIOUS_FLAG === "Y" ||
            node?.data?.SUSPICIOUS_FLAG === "B"
          ) {
            return false;
          } else {
            return true;
          }
        },
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any
        ) => {
          setTimeout(() => {
            if (!api) return;
            const rowCount = api?.getDisplayedRowCount?.() ?? 0;
            const nextRowIndex = node?.rowIndex + 1;
            if (nextRowIndex < rowCount) {
              api?.setFocusedCell?.(nextRowIndex, "ACCT_BRANCH_CD");
            }
          }, 0);
        },
      },
      {
        accessor: "REMARKS",
        columnName: "Remarks",
        alignment: "left",
        minWidth: 460,
        maxWidth: 500,
        displayComponentType: "DisplayCell",
        isReadOnly: true,
      },
    ];
  },
};
