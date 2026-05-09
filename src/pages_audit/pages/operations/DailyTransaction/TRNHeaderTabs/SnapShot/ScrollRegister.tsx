import {
  GradientButton,
  LoaderPaperComponent,
  queryClient,
  ReportExportScreen,
  usePopupContext,
} from "@acuteinfo/common-base";
import {
  CircularProgress,
  Dialog,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  Theme,
  Typography,
} from "@mui/material";
import { createStyles, makeStyles } from "@mui/styles";
import { Box } from "@mui/system";
import { format, isValid, parse } from "date-fns";
import { t } from "i18next";
import React, { memo, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "react-query";
import { useReactToPrint } from "react-to-print";
import { TableComponents, TableVirtuoso } from "react-virtuoso";
import { GeneralAPI } from "registry/fns/functions";
import { getHeaderDTL } from "../../TRN001/DateRetrival/api";
import { getDailyScrollRegister } from "./api";
import PrintableTable from "./scrollRegReportPrint";
import { scrollRegisterGridMetaData } from "./gridMetadata";

interface Data {
  AC_HOLDER_DISP: string;
  REMARKS: string;
  CHEQUE_NO: string;
  CREDIT: string;
  DEBIT: string;
  REF_TRAN_CD: string;
  ENTERED_BRANCH_CD: string;
  ENTERED_DATE: string;
  ENTERED_BY: string;
  VERIFIED_BY: string;
}

interface ColumnData {
  dataKey: keyof Data;
  label: string;
  numeric?: boolean;
  width?: number;
  align?: "left" | "right" | "center" | "inherit" | "justify";
}
interface FooterProps {
  footerTotals: any;
  rowData: any;
}
interface ReportHeaderProps {
  headingDtl: any;
  rowData: any;
  classes: any;
  enteredDate: Date | "";
}
const columns: ColumnData[] = [
  {
    width: 400,
    label: `${t("AcHolder")} / ${t("Narration")}`,
    dataKey: "AC_HOLDER_DISP",
    align: "left",
  },
  {
    width: 70,
    label: t("chqNo"),
    dataKey: "CHEQUE_NO",
    align: "right",
  },
  {
    width: 130,
    label: t("Credit"),
    dataKey: "CREDIT",
    align: "right",
  },
  {
    width: 130,
    label: t("Debit"),
    dataKey: "DEBIT",
    align: "right",
  },
  {
    width: 130,
    label: t("VNo"),
    dataKey: "REF_TRAN_CD",
    align: "right",
  },
  {
    width: 90,
    label: t("TrBranch"),
    dataKey: "ENTERED_BRANCH_CD",
    align: "right",
  },
  {
    width: 130,
    label: t("EntryDate"),
    dataKey: "ENTERED_DATE",
    align: "center",
  },
  {
    width: 130,
    label: t("Maker"),
    dataKey: "ENTERED_BY",
    align: "left",
  },
  {
    width: 200,
    label: t("CheckerDetails"),
    dataKey: "VERIFIED_BY",
    align: "left",
  },
];

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    typoStyle: {
      fontWeight: "bold",
      fontSize: "14px",
    },
    headerRoot: {
      background: "var(--theme-color5)",
    },
  })
);
const wrapCellStyle: React.CSSProperties = {
  whiteSpace: "normal",
  wordBreak: "break-word",
  overflowWrap: "break-word",
};

const headerCellSx = {
  backgroundColor: "background.paper",
  borderBottom: "1px dashed black",
  padding: "0 5px !important",
};

const bodyCellSx = {
  padding: "0 5px !important",
};

const VirtuosoTableComponents: TableComponents<any> = {
  Scroller: React.forwardRef((props, ref) => (
    <TableContainer component={Paper} {...props} ref={ref} />
  )),
  Table: (props) => (
    <Table
      {...props}
      size={"small"}
      sx={{ borderCollapse: "collapse", width: "100%", tableLayout: "fixed" }}
    />
  ),
  TableHead: React.forwardRef((props, ref) => (
    <TableHead {...props} ref={ref} />
  )),
  TableRow,
  TableBody: React.forwardRef((props, ref) => (
    <TableBody {...props} ref={ref} />
  )),
  TableFoot: React.forwardRef((props, ref) => (
    <TableFooter {...props} ref={ref} />
  )),
};
const FixedHeaderContent = memo(() => (
  <TableRow>
    {columns.map((column) => (
      <TableCell
        key={column.dataKey}
        variant="head"
        align={column.align ?? "left"}
        style={{
          width: column.width,
          fontSize: "14px",
          fontWeight: "bold",
        }}
        sx={headerCellSx}
      >
        {column.label}
      </TableCell>
    ))}
  </TableRow>
));

const FixedFooterContent = memo(({ footerTotals, rowData }: FooterProps) => {
  return (
    <TableRow>
      {columns.map((column) => {
        if (column.dataKey === "CHEQUE_NO") return null;

        if (column.dataKey === "AC_HOLDER_DISP") {
          return (
            <TableCell
              key={column.dataKey}
              colSpan={2}
              sx={{
                backgroundColor: "background.paper",
                ...wrapCellStyle,
                ...bodyCellSx,
                fontSize: "14px",
                fontWeight: "bold",
              }}
            >
              <Box display="flex" justifyContent="space-between">
                <div>
                  {footerTotals.totalCredit !== footerTotals.totalDebit
                    ? t("scrollNotTally", { scrollNo: rowData?.SCROLL1 })
                    : ""}
                </div>
                <div>{t("scrollNo", { scrollNo: rowData?.SCROLL1 })}</div>
              </Box>
            </TableCell>
          );
        }

        return (
          <TableCell
            key={column.dataKey}
            align={column.align ?? "left"}
            sx={{
              backgroundColor: "background.paper",
              ...wrapCellStyle,
              ...bodyCellSx,
              fontSize: "14px",
              fontWeight: "bold",
            }}
          >
            {column.dataKey === "CREDIT" && (
              <>
                <div>{footerTotals.totalCredit}</div>
                <div>{footerTotals.creditCount}</div>
              </>
            )}
            {column.dataKey === "DEBIT" && (
              <>
                <div>{footerTotals.totalDebit}</div>
                <div>{footerTotals.debitCount}</div>
              </>
            )}
            {column.dataKey === "REF_TRAN_CD" && (
              <>
                <div>{footerTotals.difference}</div>
                <div>{footerTotals.totalCount}</div>
              </>
            )}
          </TableCell>
        );
      })}
    </TableRow>
  );
});

const createRowContent =
  (columns: ColumnData[]) => (_index: number, row: Data) => {
    return (
      <>
        {columns.map((column) => {
          if (column.dataKey === "AC_HOLDER_DISP") {
            return (
              <TableCell
                key={column.dataKey}
                align={column.align ?? "left"}
                style={{ width: column.width }}
                sx={bodyCellSx}
              >
                <div>{row.AC_HOLDER_DISP}</div>
                <div>{row.REMARKS}</div>
              </TableCell>
            );
          }

          return (
            <TableCell
              key={column.dataKey}
              align={column.align ?? "left"}
              style={{ width: column.width }}
              sx={bodyCellSx}
            >
              <div style={wrapCellStyle}>{row[column.dataKey]}</div>
            </TableCell>
          );
        })}
      </>
    );
  };

const ScrollRegisterReport = ({ rowData, handleClose, openReport }) => {
  const { MessageBox } = usePopupContext();
  const [scrollRegisterData, setScrollRegisterData] = useState<any>([]);
  const [headingDtl, setHeadingDtl] = useState<any>([]);
  const printRef = useRef<any>(null);
  const classes = useStyles();
  const { t } = useTranslation();
  const [isPrinting, setIsPrinting] = useState(false);
  const [isExport, setIsExport] = useState(false);
  const [exportAction, setExportAction] = useState<
    "" | "print" | "excel" | "pdf"
  >("");
  const promiseResolveRef = useRef<any>(null);
  const enteredDate = rowData?.TRN_DATE
    ? parse(rowData?.TRN_DATE, "yyyy-MM-dd HH:mm:ss", new Date())
    : "";

  const { totalCredit, totalDebit, creditCount, debitCount, footerTotals } =
    useMemo(() => {
      let tCredit = 0;
      let tDebit = 0;
      let cCount = 0;
      let dCount = 0;
      if (scrollRegisterData) {
        scrollRegisterData.forEach((item: any) => {
          tCredit += parseFloat(item?.CREDIT || "0");
          tDebit += parseFloat(item?.DEBIT || "0");
          const typeCd = parseInt(item?.TYPE_CD?.trim() || "0");
          if (typeCd < 4) cCount += 1;
          if (typeCd > 3) dCount += 1;
        });
      }
      const tCreditStr = tCredit.toFixed(2);
      const tDebitStr = tDebit.toFixed(2);
      const difference = tCredit - tDebit;

      return {
        totalCredit: tCreditStr,
        totalDebit: tDebitStr,
        creditCount: cCount,
        debitCount: dCount,
        footerTotals: {
          totalCredit: tCreditStr,
          totalDebit: tDebitStr,
          creditCount: cCount,
          debitCount: dCount,
          difference: difference !== 0 ? difference.toFixed(2) : "\u00A0",
          totalCount: cCount + dCount,
        },
      };
    }, [scrollRegisterData]);

  useEffect(() => {
    if (isPrinting && promiseResolveRef.current) {
      promiseResolveRef.current();
    }
  }, [isPrinting]);
  const { isLoading, isFetching } = useQuery<any, any>(
    ["getHeaderDTL", rowData?.index],
    () =>
      getHeaderDTL({
        SCREEN_REF: rowData?.docCD ?? "",
      }),
    {
      onSuccess: (data) => {
        setHeadingDtl(data?.[0]);
      },
      onError: async (error: any) => {
        await MessageBox({
          messageTitle: "ValidationFailed",
          message: error?.error_msg ?? "Somethingwenttowrong",
          icon: "ERROR",
        });
      },
    }
  );
  const {
    isLoading: ScrollRegisterDtlisLoading,
    isFetching: ScrollRegisterDtlisFetching,
  } = useQuery<any, any>(
    ["getDailyScrollRegisterDtl", rowData?.index],
    () =>
      getDailyScrollRegister({
        COMP_CD: rowData?.COMP_CD ?? "",
        BRANCH_CD: rowData?.ENTERED_BRANCH_CD ?? "",
        TO_DT: rowData?.TRN_DATE
          ? format(new Date(rowData?.TRN_DATE), "dd/MMM/yyyy")
          : "",
        SCROLL1: rowData?.SCROLL1 ?? "",
        AS_FLAG: rowData?.TYPE_CD ?? "",
      }),
    {
      onSuccess: (data) => {
        let updateData: any[] = [];
        if (Array.isArray(data) && data?.length > 0) {
          updateData = data?.map((item) => ({
            ...item,
            ENTERED_DATE: item?.ENTERED_DATE
              ? format(new Date(item?.ENTERED_DATE), "dd/MM/yyyy HH:mm:ss")
              : "",
            CREDIT: item?.CREDIT ? Number(item?.CREDIT)?.toFixed(2) : "0.00",
            DEBIT: item?.DEBIT ? Number(item?.DEBIT)?.toFixed(2) : "0.00",
          }));
        }
        setScrollRegisterData(updateData);
      },
      onError: async (error: any) => {
        await MessageBox({
          messageTitle: "ValidationFailed",
          message: error?.error_msg ?? "Somethingwenttowrong",
          icon: "ERROR",
        });
      },
    }
  );
  const fontFamily = useMemo(() => {
    return {
      ...GeneralAPI.getCssForFont(""),
      fontSize: "12px",
      lineHeight: "1.30",
    };
  }, [headingDtl, scrollRegisterData]);

  const ReportHeaderView = memo(
    ({ headingDtl, rowData, classes, enteredDate }: ReportHeaderProps) => {
      const reportImageSrc = useMemo(() => {
        if (!headingDtl?.RPT_IMG) return null;
        return `data:image/png;base64,${headingDtl?.RPT_IMG}`;
      }, [headingDtl?.RPT_IMG]);

      const formattedDate =
        enteredDate && isValid(enteredDate)
          ? format(enteredDate, "dd/MM/yyyy EEEE")
          : "";

      return (
        <Box sx={{ paddingBottom: 1 }}>
          <Box
            sx={{
              display: "flex",
              width: "100%",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            {reportImageSrc && (
              <Box
                component="img"
                src={reportImageSrc}
                alt="Report Image"
                sx={{ width: "6%" }}
              />
            )}

            <Box
              sx={{
                width: "45%",
                display: "flex",
                flexDirection: "column",
                paddingLeft: "5px",
              }}
            >
              <Typography className={classes?.typoStyle}>
                {headingDtl?.LINE1}
              </Typography>
              <Typography className={classes?.typoStyle}>
                {headingDtl?.LINE2}
              </Typography>

              <Divider sx={{ border: "1px dashed black" }} />

              <pre
                className={classes?.typoStyle}
                style={{ textAlign: "right", margin: 0 }}
              >
                {headingDtl?.LINE3_P2}
              </pre>
            </Box>
            <Box
              sx={{
                width: "49%",
              }}
            />
          </Box>

          <pre className={classes?.typoStyle} style={{ margin: 0 }}>
            {t("transactionDetail", {
              scrollNo: rowData?.SCROLL1 ?? "",
              date: formattedDate ?? "",
              interpolation: { escapeValue: false },
            })}
          </pre>
        </Box>
      );
    }
  );
  const rowContent = useMemo(() => createRowContent(columns), []);

  const handlePrintPage = useReactToPrint({
    content: () => printRef.current,
    pageStyle: `
      @font-face {
        font-family: 'CIDFont_F1';
        src: url('/extracted-0-CIDFont_F1.ttf') format('truetype');
        font-weight: normal;
        font-style: normal;
        font-display: swap;
      }
     
      @media print {
        body { margin: 0; background: white; }
        @page {
          // size: A4 ;
          margin: 20px 20px 50px 20px;
          @bottom-left {
          content: "Page " counter(page) " of " counter(pages);
          font-size: 12px;
          font-weight: bold;
        }
      }
      }
    `,
    onBeforeGetContent: async () => {
      const font = new FontFace(
        "CIDFont_F1",
        "url(/extracted-0-CIDFont_F1.ttf)"
      );
      await font.load();
      document.fonts.add(font);
      setExportAction("print");
      return new Promise((resolve) => {
        promiseResolveRef.current = resolve;
        setTimeout(() => {
          setIsPrinting(true);
        }, 100);
      });
    },
    onAfterPrint: () => {
      promiseResolveRef.current = null;
      setIsPrinting(false);
      setExportAction("");
    },
  });

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getDailyScrollRegisterDtl", rowData?.index]);
      queryClient.removeQueries(["getHeaderDTL", rowData?.index]);
    };
  }, []);

  return (
    <>
      <Dialog
        open={openReport}
        onKeyUp={(event) => {
          if (event.key === "Escape") handleClose();
        }}
        PaperProps={{
          style: {
            width: "100%",
            overflow: "auto",
          },
        }}
        maxWidth="xl"
      >
        {isLoading ||
        isFetching ||
        ScrollRegisterDtlisFetching ||
        ScrollRegisterDtlisLoading ? (
          <LoaderPaperComponent />
        ) : (
          <Box
            sx={{
              margin: "20px",
              overflow: "auto",
            }}
          >
            <Box>
              <Paper style={{ width: "100%" }}>
                <ReportHeaderView
                  headingDtl={headingDtl}
                  rowData={rowData}
                  classes={classes}
                  enteredDate={enteredDate}
                />
                <TableVirtuoso
                  data={scrollRegisterData ?? []}
                  components={VirtuosoTableComponents}
                  fixedHeaderContent={() => <FixedHeaderContent />}
                  fixedFooterContent={() => (
                    <FixedFooterContent
                      footerTotals={footerTotals}
                      rowData={rowData}
                    />
                  )}
                  itemContent={rowContent}
                  style={{
                    height: "60vh",
                  }}
                />
              </Paper>
            </Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingTop: "20px",
              }}
            >
              <Box>
                <div style={fontFamily}>{headingDtl?.SUMMARY_USER_NAME}</div>
                <div style={fontFamily}>{headingDtl?.SUMMARY_REMARK}</div>
              </Box>

              <Box sx={{ display: "flex", gap: 1 }}>
                <GradientButton
                  onClick={() => setIsExport(true)}
                  shortcut="alt"
                  eventKey="x"
                >
                  {t("Export")}
                </GradientButton>
                <GradientButton
                  onClick={handlePrintPage}
                  disabled={!!exportAction}
                  endIcon={
                    exportAction === "print" ? (
                      <CircularProgress size={20} />
                    ) : null
                  }
                  shortcut="alt"
                  eventKey="p"
                >
                  {t("Print")}
                </GradientButton>

                <GradientButton
                  onClick={handleClose}
                  shortcut="alt"
                  eventKey="c"
                >
                  {t("Close")}
                </GradientButton>
              </Box>
            </Box>
          </Box>
        )}
      </Dialog>
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          visibility: "hidden",
          height: 0,
          overflow: "hidden",
        }}
      >
        <Box ref={printRef}>
          {isPrinting && (
            <PrintableTable
              ref={printRef}
              data={scrollRegisterData ?? []}
              totalCredit={totalCredit}
              totalDebit={totalDebit}
              rowData={rowData}
              headingDtl={headingDtl}
              debitCount={debitCount}
              creditCount={creditCount}
              difference={Number(totalCredit) - Number(totalDebit)}
            />
          )}
        </Box>
      </Box>
      {isExport && (
        <ReportExportScreen
          columns={scrollRegisterGridMetaData ?? []}
          title={`Scroll_Register_Report_${rowData?.SCROLL1 ?? ""}`}
          rows={(scrollRegisterData ?? [])?.map((data) => ({
            values: {
              ...data,
              AC_HOLDER_DISP: `${data?.AC_HOLDER_DISP ?? ""} \n${
                data?.REMARKS ?? ""
              }`,
            },
          }))}
          onClose={() => {
            setIsExport(false);
          }}
          enablePdfPrint={true}
        />
      )}
    </>
  );
};

export default ScrollRegisterReport;
