import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

const CommonTableCell = ({
  align = "right",
  width,
  border = false,
  bold = false,
  children,
}: any) => (
  <TableCell
    align={align}
    sx={{
      width,
      padding: "0 !important",
      borderBottom: border ? "1px dashed black" : "none",
      fontWeight: bold ? "bold" : "normal",
    }}
  >
    <pre>{children}</pre>
  </TableCell>
);

const formatValue = (val: any) => (val ? parseFloat(val).toFixed(2) : "0.00");

const sumValues = (rows: any[], key: string) =>
  rows?.reduce((sum, row) => sum + (Number(row?.[key]) || 0), 0);

const InterestDetailsTable = ({
  reportDetail = {},
  classes = {},
  acctInfo = {},
}: any) => {
  const isSB = acctInfo?.PARENT_TYPE?.trim() === "SB";
  const rows = reportDetail?.INT_ROWS || [];

  /** Dynamic Column Configuration */
  const columns = [
    { key: "index", label: "", show: true, width: "5%" },
    {
      key: "CT_INT",
      label: reportDetail?.CR_INT_LABEL,
      show: !!reportDetail?.CR_INT_LABEL,
      width: "17%",
    },
    { key: "A_INT", label: "Ag Clg Int Amt", show: !isSB, width: "17%" },
    { key: "P_INT", label: "Penal Int Amt", show: !isSB, width: "17%" },
    { key: "N_INT", label: "Interest Amt", show: true, width: "15%" },
    { key: "INT_RATE", label: "Int Rate", show: true, width: "10%" },
    { key: "TOT_INT", label: "Total Int Amt", show: true, width: "19%" },
  ].filter((col) => col.show);

  return (
    <TableContainer>
      <Table aria-label="interest details table">
        {/* Table Header */}
        <TableHead>
          <TableRow>
            {columns.map((col, idx) => (
              <CommonTableCell key={idx} width={col.width} border align="right">
                <pre className={classes?.typoStyle}>{col.label || ""}</pre>
              </CommonTableCell>
            ))}
          </TableRow>
        </TableHead>

        {/* Table Body */}
        <TableBody>
          {rows.map((row: any, rowIndex: number) => (
            <TableRow key={rowIndex}>
              {columns.map((col, colIndex) => (
                <CommonTableCell key={colIndex} align="right">
                  {col.key === "index" ? "" : formatValue(row[col.key])}
                </CommonTableCell>
              ))}
            </TableRow>
          ))}

          {/* Total Row */}
          <TableRow
            sx={{
              borderTop: "1px dashed black !important",
              borderBottom: "1px dashed black !important",
            }}
          >
            {columns.map((col, idx) => (
              <CommonTableCell key={idx} bold align="right">
                {col.key === "index"
                  ? "Total:"
                  : formatValue(sumValues(rows, col.key))}
              </CommonTableCell>
            ))}
          </TableRow>
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default InterestDetailsTable;
