import { GridMetaDataType } from "@acuteinfo/common-base";
import {
  getAgGridSRNo,
  getGridRowData,
  handleDeleteButtonClick,
} from "components/agGridTable/utils/helper";
import { handleUploadButtonClick } from "./aggridColumnHelper";
import { t } from "i18next";

export const SCFDocUploadMetadata = {
  GridMetaDataType: {
    gridLabel: "Document Upload",
    hideHeader: true,
  },
  columns: ({
    setOpenImage,
    setCurrentRowDatas,
    setIsFileViewOpen,
    handleScan,
    authState,
    currentRowDatas,
    initialVal,
  }) => {
    return [
      {
        accessor: "LINE_ID",
        columnName: "SrNo",
        alignment: "left",
        width: 40,
        minWidth: 60,
        maxWidth: 80,
        displayComponentType: getAgGridSRNo,
        isReadOnly: true,
        sortable: false,
      },
      {
        accessor: "REMARKS",
        columnName: "DocumentType",
        sequence: 1,
        alignment: "left",
        headerClass: "required",
        width: 3000,
        minWidth: 180,
        maxWidth: 400,
        singleClickEdit: true,
        sortable: false,
        componentType: "textField",
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["DocumentTypeIsRequired"] }],
        },
      },
      {
        accessor: "DOC_NAME",
        columnName: "DocumentName",
        sequence: 2,
        alignment: "left",
        headerClass: "required",
        width: 500,
        minWidth: 180,
        maxWidth: 1000,
        singleClickEdit: true,
        sortable: false,
        componentType: "textField",
        isReadOnly: true,
      },
      {
        accessor: "SCAN_IMAGE",
        columnName: "Scan",
        sequence: 3,
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        width: 100,
        minWidth: 120,
        maxWidth: 150,
        sortable: false,
        cellClass: "numeric-cell-text-alignment no-ag-focus-border",
        isReadOnly: true,
        cellRendererParams: {
          disabled: (params) => {
            if (params?.context?.gridContext === "view") {
              return true;
            } else {
              return false;
            }
          },
          buttonName: "Scan",
          handleButtonClick: (params) => {
            setCurrentRowDatas(params);
            handleScan();
          },
        },
      },
      {
        accessor: "VIEW_IMAGE",
        columnName: "UploadViewDocument",
        sequence: 4,
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        width: 150,
        minWidth: 120,
        maxWidth: 200,
        sortable: false,
        cellClass: "numeric-cell-text-alignment no-ag-focus-border",
        isReadOnly: true,
        // shouldExclude: () => {
        //   if (!initialVal?.node?.data?.SUBMIT) {
        //     return true;
        //   } else {
        //     return false;
        //   }
        // },
        cellRendererParams: {
          disabled: (params) => {
            if (
              !params?.node?.data?.DOC_DATA &&
              params?.context?.gridContext === "view"
            ) {
              return true;
            } else {
              return false;
            }
          },
          buttonName: (params) => {
            if (
              !params?.node?.data?.DOC_DATA &&
              params?.context?.gridContext === "new"
            ) {
              return t("UploadDocument");
            } else if (params?.node?.data?.DOC_DATA) {
              return t("ViewDocument");
            }
          },
          handleButtonClick: (params) =>
            handleUploadButtonClick(
              params,
              setIsFileViewOpen,
              setCurrentRowDatas,
              setOpenImage
            ),
        },
      },
      {
        accessor: "DELETE_ROW",
        columnName: "Delete",
        sequence: 5,
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        width: 100,
        minWidth: 120,
        maxWidth: 150,
        sortable: false,
        cellClass: "numeric-cell-text-alignment no-ag-focus-border",
        isReadOnly: true,
        keepOneRowOnDelete: false,
        cellRendererParams: {
          buttonName: "Remove",
          handleButtonClick: handleDeleteButtonClick,
          disabled: (params) => {
            if (params?.data?.MANDATORY === "Y") {
              return true;
            } else {
              return false;
            }
          },
        },
        shouldExclude: (params) => {
          if (params.context?.gridContext === "view") {
            return true;
          }
          return false;
        },
      },
      { accessor: "DOC_DATA", isVisible: false },
      { accessor: "FILE_TYPE", isVisible: false },
      { accessor: "MANDATORY", isVisible: false },
    ];
  },
};
