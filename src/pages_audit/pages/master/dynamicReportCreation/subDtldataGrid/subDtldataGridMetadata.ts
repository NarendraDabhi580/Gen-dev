import { getAgGridSRNo } from "components/agGridTable/utils/helper";

export const subDetailsDataGridMetadata = {
  gridConfig: {
    gridLabel: "",
    containerHeight: {
      min: "100vh",
      max: "100vh",
    },
  },
  columns: ({ formMode, handleDeleteButtonClick }) => {
    return [
      {
        minWidth: 60,
        maxWidth: 60,
        displayComponentType: getAgGridSRNo,
        accessor: "SR_CD",
        columnName: "SrNo",
        lockVisible: false,
        resizable: false,
        unSortIcon: false,
        filter: false,
        alignment: "left",
        isReadOnly: true,
        sortable: false,
        sequence: 1,
      },
      {
        accessor: "COL_NAME",
        columnName: "ColumnName",
        alignment: "left",
        sequence: 7,
        minWidth: 300,
        maxWidth: 300,
        __VIEW__: { isReadOnly: true },
        displayComponentType: "DisplayCell",
        editable: true,
        singleClickEdit: true,
      },
      {
        accessor: "XBRL_TAXNOMY_TAG_NM",
        columnName: "XBRLTagNm",
        alignment: "left",
        sequence: 7,
        minWidth: 300,
        maxWidth: 300,
        __VIEW__: { isReadOnly: true },
        displayComponentType: "DisplayCell",
      },
      {
        accessor: "TAG_NAME",
        columnName: "tagName",
        alignment: "left",
        sequence: 7,
        minWidth: 300,
        maxWidth: 300,
        __VIEW__: { isReadOnly: true },
        displayComponentType: "DisplayCell",
      },
      {
        isCheckBox: true,
        accessor: "APPEND_YN",
        columnName: "append",
        headerTooltip: "append",
        alignment: "center",
        minWidth: 100,
        maxWidth: 100,
        singleClickEdit: true,
        componentType: "agCheckboxCellEditor",
        displayComponentType: "agCheckboxCellRenderer",
      },
      {
        accessor: "DELETE_ROW",
        columnName: "Delete",
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        width: 150,
        minWidth: 120,
        maxWidth: 120,
        sortable: false,
        cellClass: "numeric-cell-text-alignment",
        isReadOnly: true,
        cellRendererParams: {
          buttonName: "Remove",
          handleButtonClick: handleDeleteButtonClick,
        },

        shouldExclude: (params) => {
          if (formMode === "view") {
            return true;
          }
          return false;
        },
      },
      {
        accessor: "MULTIPLE_DTL_YN",
        isVisible: false,
      },
    ];
  },
};
