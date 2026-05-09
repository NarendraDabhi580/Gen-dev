import {
  getAgGridSRNo,
  getGridRowData,
  handleDeleteButtonClick,
} from "components/agGridTable/utils/helper";
import { GeneralAPI } from "registry/fns/functions";
import { ETFGeneralAPI } from "../../../../../../generalAPI/general";
import { getTFServiceTax } from "../../api";
import { handleBlurAccCode } from "./crgridColumnHelper";
import { GridMetaDataType } from "@acuteinfo/common-base";

export function transaction_type() {
  return [
    { value: "L", label: "CASH MARGIN" },
    { value: "F", label: "FD LIEN" },
  ];
}

export const handleDisplayMessages = async (data, formState) => {
  for (const obj of data?.MSG ?? []) {
    if (obj?.O_STATUS === "999") {
      await formState.MessageBox({
        messageTitle: obj?.O_MSG_TITLE?.length
          ? obj?.O_MSG_TITLE
          : "ValidationFailed",
        message: obj?.O_MESSAGE ?? "",
        icon: "ERROR",
      });
      break;
    } else if (obj?.O_STATUS === "9") {
      await formState.MessageBox({
        messageTitle: obj?.O_MSG_TITLE?.length ? obj?.O_MSG_TITLE : "Alert",
        message: obj?.O_MESSAGE ?? "",
        icon: "WARNING",
      });
      continue;
    } else if (obj?.O_STATUS === "99") {
      const buttonName = await formState.MessageBox({
        messageTitle: obj?.O_MSG_TITLE?.length
          ? obj?.O_MSG_TITLE
          : "Confirmation",
        message: obj?.O_MESSAGE ?? "",
        buttonNames: ["Yes", "No"],
        defFocusBtnName: "Yes",
        icon: "CONFIRM",
      });
      if (buttonName === "No") {
        break;
      }
    } else if (obj?.O_STATUS === "0") {
      return data;
    }
  }
};

export const scfVoucherDtlMetadata = {
  GridMetaDataType: {
    gridLabel: "Voucher Details",
  },
  columns: ({ authState, formRef, currentStepInfo }) => {
    return [
      {
        accessor: "SR_CD",
        columnName: "Sr.No",
        alignment: "left",
        width: 50,
        minWidth: 40,
        maxWidth: 80,
        displayComponentType: getAgGridSRNo,
        isReadOnly: true,
        sortable: false,
      },
      {
        name: "DISP_CHARGE_TYPE",
        accessor: "CHARGE_TYPE",
        columnName: "Type",
        sequence: 2,
        headerClass: "required",
        componentType: "autocomplete",
        alignment: "left",
        width: 70,
        minWidth: 50,
        maxWidth: 100,
        singleClickEdit: true,
        sortable: false,
        displayComponentType: "DisplaySelectCell",
        isOption: true,
        isVisible: true,
        isReadOnly: (value) => {
          const chargeType = value?.data?.CHARGE_TYPE;
          return ["S", "K"].includes(chargeType);
        },
        options: async (data) => {
          const apiOptions = await ETFGeneralAPI.GetFPMiscValue({
            CATEG_CD: "CHARGE_TYPE_BD",
          });
          return apiOptions;
        },
        _optionsKey: "chargeType",
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any,
          field: any,
          onValueChange: any,
          context: any
        ) => {
          node.setData({
            ...node.data,
            AMT_TYPE: "",
            AMT_TYPE_NAME: "",
            CHARGE_SR_CD: "",
            CHARGE_SR_CD_ID: "",
            CR_BRANCH_CD: "",
            CR_ACCT_TYPE: "",
            CR_ACCT_CD: "",
            CR_ACCT_NM: "",
            CR_ACCT_TYPE_ID: "",
            CR_BRANCH_CD_ID: "",
            AMOUNT: "",
            NARRATION: "",
          });

          context.updatePinnedBottomRow();
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["Select a Type"] }],
        },
      },
      {
        name: "AMT_TYPE_NAME",
        accessor: "AMT_TYPE",
        columnName: "Amount Type",
        sequence: 2,
        headerClass: "required",
        componentType: "autocomplete",
        alignment: "left",
        width: 80,
        minWidth: 50,
        maxWidth: 200,
        singleClickEdit: true,
        sortable: false,
        displayComponentType: "DisplaySelectCell",
        isOption: true,
        options: async (data) => {
          const amountType = await ETFGeneralAPI.GetFPMiscValue({
            CATEG_CD: "AMT_TYPE_BD",
          });
          return amountType;
        },
        dependentFields: ["CHARGE_TYPE"],
        isReadOnly: (value, dependentFieldsValues, formState) => {
          const chargeType = value?.data?.CHARGE_TYPE;
          return !["3", "6"].includes(chargeType);
        },
      },
      {
        accessor: "CR_BRANCH_CD",
        columnName: "Branch Code",
        sequence: 6,
        alignment: "left",
        headerClass: "required",
        width: 150,
        minWidth: 100,
        maxWidth: 220,
        componentType: "autocomplete",
        sortable: false,
        displayComponentType: "DisplaySelectCell",
        singleClickEdit: true,
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["Select a Cr. Branch Code"] }],
        },
        options: (data) => {
          return GeneralAPI.getBranchCodeList({
            COMP_CD: authState?.companyID || "",
          });
        },
        dependentFields: ["CHARGE_TYPE"],
        isReadOnly: (value, dependentFieldsValues, formState) => {
          // return value?.data?.CHARGE_TYPE !== "6";
          const chargeType = value?.data?.CHARGE_TYPE;
          return ["K", "S", "T", "C", "L"].includes(chargeType);
        },
        name: "CR_BRANCH_CD_ID",
      },
      {
        accessor: "CR_ACCT_TYPE",
        columnName: "Account Type",
        sequence: 6,
        alignment: "left",
        headerClass: "required",
        width: 200,
        minWidth: 100,
        maxWidth: 250,
        componentType: "autocomplete",
        sortable: false,
        displayComponentType: "DisplaySelectCell",
        singleClickEdit: true,
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["Select a Cr. Account Type"] }],
        },
        options: () => {
          return GeneralAPI.get_Account_Type({
            COMP_CD: authState?.companyID,
            BRANCH_CD: authState?.user?.branchCode,
            USER_NAME: authState?.user?.id,
            DOC_CD: "",
          });
        },
        dependentFields: ["CHARGE_TYPE"],
        isReadOnly: (value, dependentFieldsValues, formState) => {
          // return value?.data?.CHARGE_TYPE !== "6";
          const chargeType = value?.data?.CHARGE_TYPE;
          return ["K", "S", "T", "C", "L"].includes(chargeType);
        },
        name: "CR_ACCT_TYPE_ID",
      },
      {
        accessor: "CR_ACCT_CD",
        columnName: "Account Code",
        sequence: 6,
        alignment: "left",
        headerClass: "required",
        width: 140,
        minWidth: 100,
        maxWidth: 220,
        componentType: "NumberFormat",
        FormatProps: {
          isNumber: true,
        },
        sortable: false,
        displayComponentType: "DisplaySelectCell",
        singleClickEdit: true,
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["Select a Cr. Account Code"] }],
        },
        dependentFields: ["CHARGE_TYPE"],
        isReadOnly: (value, dependentFieldsValues, formState) => {
          const chargeType = value?.data?.CHARGE_TYPE;
          return ["K", "S", "T", "C", "L"].includes(chargeType);
        },
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any,
          field: any,
          onValueChange: any,
          formState: any
        ) =>
          handleBlurAccCode(
            value,
            node,
            api,
            field,
            onValueChange,
            formState,
            authState
          ),
      },
      {
        accessor: "CR_ACCT_NM",
        columnName: "A/C Name",
        sequence: 6,
        alignment: "left",
        headerClass: "required",
        width: 200,
        minWidth: 100,
        maxWidth: 400,
        componentType: "textField",
        sortable: false,
        singleClickEdit: true,
        isReadOnly: () => true,
      },
      {
        accessor: "AMOUNT",
        columnName: "Amount",
        sequence: 3,
        alignment: "right",
        headerClass: "required",
        width: 150,
        minWidth: 100,
        maxWidth: 200,
        singleClickEdit: true,
        sortable: false,
        componentType: "amountField",
        displayComponentType: "DisplayCurrencyCell",
        cellClass: "currency",
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
        },
        dependentFields: ["CHARGE_TYPE"],
        isReadOnly: true,
      },
      {
        accessor: "NARRATION",
        columnName: "Narration",
        sequence: 3,
        alignment: "left",
        headerClass: "required",
        width: 150,
        minWidth: 100,
        maxWidth: 200,
        singleClickEdit: true,
        sortable: false,
        componentType: "textField",
        dependentFields: ["CHARGE_TYPE", "CHARGE_SR_CD"],
        isReadOnly: (value, dependentFieldsValues, formState) => {
          const chargeType = value?.data?.CHARGE_TYPE;
          return ["S", "K"].includes(chargeType);
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["Enter a Narration"] }],
        },
      },
      {
        accessor: "TAX_AMOUNT",
        columnName: "Tex Amount",
        sequence: 3,
        alignment: "left",
        componentType: "hidden",
        isVisible: false,
      },
      {
        accessor: "INVOICE_NO",
        columnName: "Invoice",
        sequence: 3,
        alignment: "left",
        componentType: "hidden",
        isVisible: false,
      },
      {
        accessor: "TRAN_AMOUNT",
        columnName: "TranAmount",
        sequence: 3,
        alignment: "left",
        componentType: "hidden",
        isVisible: false,
      },
      {
        accessor: "DELETE_ROW",
        columnName: "Delete",
        sequence: 11,
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        sortable: false,
        cellClass: "numeric-cell-text-alignment",
        isReadOnly: true,
        keepOneRowOnDelete: false,
        cellRendererParams: {
          buttonName: "Remove",
          handleButtonClick: handleDeleteButtonClick,
          disabled: (params) => {
            if (currentStepInfo?.NEW_DELETE === "Y") {
              return false;
            } else {
              return true;
            }
          },
        },
        shouldExclude: (params) => {
          const chargeType = params?.data?.CHARGE_TYPE;
          if (chargeType === "S" || chargeType === "K") {
            return true;
          }
          return false;
        },
      },
    ];
  },
};

export const DocumentDtlMetadata: GridMetaDataType = {
  gridConfig: {
    dense: true,
    gridLabel: "Document Upload",
    rowIdColumn: "LINE_ID",
    defaultColumnConfig: {
      width: 150,
      maxWidth: 250,
      minWidth: 100,
    },
    allowColumnReordering: true,
    disableSorting: false,
    disableGroupBy: true,
    enablePagination: true,
    hideFooter: false,
    pageSizes: [10, 20, 30],
    defaultPageSize: 10,
    containerHeight: {
      min: "25vh",
      max: "25vh",
    },
    allowFilter: false,
    allowColumnHiding: false,
    allowRowSelection: false,
    hiddenFlag: "_hidden",
    disableGlobalFilter: true,
    // searchPlaceholder: "stockDetail",
    // footerNote: "StockFooterNote",
  },
  filters: [],
  columns: [
    {
      accessor: "ID",
      columnName: "SrNo",
      sequence: 1,
      alignment: "right",
      componentType: "default",
      width: 40,
      minWidth: 60,
      maxWidth: 80,
      isAutoSequence: true,
    },
    {
      accessor: "REMARKS",
      columnName: "DocumentName",
      sequence: 2,
      alignment: "left",
      componentType: "default",
      width: 400,
      minWidth: 400,
      maxWidth: 600,
    },
    {
      accessor: "DOC_NAME",
      columnName: "FileName",
      sequence: 3,
      alignment: "left",
      componentType: "default",
      width: 400,
      minWidth: 400,
      maxWidth: 600,
      showTooltip: true,
    },

    {
      accessor: "VIEW",
      columnName: "View",
      componentType: "buttonRowCell",
      sequence: 10,
      width: 120,
      maxWidth: 150,
      minWidth: 90,
      // isVisible: false,
      // isVisibleInNew: true,
    },
    {
      accessor: "DOWNLOAD",
      columnName: "Download",
      componentType: "buttonRowCell",
      sequence: 10,
      width: 120,
      maxWidth: 150,
      minWidth: 90,
      // isVisible: false,
      // isVisibleInNew: true,
    },
    {
      accessor: "DOC_DATA",
      columnName: "DOC_DATA",
      componentType: "default",
      sequence: 10,
      isVisible: false,
    },
    {
      accessor: "FILE_TYPE",
      columnName: "FILE_TYPE",
      componentType: "default",
      sequence: 10,
      isVisible: false,
    },
  ],
};
