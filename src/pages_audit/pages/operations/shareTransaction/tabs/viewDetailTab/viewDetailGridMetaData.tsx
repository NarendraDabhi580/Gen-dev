import { GridMetaDataType } from "@acuteinfo/common-base";

export const viewDetailGridMetaData: GridMetaDataType = {
  gridConfig: {
    dense: true,
    gridLabel: "ViewDetail",
    rowIdColumn: "SR_CD",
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
      min: "calc(100vh - 677px)",
      max: "calc(100vh - 800px)",
    },
    allowFilter: false,
    allowColumnHiding: false,
    allowRowSelection: false,
    hiddenFlag: "_hidden",
    footerNote: "",
  },
  filters: [],
  columns: [
    // Certi No – code, keep centered / small
    {
      accessor: "SHARE_CERTI_NO",
      columnName: "CertiNo",
      sequence: 1,
      alignment: "center",
      componentType: "default",
      width: 90,
      minWidth: 80,
      maxWidth: 110,
      isAutoSequence: true,
    },

    // Dates – centered
    {
      accessor: "TRAN_DT",
      columnName: "EntryDate",
      sequence: 2,
      alignment: "center",
      componentType: "date",
      dateFormat: "dd/MM/yyyy",
      width: 110,
      minWidth: 90,
      maxWidth: 130,
    },
    {
      accessor: "L_INST_DT",
      columnName: "MeetingDate",
      sequence: 3,
      alignment: "center",
      componentType: "date",
      dateFormat: "dd/MM/yyyy",
      width: 110,
      minWidth: 90,
      maxWidth: 130,
    },

    // Text – left
    {
      accessor: "TYPE_CD",
      columnName: "Trx",
      sequence: 4,
      alignment: "left",
      componentType: "default",
      width: 70,
      minWidth: 60,
      maxWidth: 100,
    },

    // Tran Type / description – wider, left
    {
      accessor: "TRAN_TYPE",
      columnName: "TranType",
      sequence: 5,
      alignment: "left",
      componentType: "default",
      width: 150,
      minWidth: 130,
      maxWidth: 250,
    },

    // Numbers – right
    {
      accessor: "NO_OF_SHARE",
      columnName: "NoShare",
      sequence: 6,
      alignment: "right",
      componentType: "default",
      width: 70,
      minWidth: 60,
      maxWidth: 130,
    },
    {
      accessor: "SHARE_FROM_NO",
      columnName: "FromNo",
      sequence: 7,
      alignment: "right",
      componentType: "default",
      width: 110,
      minWidth: 90,
      maxWidth: 130,
    },
    {
      accessor: "SHARE_TO_NO",
      columnName: "ToNo",
      sequence: 8,
      alignment: "right",
      componentType: "default",
      width: 110,
      minWidth: 90,
      maxWidth: 130,
    },
    {
      accessor: "SHARE_PER_AMT",
      columnName: "AmtPerShare",
      sequence: 9,
      alignment: "right",
      componentType: "default",
      width: 120,
      minWidth: 100,
      maxWidth: 150,
    },

    // Credit / Debit – currency, right
    {
      accessor: "CR_AMT",
      columnName: "Credit",
      sequence: 10,
      alignment: "right",
      componentType: "currency",
      width: 120,
      minWidth: 100,
      maxWidth: 150,
    },
    {
      accessor: "DR_AMT",
      columnName: "Debit",
      sequence: 11,
      alignment: "right",
      componentType: "currency",
      width: 120,
      minWidth: 100,
      maxWidth: 150,
    },

    // Voucher – numeric, right
    {
      accessor: "REF_TRAN_CD",
      columnName: "Voucher",
      sequence: 12,
      alignment: "right",
      componentType: "default",
      width: 100,
      minWidth: 90,
      maxWidth: 150,
    },

    // Scroll Purpose – long text, left & wide
    {
      accessor: "SCROLL1",
      columnName: "Scroll",
      sequence: 13,
      alignment: "right",
      componentType: "default",
      width: 100,
      minWidth: 90,
      maxWidth: 120,
    },

    // Purpose – text, left
    {
      accessor: "SDC",
      columnName: "Purpose",
      sequence: 14,
      alignment: "left",
      componentType: "default",
      width: 230,
      minWidth: 120,
      maxWidth: 250,
    },

    // Remarks – long text, left & wide
    {
      accessor: "REMARKS",
      columnName: "Remarks",
      sequence: 15,
      alignment: "left",
      componentType: "default",
      width: 260,
      minWidth: 220,
      maxWidth: 320,
    },

    // Codes / numbers – right, medium width
    {
      accessor: "MAP_TO_AC",
      columnName: "MappedToAc",
      sequence: 16,
      alignment: "right",
      componentType: "default",
      width: 130,
      minWidth: 100,
      maxWidth: 160,
    },
    {
      accessor: "TRANSFER_NO",
      columnName: "TransferNo",
      sequence: 17,
      alignment: "right",
      componentType: "default",
      width: 130,
      minWidth: 100,
      maxWidth: 160,
    },
    {
      accessor: "ADVISE_NO",
      columnName: "AdviseNo",
      sequence: 18,
      alignment: "right",
      componentType: "default",
      width: 130,
      minWidth: 100,
      maxWidth: 160,
    },
  ],
};
