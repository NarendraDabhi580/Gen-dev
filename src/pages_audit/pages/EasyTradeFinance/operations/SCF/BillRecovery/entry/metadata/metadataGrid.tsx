import {
  getAgGridSRNo,
  GridMetaDataType,
  handleDeleteButtonClick,
} from "@acuteinfo/common-base";
import { ETFGeneralAPI } from "pages_audit/pages/EasyTradeFinance/generalAPI";
import { GeneralAPI } from "registry/fns/functions";
import { handleBlurAccCode } from "./agGrigCommonHelper";
export const RetriveMetaData: GridMetaDataType = {
  gridConfig: {
    dense: true,
    gridLabel: "TodaysTransaction",
    rowIdColumn: "SR_CD",
    defaultColumnConfig: {
      width: 150,
      maxWidth: 250,
      minWidth: 100,
    },
    allowColumnReordering: true,
    disableSorting: false,
    hideHeader: false,
    disableGroupBy: true,
    enablePagination: true,
    pageSizes: [10, 30, 50],
    defaultPageSize: 20,
    containerHeight: {
      min: "42vh",
      max: "42vh",
    },
    allowFilter: false,
    allowColumnHiding: true,
    isCusrsorFocused: true,
    allowRowSelection: false,
    footerNote: "DoubleClickForEditDetail",
  },
  columns: [
    {
      accessor: "SR_NO",
      columnName: "SrNo",
      sequence: 1,
      alignment: "left",
      componentType: "default",
      width: 70,
      minWidth: 60,
      maxWidth: 100,
      isAutoSequence: true,
    },
    {
      accessor: "TRAN_DT",
      columnName: "Entry Date",
      sequence: 2,
      alignment: "left",
      componentType: "date",
      dateFormat: "dd/MM/yyyy",
      width: 100,
      minWidth: 80,
      maxWidth: 150,
    },
    {
      accessor: "REF_NO",
      columnName: "AD Bill No.",
      sequence: 3,
      alignment: "left",
      componentType: "default",
      width: 300,
      minWidth: 100,
      maxWidth: 400,
      showTooltip: true,
    },
    {
      accessor: "CUSTOMER_ID",
      columnName: "Customer Id",
      sequence: 4,
      alignment: "left",
      componentType: "default",
      width: 110,
      minWidth: 100,
      maxWidth: 150,
    },
    {
      accessor: "CUST_NM",
      columnName: "Customer Name",
      sequence: 5,
      alignment: "left",
      componentType: "default",
      width: 400,
      minWidth: 60,
      maxWidth: 500,
    },
    {
      accessor: "REMITTANCE_CCY",
      columnName: "Currency",
      sequence: 6,
      alignment: "left",
      componentType: "default",
      width: 50,
      minWidth: 100,
      maxWidth: 100,
    },
    {
      accessor: "RE_AMOUNT",
      columnName: "Amount",
      sequence: 7,
      alignment: "right",
      componentType: "default",
      width: 200,
      minWidth: 100,
      maxWidth: 200,
    },
    {
      accessor: "CONFIRM_STATUS",
      columnName: "Confirm Status",
      sequence: 8,
      alignment: "left",
      componentType: "default",
      width: 250,
      minWidth: 60,
      maxWidth: 300,
    },
    {
      accessor: "ENTERED_BY",
      columnName: "Entered by",
      sequence: 9,
      alignment: "left",
      componentType: "default",
      width: 150,
      minWidth: 100,
      maxWidth: 200,
    },
  ],
};

export const ScfRecoveryPending = {
  GridMetaDataType: {
    gridLabel: "",
  },
  columns: () => {
    return [
      {
        columnName: "Sr.",
        alignment: "left",
        width: 50,
        minWidth: 50,
        maxWidth: 100,
        displayComponentType: getAgGridSRNo,
        isReadOnly: true,
        sortable: false,
      },
      {
        accessor: "REF_NO",
        columnName: "AD Bill No",
        sequence: 2,
        alignment: "left",
        displayComponentType: "textField",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        filter: true,
        sortable: false,
        isReadOnly: true,
      },
      {
        accessor: "TRAN_DT",
        columnName: "Bill Date",
        sequence: 3,
        alignment: "left",
        displayComponentType: "DisplayDateCell",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        filter: true,
        sortable: false,
        isReadOnly: true,
      },
      {
        accessor: "CUSTOMER_ID",
        columnName: "Customer ID",
        sequence: 4,
        alignment: "right",
        displayComponentType: "textField",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        filter: true,
        sortable: false,
        isReadOnly: true,
      },
      {
        accessor: "DUE_DATE",
        columnName: "Due Date",
        sequence: 5,
        alignment: "left",
        displayComponentType: "DisplayDateCell",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        filter: true,
        sortable: false,
        isReadOnly: true,
      },
      {
        accessor: "BILL_AMOUNT",
        columnName: "Bill Amount",
        sequence: 5,
        alignment: "right",
        displayComponentType: "DisplayCurrencyCell",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        filter: true,
        sortable: false,
        isReadOnly: true,
      },
      {
        accessor: "PUR_NEGO_AMT",
        columnName: "Discount Amount",
        sequence: 6,
        alignment: "right",
        displayComponentType: "DisplayCurrencyCell",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        filter: true,
        sortable: false,
        isReadOnly: true,
      },
      {
        accessor: "RE_AMOUNT",
        columnName: "Recovery Amount",
        sequence: 7,
        alignment: "right",
        displayComponentType: "DisplayCurrencyCell",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        filter: true,
        sortable: false,
        isReadOnly: true,
      },
      {
        accessor: "RECOVERY_PENDING",
        columnName: "Recovery Pending",
        sequence: 7,
        alignment: "right",
        displayComponentType: "DisplayCurrencyCell",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        filter: true,
        sortable: false,
        isReadOnly: true,
      },
      {
        accessor: "CONF_STATUS",
        columnName: "Status",
        sequence: 8,
        alignment: "left",
        displayComponentType: "textField",
        width: 200,
        minWidth: 150,
        maxWidth: 250,
        filter: true,
        sortable: false,
        isReadOnly: true,
      },
    ];
  },
};

export const scfVoucherDtlMetadata = {
  GridMetaDataType: {
    gridLabel: "Voucher Details",
  },
  columns: ({ authState, formRef }) => {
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
        width: 40,
        minWidth: 30,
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
            CATEG_CD: "CHARGE_TYPE_SCF",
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
        columnName: "Tran.Type",
        sequence: 3,
        headerClass: "required",
        componentType: "autocomplete",
        alignment: "left",
        width: 100,
        minWidth: 50,
        maxWidth: 200,
        singleClickEdit: true,
        sortable: false,
        displayComponentType: "DisplaySelectCell",
        isOption: true,
        options: async (data) => {
          const amountType = await ETFGeneralAPI.GetFPMiscValue({
            CATEG_CD: "AMT_TYPE_SCF",
          });
          return amountType;
        },
        _optionsKey: "GetFPMiscValueAMTType",
        dependentFields: ["CHARGE_TYPE"],
        isReadOnly: (value, dependentFieldsValues, formState) => {
          const chargeType = value?.data?.CHARGE_TYPE;
          return !["3", "6"].includes(chargeType);
        },
      },
      {
        accessor: "CR_BRANCH_CD",
        columnName: "Branch Code",
        sequence: 4,
        alignment: "left",
        headerClass: "required",
        width: 120,
        minWidth: 150,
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
        sequence: 5,
        alignment: "left",
        headerClass: "required",
        width: 190,
        minWidth: 100,
        maxWidth: 220,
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
        sequence: 7,
        alignment: "left",
        // headerClass: "required",
        width: 200,
        minWidth: 100,
        maxWidth: 400,
        componentType: "NumberFormat",
        displayComponentType: "DisplayCell",
        sortable: false,
        // singleClickEdit: true,
        isReadOnly: true,
        editable: false,
      },
      {
        accessor: "AMOUNT",
        columnName: "Amount",
        sequence: 8,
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
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["EnterAmount"] }],
        },
      },
      {
        accessor: "NARRATION",
        columnName: "Narration",
        sequence: 9,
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
        accessor: "AMT_EDITABLE",
        columnName: "AmountEditable",
        sequence: 3,
        alignment: "left",
        componentType: "hidden",
        isVisible: false,
      },
      {
        accessor: "DELETE_ROW",
        columnName: "Delete",
        sequence: 10,
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        sortable: false,
        cellClass: "numeric-cell-text-alignment",
        pinned: "right",
        isReadOnly: true,
        cellRendererParams: {
          buttonName: "Remove",
          handleButtonClick: handleDeleteButtonClick,
        },
      },
    ];
  },
};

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
