import { t } from "i18next";

export const DailyCollectionAgGridMetadata = {
  GridMetaDataType: {
    gridLabel: t("CollectionDetails"),
    enableSort: false,
    enableExport: false,
    enableImport: false,
  },
  columns: ({
    handlePageBreak,
    showDeleteColumn,
    onDeleteRow,
    isConfirmationMode,
  }) => {
    const isPageBreakRow = (params: any) => params?.data?.isPageBreakRow;
    const pageBreakButtonRendererSelector = (params: any) => {
      if (isPageBreakRow(params)) {
        return { component: "DisplayCell" };
      }
      return { component: "CustomButtonCellEditor" };
    };
    const amountRendererSelector = (params: any) => {
      if (isPageBreakRow(params)) {
        return { component: "DisplayCell" };
      }
      return { component: "DisplayCurrencyCell" };
    };

    return [
      {
        columnName: "SrNo",
        alignment: "left",
        displayComponentType: "DisplayCell",
        valueGetter: (params: any) => {
          if (params?.node?.rowPinned) {
            return "";
          }
          // Skip numbering for page break rows
          if (isPageBreakRow(params)) {
            return "";
          }
          // Count only data rows (not page break rows)
          let serialNumber = 0;
          params.api.forEachNodeAfterFilterAndSort(
            (node: any, index: number) => {
              if (
                node.rowIndex < params.node.rowIndex &&
                !node.data?.isPageBreakRow
              ) {
                serialNumber++;
              }
            }
          );
          return serialNumber + 1;
        },
        cellStyle: (params: any) => {
          if (isPageBreakRow(params)) {
            return { textAlign: "center" };
          }
          return { textAlign: "left" };
        },
        isReadOnly: true,
        sortable: false,
        width: 60,
        minWidth: 60,
        maxWidth: 60,
      },
      {
        displayComponentType: "DisplayCell",
        accessor: "ACCT_BRANCH_CD",
        columnName: "Branch",
        alignment: "left",
        sortable: false,
        isReadOnly: true,
        width: 80,
        minWidth: 70,
        maxWidth: 100,
      },
      {
        displayComponentType: "DisplayCell",
        accessor: "ACCT_TYPE",
        columnName: "Type",
        alignment: "left",
        sortable: false,
        isReadOnly: true,
        width: 80,
        minWidth: 70,
        maxWidth: 100,
      },
      {
        displayComponentType: "DisplayCell",
        accessor: "ACCT_CD",
        columnName: "ACNo",
        alignment: "left",
        sortable: false,
        isReadOnly: true,
        width: 120,
        minWidth: 100,
        maxWidth: 200,
      },
      {
        displayComponentType: "DisplayCell",
        accessor: "ACCT_NM",
        columnName: "Name",
        alignment: "left",
        sortable: false,
        isReadOnly: true,
        width: 300,
        minWidth: 280,
        maxWidth: 350,
      },
      {
        displayComponentType: "DisplayCurrencyCell",
        cellRendererSelector: amountRendererSelector,
        accessor: "INST_RS",
        columnName: "InstAmount",
        alignment: "right",
        sortable: false,
        componentType: "amountField",
        cellClass: "currency",
        valueGetter: (params: any) => {
          if (isPageBreakRow(params)) {
            return "";
          }
          return params?.data?.INST_RS;
        },
        FormatProps: {
          isNumber: true,
          decimalScale: 2,
          currencyRefColumn: "CURRENCY_CD",
        },
        isReadOnly: true,
        width: 150,
        minWidth: 100,
        maxWidth: 250,
      },
      {
        displayComponentType: "DisplayCurrencyCell",
        cellRendererSelector: amountRendererSelector,
        accessor: "AMOUNT_1",
        columnName: "Amount",
        alignment: "right",
        sortable: false,
        componentType: "amountField",
        cellClass: "currency",
        singleClickEdit: true,
        isReadOnly: (params) => {
          return isPageBreakRow(params) === true || isConfirmationMode === true;
        },
        FormatProps: {
          isNumber: true,
          decimalScale: 2,
          allowNegative: false,
          allowLeadingZeros: false,
          isAllowed: (values) => !(values?.value?.length > 9),
          currencyRefColumn: "CURRENCY_CD",
        },
        valueGetter: (params: any) => {
          if (isPageBreakRow(params)) {
            const rawPageTotal =
              params?.data?.pageTotal ?? params?.data?.AMOUNT_1 ?? 0;
            const pageTotal = Number(rawPageTotal);
            return `Total: ${
              Number.isFinite(pageTotal) ? pageTotal.toFixed(2) : "0.00"
            }`;
          }
          return params?.data?.AMOUNT_1;
        },
        width: 150,
        minWidth: 100,
        maxWidth: 250,
      },
      {
        displayComponentType: "CustomButtonCellEditor",
        cellRendererSelector: pageBreakButtonRendererSelector,
        accessor: "PAGE_BREAK",
        columnName: "PageBreak",
        alignment: "center",
        sortable: false,
        isReadOnly: true,
        cellRendererParams: {
          buttonName: t("PageBreak"),
          handleButtonClick: handlePageBreak,
          disabled: (params) => {
            return (
              isPageBreakRow(params) === true || isConfirmationMode === true
            );
          },
        },
        width: 90,
        minWidth: 90,
        maxWidth: 90,
      },
      {
        displayComponentType: "DisplayCurrencyCell",
        componentType: "amountField",
        accessor: "CUM_SUM",
        columnName: "CumSum",
        alignment: "right",
        sortable: false,
        isReadOnly: true,
        FormatProps: {
          currencyRefColumn: "CURRENCY_CD",
        },
        valueGetter: (params: any) => {
          // Don't show anything in pinned rows
          if (params?.node?.rowPinned) {
            return "";
          }
          // Keep page break rows blank in cumulative sum column
          if (isPageBreakRow(params)) {
            return "";
          }
          const val = params.data?.CUM_SUM;
          if (val === 0 || val === null || val === undefined || val === "")
            return "0";
          return val;
        },
        width: 180,
        minWidth: 100,
        maxWidth: 250,
      },
    ];
  },
};
