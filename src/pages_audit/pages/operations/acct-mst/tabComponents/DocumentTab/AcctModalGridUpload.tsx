import { Fragment, useContext, useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "react-query";
import { getDocumentImagesList } from "../../api";
import { Dialog } from "@mui/material";
import UploadImageDialogue from "pages_audit/pages/operations/positivePayEntry/form/uploadImage";
import {
  ImageViewer,
  PDFViewer,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import {
  displayCommonErrorOnSubmit,
  getGridRowData,
  setAgGridRowData,
} from "components/agGridTable/utils/helper";
import { AcctModalGridUploadMetaData } from "./AcctModalGridUploadMetaData";
import { PreviewScan, useScan } from "components/common/custom/scan/useScan";
import { AuthContext } from "pages_audit/auth";
import { t } from "i18next";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { saveUploadDocument } from "pages_audit/pages/operations/c-kyc/api";
import { buildFileUploadFormData } from "utils/helper";

const AcctModalGridUpload = ({
  onClose,
  currentRowData,
  isOpen,
  displayMode,
  validateDocuments,
  flag,
  AcctMSTState,
  handleUpdateRetriveDocs,
}) => {
  const [isFileViewOpen, setIsFileViewOpen] = useState<any>(false);

  const myRef = useRef<any>(null);

  const [openImage, setOpenImage] = useState(false);
  const [currentRowDatas, setCurrentRowDatas] = useState<any>({});
  const [files, setFiles] = useState<any>(null);
  const [scanImage, setScanImage] = useState<any>();
  const apiCallTrackerRef = useRef<boolean>(false);
  const { previewScan, handleScan, setPreviewScan, thumbnails } = useScan();
  const { authState } = useContext(AuthContext);
  const { MessageBox } = usePopupContext();

  const handleCloseModal = () => {
    const rowData = getGridRowData(myRef);
    const savedData = rowData?.filter((item) => item?.saved);
    myRef.current?.api?.setRowData(savedData);
    onClose();
  };

  useEffect(() => {
    if (scanImage && currentRowDatas) {
      const base64Object = [{ blob: scanImage, mimeType: "png" }];
      const formData = buildFileUploadFormData({
        base64Object,
        customRequestFields: {
          DOC_NAME: `${
            currentRowData?.data?.DISPLAY_TEMPLATE_CD ?? ""
          } scanImage.jpeg`,
        },
      });
      flag === "CKYCDocuments"
        ? saveDocumentUpload?.mutate(formData, {
            onSuccess: (data) => {
              currentRowDatas?.node?.setData({
                ...currentRowDatas?.node?.data,
                ...data?.[0],
                DOC_IMAGE: scanImage,
                IMG_TYPE: "jpeg",
                FILE_NAME: "scanImage",
              });
            },
          })
        : currentRowDatas?.node?.setData({
            ...currentRowDatas?.node?.data,
            DOC_IMAGE: scanImage,
            IMG_TYPE: "jpeg",
            FILE_NAME: "scanImage",
          });
    }
  }, [scanImage]);

  const {
    data: documentImages,
    isLoading: isDocumentsLoading,
    isFetching: isDocumentsFetching,
    refetch,
  } = useQuery(
    ["getDocumentImagesList", currentRowData?.node?.data],
    () =>
      getDocumentImagesList({
        TRAN_CD: currentRowData?.node?.data?.TRAN_CD,
        SR_CD: currentRowData?.node?.data?.SR_CD,
        REQ_CD: AcctMSTState?.req_cd_ctx ?? "",
      }),
    {
      enabled: false,
      onSuccess: (data) => {
        setAgGridRowData(myRef, data);
        const retrievedDocs = [...(AcctMSTState?.retrievedDocs ?? [])];
        const rowIndex = currentRowData?.node?.rowIndex;

        if (typeof rowIndex === "number" && rowIndex >= 0) {
          retrievedDocs[rowIndex] = {
            ...(retrievedDocs[rowIndex] ?? {}),
            payload: data,
          };
          currentRowData?.node?.setData({
            ...currentRowData?.node?.data,
            payload: data,
          });
        }

        handleUpdateRetriveDocs({
          documents: retrievedDocs,
        });
      },
    }
  );
  const saveDocumentUpload: any = useMutation(saveUploadDocument);

  const SumbitHandler = async () => {
    const editingCells = myRef.current?.getEditingCells()?.[0];
    if (editingCells) {
      await myRef.current.startEditingCell({
        rowIndex: editingCells.rowIndex,
        colKey: editingCells?.column?.colId,
      });
      await myRef.current.api?.stopEditing(true);
      await myRef.current?.tabToNextCell();
    }
    setTimeout(async () => {
      const data = getGridRowData(myRef);
      for (let index = 0; index < data?.length; index++) {
        const row = data[index];
        if (!row.hasOwnProperty("VALID_UPTO") || !row.VALID_UPTO?.trim()) {
          await MessageBox({
            messageTitle: "ValidationFailed",
            message: t("ValiUptoValidationInDocumentUpload", {
              row: index + 1,
            }),
            icon: "ERROR",
          });
          return;
        }
        if (!row.hasOwnProperty("PAGE_NO") || !row.PAGE_NO) {
          await MessageBox({
            messageTitle: "ValidationFailed",
            message: t("PageNumberValidationInDocumentUpload", {
              row: index + 1,
            }),
            icon: "ERROR",
          });
          return;
        }
        if (!row.hasOwnProperty("DOC_IMAGE") || !row.DOC_IMAGE?.trim()) {
          await MessageBox({
            messageTitle: "ValidationFailed",
            message: t("ScanUplaodImageValidationInDocumentUpload", {
              row: index + 1,
            }),
            icon: "ERROR",
          });
          return;
        }
      }
      if (data.some((row) => row.errors && row.errors.length > 0)) {
        displayCommonErrorOnSubmit(myRef, MessageBox);
        return;
      } else {
        const savedData = data?.map(({ ...item }) => ({
          ...item,
          saved: true,
        }));
        currentRowData?.node?.setData({
          ...currentRowData?.node?.data,
          payload: savedData,
        });
        onClose();
      }
    }, 100);
  };

  const agGridProps = {
    id: `UploadDocuments`,
    columnDefs: AcctModalGridUploadMetaData.columns({
      setOpenImage,
      setCurrentRowDatas,
      setIsFileViewOpen,
      currentRowData,
      handleScan,
      authState,
      AcctMSTState,
      validateDocuments,
      flag,
    }),
    rowData: currentRowData?.node?.data?.payload
      ? currentRowData?.node?.data?.payload
      : documentImages,
  };

  useEffect(() => {
    // Reset tracker when modal closes to allow fresh API call on next open
    if (!isOpen) {
      apiCallTrackerRef.current = false;
      return;
    }

    // Prevent duplicate API calls on modal open
    if (apiCallTrackerRef.current) {
      return;
    }

    if (currentRowData?.node?.data?.payload) {
      setAgGridRowData(myRef, currentRowData?.node?.data?.payload);
      apiCallTrackerRef.current = true;
    } else {
      apiCallTrackerRef.current = true;
      refetch();
    }
  }, [isOpen, currentRowData]);

  useEffect(() => {
    if (
      currentRowDatas?.node &&
      Boolean(currentRowDatas?.node?.data?.DOC_IMAGE) &&
      openImage
    ) {
      const fileBlob: any = utilFunction.blobToFile(
        utilFunction.base64toBlob(
          currentRowDatas?.node?.data?.DOC_IMAGE,
          currentRowDatas?.node?.data?.IMG_TYPE?.includes("pdf")
            ? "application/pdf"
            : "image/" + currentRowDatas?.node?.data?.IMG_TYPE
        ),
        currentRowDatas?.node?.data?.FILE_NAME ?? "image"
      );
      setFiles({
        blob: fileBlob,
        name: `${currentRowDatas?.node?.data?.FILE_NAME ?? "doc"}.${
          currentRowDatas?.node?.data?.IMG_TYPE
        }`,
      });
    } else {
      setFiles(null);
    }
  }, [openImage]);

  const handleAddNewRow = () => {
    const rowData = getGridRowData(myRef);
    const lastRow = rowData?.[rowData?.length - 1] || [];
    const allHaveDocImage = rowData.every(
      (item) => !!item.DOC_IMAGE || !!item.SCAN_IMAGE
    );
    if (AcctMSTState?.isFreshEntryctx && allHaveDocImage) {
      myRef.current?.applyTransaction?.({
        add: [
          {
            PAGE_NO: 1,
            newRow: true,
          },
        ],
      });
    } else if (
      lastRow &&
      (lastRow?.SCAN_IMPORT === "Y" ||
        (lastRow?.newRow && allHaveDocImage) ||
        lastRow?.length === 0)
    ) {
      myRef.current?.applyTransaction?.({
        add: [
          {
            PAGE_NO: 1,
            newRow: true,
          },
        ],
      });
    }
  };
  let retrieveValue = AcctMSTState.retrieveFormDataApiRes?.MAIN_DETAIL;

  let acountNum = () => {
    const isFresh = AcctMSTState?.isFreshEntryctx;
    const companyID = authState?.companyID?.trim() ?? "";

    const branch = isFresh
      ? authState?.user?.branchCode?.trim() ?? ""
      : retrieveValue?.BRANCH_CD?.trim() ?? "";

    const accType = isFresh
      ? AcctMSTState?.accTypeValuectx?.trim() || " — "
      : retrieveValue?.ACCT_TYPE?.trim() ?? "";

    const accNumber = isFresh
      ? AcctMSTState?.acctNumberctx?.trim() || " — "
      : retrieveValue?.ACCT_CD?.trim() ?? "";

    return `${companyID} ${branch} ${accType} ${accNumber}`;
  };
  const CustomerID = AcctMSTState?.isFreshEntryctx
    ? AcctMSTState?.customerIDctx?.trim()
      ? AcctMSTState?.customerIDctx?.trim() ?? ""
      : " — "
    : retrieveValue?.CUSTOMER_ID?.trim() ||
      AcctMSTState?.customerIDctx?.trim() ||
      "";

  AcctModalGridUploadMetaData.GridMetaDataType.gridLabel =
    currentRowData?.data?.DOC_TYPE === "KYC"
      ? `${t("KYCDocumentScanViewCustomerId")} : ${CustomerID}
       \u00A0\u00A0  -  ${t("Document")} : ( ${
          currentRowData?.data?.DISPLAY_TEMPLATE_CD
            ? currentRowData?.data?.DISPLAY_TEMPLATE_CD
            : ""
        })`
      : `${t("KYCDocumentScanViewAccountNo")} :(${acountNum()})
       \u00A0\u00A0  -  ${t("Document")} : ( ${
          currentRowData?.data?.DISPLAY_TEMPLATE_CD
            ? currentRowData?.data?.DISPLAY_TEMPLATE_CD
            : ""
        })`;

  return (
    <Fragment>
      <Dialog
        open={isOpen}
        PaperProps={{
          style: {
            width: "100%",
          },
        }}
        maxWidth="md"
      >
        <AgGridTableWrapper
          agGridProps={agGridProps}
          gridConfig={AcctModalGridUploadMetaData.GridMetaDataType}
          getGridApi={myRef}
          autoSelectFirst={true}
          defaultView={"new"}
          height={"calc(100vh - 75vh)"}
          buttons={[
            {
              label: "Save",
              onClick: SumbitHandler,
              disabled:
                (flag === "AcctDocuments" &&
                  currentRowData?.node?.data?.DOC_TYPE === "KYC") ||
                displayMode === "view" ||
                saveDocumentUpload?.isLoading ||
                isDocumentsLoading ||
                isDocumentsFetching,
            },
            { label: "Close", onClick: handleCloseModal },
          ]}
          gridContext={{
            authState,
            mode: displayMode,
            isLoading: saveDocumentUpload?.isLoading,
          }}
          isNewButtonVisible={
            !(
              displayMode === "view" ||
              (flag === "AcctDocuments" &&
                currentRowData?.node?.data?.DOC_TYPE === "KYC") ||
              saveDocumentUpload?.isLoading ||
              isDocumentsLoading ||
              isDocumentsFetching
            )
          }
          handleAddNewRow={handleAddNewRow}
          loading={
            saveDocumentUpload?.isLoading ||
            isDocumentsLoading ||
            isDocumentsFetching
          }
        />
      </Dialog>

      {Boolean(isFileViewOpen) || Boolean(openImage) ? (
        <Dialog
          open={isFileViewOpen || openImage}
          PaperProps={{
            style: {
              width: "95%",
              overflow: "auto",
              height: "80%",
            },
          }}
          maxWidth="lg"
          className="imgDlg"
        >
          {openImage &&
            (currentRowDatas?.node?.data?.IMG_TYPE?.toUpperCase()?.includes(
              "PDF"
            ) ? (
              <PDFViewer
                blob={files?.blob}
                fileName={files?.name}
                onClose={() => setOpenImage(false)}
              />
            ) : (
              <ImageViewer
                blob={files?.blob}
                fileName={files?.name ?? "doc"}
                onClose={() => setOpenImage(false)}
                hideFilename={true}
              />
            ))}

          {isFileViewOpen && (
            <UploadImageDialogue
              onClose={() => {
                setIsFileViewOpen(false);
              }}
              onUpload={(data) => {
                if (Boolean(data)) {
                  const blob = utilFunction.base64toBlob(data?.[0]?.blob);
                  const sizeInKB = Math.round(blob.size / 1024);

                  const maxSize =
                    Number.parseFloat(
                      AcctMSTState?.tabsApiResctx?.[0]?.MAX_SIZE_KB
                    ) || 0;
                  if (maxSize && sizeInKB > maxSize) {
                    MessageBox({
                      messageTitle: t("ValidationFailed"),
                      message: t("DocumentUploadRestrictMsg", {
                        imgSize: sizeInKB,
                        maxSize:
                          AcctMSTState?.tabsApiResctx?.[0]?.MAX_SIZE_KB ?? "",
                      }),
                      icon: "ERROR",
                    });
                    return;
                  } else {
                    const base64Object = data;
                    const formData = buildFileUploadFormData({
                      base64Object,
                      customRequestFields: {
                        DOC_NAME: `${
                          currentRowData?.data?.DISPLAY_TEMPLATE_CD ?? ""
                        } ${base64Object?.[0]?.name}.${
                          base64Object?.[0]?.fileExt
                        }`,
                      },
                    });
                    flag === "CKYCDocuments"
                      ? saveDocumentUpload?.mutate(formData, {
                          onSuccess: (data) => {
                            currentRowDatas?.node?.setData({
                              ...currentRowDatas?.node?.data,
                              ...data?.[0],
                              DOC_IMAGE: base64Object?.[0]?.blob,
                              IMG_TYPE: base64Object?.[0]?.fileExt,
                              FILE_NAME: base64Object?.[0]?.name,
                            });
                          },
                        })
                      : currentRowDatas?.node?.setData({
                          ...currentRowDatas?.node?.data,
                          DOC_IMAGE: data?.[0]?.blob,
                          IMG_TYPE: data?.[0]?.fileExt,
                          FILE_NAME: data?.[0]?.name,
                        });
                  }
                }
              }}
            />
          )}
        </Dialog>
      ) : null}
      {previewScan ? (
        <PreviewScan
          previewScan={previewScan}
          imageData={thumbnails}
          setPreviewScan={setPreviewScan}
          setScanImage={setScanImage}
        />
      ) : null}
    </Fragment>
  );
};
export default AcctModalGridUpload;
