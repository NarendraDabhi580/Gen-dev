import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useQuery } from "react-query";
import {
  Alert,
  GradientButton,
  LoaderPaperComponent,
  queryClient,
  ReportExportScreen,
} from "@acuteinfo/common-base";
import { getMsgDtl } from "./api";
import {
  Dialog,
  DialogContent,
  DialogActions,
  Grid,
  Typography,
  Box,
  Menu,
  MenuItem,
  ListItemIcon,
  TextField,
  Button,
} from "@mui/material";
import { useReactToPrint } from "react-to-print";
import { t } from "i18next";

import { transactionViewMetaData } from "./reportMetadata";
import { format } from "date-fns";
import { AuthContext } from "pages_audit/auth";

interface RowData {
  data: {
    UTRR: string;
    UTR: string;
    INWARD_TRN_FLAG: string;
    IO_IDENTIFIER: string;
  };
}

export const TransactionView = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const location = useLocation();
  const printRef = useRef<HTMLDivElement | null>(null);
  const [isExport, setIsExport] = useState(false);
  const { authState } = useContext(AuthContext);
  const rows = location.state as RowData[] | null;

  const { data, isLoading, isError, error } = useQuery<any, any>(
    ["getMsgDtl"],
    () =>
      getMsgDtl({
        INWARD_TRN_FLAG: rows?.[0]?.data?.INWARD_TRN_FLAG || "",
        IO_IDENTIFIER: rows?.[0]?.data?.IO_IDENTIFIER || "",
        UTR: rows?.[0]?.data?.UTR || "",
      }),
    {
      enabled: !!rows?.[0]?.data?.UTR && open,
    }
  );

  const txData = useMemo(() => {
    return data?.[0] ?? {};
  }, [data]);

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getMsgDtl"]);
    };
  }, []);
  const LabelValue = ({ label, value }: { label: string; value: any }) => (
    <Box sx={{ display: "flex", mb: 0.2, lineHeight: 1 }}>
      <Typography
        sx={{
          fontWeight: 600,
          minWidth: "130px",
          fontSize: "0.85rem",
          fontFamily: "monospace",
        }}
      >
        {label}:
      </Typography>
      <Typography sx={{ fontSize: "0.75rem", fontFamily: "monospace" }}>
        {value || ""}
      </Typography>
    </Box>
  );

  const handlePrintPage = useReactToPrint({
    content: () => printRef.current,
  });

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="md"
        PaperProps={{ sx: { p: 1 } }}
      >
        {isError && (
          <Alert
            severity="error"
            errorMsg={(error as any)?.error_msg ?? "Error"}
            color="error"
          />
        )}
        <DialogContent ref={printRef}>
          {isLoading ? (
            <LoaderPaperComponent />
          ) : (
            <Box sx={{ p: 2, color: "#000" }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  mb: 0.5,
                  px: 1,
                }}
              >
                <LabelValue label="Transaction" value={txData.TRAN_TYPE} />
                <Typography
                  sx={{
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    fontFamily: "monospace",
                  }}
                >
                  Print Date:
                  {authState?.workingDate
                    ? format(
                        new Date(authState.workingDate),
                        "dd/MM/yyyy hh:mm a"
                      )
                    : "-"}
                </Typography>
              </Box>

              <Box
                sx={{
                  border: "1px solid #333",
                  borderRadius: "8px",
                  p: 1.5,
                  position: "relative",
                }}
              >
                <Grid container spacing={0}>
                  <Grid item xs={6}>
                    <LabelValue
                      label="Received Date"
                      value={txData.ENTERED_DATE}
                    />
                    <LabelValue label="Created Date" value={txData.TRAN_DT} />
                    <LabelValue label="UTR/TRN Num." value={txData.UTR} />
                    <LabelValue label="Amount" value={txData.TRN_AMT} />
                    <LabelValue label="MUR" value={txData.MUR} />
                  </Grid>

                  <Grid item xs={6} sx={{ pl: 4 }}>
                    <LabelValue
                      label="Sub Message Type"
                      value={txData.SUB_MESSAGE_TYPE}
                    />
                    <LabelValue
                      label="Sender IFSC"
                      value={txData.SENDER_IFSC_CODE}
                    />
                    <LabelValue
                      label="Receiver IFSC"
                      value={txData.RECEIVER_IFSC_CODE}
                    />
                    <LabelValue
                      label="Direction"
                      value={
                        txData.IO_IDENTIFIER === "O" ? "Outward" : "Inward"
                      }
                    />
                    <LabelValue
                      label="Message Priority"
                      value={txData.PRIORITY}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Box
                      sx={{ borderBottom: "1px solid #333", my: 1, mx: -1.5 }}
                    />
                  </Grid>

                  <Grid item xs={6}>
                    <LabelValue
                      label="Ordering A/c"
                      value={txData.ORD_CST_ACCT_NO}
                    />
                    <LabelValue
                      label="Ord. A/c Name"
                      value={txData.ORD_CST_ACCT_NM}
                    />
                    <LabelValue
                      label="Ord. A/c Add"
                      value={txData.ORD_CST_ADD}
                    />
                    <LabelValue
                      label="Ord.A/c Con."
                      value={txData.ORD_CST_CONTACT}
                    />
                    <LabelValue label="Remarks" value={txData.REMARKS} />
                  </Grid>

                  <Grid item xs={6} sx={{ pl: 4 }}>
                    <LabelValue
                      label="Benificiary A/c"
                      value={txData.BEF_CST_ACCT_NO}
                    />
                    <LabelValue
                      label="Benif.A/c Name"
                      value={txData.BEF_CST_ACCT_NM}
                    />
                    <LabelValue
                      label="Benif.Address"
                      value={txData.BEF_CST_ADD}
                    />
                    <LabelValue
                      label="Benif.Contact"
                      value={txData.BEF_CST_CONTACT}
                    />
                    <LabelValue label="TXID" value={txData.TXID} />
                  </Grid>
                </Grid>
              </Box>

              <Box sx={{ mt: 1, borderBottom: "1px solid #333", pb: 0.5 }}>
                <Typography
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    fontFamily: "monospace",
                  }}
                >
                  Block 4 Message
                </Typography>
              </Box>
              <Typography
                component="pre"
                sx={{
                  mt: 0.5,
                  fontSize: "0.7rem",
                  fontFamily: "monospace",
                  wordBreak: "break-all",
                  whiteSpace: "pre-wrap",
                }}
              >
                {txData.BLOCK_4_MSG}
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <GradientButton
            onClick={() => setIsExport(true)}
            shortcut="alt"
            eventKey="x"
            style={{
              alignSelf: "center",
              padding: "2.5px 8px",
              height: "28px",
              width: "64px",
            }}
          >
            {t("Export")}
          </GradientButton>

          <GradientButton
            onClick={handlePrintPage}
            color={"primary"}
            endicon="Print"
            rotateIcon="scale(1.4) rotateY(360deg)"
            style={{
              alignSelf: "center",
              padding: "2.5px 8px",
              height: "28px",
              width: "64px",
            }}
          >
            {t("Print")}
          </GradientButton>
          <GradientButton variant="text" size="small" onClick={onClose}>
            {t("Close")}
          </GradientButton>
        </DialogActions>
      </Dialog>

      {isExport && (
        <ReportExportScreen
          columns={transactionViewMetaData ?? []}
          title={"Report"}
          rows={(data ?? [])?.map((data) => ({
            values: {
              ...data,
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
