import { Fragment, useContext, useEffect, useRef, useState } from "react";
import {
  Box,
  Dialog,
  Typography,
  AppBar,
  Toolbar,
  Tooltip,
} from "@mui/material";
import { GradientButton, usePopupContext } from "@acuteinfo/common-base";
import { t } from "i18next";
import { useReactToPrint } from "react-to-print";
import { GeneralAPI } from "registry/fns/functions";
import { useMutation } from "react-query";
import * as API from "./api";
import { AuthContext } from "pages_audit/auth";
import FdPrintCharges from "./fdPrintCharges";
import { enqueueSnackbar } from "notistack";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
interface PrintingItem {
  COL_NAME: string;
  COLVALUE: string;
  X_POS: string;
  Y_POS: string;
  COL_HEIGHT: string;
  COL_WIDTH: string;
  PAGE_HEIGHT?: string;
  PAGE_WIDTH?: string;
  FONT_FACE?: string;
  FONT_HEIGHT?: string;
  FD_NO: string;
  FONT_WEIGHT?: string;
  FONT_FAMILY?: string;
  FONT_CHARSET?: string;
  TEXT_ALIGN?: string;
}

const FdPrintDynamicNew = ({
  handleClose,
  PrintingData,
  OpenDialog,
  selectedRowsData,
  formRef,
}) => {
  const printRef = useRef<any>(null);
  const funcRef = useRef<any>(null);
  const [groupedData, setGroupedData] = useState<PrintingItem[][]>([]);
  const [pagination, setPagination] = useState({
    currentPageIndex: 0,
    totalPages: 0,
  });
  const [fontLoaded, setFontLoaded] = useState(false);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [printingCharges, setPrintingCharges] = useState(false);
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

  // Load custom font on component mount
  useEffect(() => {
    const loadCustomFonts = async () => {
      try {
        // Add font face style to document head
        const style = document.createElement("style");
        style.textContent = `
          @font-face {
            font-family: '"CIDFont_F1", monospace, "Consolas", "Courier New", monospace';
            src: url('/extracted-0-CIDFont_F1.ttf') format('truetype');
            font-weight: normal;
            font-style: normal;
            font-display: swap;
          }
        `;
        document.head.appendChild(style);

        // Load the font
        const font = new FontFace(
          '"CIDFont_F1", monospace, "Consolas", "Courier New", monospace',
          "url(/extracted-0-CIDFont_F1.ttf)"
        );
        await font.load();
        document.fonts.add(font);

        setFontLoaded(true);
      } catch (error) {
        setFontLoaded(true);
      }
    };

    loadCustomFonts();
  }, []);
  const FDDuplicatePrintsCheck = useMutation(API.FDDuplicatePrint, {
    onError: async (error: any) => {
      await MessageBox({
        messageTitle: "ValidationFailed",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
    onSuccess: (data) => {
      handleClose();
      let event: any = { preventDefault: () => {} };
      formRef?.current?.handleSubmit(event, "BUTTON_CLICK");
      enqueueSnackbar("Success.", {
        variant: "success",
      });
      CloseMessageBox();
    },
  });
  const FDDuplicatePrints: any = useMutation(API.FDDuplicatePrint, {
    onSuccess: async (data) => {
      let response = data?.[0]?.MSG;
      const duplicateMessages = response?.filter(
        (item) =>
          item?.O_STATUS === "99" && item?.O_COLUMN_NM === "DUPLICATE_CHRG"
      );
      let hasUserInteraction = false;
      const userResponses: { flag: "Y" | "N"; formData?: any }[] = [];
      if (duplicateMessages?.length) {
        for (let i = 0; i < duplicateMessages.length; i++) {
          const msg = duplicateMessages[i];
          const btnName = await MessageBox({
            messageTitle: msg?.O_MSG_TITLE ?? "Confirmation",
            message: msg?.O_MESSAGE,
            icon: "CONFIRM",
            buttonNames: ["Yes", "No"],
          });

          let formResult = { formData: {}, isCancelled: true };

          if (btnName === "Yes") {
            setPrintingCharges(true);

            formResult = await new Promise((resolve) => {
              const handleSave = (formData, isCancelled = false) => {
                resolve({ formData, isCancelled });
                funcRef.current = null;
              };
              funcRef.current = handleSave;
            });
            setPrintingCharges(false);
          }
          userResponses[i] = {
            flag: btnName === "Yes" ? "Y" : "N",
            formData: formResult.formData ?? {},
          };
        }
        hasUserInteraction = true;
      }
      let hasErrorOrWarning = false;
      for (let i = 0; i < response?.length; i++) {
        const item = response[i];
        if (item?.O_STATUS === "999") {
          hasErrorOrWarning = true;
          await MessageBox({
            messageTitle: item?.O_MSG_TITLE ?? "ValidationFailed",
            message: item?.O_MESSAGE,
            icon: "ERROR",
          });
          return;
        } else if (item?.O_STATUS === "9") {
          await MessageBox({
            messageTitle: item?.O_MSG_TITLE ?? "Alert",
            message: item?.O_MESSAGE,
            icon: "WARNING",
          });
        } else if (item?.O_STATUS === "0") {
          if (duplicateMessages.length === 0) {
            handleClose();
            let event: any = { preventDefault: () => {} };
            formRef?.current?.handleSubmit(event, "BUTTON_CLICK");
            enqueueSnackbar("Success.", {
              variant: "success",
            });
          }
        }
      }
      if (hasUserInteraction && !hasErrorOrWarning) {
        const finalMergedData: any[] = [];
        for (let i = 0; i < duplicateMessages.length; i++) {
          const duplicateMsg = duplicateMessages[i];
          const userResponse = userResponses[i];
          const row = selectedRowsData[i];
          if (row && userResponse && duplicateMsg) {
            finalMergedData?.push({
              COMP_CD: row?.data?.COMP_CD ?? "",
              BRANCH_CD: row?.data?.BRANCH_CD ?? "",
              ACCT_TYPE: row?.data?.ACCT_TYPE ?? "",
              ACCT_CD: row?.data?.ACCT_CD ?? "",
              FD_NO: row?.data?.FD_NO ?? "",
              SR_CD: duplicateMsg?.SR_CD ?? "",
              TRN_FLAG: duplicateMsg?.TRN_FLAG ?? "",
              DUP_FLAG: userResponse?.flag,
              TRF_COMP_CD:
                userResponse?.flag === "Y"
                  ? userResponse?.formData?.COMP_CD ?? ""
                  : "",
              TRF_BRANCH_CD:
                userResponse?.flag === "Y"
                  ? userResponse?.formData?.BRANCH_CD ?? ""
                  : "",
              TRF_ACCT_TYPE:
                userResponse?.flag === "Y"
                  ? userResponse?.formData?.ACCT_TYPE ?? ""
                  : "",
              TRF_ACCT_CD:
                userResponse?.flag === "Y"
                  ? userResponse?.formData?.ACCT_CD ?? ""
                  : "",
              TYPE_CD:
                userResponse?.flag === "Y"
                  ? userResponse?.formData?.TYPE_CD ?? ""
                  : "",
            });
          }
        }
        if (finalMergedData?.length > 0) {
          FDDuplicatePrintsCheck.mutate({
            SCREEN_REF: docCD ?? "",
            A_PRINT_DTL: finalMergedData,
          });
        }
      }
      CloseMessageBox();
    },
    onError: async (error: any) => {
      await MessageBox({
        messageTitle: "ValidationFailed",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
  });

  useEffect(() => {
    if (!PrintingData || PrintingData.length === 0) {
      setGroupedData([]);
      setPagination((prev) => ({ ...prev, totalPages: 0 }));
      return;
    }

    // Group data by FD_NO
    const dataByFdNo: Record<string, PrintingItem[]> = {};

    PrintingData.forEach((item) => {
      const fdNo =
        item?.BRANCH_CD?.trim() +
        item?.ACCT_TYPE?.trim() +
        item?.ACCT_CD?.trim() +
        item?.FD_NO?.trim();
      if (!dataByFdNo[fdNo]) {
        dataByFdNo[fdNo] = [];
      }
      dataByFdNo[fdNo].push(item);
    });

    // Convert to array and sort by FD_NO
    const sortedPages = Object.keys(dataByFdNo)
      .sort((a, b) => parseInt(a) - parseInt(b))
      .map((fdNo) => dataByFdNo[fdNo]);

    setGroupedData(sortedPages);
    setPagination({
      currentPageIndex: 0,
      totalPages: sortedPages.length,
    });
  }, [PrintingData]);

  const ConvertFontSize = (pbSize) => {
    const points = Math.abs(pbSize);
    const px = Math.round((points * 96) / 72);
    return `${px}px`;
  };

  // Simple dialog dimensions - let CSS handle responsive behavior
  const dialogDimensions = {
    maxWidth: "95vw",
    maxHeight: "92vh",
    width: "auto",
    height: "auto",
  };

  // Get font styling with proper Draft 10 CPI conditional logic
  const getFontStyling = (item: PrintingItem) => {
    const baseCss = GeneralAPI.getCssForFont(item);

    // Check if this is Draft 10 CPI font
    if (
      item?.FONT_FACE === "Draft 10cpi" ||
      item?.FONT_FACE?.toLowerCase().includes("draft")
    ) {
      return {
        ...baseCss,
        fontFamily:
          '"CIDFont_F1", monospace, "Consolas", "Courier New", monospace',
        fontWeight: item?.FONT_WEIGHT || "400",
      };
    } else {
      // Use actual font from data for non-Draft fonts
      return {
        ...baseCss,
        fontFamily: item?.FONT_FACE || "Arial, sans-serif",
        fontWeight: item?.FONT_WEIGHT || "400",
      };
    }
  };

  const createStyledPage = (
    currentItems: PrintingItem[],
    isForPrint = false
  ) => {
    if (!currentItems || currentItems.length === 0) return null;

    const firstItem = currentItems[0];
    let pageWidth = parseInt(firstItem.PAGE_WIDTH || "1008");
    let pageHeight = parseInt(firstItem.PAGE_HEIGHT || "448");

    // Calculate actual required dimensions based on content positions
    let maxWidth = pageWidth;
    let maxHeight = pageHeight;

    currentItems.forEach((item) => {
      const itemX = parseInt(item.X_POS);
      const itemY = parseInt(item.Y_POS);
      const itemWidth = parseInt(item.COL_WIDTH);
      const itemHeight = parseInt(item.COL_HEIGHT);

      const itemRightEdge = itemX + itemWidth;
      const itemBottomEdge = itemY + itemHeight;

      if (itemRightEdge > maxWidth) {
        maxWidth = itemRightEdge;
      }
      if (itemBottomEdge > maxHeight) {
        maxHeight = itemBottomEdge;
      }
    });

    // Use the larger of declared page size or actual content size
    //const finalWidth = Math.max(pageWidth, maxWidth);
    //const finalHeight = Math.max(pageHeight, maxHeight);

    const pageDiv = document.createElement("div");
    //pageDiv.style.width = "297mm"; //`${finalWidth}px`;
    //pageDiv.style.height = "210mm"; //`${finalHeight}px`;
    pageDiv.style.width = "calc(297mm - 10mm)"; //`${finalWidth}px`;
    pageDiv.style.height = "calc(210mm - 12mm)"; //`${finalHeight}px`;

    pageDiv.style.position = "relative";
    pageDiv.style.backgroundColor = "white";

    if (isForPrint) {
      pageDiv.className = "print-page";
      pageDiv.style.overflow = "visible";
      pageDiv.style.pageBreakInside = "avoid";
    } else {
      pageDiv.style.border = "1px solid #ddd";
      pageDiv.style.overflow = "hidden"; // Ensure content doesn't spill outside
    }

    const inner = document.createElement("div");
    inner.className = "print-inner";
    pageDiv.appendChild(inner);

    currentItems.forEach((item) => {
      const textElement = document.createElement("div");
      const fontStyles = getFontStyling(item);

      textElement.style.position = "absolute";
      textElement.style.left = `${item.X_POS}px`;
      textElement.style.top = `${item.Y_POS}px`;
      textElement.style.fontSize =
        ConvertFontSize(item?.FONT_HEIGHT) ?? fontStyles.fontSize;
      textElement.style.fontFamily = fontStyles.fontFamily;
      textElement.style.fontWeight = fontStyles.fontWeight;
      textElement.style.width = `${item.COL_WIDTH}px`;
      textElement.style.height = `${item.COL_HEIGHT}px`;
      textElement.style.overflow = "hidden";
      textElement.style.whiteSpace = "normal";
      textElement.style.textOverflow = "clip";
      textElement.style.color = fontStyles.color;
      textElement.style.lineHeight = fontStyles.lineHeight;
      textElement.style.letterSpacing = fontStyles.letterSpacing;
      textElement.style.padding = fontStyles.padding;
      textElement.style.margin = fontStyles.margin;
      textElement.textContent = item.COLVALUE;
      textElement.style.textAlign = item?.TEXT_ALIGN || "left";

      inner.appendChild(textElement);
    });

    return pageDiv;
  };
  useEffect(() => {
    const renderHTML = () => {
      // Only render when font is loaded to ensure consistent appearance
      if (
        printRef.current &&
        groupedData.length > 0 &&
        groupedData[pagination.currentPageIndex] &&
        fontLoaded
      ) {
        printRef.current.innerHTML = "";

        const currentItems = groupedData[pagination.currentPageIndex];
        const pageDiv = createStyledPage(currentItems, false);

        if (pageDiv) {
          printRef.current.appendChild(pageDiv);

          // Reset scroll position when page changes
          setTimeout(() => {
            if (printRef.current) {
              printRef.current.scrollTop = 0;
              printRef.current.scrollLeft = 0;
            }
          }, 50);
        }
      }
    };

    renderHTML();
  }, [PrintingData, groupedData, pagination.currentPageIndex, fontLoaded]);
  const handleNextPage = () => {
    if (pagination.currentPageIndex < pagination.totalPages - 1) {
      setPagination((prev) => ({
        ...prev,
        currentPageIndex: prev.currentPageIndex + 1,
      }));
    }
  };

  const handlePrevPage = () => {
    if (pagination.currentPageIndex > 0) {
      setPagination((prev) => ({
        ...prev,
        currentPageIndex: prev.currentPageIndex - 1,
      }));
    }
  };

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    copyStyles: false,
    onAfterPrint: async () => {
      // Restore the single page view after printing
      if (
        printRef.current &&
        groupedData.length > 0 &&
        groupedData[pagination.currentPageIndex]
      ) {
        const currentItems = groupedData[pagination.currentPageIndex];
        printRef.current.innerHTML = "";

        const pageDiv = createStyledPage(currentItems, false);
        if (pageDiv) {
          printRef.current.appendChild(pageDiv);
        }
      }

      const btnName = await MessageBox({
        messageTitle: "Confirmation",
        message: "FDPrintsuccessfully",
        buttonNames: ["Yes", "No"],
        loadingBtnName: ["Yes"],
        icon: "CONFIRM",
      });
      if (btnName === "Yes") {
        const MapSelectedRecord = selectedRowsData?.map((row) => {
          return {
            COMP_CD: row?.data?.COMP_CD ?? "",
            BRANCH_CD: row?.data?.BRANCH_CD ?? "",
            ACCT_TYPE: row?.data?.ACCT_TYPE ?? "",
            ACCT_CD: row?.data?.ACCT_CD ?? "",
            DUP_FLAG: "N",
            TRN_FLAG: "",
            SR_CD: "",
            FD_NO: row?.data?.FD_NO ?? "",
            TRF_COMP_CD: "",
            TRF_BRANCH_CD: "",
            TRF_ACCT_TYPE: "",
            TRF_ACCT_CD: "",
            TYPE_CD: "",
          };
        });
        FDDuplicatePrints?.mutate({
          SCREEN_REF: docCD ?? "",
          A_PRINT_DTL: [...MapSelectedRecord],
        });
      }
    },
    pageStyle: `
      @font-face {
        font-family: '"CIDFont_F1", monospace, "Consolas", "Courier New", monospace';
        src: url('/extracted-0-CIDFont_F1.ttf') format('truetype');
        font-weight: normal;
        font-style: normal;
        font-display: swap;
      }
     
      @media print {
        * {
          -webkit-print-color-adjust: exact !important;
          color-adjust: exact !important;
          print-color-adjust: exact !important;
        }

        body {
          margin: 0;
          background: white;
          overflow: visible !important;
        }

        @page {
          margin: 0;
          size: A4 landscape;
        }

        .print-page {
          margin: 6mm 5mm;
          page-break-after: always;
          page-break-inside: avoid;
          overflow: visible !important;
        }

        .print-page:last-child {
          page-break-after: auto;
        }
      }
    `,
    onBeforeGetContent: async () => {
      // Ensure font is loaded for printing
      try {
        const font = new FontFace(
          '"CIDFont_F1", monospace, "Consolas", "Courier New", monospace',
          "url(/extracted-0-CIDFont_F1.ttf)"
        );
        await font.load();
        document.fonts.add(font);
      } catch (error) {
        console.error("Error loading font for print:", error);
      }

      // Render all pages for printing with proper page breaks
      if (printRef.current && groupedData.length > 0) {
        printRef.current.innerHTML = "";

        groupedData.forEach((currentItems, pageIndex) => {
          const pageDiv = createStyledPage(currentItems, true);
          if (pageDiv) {
            // Add page break for all pages except the first
            if (pageIndex > 0) {
              pageDiv.style.pageBreakBefore = "always";
            }
            printRef.current.appendChild(pageDiv);
          }
        });
      }

      await new Promise((res) => setTimeout(res, 100));
    },
  });

  const handleCloseDialog = () => {
    handleClose();
    setGroupedData([]);
  };

  return (
    <Fragment>
      <Dialog
        open={true}
        PaperProps={{
          style: {
            width: dialogDimensions.width,
            height: dialogDimensions.height,
            maxWidth: dialogDimensions.maxWidth,
            maxHeight: dialogDimensions.maxHeight,
            overflow: "hidden",
            minWidth: "600px",
            minHeight: "400px",
          },
        }}
        maxWidth="xl"
      >
        <AppBar
          position="static"
          sx={{
            background: "var(--theme-color5)",
            margin: "5px",
            width: "auto",
          }}
        >
          <Toolbar
            sx={{
              paddingLeft: "24px",
              paddingRight: "24px",
              minHeight: "48px !important",
            }}
          >
            <Typography
              style={{ flexGrow: 1 }}
              sx={{
                color: "var(--theme-color2)",
                fontSize: "1.25rem",
                fontFamily: "Roboto, Helvetica, Arial, sans-serif",
                fontWeight: 500,
                lineHeight: "1.6px",
                letterSpacing: "0.0075em",
              }}
            >
              {t("FD Print Preview")}
            </Typography>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                marginRight: 2,
              }}
            >
              <Tooltip title={t("Previous Page")}>
                <GradientButton
                  onClick={handlePrevPage}
                  disabled={
                    pagination.currentPageIndex === 0 ||
                    OpenDialog ||
                    pagination.totalPages === 0 ||
                    !fontLoaded
                  }
                  color={"primary"}
                  starticon="ChevronLeft"
                  size="small"
                >
                  {t("Previous")}
                </GradientButton>
              </Tooltip>

              <Typography
                variant="body2"
                sx={{
                  minWidth: "80px",
                  textAlign: "center",
                  color: "var(--theme-color2)",
                  fontSize: "0.875rem",
                  fontFamily: "Roboto, Helvetica, Arial, sans-serif",
                }}
              >
                {pagination.totalPages > 0 && fontLoaded
                  ? `${pagination.currentPageIndex + 1} of ${
                      pagination.totalPages
                    }`
                  : "0 of 0"}
              </Typography>

              <Tooltip title={t("Next Page")}>
                <GradientButton
                  onClick={handleNextPage}
                  disabled={
                    pagination.currentPageIndex >= pagination.totalPages - 1 ||
                    OpenDialog ||
                    pagination.totalPages === 0 ||
                    !fontLoaded
                  }
                  color={"primary"}
                  endicon="ChevronRight"
                  size="small"
                >
                  {t("Next")}
                </GradientButton>
              </Tooltip>
            </Box>

            <Tooltip title={t("Print")}>
              <GradientButton
                onClick={handlePrint}
                color={"primary"}
                endicon="Print"
                rotateIcon="scale(1.4) rotateY(360deg)"
              >
                {t("Print")}
              </GradientButton>
            </Tooltip>
            <Tooltip title={t("Close")}>
              <GradientButton
                onClick={handleCloseDialog}
                color={"primary"}
                endicon="CancelOutlined"
                rotateIcon="scale(1.4) rotateY(360deg)"
              >
                {t("Close")}
              </GradientButton>
            </Tooltip>
          </Toolbar>
        </AppBar>
        <Box
          ref={printRef}
          sx={{
            overflow: "auto",
            margin: "15px",
          }}
        />
      </Dialog>
      {printingCharges && (
        <FdPrintCharges
          onClose={() => setPrintingCharges(false)}
          openDialog={printingCharges}
          funcRef={funcRef}
        />
      )}
    </Fragment>
  );
};

export default FdPrintDynamicNew;
