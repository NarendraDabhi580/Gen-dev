import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { AcctDocMainGridMetaData } from "pages_audit/pages/operations/acct-mst/tabComponents/DocumentTab/AcctDocMainGridMetaData";
import { CkycContext } from "../../CkycContext";
import { AuthContext } from "pages_audit/auth";
import { useMutation } from "react-query";
import * as API from "./api";
import _ from "lodash";
import {
  displayCommonErrorOnSubmit,
  getFormattedDate,
  getGridRowData,
  setAgGridRowData,
  validateGridAndGetData,
} from "components/agGridTable/utils/helper";
import { usePopupContext, utilFunction } from "@acuteinfo/common-base";
import { ClonedCkycContext } from "../formDetails/formComponents/legalComps/ClonedCkycContext";

const useCkycDocuments = ({ isModal }) => {
  const gridApiRef = useRef<any>();
  const initializedRef = useRef<any>(false);
  const gridRowData = useRef<any>();

  const { MessageBox } = usePopupContext();

  const {
    state: ckycState,
    handleFormDataonSavectx,
    handleCurrFormctx,
    handleStepStatusctx,
    handleModifiedColsctx,
    toNextTab,
    toPrevTab,
    handleColTabChangectx,
    tabFormRefs,
    handleUpdateLoader,
    handleUpdateDocument,
    handleFinalUpdateReq,
    handleUpdateRetriveDocs,
    handleButtonDisable,
    handleUpdateStateValue,
  } = useContext(isModal ? ClonedCkycContext : CkycContext);

  const [combinedGridData, setCombinedGridData] = useState<any[]>([]);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [currentRowData, setCurrentRowData] = useState<any>({});
  const [loading, setloading] = useState(false);
  const { authState } = useContext(AuthContext);
  const displayMode = ckycState?.formmodectx ?? "new";

  let docTemplatePayload = {
    COMP_CD: authState?.companyID ?? "",
    BRANCH_CD: authState?.user?.branchCode ?? "",
    CUST_TYPE: ckycState?.entityTypectx,
    CONSTITUTION_TYPE: ckycState?.constitutionValuectx ?? "",
  };
  const validateDocuments: any = useMutation(API.validateDocDate);

  const setUpdateGridData = async () => {
    setloading(true);
    let apiData = ckycState?.retrieveFormDataApiRes?.["DOC_MST"];
    if (Array.isArray(apiData)) {
      const formatted = await Promise.all(
        apiData?.map(async (row) => {
          const cleanedRow = _.omit(row, [
            "VERIFIED_MACHINE_NM",
            "VERIFIED_DATE",
            "VERIFIED_BY",
            "MACHINE_NM",
            "LAST_MODIFIED_DATE",
            "LAST_MACHINE_NM",
            "LAST_ENTERED_BY",
            "ENTERED_BY",
          ]);

          return row?.TRAN_CD && row?.SR_CD
            ? {
                ...cleanedRow,
                TRANSR_CD: `${row.TRAN_CD}${row.SR_CD}`,

                DISPLAY_TEMPLATE_CD: row?.DOC_DESCRIPTION,
              }
            : {
                ...cleanedRow,

                DISPLAY_TEMPLATE_CD: row?.DOC_DESCRIPTION,
              };
        })
      );

      setCombinedGridData(formatted);
      gridRowData.current = formatted;

      handleUpdateDocument({
        documents: formatted,
      });
      handleUpdateRetriveDocs({
        documents: formatted,
      });
    }
    setloading(false);
  };

  const setupInitialData = async () => {
    if (ckycState?.isFreshEntryctx) {
      const savedDocData = ckycState?.documentObj;

      if (Array.isArray(savedDocData) && savedDocData?.length > 0) {
        setCombinedGridData([...savedDocData]);
      }
    } else {
      const savedDocData = ckycState?.documentObj;
      if (
        (Array.isArray(savedDocData) && savedDocData?.length > 0) ||
        ckycState?.finalUpdatedReq?.DOC_MST?.length > 0
      ) {
        setCombinedGridData([...savedDocData]);
      } else {
        setUpdateGridData();
      }
    }
  };

  const handleSave = useCallback(
    (e, flag) => {
      const result = validateGridAndGetData(gridApiRef);

      if (result?.isError) {
        return true;
      }

      const rawData = result?.rowData?.map((item) => ({
        ...item,
        TRAN_SR_CD: `${item?.TRAN_CD ?? ""}${item?.SR_CD ?? ""}`,
      }));

      let retrivedDocs =
        ckycState?.retrievedDocs?.length > 0
          ? ckycState?.retrievedDocs
          : gridRowData?.current;

      retrivedDocs = retrivedDocs?.map((item) => ({
        ...item,
        TRAN_SR_CD: `${item?.TRAN_CD ?? ""}${item?.SR_CD ?? ""}`,
      }));

      const rowWithSrCd = rawData?.map((item) =>
        item?.TRAN_CD ? item?.TRAN_SR_CD : ""
      );

      const deletedRows = retrivedDocs
        ?.filter((item) => !rowWithSrCd?.includes(item?.TRAN_SR_CD))
        ?.map((item) => ({
          TRAN_CD: item?.TRAN_CD,
          SR_CD: item?.SR_CD,
          DETAILS_DATA: {
            isDeleteRow: [],
            isNewRow: [],
            isUpdatedRow: [],
          },
          REQ_CD: ckycState?.req_cd_ctx,
          _isDeleteRow: true,
          IS_FROM_MAIN: item?.IS_FROM_MAIN ?? "N",
          NEW_FLAG: "N",
        }));

      const cleanedDeletedRow = deletedRows?.filter(Boolean);

      // if (AcctMSTState?.isFreshEntryctx) {
      const transformedData: any = rawData?.map((row, index) => {
        const omitFields = [
          "errors",
          "payload",
          "loader",
          "TRANSR_CD",
          "TEMPLATE_CD_OPT",
          "DISPLAY_DOCUMENT_TYPE",
          "CUSTOMER_ID",
          "DISPLAY_TEMPLATE_CD",
          "isError",
        ];
        if (!ckycState?.customerIDctx) {
          omitFields.push("DISPLAY_TEMPLATE_CD");
        }
        const cleanedRow = _.omit(row, omitFields);
        let updatedValues;
        let detailsData;
        const baseData: any = {
          ...cleanedRow,
          ENTERED_DATE:
            getFormattedDate(row?.ENTERED_DATE ?? "", "dd/MMM/yyyy") ?? "",
          VALID_UPTO:
            getFormattedDate(row?.VALID_UPTO ?? "", "dd/MMM/yyyy") ?? "",
        };

        const payload = row?.payload?.map(({ saved, errors, ...rest }) => rest);
        const payloadCopy = payload ? [...payload] : undefined;
        if (ckycState?.isFreshEntryctx) {
          updatedValues = utilFunction?.transformDetailsData(cleanedRow, []);
          detailsData = {
            isNewRow: payloadCopy ?? [],
            isDeleteRow: [],
            isUpdatedRow: [],
          };
        } else {
          const retrivedData = retrivedDocs;
          const matchSrCd = retrivedData?.find((item) => {
            return item?.TRAN_SR_CD === row?.TRAN_SR_CD;
          });

          let newOmitFields = [
            "errors",
            "payload",
            "loader",
            "TRANSR_CD",
            "TEMPLATE_CD_OPT",
            "DISPLAY_DOCUMENT_TYPE",
            "CUSTOMER_ID",
          ];
          if (!row?._isNewRow) {
            omitFields.push("DISPLAY_TEMPLATE_CD");
          }
          const newCleanedData: any = _.omit(matchSrCd, newOmitFields);
          const baseData: any = {
            ...cleanedRow,
            ENTERED_DATE:
              getFormattedDate(row?.ENTERED_DATE ?? "", "dd/MMM/yyyy") ?? "",
            VALID_UPTO:
              getFormattedDate(row?.VALID_UPTO ?? "", "dd/MMM/yyyy") ?? "",
            DOCUMENT_TYPE: row?.DOCUMENT_TYPE?.trim(),
          };
          const { DISPLAY_TEMPLATE_CD, ...newCleanedData1 } = newCleanedData;
          updatedValues = utilFunction?.transformDetailsData(baseData, {
            ...newCleanedData1,
            ENTERED_DATE:
              getFormattedDate(
                newCleanedData?.ENTERED_DATE ?? "",
                "dd/MMM/yyyy"
              ) ?? "",
            VALID_UPTO:
              getFormattedDate(
                newCleanedData?.VALID_UPTO ?? "",
                "dd/MMM/yyyy"
              ) ?? "",
            DOCUMENT_TYPE: row?.DOCUMENT_TYPE?.trim(),
          });

          const sanitizeOldUploadData = matchSrCd?.payload?.map(
            ({ newRow, saved, errors, ...rest }) => ({
              ...rest,
            })
          );

          const sanitizeNewUploadData = row?.payload?.map(
            ({ newRow, saved, errors, ...rest }) => ({ ...rest })
          );

          detailsData = utilFunction.transformDetailDataForDML(
            sanitizeOldUploadData ?? [],
            sanitizeNewUploadData ?? [],
            ["LINE_CD"]
          );
          updatedValues = {
            ...updatedValues,
            DISPLAY_TEMPLATE_CD: row?.DISPLAY_TEMPLATE_CD ?? "",
            REQ_CD: ckycState?.req_cd_ctx ?? "",
            IS_FROM_MAIN: row?.IS_FROM_MAIN ?? "N",
            NEW_FLAG: row?._isNewRow || row?.IsNewRow ? "Y" : "N",
            DOC_TYPE: "KYC",
            _isNewRow: Boolean(row?._isNewRow),
          };
        }
        const transformedCopy = { ...updatedValues };

        // transformDetailDataForDML

        return {
          ...baseData,
          DETAILS_DATA: detailsData,
          ...transformedCopy,
        };
      });

      let newTabsData = ckycState?.finalUpdatedReq ?? {};
      if (ckycState?.customerIDctx || ckycState?.req_cd_ctx) {
        const filteredData: any = transformedData?.filter((item) => {
          return (
            (item?._UPDATEDCOLUMNS && item?._UPDATEDCOLUMNS?.length > 0) ||
            (item?.DETAILS_DATA &&
              (item?.DETAILS_DATA?.isNewRow?.length > 0 ||
                item?.DETAILS_DATA?.isUpdatedRow?.length > 0 ||
                item?.DETAILS_DATA?.isDeleteRow?.length > 0))
          );
        });
        if (filteredData?.length > 0 || cleanedDeletedRow?.length > 0) {
          newTabsData["DOC_MST"] = {
            doc_mst_payload: cleanedDeletedRow
              ? [...cleanedDeletedRow, ...filteredData]
              : [...filteredData],
          };
        }
      } else {
        newTabsData["DOC_MST"] = { doc_mst_payload: [...transformedData] };
      }

      handleFormDataonSavectx(newTabsData);
      if (newTabsData["DOC_MST"]?.doc_mst_payload?.length > 0) {
        handleFinalUpdateReq({
          DOC_MST: newTabsData["DOC_MST"]?.doc_mst_payload ?? [],
        });
      } else {
        if (ckycState?.finalUpdatedReq?.DOC_MST) {
          delete ckycState?.finalUpdatedReq?.DOC_MST;
        }
      }

      handleStepStatusctx({
        status: "completed",
        coltabvalue: ckycState?.colTabValuectx,
      });
      const formattedDocuments = rawData?.map((item) => {
        const cleanedRow = _.omit(item, [
          "VERIFIED_MACHINE_NM",
          "VERIFIED_DATE",
          "VERIFIED_BY",
          "MACHINE_NM",
          "LAST_MODIFIED_DATE",
          "LAST_MACHINE_NM",
          "LAST_ENTERED_BY",
          "ENTERED_BY",
        ]);
        return {
          ...cleanedRow,
        };
      });

      handleUpdateDocument({
        documents: formattedDocuments,
      });

      handleCurrFormctx({
        currentFormSubmitted: true,
      });
      if (!ckycState?.isFreshEntryctx) {
        let tabModifiedCols: any = ckycState?.modifiedFormCols;
        const modifiedFields = Object.keys(rawData?.[0] || {});

        let updatedCols = tabModifiedCols["DOC_MST"]
          ? _.uniq([...tabModifiedCols["DOC_MST"], ...modifiedFields])
          : _.uniq([...modifiedFields]);

        tabModifiedCols = {
          ...tabModifiedCols,
          DOC_MST: updatedCols,
        };
        handleModifiedColsctx(tabModifiedCols);
      }
      if (flag && flag?.startsWith("TabChange")) {
        const tabIndex = parseInt(flag?.split(" ")[1], 10);
        handleStepStatusctx({
          status: "completed",
          coltabvalue: ckycState?.colTabValuectx,
        });
        handleColTabChangectx(tabIndex);
      } else if (
        !ckycState?.customerIDctx?.trim() &&
        !flag?.startsWith("UpdateData")
      ) {
        handleStepStatusctx({
          status: "completed",
          coltabvalue: ckycState?.colTabValuectx,
        });
        flag?.startsWith("PREVIOUS") ? toPrevTab() : toNextTab();
      }
      handleUpdateLoader(false);
      handleCurrFormctx({
        currentFormSubmitted: true,
      });
    },
    [ckycState, handleUpdateDocument, handleUpdateRetriveDocs]
  );

  useEffect(() => {
    if (!initializedRef?.current) {
      setupInitialData();
      initializedRef.current = true;
    }
    let refs = [handleSave];
    handleCurrFormctx({
      currentFormRefctx: refs,
      colTabValuectx: ckycState?.colTabValuectx,
      currentFormSubmitted: null,
    });
  }, []);

  useEffect(() => {
    const tabIndex = ckycState?.tabNameList?.findIndex(
      (tab) => tab?.tabNameFlag === "KYC Document Upload"
    );
    if (tabFormRefs && tabIndex !== -1) {
      tabFormRefs.current[tabIndex] = { handleSubmit: handleSave };
    }
  }, [tabFormRefs, ckycState?.tabNameList, handleSave]);

  const agGridProps = {
    id: "transactionGrid",
    columnDefs: AcctDocMainGridMetaData?.columns({
      authState,
      formState: { workingDate: authState?.workingDate ?? "" },
      setIsOpen: setIsModalOpen,
      setCurrentRowData,
      gridApiRef,
      validateDocuments,
      AcctMSTState: ckycState,
      flag: "CKYCDocuments",
    }),
    rowData: combinedGridData,
  };

  // ag grid Table functionality
  const handleAddNewRow = () => {
    gridApiRef.current?.applyTransaction?.({
      add: [
        {
          ENTERED_DATE: authState?.workingDate ?? "",
          SUBMIT: false,
          ACTIVE: true,
          _isNewRow: true,
        },
      ],
    });
  };

  useEffect(() => {
    if (combinedGridData && gridApiRef?.current) {
      setAgGridRowData(gridApiRef, combinedGridData);
    }
  }, [combinedGridData]);

  return {
    agGridProps,
    gridApiRef,
    displayMode,
    authState,
    handleAddNewRow,
    docTemplatePayload,
    isModalOpen,
    setIsModalOpen,
    currentRowData,
    ckycState,
    validateDocuments,
    handleSave,
    loading,
    handleUpdateRetriveDocs,
    handleButtonDisable,
    handleUpdateStateValue,
  };
};

export default useCkycDocuments;
