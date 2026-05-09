import { GridMetaDataType } from "@acuteinfo/common-base";

export const shareTransactionGridMetaData: GridMetaDataType = {
  gridConfig: {
    dense: true,
    gridLabel: "",
    rowIdColumn: "TRAN_CD",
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
    pageSizes: [15, 25, 50],
    defaultPageSize: 15,
    containerHeight: {
      min: "calc(100vh - 219px)",
      max: "calc(100vh - 219px)",
    },
    allowFilter: false,
    allowColumnHiding: false,
    allowRowSelection: false,
    hiddenFlag: "_hidden",
    searchPlaceholder: "Share Transaction Records",
    footerNote: "",
  },

  filters: [],

  columns: [
    // Auto SrNo
    {
      accessor: "ID",
      columnName: "SrNo",
      sequence: 1,
      alignment: "center",
      componentType: "default",
      width: 70,
      minWidth: 60,
      maxWidth: 100,
      isAutoSequence: true,
    },

    // Transaction Date
    {
      accessor: "TRAN_DT",
      columnName: "Date",
      sequence: 2,
      alignment: "center",
      componentType: "date",
      dateFormat: "dd/MM/yyyy",
      width: 110,
      minWidth: 90,
      maxWidth: 140,
    },

    // Branch Code
    {
      accessor: "BRANCH_CD",
      columnName: "Branch",
      sequence: 3,
      alignment: "left",
      componentType: "default",
      width: 90,
      minWidth: 70,
      maxWidth: 120,
    },

    // Account Type
    {
      accessor: "ACCT_TYPE",
      columnName: "AccountType",
      sequence: 4,
      alignment: "left",
      componentType: "default",
      width: 90,
      minWidth: 70,
      maxWidth: 120,
    },

    // Account Number
    {
      accessor: "ACCT_CD",
      columnName: "AccountCode",
      sequence: 5,
      alignment: "left",
      componentType: "default",
      width: 140,
      minWidth: 120,
      maxWidth: 180,
    },

    // Account Name
    {
      accessor: "ACCT_NM",
      columnName: "AccountName",
      sequence: 6,
      alignment: "left",
      componentType: "default",
      width: 220,
      minWidth: 180,
      maxWidth: 300,
    },

    // Certificate No
    {
      accessor: "SHARE_CERTI_NO",
      columnName: "CertiNo.",
      sequence: 7,
      alignment: "right",
      componentType: "default",
      width: 130,
      minWidth: 100,
      maxWidth: 160,
    },

    // Amount per Share
    {
      accessor: "SHARE_PER_AMT",
      columnName: "Am/Sh",
      sequence: 8,
      alignment: "right",
      componentType: "currency",
      width: 110,
      minWidth: 90,
      maxWidth: 150,
    },

    // No of Shares
    {
      accessor: "NO_OF_SHARE",
      columnName: "No. Share",
      sequence: 9,
      alignment: "right",
      componentType: "default",
      width: 110,
      minWidth: 80,
      maxWidth: 150,
    },

    // From No
    {
      accessor: "SHARE_FROM_NO",
      columnName: "From No.",
      sequence: 10,
      alignment: "right",
      componentType: "default",
      width: 130,
      minWidth: 100,
      maxWidth: 180,
    },

    // To No
    {
      accessor: "SHARE_TO_NO",
      columnName: "To No.",
      sequence: 11,
      alignment: "right",
      componentType: "default",
      width: 130,
      minWidth: 100,
      maxWidth: 180,
    },

    // Credit/Debit Amount
    {
      accessor: "AMOUNT",
      columnName: "Amount",
      sequence: 12,
      alignment: "right",
      componentType: "currency",
      width: 130,
      minWidth: 100,
      maxWidth: 160,
    },

    // Transfer No
    {
      accessor: "TRANSFER_NO",
      columnName: "Transfer No.",
      sequence: 13,
      alignment: "right",
      componentType: "default",
      width: 140,
      minWidth: 100,
      maxWidth: 170,
    },

    // Advise No
    {
      accessor: "ADVISE_NO",
      columnName: "Advise No.",
      sequence: 14,
      alignment: "right",
      componentType: "default",
      width: 140,
      minWidth: 100,
      maxWidth: 170,
    },

    // Purpose
    {
      accessor: "PURPOSE",
      columnName: "Purpose",
      sequence: 15,
      alignment: "left",
      componentType: "default",
      width: 160,
      minWidth: 120,
      maxWidth: 200,
    },

    // Resolution No.
    {
      accessor: "RESOLUTION_NO",
      columnName: "Resolution No.",
      sequence: 16,
      alignment: "left",
      componentType: "default",
      width: 160,
      minWidth: 120,
      maxWidth: 200,
    },
  ],
};
