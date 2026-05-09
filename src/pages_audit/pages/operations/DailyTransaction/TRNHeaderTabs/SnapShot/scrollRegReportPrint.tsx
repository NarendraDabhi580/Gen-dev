import {
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Theme,
  Typography,
} from "@mui/material";
import { createStyles, makeStyles } from "@mui/styles";
import { Box } from "@mui/system";
import { format, isValid, parse } from "date-fns";
import { t } from "i18next";
import { forwardRef, useMemo } from "react";
import { GeneralAPI } from "registry/fns/functions";

const cellStyle = {
  padding: "5px 5px !important",
  borderBottom: "none !important",
  verticalAlign: "top",
};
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
const PrintableTable = forwardRef<HTMLDivElement, any>(
  (
    {
      data,
      totalCredit,
      totalDebit,
      rowData,
      headingDtl,
      debitCount,
      creditCount,
      difference,
    },
    ref
  ) => {
    const classes = useStyles();
    const fontFamily = useMemo(() => {
      return GeneralAPI.getCssForFont("");
    }, [data]);

    const enteredDate = useMemo(
      () =>
        rowData?.TRN_DATE
          ? parse(rowData?.TRN_DATE, "yyyy-MM-dd HH:mm:ss", new Date())
          : "",
      [rowData?.TRN_DATE]
    );

    const reportImageSrc = useMemo(() => {
      if (!headingDtl?.RPT_IMG) return null;
      return `data:image/png;base64,${headingDtl.RPT_IMG}`;
    }, [headingDtl?.RPT_IMG]);

    const formattedDate = useMemo(
      () =>
        enteredDate && isValid(enteredDate)
          ? format(enteredDate, "dd/MM/yyyy EEEE")
          : "",
      [enteredDate]
    );

    const renderReportHeader = () => {
      return (
        <TableRow>
          <TableCell colSpan={9} sx={{ padding: "0 !important" }}>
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

                <div
                  className={classes?.typoStyle}
                  style={{
                    ...fontFamily,
                    textAlign: "right",
                  }}
                >
                  {headingDtl?.LINE3_P2}
                </div>
              </Box>
              <Box
                sx={{
                  width: "49%",
                }}
              />
            </Box>

            <div className={classes?.typoStyle} style={fontFamily}>
              {t("transactionDetail", {
                scrollNo: rowData?.SCROLL1,
                date: formattedDate,
                interpolation: { escapeValue: false },
              })}
            </div>
          </TableCell>
        </TableRow>
      );
    };
    const renderTableHeader = () => (
      <TableHead>
        {renderReportHeader()}
        <TableRow>
          {[
            ["AcHolder", "Narration", "left"],
            ["chqNo", "", "right"],
            ["Credit", "", "right"],
            ["Debit", "", "right"],
            ["VNo", "", "right"],
            ["TrBranch", "", "left"],
            ["EntryDate", "", "center"],
            ["Maker", "", "left"],
            ["CheckerDetails", "", "left"],
          ].map(([label1, label2, align]: any, idx) => (
            <TableCell
              key={idx}
              align={align}
              sx={{
                padding: "5px 5px !important",
                borderBottom: "1px dashed black",
              }}
            >
              <div className={classes?.typoStyle} style={fontFamily}>
                {t(label1)}
              </div>
              {label2 && (
                <div className={classes?.typoStyle} style={fontFamily}>
                  {t(label2)}
                </div>
              )}
            </TableCell>
          ))}
        </TableRow>
      </TableHead>
    );
    const CHUNK_SIZE = 200;

    const chunks = useMemo(() => {
      const result: any[] = [];
      if (Array.isArray(data)) {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
          result.push(data.slice(i, i + CHUNK_SIZE));
        }
      }
      return result;
    }, [data]);

    return (
      <>
        <Box ref={ref}>
          {chunks &&
            chunks?.map((chunk: any, idx: any) => {
              return (
                <Box
                  key={idx}
                  sx={{
                    margin: "20px",
                    overflow: "auto",

                    "@media print": {
                      margin: "5px",
                      pageBreakBefore: "always",
                      overflow: "hidden",
                      pageBreakInside: "auto",
                    },
                  }}
                >
                  {/* Display Interest details in table */}
                  <Box>
                    <TableContainer>
                      <Table aria-label="simple table">
                        {renderTableHeader()}
                        <TableBody>
                          {chunk?.map((row: any) => (
                            <TableRow
                              key={row?.name}
                              sx={{
                                "&:last-child td, &:last-child th": {
                                  border: 0,
                                  padding: "5px 5px !important",
                                },
                              }}
                            >
                              <TableCell align="left" sx={cellStyle}>
                                <div style={fontFamily}>
                                  {row?.AC_HOLDER_DISP}
                                </div>
                                <div style={fontFamily}>{row?.REMARKS}</div>
                              </TableCell>

                              <TableCell align="right" sx={cellStyle}>
                                <div style={fontFamily}>{row?.CHEQUE_NO}</div>
                              </TableCell>
                              <TableCell align="right" sx={cellStyle}>
                                <div style={fontFamily}>{row?.CREDIT}</div>
                              </TableCell>
                              <TableCell align="right" sx={cellStyle}>
                                <div style={fontFamily}>{row?.DEBIT}</div>
                              </TableCell>
                              <TableCell align="right" sx={cellStyle}>
                                <div style={fontFamily}>{row?.REF_TRAN_CD}</div>
                              </TableCell>
                              <TableCell align="left" sx={cellStyle}>
                                <div style={fontFamily}>
                                  {row?.ENTERED_BRANCH_CD}
                                </div>
                              </TableCell>

                              <TableCell align="center" sx={cellStyle}>
                                <div style={fontFamily}>
                                  {row?.ENTERED_DATE}
                                </div>
                              </TableCell>
                              <TableCell align="left" sx={cellStyle}>
                                <div style={fontFamily}>{row?.ENTERED_BY}</div>
                              </TableCell>
                              <TableCell align="left" sx={cellStyle}>
                                <div style={fontFamily}>{row?.VERIFIED_BY}</div>
                              </TableCell>
                            </TableRow>
                          ))}

                          {/* Display Total in row */}
                          <TableRow
                            sx={{
                              borderTop: "1px dashed black !important",
                              borderBottom: "1px dashed black !important",
                            }}
                          >
                            <TableCell
                              align="right"
                              sx={{ ...cellStyle, fontWeight: "bold" }}
                            >
                              <div
                                className={classes?.typoStyle}
                                style={fontFamily}
                              >
                                {totalCredit !== totalDebit
                                  ? t("scrollNotTally", {
                                      scrollNo: rowData?.SCROLL1,
                                    })
                                  : ""}
                              </div>
                            </TableCell>
                            <TableCell
                              align="right"
                              sx={{ ...cellStyle, fontWeight: "bold" }}
                            >
                              <div
                                className={classes?.typoStyle}
                                style={fontFamily}
                              >
                                {t("scrollNo", { scrollNo: rowData?.SCROLL1 })}
                              </div>
                            </TableCell>

                            <TableCell
                              align="right"
                              sx={{ ...cellStyle, fontWeight: "bold" }}
                            >
                              <div
                                style={fontFamily}
                                className={classes?.typoStyle}
                              >
                                {`${totalCredit}`}
                              </div>
                              <div
                                style={fontFamily}
                                className={classes?.typoStyle}
                              >
                                {`${creditCount}`}
                              </div>
                            </TableCell>

                            <TableCell
                              align="right"
                              sx={{ ...cellStyle, fontWeight: "bold" }}
                            >
                              <div
                                style={fontFamily}
                                className={classes?.typoStyle}
                              >
                                {`${totalDebit}`}
                              </div>
                              <div
                                style={fontFamily}
                                className={classes?.typoStyle}
                              >
                                {`${debitCount}`}
                              </div>
                            </TableCell>

                            <TableCell
                              align="right"
                              sx={{ ...cellStyle, fontWeight: "bold" }}
                            >
                              <div
                                style={fontFamily}
                                className={classes?.typoStyle}
                              >
                                {difference !== 0
                                  ? difference.toFixed(2)
                                  : "\u00A0"}
                              </div>
                              <div
                                style={fontFamily}
                                className={classes?.typoStyle}
                              >
                                {`${creditCount + debitCount}`}
                              </div>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                  <Box>
                    <div style={fontFamily}>
                      {headingDtl?.SUMMARY_USER_NAME}
                    </div>
                    <div style={fontFamily}>{headingDtl?.SUMMARY_REMARK}</div>
                  </Box>
                </Box>
              );
            })}
        </Box>
      </>
    );
  }
);

export default PrintableTable;
