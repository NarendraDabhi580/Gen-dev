import { getAgGridSRNo } from "components/agGridTable/utils/helper";

const showAlert = async (
  MessageBox: any,
  messageTitle: string,
  message: string
) => {
  const btn = await MessageBox({
    messageTitle,
    message,
    buttonNames: ["Ok"],
    icon: "WARNING",
  });
  return btn === "Ok";
};

export const GenSchdMetaData = {
  GridMetaDataType: {
    gridLabel: "Generate Schedule",
  },
  columns: ({ authState, formState, formMode, updatedData }) => {
    return [
      {
        columnName: "Sr.",
        accessor: "SR_CD",
        alignment: "left",
        width: 35,
        minWidth: 35,
        maxWidth: 35,
        displayComponentType: getAgGridSRNo,
        isReadOnly: true,
        sortable: false,
      },
      {
        name: "SCHEDULE_DT",
        accessor: "SCHEDULE_DT",
        columnName: "ScheDate",
        headerTooltip: "Type",
        componentType: "DatePickerCell",
        alignment: "center",
        minWidth: 120,
        format: "dd/MM/yyyy",
        maxWidth: 120,
        sortable: false,
        singleClickEdit: true,
        displayComponentType: "DisplayDateCell",
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["SchedDateisrequired"] }],
        },
        isReadOnly: (params) => params.context?.gridContext?.mode === "view",
        FormatProps: {
          selectTodayDate: false,
        },
      },
      {
        accessor: "AMOUNT",
        columnName: "Amount",
        alignment: "right",
        headerClass: "required",
        width: 150,
        minWidth: 120,
        sortable: false,
        maxWidth: 160,
        componentType: "amountField",
        displayComponentType: "DisplayCurrencyCell",
        cellClass: "currency",
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: true,
        },
        isReadOnly: (params) => params.context?.gridContext?.mode === "view",
        validate: ({ value, node, context, api }) => {
          if (!(value > 0)) {
            return "AmountShouldGreaterThanZero";
          }
        },
        name: "AMOUNT",
      },
      {
        accessor: "STATUS",
        columnName: "Status",
        alignment: "left",
        headerClass: "required",
        width: 120,
        minWidth: 120,
        maxWidth: 120,
        componentType: "autocomplete",
        sortable: false,
        displayComponentType: "DisplaySelectCell",
        singleClickEdit: true,
        options: () => [{ label: "Pending", value: "P" }],
        isReadOnly: (params) => true,
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["BranchCodeIsRequired"] }],
        },
        name: "STATUS_ID",
      },
      {
        accessor: "OTHER_AMT",
        columnName: "othAmount",
        alignment: "right",
        width: 150,
        minWidth: 120,
        sortable: false,
        maxWidth: 160,
        componentType: "amountField",
        displayComponentType: "DisplayCurrencyCell",
        cellClass: "currency",
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: true,
        },
        name: "OTHER_AMT",
        isReadOnly: (params) => params.context?.gridContext?.mode === "view",
      },
      {
        accessor: "PROCESS_FLAG",
        columnName: "collected",
        alignment: "left",
        headerClass: "required",
        width: 120,
        minWidth: 120,
        maxWidth: 120,
        componentType: "autocomplete",
        sortable: false,
        displayComponentType: "DisplaySelectCell",
        singleClickEdit: true,
        options: () => [
          { label: "Yes", value: "Y" },
          { label: "No", value: "N" },
        ],
        isReadOnly: (params) => params.context?.gridContext?.mode === "view",
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["ProcessingTypeReq"] }],
        },
        name: "PROCESS_FLAG_ID",
      },
      {
        name: "ProcessDate",
        accessor: "PROCESS_DT",
        columnName: "collectedDt",
        headerTooltip: "Type",
        componentType: "DatePickerCell",
        alignment: "center",
        minWidth: 120,
        format: "dd/MM/yyyy",
        maxWidth: 120,
        sortable: false,
        singleClickEdit: true,
        displayComponentType: "DisplayDateCell",
        FormatProps: {
          selectTodayDate: false,
        },
        isReadOnly: (params) => params.context?.gridContext?.mode === "view",
      },
      {
        accessor: "PROCESS_REMARKS",
        columnName: "collectedRemarks",
        alignment: "left",
        // headerClass: "required",
        // width: 200,
        minWidth: 200,
        maxWidth: 220,
        sortable: false,
        isReadOnly: (params) => params.context?.gridContext?.mode === "view",
        componentType: "NumberFormat",
        FormatProps: {
          allowAlphaNumeric: true,
          isAllowed: (values) => {
            if (values?.value?.length > 300) {
              return false;
            }
            return true;
          },
        },
      },
    ];
  },
};
