import {
  getAgGridSRNo,
  handleDeleteButtonClick,
} from "components/agGridTable/utils/helper";
import { getDivModeOfPayData } from "../../sharedAppEntry/api";
import { endDateCalculation } from "./ornamentMetaDataHelper";
import { t } from "i18next";

export const LetterOfContinuityButtonColumn = {
  gridConfig: {
    gridLabel: t("LetterOfCountinuity"),
  },
  columns: () => {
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
      },
      { accessor: "J_TYPE", isVisible: false },
      {
        accessor: "LETTER_DP_FLAG",
        columnName: "EntryType",
        alignment: "left",
        width: 200,
        minWidth: 180,
        maxWidth: 220,
        componentType: "autocomplete",
        options: async () =>
          await getDivModeOfPayData({ CATEGORY_CD: "LETTER_DP_FLAG" }),
        _optionsKey: () => ["getDivModeOfPayData-LETTER_DP_FLAG"],
        displayComponentType: "DisplaySelectCell",
        singleClickEdit: true,
        name: "DISPLAY_DP_FLAG",
      },
      {
        accessor: "LC_START_DT",
        columnName: "StartDate",
        alignment: "center",
        minWidth: 150,
        maxWidth: 200,
        isReadOnly: false,
        componentType: "DatePickerCell",
        singleClickEdit: true,
        headerClass: "required",
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any
        ) => {
          endDateCalculation(node);
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["StartDateisrequired"] }],
        },
        displayComponentType: "DisplayDateCell",
      },
      {
        accessor: "LC_PERIOD_CD",
        columnName: "PeriodCode",
        alignment: "left",
        width: 200,
        minWidth: 180,
        maxWidth: 220,
        componentType: "autocomplete",
        options: async () =>
          await getDivModeOfPayData({ CATEGORY_CD: "PERIOD_CD" }),
        _optionsKey: () => ["getDivModeOfPayData-PERIOD_CD"],
        displayComponentType: "DisplaySelectCell",
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any
        ) => {
          endDateCalculation(node);
        },
        singleClickEdit: true,
        headerClass: "required",
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["periodIsRequired"] }],
        },
        name: "DISPLAY_LC_PERIOD_CD",
      },
      {
        accessor: "LC_PERIOD_NO",
        columnName: "Period",
        alignment: "right",
        width: 100,
        minWidth: 80,
        maxWidth: 120,
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          isAllowed: (values) => !(values?.value?.length > 15),
        },
        componentType: "NumberFormat",
        singleClickEdit: true,
        sortable: false,
        displayComponentType: "DisplayCell",
        headerClass: "required",
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["periodIsRequired"] }],
        },
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any
        ) => {
          endDateCalculation(node);
        },
      },
      {
        accessor: "LC_DUE_DT",
        columnName: "DueDate",
        alignment: "center",
        minWidth: 150,
        maxWidth: 200,
        isReadOnly: true,
        componentType: "DatePickerCell",
        singleClickEdit: true,
        displayComponentType: "DisplayDateCell",
      },
      {
        accessor: "DOC_VALUE",
        columnName: "NetCost",
        alignment: "right",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        componentType: "amountField",
        displayComponentType: "DisplayCurrencyCell",
        cellClass: "currency",
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: true,
          isAllowed: (values) => !(values?.value?.length > 15),
        },
        shouldExclude: (params) => params?.data?.LETTER_DP_FLAG !== "D",
        headerClass: "required",
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["DocValueisRequired"] }],
        },
      },
      {
        accessor: "DELETE_ROW",
        columnName: "delete",
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        cellClass: "numeric-cell-text-alignment",
        isReadOnly: true,
        keepOneRowOnDelete: false,
        cellRendererParams: {
          buttonName: "Remove",
          handleButtonClick: handleDeleteButtonClick,
          disabled: (params) => params?.context?.gridContext?.mode === "view",
        },
      },
    ];
  },
};
