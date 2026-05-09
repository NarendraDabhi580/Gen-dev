export const transactionViewMetaData = [
  {
    columnName: "Received Date",
    accessor: "ENTERED_DATE",
    componentType: "date",
    alignment: "center",
  },
  {
    columnName: "Created Date",
    accessor: "TRAN_DT",
    componentType: "date",
    alignment: "center",
  },
  {
    columnName: "UTR/TRN Num.",
    accessor: "UTR",
    componentType: "default",
    alignment: "left",
  },
  {
    columnName: "Amount",
    accessor: "TRN_AMT",
    componentType: "currency",
    alignment: "right",
    currencyRefColumn: "CURRENCY_CD",
  },
  {
    columnName: "MUR",
    accessor: "MUR",
    componentType: "default",
    alignment: "left",
  },
  {
    columnName: "Sub Message Type",
    accessor: "SUB_MESSAGE_TYPE",
    componentType: "default",
    alignment: "left",
  },
  {
    columnName: "Sender IFSC",
    accessor: "SENDER_IFSC_CODE",
    componentType: "default",
    alignment: "left",
  },
  {
    columnName: "Receiver IFSC",
    accessor: "RECEIVER_IFSC_CODE",
    componentType: "default",
    alignment: "left",
  },
  {
    columnName: "Message Priority",
    accessor: "PRIORITY",
    componentType: "default",
    alignment: "left",
  },

  {
    columnName: "Ordering A/c",
    accessor: "ORD_CST_ACCT_NO",
    componentType: "default",
    alignment: "left",
  },
  {
    columnName: "Ord. A/c Name",
    accessor: "ORD_CST_ACCT_NM",
    componentType: "default",
    alignment: "left",
  },
  {
    columnName: "Ord. A/c Add",
    accessor: "ORD_CST_ADD",
    componentType: "default",
    alignment: "left",
  },
  {
    columnName: "Ord. A/c Con.",
    accessor: "ORD_CST_CONTACT",
    componentType: "default",
    alignment: "left",
  },
  {
    columnName: "Remarks",
    accessor: "REMARKS",
    componentType: "default",
    alignment: "left",
  },

  {
    columnName: "Beneficiary A/c",
    accessor: "BEF_CST_ACCT_NO",
    componentType: "default",
    alignment: "left",
  },
  {
    columnName: "Benif. A/c Name",
    accessor: "BEF_CST_ACCT_NM",
    componentType: "default",
    alignment: "left",
  },
  {
    columnName: "Benif. Address",
    accessor: "BEF_CST_ADD",
    componentType: "default",
    alignment: "left",
  },
  {
    columnName: "Benif. Contact",
    accessor: "BEF_CST_CONTACT",
    componentType: "default",
    alignment: "left",
  },
  {
    columnName: "TXID",
    accessor: "TXID",
    componentType: "default",
    alignment: "left",
  },
];
