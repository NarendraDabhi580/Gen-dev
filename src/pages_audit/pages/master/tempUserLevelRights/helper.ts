import { GridApi } from "ag-grid-community";

export const validateLastRowAGGrid = (
  api: any,
  messages: Record<string, string>,
  MessageBox: any
): boolean => {
  const rowCount = api.getDisplayedRowCount();
  if (!rowCount) return true;

  const lastRowIndex = rowCount - 1;
  const lastRowNode = api.getDisplayedRowAtIndex(lastRowIndex);
  const rowData = lastRowNode?.data;

  if (!rowData) return true;

  const requiredFields = Object.keys(messages);

  for (const field of requiredFields) {
    const value = rowData?.[field];

    if (value === null || value === undefined || value === "") {
      MessageBox({
        messageTitle: "notAllowed",
        message: messages[field],
        icon: "ERROR",
      });

      setTimeout(() => {
        api.ensureIndexVisible(lastRowIndex);
        api.ensureColumnVisible(field);

        api.setFocusedCell(lastRowIndex, field);

        setTimeout(() => {
          api.startEditingCell({
            rowIndex: lastRowIndex,
            colKey: field,
          });
        }, 50);
      }, 100);

      return false;
    }
  }

  return true;
};
export const InvalidMessages = {
  USER_ORG_LEVEL: "requiredAssignLevel",
  USER_LEVEL: "requiredAssignLevel",
  GROUP_NAME: "requiredAssignGroup",
  DR_CASH_LIMIT: "assigndebitCashLimitGreaterThanZero",
  CR_CASH_LIMIT: "assignCreditCashLimitGreaterThanZero",
  CR_CLG_LIMIT: "assignCreditClearingLimitGreaterThanZero",
  DR_CLG_LIMIT: "assignDebitClearingLimitGreaterThanZero",
  CR_TRF_LIMIT: "assignCreditTransferLimitGreaterThanZero",
  DR_TRF_LIMIT: "assignDebitTransferLimitGreaterThanZero",
  REMARKS: "PleaseEnterRemarks",
};
export const getRowHeight = (params) => {
  const { data, api, node } = params;
  if (!data) return 100;

  const eGridDiv = document.querySelector(".ag-root-wrapper");
  const availableWidth = eGridDiv
    ? eGridDiv.clientWidth - 80
    : window.innerWidth - 250;

  const allCols = api.getColumnDefs() || [];
  const visibleCols = allCols.filter((c) => {
    const meta = c.userProvidedColDef || c;
    if ((meta.sequence ?? 0) < 0 || meta.hide === true) return false;
    if (typeof meta.shouldExclude === "function") {
      return !meta.shouldExclude({ data, fieldName: meta.field });
    }
    return true;
  });

  let currentRowWidth = 0;
  let rowCount = 1;
  const colGap = 12;

  visibleCols.forEach((col) => {
    const meta = col.userProvidedColDef || col;
    const colWidth = (Number(meta.width) || 160) + colGap;

    if (currentRowWidth + colWidth > availableWidth && currentRowWidth > 0) {
      rowCount++;
      currentRowWidth = colWidth;
    } else {
      currentRowWidth += colWidth;
    }
  });

  const hasError = node.data?.hasError || false;

  let verticalGap = 14;
  if (rowCount > 1 && hasError) {
    verticalGap = 34;
  }

  const baseFieldHeight = 56;
  const errorSpace = 24;
  const bottomSafetyPadding = 45;

  let totalHeight = rowCount * baseFieldHeight;

  totalHeight += (rowCount - 1) * verticalGap;

  if (hasError) {
    totalHeight += rowCount * errorSpace;
  }

  const finalHeight = totalHeight + bottomSafetyPadding;

  return Math.max(100, Math.ceil(finalHeight));
};
export const tempUserLevelRightsJsonKeys = [
  "ORG_BRANCH_CD",
  "TEMP_BRANCH_CD",
  "USER_LEVEL",
  "USER_ORG_LEVEL",
  "GROUP_NAME",
  "USER_NAME",
  "DR_CASH_LIMIT",
  "CR_CASH_LIMIT",
  "CR_CLG_LIMIT",
  "DR_CLG_LIMIT",
  "CR_TRF_LIMIT",
  "DR_TRF_LIMIT",
  "FROM_DT",
  "TO_DT",
  "REMARKS",
  "ACTIVE_FLAG",
  "DEF_BRANCH_CD",
  "TRAN_CD",
  "SR_NO",
  "ALLOW_EDIT",
  "isNewRow",
  "ORG_ACTIVE_FLAG",
  "SIGN_VIEW",
];
export const selectGridRow = (api: any, index: number = -1) => {
  if (!api) return;

  const rowIndex = index >= 0 ? index : api.getDisplayedRowCount() - 1;

  const node = api.getDisplayedRowAtIndex(rowIndex);
  if (!node) return;

  api.deselectAll();
  node.setSelected(true);
  api.ensureIndexVisible(rowIndex);
};
export const normalizeColumns = (cols: any[]) => {
  return cols
    .filter((c) => c.shouldExclude !== true)
    .map((col) => {
      const fieldName = col.field || col.accessor;
      const isViewMode = col.formMode === "view";

      const readonlyFn =
        typeof col.isReadOnly === "function" ? col.isReadOnly : undefined;
      const editable = (params: any) => {
        if (isViewMode) return false;

        if (readonlyFn !== undefined) {
          return !readonlyFn({
            data: params.data!,
            fieldName: fieldName,
          });
        }
        return col.isReadOnly !== true;
      };

      return {
        ...col,
        field: fieldName,
        editable,
        hide: false,
        validate: col.validate,
        options: col.options,
        validationRunOn: col.validationRunOn,
        displayComponentType: col.displayComponentType || col.cellRenderer,
        postValidationSetCrossFieldValues:
          col.postValidationSetCrossFieldValues,
      };
    });
};
export const getagGridData = (gridApi: GridApi) => {
  const rowData: any[] = [];

  gridApi?.forEachNode((node) => {
    const filteredData: any = {};

    tempUserLevelRightsJsonKeys.forEach((key) => {
      const value = node.data?.[key];
      filteredData[key] = value ?? "";
    });

    rowData.push(filteredData);
  });

  return rowData;
};
