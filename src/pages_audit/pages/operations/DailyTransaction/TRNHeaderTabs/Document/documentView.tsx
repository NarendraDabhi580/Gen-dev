import { Dialog, Box } from "@mui/material";
import { useQuery } from "react-query";
import { getDocView } from "./api";
import {
  Alert,
  GradientButton,
  ImageViewer,
  LoaderPaperComponent,
  NoPreview,
  PDFViewer,
  utilFunction,
} from "@acuteinfo/common-base";
import { useEffect, useState, useMemo } from "react";
import { t } from "i18next";

export const DocumentViewer = ({ isOpen, rowsData, handleClose }) => {
  const [selectedPage, setSelectedPage] = useState(0);
  const [fileBlob, setFileBlob] = useState<any>(null);

  const { data, isLoading, isFetching, error, isError } = useQuery<any, any>(
    ["getDocView", { rowsData }],
    () => {
      return getDocView(rowsData);
    }
  );
  const pages = useMemo(() => {
    if (Array?.isArray(data)) return data;
    return [];
  }, [data]);

  useEffect(() => {
    if (pages?.length > 0) {
      setSelectedPage(0);
    }
  }, [pages?.length]);

  useEffect(() => {
    const page = pages?.[selectedPage];
    if (!page?.DOC_IMAGE) {
      setFileBlob(null);
      return;
    }
    let blobData: any = "";
    const imgType = page?.IMG_TYPE?.toUpperCase();

    if (imgType === "PDF") {
      blobData = utilFunction.base64toBlob(page?.DOC_IMAGE, "application/pdf");
    } else if (["JPEG", "JPG", "PNG", "TIFF"]?.includes(imgType)) {
      blobData = utilFunction.base64toBlob(
        page?.DOC_IMAGE,
        `image/${imgType?.toLowerCase()}`
      );
    }
    setFileBlob(blobData);
  }, [pages, selectedPage]);

  const fileName =
    rowsData?.DOC_TYPE === "KYC"
      ? `Customer ID: ${rowsData?.CUSTOMER_ID ?? ""} || Document Name: ${
          rowsData?.DESCRIPTION ?? ""
        }`
      : `A/c No.: ${rowsData?.COMP_CD?.trim() ?? ""}-${
          rowsData?.BRANCH_CD?.trim() ?? ""
        }-${rowsData?.ACCT_TYPE?.trim() ?? ""}-${
          rowsData?.ACCT_CD?.trim() ?? ""
        }|| Document Name: ${rowsData?.DESCRIPTION ?? ""}`;

  return (
    <Dialog
      open={isOpen}
      PaperProps={{
        style: {
          width: "100%",
          overflow: "auto",
          padding: "10px",
          height: "100%",
        },
      }}
      onKeyUp={(event) => {
        if (event.key === "Escape") {
          handleClose();
        }
      }}
      maxWidth="xl"
    >
      {(isLoading || isFetching) && (
        <Dialog open={true} fullWidth={true}>
          <LoaderPaperComponent size={30} />
        </Dialog>
      )}
      {isError && (
        <Alert
          severity={error?.severity ?? "error"}
          errorMsg={error?.error_msg ?? "Error"}
          errorDetail={error?.error_detail ?? ""}
        />
      )}

      {pages?.length > 1 && (
        <Box
          sx={{
            display: "flex",
            gap: 1,
            mb: 2,
            flexWrap: "wrap",
          }}
        >
          {pages?.map((page: any, index: number) => (
            <GradientButton
              key={`${page?.PAGE_NO ?? ""}-${index}`}
              onClick={() => setSelectedPage(index)}
              sx={{
                borderBottom:
                  index === selectedPage
                    ? "3px solid var(--theme-color1)"
                    : "3px solid transparent",
                "&:hover": {
                  backgroundColor: "rgba(25, 118, 210, 0.04)",
                },
              }}
            >
              {`${t("Page")} ${page?.PAGE_NO ?? ""}`}
            </GradientButton>
          ))}
        </Box>
      )}

      {!fileBlob ? (
        <NoPreview
          fileName={fileName}
          message="Preview Not Available"
          onClose={handleClose}
        />
      ) : pages?.[selectedPage]?.IMG_TYPE?.toUpperCase() === "PDF" ? (
        <PDFViewer
          blob={fileBlob}
          fileName={fileName}
          onClose={() => handleClose()}
        />
      ) : (
        <ImageViewer
          blob={fileBlob}
          fileName={fileName}
          onClose={() => handleClose()}
        />
      )}
    </Dialog>
  );
};
