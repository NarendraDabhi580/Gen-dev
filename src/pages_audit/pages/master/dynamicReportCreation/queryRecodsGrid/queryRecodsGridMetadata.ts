import {
  GridMetaDataType,
  MasterDetailsMetaData,
} from "@acuteinfo/common-base";
import { isEmpty } from "lodash";

export const queryRecordsGridMetadata: GridMetaDataType = {
  gridConfig: {
    dense: true,
    gridLabel: "",
    rowIdColumn: "INDEX",
    defaultColumnConfig: {
      width: 400,
      maxWidth: 450,
      minWidth: 300,
    },
    hiddenFlag: "_hidden",
    allowColumnReordering: true,
    disableSorting: false,
    hideHeader: false,
    disableGroupBy: true,
    enablePagination: true,
    hideFooter: true,
    defaultPageSize: 100,
    containerHeight: {
      min: "25vh",
      max: "25vh",
    },
    allowColumnHiding: true,
    allowRowSelection: false,
    isCusrsorFocused: true,
  },
  columns: [
    {
      accessor: "INDEX",
      columnName: "SrNo",
      sequence: 1,
      alignment: "right",
      componentType: "default",
      width: 70,
      minWidth: 60,
      maxWidth: 120,
      isAutoFocus: true,
    },
    {
      accessor: "FORMULA",
      columnName: "formula",
      sequence: 2,
      alignment: "left",
      componentType: "default",
      width: 350,
      minWidth: 100,
      maxWidth: 500,
    },
    {
      columnName: "",
      componentType: "buttonRowCell",
      accessor: "DELETE",
      sequence: 4,
      buttonLabel: "delete",
      isVisible: true,
      width: 100,
      minWidth: 50,
      maxWidth: 150,
    },
  ],
};
