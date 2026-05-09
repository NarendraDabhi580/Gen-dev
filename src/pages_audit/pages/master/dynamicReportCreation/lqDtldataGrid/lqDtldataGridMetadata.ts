import {
  getAgGridSRNo,
  handleDeleteButtonClick,
} from "components/agGridTable/utils/helper";
import { getReportType, getTaxonomyTag } from "../api";

export const detailsDataGridMetadata = {
  gridConfig: {
    gridLabel: "",
    containerHeight: {
      min: "100vh",
      max: "100vh",
    },
  },
  columns: ({
    formMode,
    setIsOpenDtl,
    selectedRowRef,
    authState,
    handleDeleteRecord,
  }) => {
    return [
      {
        minWidth: 60,
        maxWidth: 60,
        width: 60,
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
        suppressAutoSize: true,
        suppressSizeToFit: true,
      },
      {
        accessor: "SDT",
        isVisible: false,
      },
      {
        accessor: "REQ",
        isVisible: false,
      },
      {
        accessor: "IS_MODIFIED",
        isVisible: false,
      },

      {
        accessor: "GROUP_CD",
        columnName: "groupCode",
        alignment: "left",
        sequence: 2,
        minWidth: 80,
        maxWidth: 80,
      },

      {
        accessor: "LINE_NO",
        columnName: "LineNo",
        alignment: "left",
        sequence: 3,
        minWidth: 80,
        maxWidth: 80,
        __VIEW__: { isReadOnly: true },
      },
      {
        accessor: "COLUMN_NO",
        columnName: "columnNo",
        alignment: "left",
        sequence: 4,
        minWidth: 80,
        maxWidth: 80,
        __VIEW__: { isReadOnly: true },
      },
      {
        accessor: "FORMULA",
        columnName: "formula",
        alignment: "left",
        sequence: 5,
        minWidth: 200,
        maxWidth: 200,
        __VIEW__: { isReadOnly: true },
        componentType: "NumberFormat",
        FormatProps: {
          isAllowed: ({ value }) => {
            if (value?.length > 30) {
              return false;
            }
            return true;
          },
        },
      },
      {
        accessor: "...",
        columnName: "Viewquery",
        sequence: 6,
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        minWidth: 60,
        maxWidth: 80,
        cellClass: "numeric-cell-text-alignment",
        isReadOnly: true,
        keepOneRowOnDelete: false,
        shouldExclude: () => formMode === "view",
        cellRendererParams: {
          buttonName: "...",
          handleButtonClick: (params) => {
            selectedRowRef.current = params.data;
            setIsOpenDtl(true);
          },
        },
      },
      {
        accessor: "verifyresultvalue",
        columnName: "Verifyresultvalue",
        sequence: 6,
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        minWidth: 80,
        maxWidth: 80,
        cellClass: "numeric-cell-text-alignment",
        isReadOnly: true,
        shouldExclude: () => formMode === "view",
        cellRendererParams: {
          buttonName: "Result",
          handleButtonClick: () => {},
        },
      },
      {
        accessor: "DELETE_ROW",
        columnName: "Delete",
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        sortable: false,
        cellClass: "numeric-cell-text-alignment",
        isReadOnly: true,
        cellRendererParams: {
          buttonName: "Remove",
          handleButtonClick: handleDeleteRecord,
        },

        shouldExclude: (params) => {
          if (formMode === "view") {
            return true;
          }
          return false;
        },
      },
      {
        accessor: "DESCRIPTION",
        columnName: "Description",
        alignment: "left",
        sequence: 7,
        minWidth: 300,
        maxWidth: 500,
        __VIEW__: { isReadOnly: true },
      },
      {
        name: "DISPLAY_ABS_ACT_FLAG",
        accessor: "ABS_ACT_FLAG",
        columnName: "Resultvaluepresentin",
        headerTooltip: "Resultvaluepresentin",
        headerClass: "required",
        componentType: "autocomplete",
        alignment: "left",
        minWidth: 200,
        maxWidth: 200,
        singleClickEdit: true,
        displayComponentType: "DisplaySelectCell",
        isOption: true,
        options: async () =>
          await getReportType({ CATEGORY_CD: "ABS_ACT_FLAG" }),
        _optionsKey: () => {
          return ["getReportType-ABS_ACT_FLAG"];
        },
      },
      {
        name: "DISPLAY_FONT_HEIGHT",
        accessor: "FONT_HEIGHT",
        columnName: "fontSize",
        headerTooltip: "fontSize",
        componentType: "autocomplete",
        alignment: "left",
        minWidth: 110,
        maxWidth: 110,
        singleClickEdit: true,
        displayComponentType: "DisplaySelectCell",
        isOption: true,
        options: async () =>
          await getReportType({ CATEGORY_CD: "FONT_HEIGHT" }),
        _optionsKey: (params) => ["FONT_HEIGHT"],
      },
      {
        name: "DISPLAY_FONT_WEIGHT",
        accessor: "FONT_WEIGHT",
        columnName: "Weight",
        headerTooltip: "Weight",
        componentType: "autocomplete",
        alignment: "left",
        minWidth: 120,
        maxWidth: 120,
        singleClickEdit: true,
        displayComponentType: "DisplaySelectCell",
        isOption: true,
        options: async () =>
          await getReportType({ CATEGORY_CD: "FONT_WEIGHT" }),
        _optionsKey: () => {
          return ["getReportType-FONT_WEIGHT"];
        },
      },
      {
        name: "DISPLAY_FONT_ITALIC",
        accessor: "FONT_ITALIC",
        columnName: "Italic",
        headerTooltip: "Italic",
        componentType: "autocomplete",
        alignment: "left",
        minWidth: 100,
        maxWidth: 110,
        singleClickEdit: true,
        displayComponentType: "DisplaySelectCell",
        isOption: true,
        options: async () => await getReportType({ CATEGORY_CD: "ITALIC" }),
        _optionsKey: () => {
          return ["getReportType-FONT_ITALIC"];
        },
      },
      {
        name: "DISPLAY_FONT_UNDERLINE",
        accessor: "FONT_UNDERLINE",
        columnName: "Underline",
        headerTooltip: "Underline",
        componentType: "autocomplete",
        alignment: "left",
        minWidth: 120,
        maxWidth: 120,
        singleClickEdit: true,
        displayComponentType: "DisplaySelectCell",
        isOption: true,
        options: async () => await getReportType({ CATEGORY_CD: "UNDERLINE" }),
        _optionsKey: () => {
          return ["getReportType-FONT_UNDERLINE"];
        },
      },
      {
        name: "DISPLAY_FONT_STRIKETHROUGH",
        accessor: "FONT_STRIKETHROUGH",
        columnName: "strikethrough",
        headerTooltip: "strikethrough",
        componentType: "autocomplete",
        alignment: "left",
        minWidth: 130,
        maxWidth: 130,
        singleClickEdit: true,
        displayComponentType: "DisplaySelectCell",
        isOption: true,
        options: async () =>
          await getReportType({ CATEGORY_CD: "STRIKETHROUGH" }),
        _optionsKey: () => {
          return ["getReportType-FONT_STRIKETHROUGH"];
        },
      },
      {
        name: "DISPLAY_FONT_TEXTCOLOR",
        accessor: "TEXTCOLOR",
        columnName: "textColor",
        headerTooltip: "textColor",
        componentType: "autocomplete",
        alignment: "left",
        minWidth: 120,
        maxWidth: 120,
        singleClickEdit: true,
        displayComponentType: "DisplaySelectCell",
        isOption: true,
        options: async () => await getReportType({ CATEGORY_CD: "COLOR" }),
        _optionsKey: () => {
          return ["getReportType-TEXTCOLOR"];
        },
      },
      {
        name: "DISPLAY_FONT_BACKCOLOR",
        accessor: "BACKCOLOR",
        columnName: "backgroundColor",
        headerTooltip: "backgroundColor",
        componentType: "autocomplete",
        alignment: "left",
        minWidth: 130,
        maxWidth: 130,
        singleClickEdit: true,
        displayComponentType: "DisplaySelectCell",
        isOption: true,
        options: async () => await getReportType({ CATEGORY_CD: "COLOR" }),
        _optionsKey: () => {
          return ["getReportType-BACKCOLOR"];
        },
      },
      {
        name: "DISPLAY_TAXONOMY_TRAN_CD",
        accessor: "TAXONOMY_TRAN_CD",
        columnName: "taxonomyTag",
        headerTooltip: "taxonomyTag",
        componentType: "autocomplete",
        alignment: "left",
        minWidth: 300,
        maxWidth: 300,
        singleClickEdit: true,
        displayComponentType: "DisplaySelectCell",
        isOption: true,
        enableVirtualized: true,
        options: async () =>
          await getTaxonomyTag({
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: authState?.user?.branchCode ?? "",
          }),
        _optionsKey: () => {
          return ["getTaxonomyTag-TAXONOMY_TRAN_CD"];
        },
      },
    ];
  },
};
