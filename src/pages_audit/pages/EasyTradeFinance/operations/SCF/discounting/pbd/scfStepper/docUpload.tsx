import React, {
  forwardRef,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import { Dialog } from "@mui/material";
import { AuthContext } from "pages_audit/auth";
import { DocumentDtlMetadata } from "./metaData/metaDataGrid";
import { getGridRowData } from "components/agGridTable/utils/helper";
import { PurchaseContext } from "../context/PurchaseForm";
import { useQuery } from "react-query";
import {
  queryClient,
  utilFunction,
  PDFViewer,
  ImageViewer,
  NoPreview,
  ActionTypes,
  GridWrapper,
  GridMetaDataType,
} from "@acuteinfo/common-base";
import * as API from "../api";
import { useLocation, useNavigate } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import JSZip from "jszip";
import { saveAs } from "file-saver";

const detailActions: ActionTypes[] = [
  {
    actionName: "downloadAll",
    actionLabel: "Download All",
    multiple: true,
    rowDoubleClick: false,
    alwaysAvailable: true,
  },
];

const DocumentDetail = forwardRef<any, any>(
  ({ defaultView, formRef, gridData, initialVal, sharing }, ref) => {
    const gridApiRef = React.useRef<any>(null);
    const { authState } = useContext(AuthContext);
    const { state: rows } = useLocation();
    const stepData = React.useRef<any>(initialVal);
    const navigate = useNavigate();
    const { tabRefs } = useContext(PurchaseContext);
    const [isopenImgViewer, setOpenImgViewer] = useState<boolean>(false);
    const [fileBlob, setFileBlob] = useState<any>(null);
    const [gridDatas, setGridData] = useState<any>([]);
    const { data, isLoading, refetch } = useQuery<any, any>(
      ["getScfDispDocument", authState?.user?.branchCode],
      () =>
        API.getScfDispDocument({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          TRAN_CD: rows?.TRAN_CD,
        })
    );

    useEffect(() => {
      const fetchData = async () => {
        const result = await refetch();
        if (Array.isArray(result?.data)) {
          setGridData(result.data);
        } else {
          setGridData([]);
        }
      };

      fetchData();
    }, [defaultView, refetch]);

    const handleDownloadImage = (rowData: any) => {
      try {
        const byteCharacters = atob(rowData.DOC_DATA);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);

        let blob;
        let fileName;
        const fileType = rowData.FILE_TYPE?.toLowerCase().trim();
        if (fileType === "pdf") {
          blob = new Blob([byteArray], { type: "application/pdf" });
          fileName = rowData.DOC_NAME;
        } else if (
          fileType === "jpg" ||
          fileType === "jpeg" ||
          fileType === "png"
        ) {
          blob = new Blob([byteArray], {
            type: `image/${fileType}`,
          });
          fileName = rowData.DOC_NAME;
        } else {
          blob = new Blob([byteArray], { type: "application/octet-stream" });
          fileName = `document.${fileType || "bin"}`;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        URL.revokeObjectURL(url);
        document.body.removeChild(link);
      } catch (err) {
        console.error("Download failed:", err);
      }
    };

    const handleDocumentFetch = async (
      rowData: any,
      options?: { preview?: boolean; download?: boolean }
    ) => {
      const fileType = rowData.FILE_TYPE?.trim()?.toLowerCase().trim();
      let mimeType =
        fileType === "pdf"
          ? "application/pdf"
          : ["jpg", "jpeg", "png"].includes(fileType || "")
          ? `image/${fileType}`
          : "application/octet-stream";

      const blobData = utilFunction.base64toBlob(rowData.DOC_DATA, mimeType);
      setFileBlob(blobData);
      setOpenImgViewer(true);
    };

    const setCurrentAction = useCallback(
      async (data) => {
        if (data.name === "downloadAll") {
          handleDownloadAll();
        } else {
          navigate(data?.name, {
            state: data?.rows,
          });
        }
      },
      [navigate, data]
    );

    const handleDownloadAll = async () => {
      const documentRows = data || [];

      if (!documentRows.length) {
        enqueueSnackbar("No documents to download", { variant: "warning" });
        return;
      }

      const zip = new JSZip();
      const folder = zip.folder(rows.REF_NO.replaceAll("/", "_"))!; // 📁 Create folder inside ZIP

      // Fetch and add files to ZIP
      let blob;
      let fileName;
      for (const file of documentRows) {
        const byteCharacters = atob(file.DOC_DATA);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const fileType = file.FILE_TYPE?.toLowerCase().trim();
        if (fileType === "pdf") {
          blob = new Blob([byteArray], { type: "application/pdf" });
          fileName = file.DOC_NAME;
        } else if (
          fileType === "jpg" ||
          fileType === "jpeg" ||
          fileType === "png"
        ) {
          blob = new Blob([byteArray], {
            type: `image/${fileType}`,
          });
          fileName = file.DOC_NAME;
        } else {
          blob = new Blob([byteArray], { type: "application/octet-stream" });
          fileName = `document.${fileType || "bin"}`;
        }
        folder.file(fileName, blob);
      }

      // Generate ZIP and trigger download
      zip.generateAsync({ type: "blob" }).then((content) => {
        saveAs(content, rows.REF_NO + ".zip"); // 💾 Download ZIP
      });
    };

    useEffect(() => {
      return () => {
        queryClient.removeQueries(["getScfDispDocument"]);
      };
    }, []);

    const handleSave = async () => {
      const gridData = getGridRowData(gridApiRef);
      stepData.current = { ...stepData.current, field: gridData };
    };

    useImperativeHandle(ref, () => ({
      getFieldData: () => {
        return stepData.current?.field || [];
      },
      handleSubmit: (e) => handleSave(),
    }));

    return (
      <Fragment>
        <div style={{ padding: "10px" }}>
          <GridWrapper
            key={`DocumentGridProps` + gridDatas}
            finalMetaData={DocumentDtlMetadata as GridMetaDataType}
            data={gridDatas ?? []}
            setData={setGridData}
            loading={isLoading}
            actions={gridDatas?.length > 0 ? detailActions : []}
            setAction={setCurrentAction}
            onClickActionEvent={(index, id, row) => {
              if (id === "VIEW") {
                handleDocumentFetch(row);
              }
              if (id === "DOWNLOAD") {
                handleDownloadImage(row);
              }
            }}
          />
        </div>
        {isopenImgViewer ? (
          <Dialog
            open={true}
            PaperProps={{
              style: {
                width: "60%",
                overflow: "auto",
                padding: "10px",
                height: "100%",
              },
            }}
            maxWidth="xl"
          >
            {fileBlob ? (
              Boolean(fileBlob && fileBlob?.type?.includes("pdf")) ? (
                <PDFViewer
                  blob={fileBlob}
                  fileName={""}
                  onClose={() => setOpenImgViewer(false)}
                />
              ) : (
                <ImageViewer
                  blob={fileBlob}
                  fileName={""}
                  onClose={() => {
                    setOpenImgViewer(false);
                  }}
                />
              )
            ) : (
              <NoPreview
                fileName={""}
                message={"No File Found or File is Empty"}
                onClose={() => {
                  setOpenImgViewer(false);
                }}
              />
            )}
          </Dialog>
        ) : null}
      </Fragment>
    );
  }
);

export default DocumentDetail;
