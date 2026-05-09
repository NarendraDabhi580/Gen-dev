import { GridMetaDataType } from "@acuteinfo/common-base";
import { getAcctModeOptions } from "../acct-mst/api";

export const gridMetadata: GridMetaDataType = {
  gridConfig: {
    dense: true,
    gridLabel: "",
    rowIdColumn: "INDEX",
    defaultColumnConfig: {
      width: 400,
      maxWidth: 450,
      minWidth: 300,
    },
    allowColumnReordering: true,
    disableSorting: false,
    hideHeader: true,
    disableGroupBy: true,
    enablePagination: true,
    pageSizes: [20, 30, 50],
    hideFooter: true,
    defaultPageSize: 20,
    containerHeight: {
      min: "15vh",
      max: "15vh",
    },
    allowColumnHiding: true,
    allowRowSelection: false,
    isCusrsorFocused: true,
  },
  columns: [
    {
      accessor: "SR_NO",
      columnName: "SrNo",
      sequence: 1,
      alignment: "right",
      componentType: "default",
      width: 70,
      minWidth: 60,
      maxWidth: 120,
      isAutoSequence: true,
    },
    {
      accessor: "J_TYPE_DISP",
      columnName: "accountOrJoint",
      sequence: 2,
      alignment: "left",
      componentType: "editableTextField",
      width: 350,
      minWidth: 100,
      maxWidth: 500,
      isReadOnly: true,
    },
    {
      accessor: "REF_PERSON_NAME",
      columnName: "AccountName",
      sequence: 3,
      alignment: "left",
      componentType: "editableTextField",
      width: 280,
      minWidth: 280,
      maxWidth: 290,
      isReadOnly: true,
    },
    {
      accessor: "SIGN_GROUP",
      columnName: "Group",
      sequence: 4,
      alignment: "left",
      __VIEW__: { isReadOnly: true },
      componentType: "editableTextField",
      placeholder: "Group",
      defaultValue: "0",
      width: 100,
      minWidth: 100,
      maxWidth: 150,
    },
    {
      accessor: "ACCT_MODE",
      columnName: "ModeOfOperation",
      placeholder: "ModeOfOperation",
      options: (_, authState) => {
        return getAcctModeOptions({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        });
      },
      _optionsKey: "GetBankIfscImportDdwn",
      componentType: "editableAutocomplete",
      __VIEW__: { isReadOnly: true },
      sequence: 3,
      alignment: "left",
      width: 350,
      minWidth: 50,
      maxWidth: 600,
      required: true,
      // isReadOnly: true,
    },
    {
      accessor: "FROM_LIMIT",
      columnName: "fromAmount",
      componentType: "editableNumberFormat",
      placeholder: "0.00",
      defaultValue: "0",
      className: "textInputFromRight",
      autoComplete: "off",
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        isAllowed: (values) => {
          if (values?.value?.length > 15) {
            return false;
          }

          return true;
        },
      },
      alignment: "right",
      sequence: 5,
      __VIEW__: { isReadOnly: true },
      width: 150,
      maxWidth: 250,
      minWidth: 130,
    },
    {
      accessor: "TO_LIMIT",
      columnName: "toAmount",
      __VIEW__: { isReadOnly: true },
      componentType: "editableNumberFormat",
      placeholder: "0.00",
      className: "textInputFromRight",
      autoComplete: "off",
      defaultValue: "0",
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        isAllowed: (values) => {
          if (values?.value?.length > 15) {
            return false;
          }

          return true;
        },
      },
      alignment: "right",
      sequence: 6,
      width: 150,
      maxWidth: 250,
      minWidth: 130,
    },
    {
      accessor: "ACT_FLAG",
      __VIEW__: { isReadOnly: true },
      columnName: "Active",
      sequence: 7,
      componentType: "editableCheckbox",
      width: 100,
      minWidth: 80,
      maxWidth: 120,
    },
  ],
};
