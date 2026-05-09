import React, {
  forwardRef,
  Fragment,
  useContext,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import { AuthContext } from "pages_audit/auth";
import { SCFDocUploadMetadata } from "./metaData/metaDataGrid";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import {
  getGridRowData,
  setAgGridRowData,
} from "components/agGridTable/utils/helper";
import { useQuery } from "react-query";
import {
  ImageViewer,
  PDFViewer,
  queryClient,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { SCFBillContext } from "../../context/SCFBillForm";
import { PreviewScan, useScan } from "components/common/custom/scan/useScan";
import { Dialog } from "@mui/material";
import UploadImageDialogue from "pages_audit/pages/operations/positivePayEntry/form/uploadImage";
import * as API from "./api/api";
import { useLocation } from "react-router-dom";
import { t } from "i18next";

const SCFDocUpload = forwardRef<any, any>(
  ({ defaultView, formRef, gridData, initialVal, sharing }, ref) => {
    const { state: rows } = useLocation();
    const gridApiRef = React.useRef<any>(null);

    const { authState } = useContext(AuthContext);
    const stepData = React.useRef<any>(initialVal);
    const { tabRefs } = useContext(SCFBillContext);
    const [openImage, setOpenImage] = useState(false);
    const [currentRowDatas, setCurrentRowDatas] = useState<any>({});
    const [files, setFiles] = useState<any>(null);
    const [scanImage, setScanImage] = useState<any>();
    const { previewScan, handleScan, setPreviewScan, thumbnails } = useScan();
    const [isFileViewOpen, setIsFileViewOpen] = useState<any>(false);
    const { MessageBox, CloseMessageBox } = usePopupContext();

    const { data: docData, isLoading } = useQuery<any, any>(
      [defaultView === "new" ? "getSCFDocList" : "getSCFDOCDTL"],
      async () => {
        return defaultView === "new"
          ? await API.getSCFDocList({
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: authState?.user?.branchCode ?? "",
              A_PARM: rows?.DOC_SUB_TYPE ?? "",
              A_FUNCTION: rows?.FUNCTION_TYPE ?? "",
              ACCT_TYPE: rows?.ACCT_TYPE ?? "",
            })
          : await API.getSCFDOCDTL({
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: authState?.user?.branchCode ?? "",
              TRAN_CD: rows?.TRAN_CD ?? "",
            });
      }
    );

    useEffect(() => {
      return () => {
        queryClient.removeQueries([
          defaultView === "new" ? "getSCFDocList" : "getSCFDOCDTL",
        ]);
      };
    }, []);
    useEffect(() => {
      if (scanImage && currentRowDatas) {
        currentRowDatas?.node?.setData({
          ...currentRowDatas?.node?.data,
          DOC_DATA: scanImage,
          FILE_TYPE: "jpeg",
          DOC_NAME: "scanImage",
        });
      }
    }, [scanImage]);

    const handleValidation = async () => {
      const gridData1: any = gridData?.[0];

      const validatedData = stepData.current.field.map((item, index) => {
        if (
          item.MANDATORY === "Y" &&
          (!item.DOC_NAME || item.DOC_NAME.trim() === "")
        ) {
          MessageBox({
            message: t("MandatoryDocumentMissingatrow") + (index + 1),
            messageTitle: "ValidationFailed",
            icon: "ERROR",
            buttonNames: ["Ok"],
          });

          return {
            ...item,
            errors: [
              ...item.errors,
              {
                field: "DOC_NAME",
                message: "Document is required",
                touched: true,
              },
            ],
          };
        }
        return item;
      });
      const hasErrors = validatedData.some((item) =>
        item.errors?.some((err) => err.touched === true)
      );
      return hasErrors;
    };

    const handleSave = async () => {
      const gridData = getGridRowData(gridApiRef);
      stepData.current = { ...stepData.current, field: gridData };
      if (await handleValidation()) {
        tabRefs.current = false;
        return;
      }
      tabRefs.current = true;
    };
    useImperativeHandle(ref, () => ({
      getFieldData: () => {
        return stepData.current?.field || [];
      },
      handleSubmit: (e) => handleSave(),
      isError: (e) => handleValidation(),
    }));
    const agGridProps = {
      id: `docUploadGrid`,
      columnDefs: SCFDocUploadMetadata.columns({
        setOpenImage,
        setCurrentRowDatas,
        setIsFileViewOpen,
        handleScan,
        authState,
        currentRowDatas,
        initialVal,
      }),
    };

    useEffect(() => {
      if (gridApiRef.current) {
        const rowData = initialVal
          ? initialVal
          : defaultView === "new" && Array.isArray(docData)
          ? docData.map((item) => ({
              REMARKS: item.DESCRIPTION?.trim(),
              MANDATORY: item.MANDATORY?.trim(),
            }))
          : docData;
        setAgGridRowData(gridApiRef, rowData);
      }
    }, [initialVal, docData]);

    useEffect(() => {
      if (
        currentRowDatas?.node &&
        Boolean(currentRowDatas?.node?.data?.DOC_DATA) &&
        openImage
      ) {
        const fileBlob: any = utilFunction.blobToFile(
          utilFunction.base64toBlob(
            currentRowDatas?.node?.data?.DOC_DATA,
            currentRowDatas?.node?.data?.FILE_TYPE?.includes("pdf")
              ? "application/pdf"
              : "image/" + currentRowDatas?.node?.data?.IMG_TYPE
          ),
          currentRowDatas?.node?.data?.FILE_NAME ?? "image"
        );
        setFiles({
          blob: fileBlob,
          name: `${currentRowDatas?.node?.data?.DOC_NAME ?? "doc"}.${
            currentRowDatas?.node?.data?.FILE_TYPE
          }`,
        });
      } else {
        setFiles(null);
      }
    }, [openImage]);

    return (
      <Fragment>
        <AgGridTableWrapper
          agGridProps={agGridProps}
          gridConfig={SCFDocUploadMetadata.GridMetaDataType}
          getGridApi={gridApiRef}
          autoSelectFirst={true}
          defaultView={defaultView}
          gridContext={defaultView}
          hideHeader={false}
          isNewButtonVisible={defaultView === "new" ? true : false}
          newButtonLabel="Add Row"
          loading={false}
          height={"calc(100vh - 75vh)"}
        />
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
              (currentRowDatas?.node?.data?.FILE_TYPE?.toUpperCase()?.includes(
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
                onUpload={async (data) => {
                  if (Boolean(data)) {
                    const updatedRowData =
                      gridApiRef.current.getDisplayedRowAtIndex(
                        currentRowDatas?.node?.rowIndex
                      ).data;
                    updatedRowData.DOC_DATA = data?.[0]?.blob;
                    updatedRowData.FILE_TYPE = data?.[0]?.fileExt;
                    updatedRowData.DOC_NAME = data?.[0]?.name;
                    await gridApiRef.current.applyTransaction({
                      update: [updatedRowData],
                    });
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
  }
);

export default SCFDocUpload;
