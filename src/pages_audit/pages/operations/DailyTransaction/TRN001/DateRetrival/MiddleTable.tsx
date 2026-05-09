import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
} from "@mui/material";

const cellStyle = {
  padding: "0 !important",
  borderBottom: "none !important",
};

const numericValue = (val: any) => (val ? parseFloat(val).toFixed(2) : "");

const ConditionalCell = ({ condition, label, value }: any) => (
  <>
    <TableCell align="right" sx={{ width: "16.74%", ...cellStyle }}>
      <pre>{condition ? label : ""}</pre>
    </TableCell>
    <TableCell align="right" sx={{ width: "16.60%", ...cellStyle }}>
      <pre>{condition ? value : ""}</pre>
    </TableCell>
  </>
);

const EmptyCells = ({ count }: { count: number }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <TableCell key={i} align="right" sx={{ width: "16.66%", ...cellStyle }} />
    ))}
  </>
);

const MiddleTable = ({ reportDetail, acctInfo }: any) => {
  const parentType = acctInfo?.PARENT_TYPE?.trim();
  const isSB = parentType === "SB";

  return (
    <TableContainer>
      <Table sx={{ minWidth: 300, width: 650 }} aria-label="simple table">
        <TableBody>
          {/* Row 1 */}
          <TableRow sx={cellStyle}>
            <TableCell align="right" sx={{ width: "25%", ...cellStyle }}>
              <pre>Account No.:</pre>
            </TableCell>
            <TableCell
              align="left"
              colSpan={5}
              sx={{ width: "75%", ...cellStyle }}
            >
              <pre>{reportDetail?.ACCT_CD || ""}</pre>
            </TableCell>
          </TableRow>

          {/* Row 2 */}
          <TableRow sx={cellStyle}>
            <TableCell align="right" sx={{ width: "16.74%", ...cellStyle }}>
              <pre>{isSB ? "Balance:" : "OutStanding:"}</pre>
            </TableCell>
            <TableCell align="right" sx={{ width: "16.60%", ...cellStyle }}>
              <pre>{numericValue(reportDetail?.TRAN_BAL)}</pre>
            </TableCell>

            <ConditionalCell
              condition={reportDetail?.LIMIT_AMT_VISIBLE === "Y"}
              label="Limit Amount:"
              value={numericValue(reportDetail?.LIMIT_AMOUNT)}
            />

            <EmptyCells count={2} />
          </TableRow>

          {/* Row 3 */}
          <TableRow sx={cellStyle}>
            <TableCell align="right" sx={{ width: "16.74%", ...cellStyle }}>
              <pre>Provision Balance:</pre>
            </TableCell>
            <TableCell align="right" sx={{ width: "16.60%", ...cellStyle }}>
              <pre>{numericValue(reportDetail?.PROVISIONAL_BAL)}</pre>
            </TableCell>

            <ConditionalCell
              condition={reportDetail?.DP_VISIBLE === "Y"}
              label="Drawing Power:"
              value={numericValue(reportDetail?.DRAWING_POWER)}
            />

            <EmptyCells count={2} />
          </TableRow>

          {/* Row 4 */}
          <TableRow sx={cellStyle}>
            <TableCell align="right" sx={{ width: "16.74%", ...cellStyle }}>
              <pre>Charge Balance:</pre>
            </TableCell>
            <TableCell align="right" sx={{ width: "16.60%", ...cellStyle }}>
              <pre>{numericValue(reportDetail?.CHARGE_BAL)}</pre>
            </TableCell>

            <ConditionalCell
              condition={reportDetail?.NPA_CD_VISIBLE === "Y"}
              label="NPA Code:"
              value={reportDetail?.NPA_CD || ""}
            />

            <ConditionalCell
              condition={reportDetail?.HOLD_AMT_VISIBLE === "Y"}
              label="Hold Amount:"
              value={numericValue(reportDetail?.HOLD_AMT)}
            />
          </TableRow>
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default MiddleTable;
