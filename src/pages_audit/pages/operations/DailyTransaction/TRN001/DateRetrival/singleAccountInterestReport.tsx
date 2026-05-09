import {
  ClearCacheProvider,
  GradientButton,
  LoaderPaperComponent,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import {
  Dialog,
  DialogActions,
  Divider,
  Theme,
  Typography,
} from "@mui/material";
import { createStyles, makeStyles } from "@mui/styles";
import { Box } from "@mui/system";
import { enqueueSnackbar } from "notistack";
import { useMutation } from "react-query";
import { Fragment } from "react/jsx-runtime";
import * as API from "./api";
import { useContext, useEffect, useRef } from "react";
import { AuthContext } from "pages_audit/auth";
import { useReactToPrint } from "react-to-print";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { getdocCD } from "components/utilFunction/function";
import MiddleTable from "./MiddleTable";
import InterestDetailsTable from "./InterestDetailsTable";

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

const SingleAccountInterestCustom = ({
  closeDialog,
  open,
  date,
  reportHeading,
  reportDetail,
  acctInfo,
  isLoader,
}) => {
  const classes = useStyles();
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const printRef = useRef<any>(null);
  const divRef = useRef<any>(null);
  const { t } = useTranslation();
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const scopeId = "InterestReport";
  const scopeProps = scopeId ? { "data-scope-id": scopeId } : {};
  const applyAccountInt = useMutation(API.applyAccountInt, {
    onSuccess: async (data: any, variables: any) => {
      for (let i = 0; i < data?.length; i++) {
        if (data?.[i]?.O_STATUS === "999") {
          await MessageBox({
            messageTitle: data?.[i]?.O_MSG_TITLE ?? "ValidationFailed",
            message: data?.[i]?.O_MESSAGE ?? "",
            icon: "ERROR",
          });
        } else if (data?.[i]?.O_STATUS === "99") {
          const btnName = await MessageBox({
            messageTitle: data?.[i]?.O_MSG_TITLE ?? "Confirmation",
            message: data?.[i]?.O_MESSAGE ?? "",
            buttonNames: ["Yes", "No"],
            loadingBtnName: ["Yes"],
            icon: "CONFIRM",
          });
          if (btnName === "No") {
            const btnName = await MessageBox({
              messageTitle: "Failed",
              message: "InterestAppliedRevertBackFailed",
              buttonNames: ["Ok"],
            });
            if (btnName === "Ok") {
              break;
            }
          }
          if (btnName === "Yes") {
            await new Promise<void>((resolve) => {
              revertAccountInt.mutate(
                {
                  COMP_CD: authState?.companyID ?? "",
                  BRANCH_CD: acctInfo?.BRANCH_CD ?? "",
                  SCROLL_NO: data?.[i]?.SCROLL_NO ?? "",
                  PAID: data?.[i]?.PAID ?? "",
                },
                {
                  onSuccess: async (data: any, variables: any) => {
                    for (let i = 0; i < data?.length; i++) {
                      if (data?.[i]?.O_STATUS === "999") {
                        await MessageBox({
                          messageTitle:
                            data?.[i]?.O_MSG_TITLE ?? "ValidationFailed",
                          message: data?.[i]?.O_MESSAGE ?? "",
                          icon: "ERROR",
                        });
                      } else if (data?.[i]?.O_STATUS === "99") {
                        await MessageBox({
                          messageTitle:
                            data?.[i]?.O_MSG_TITLE ?? "Confirmation",
                          message: data?.[i]?.O_MESSAGE ?? "",
                          buttonNames: ["Yes", "No"],
                          icon: "CONFIRM",
                        });
                      } else if (data?.[i]?.O_STATUS === "9") {
                        await MessageBox({
                          messageTitle: data?.[i]?.O_MSG_TITLE ?? "Alert",
                          message: data?.[i]?.O_MESSAGE ?? "",
                          icon: "WARNING",
                        });
                      } else if (data?.[i]?.O_STATUS === "0") {
                      }
                    }
                    resolve();
                  },
                  onError: async (error: any, variables: any) => {
                    await MessageBox({
                      messageTitle: "Alert.",
                      message: error?.error_msg ?? "Error",
                      icon: "ERROR",
                    });
                    CloseMessageBox();
                    resolve();
                  },
                }
              );
            });
          }
        } else if (data?.[i]?.O_STATUS === "9") {
          await MessageBox({
            messageTitle: data?.[i]?.O_MSG_TITLE ?? "Alert",
            message: data?.[i]?.O_MESSAGE ?? "",
            icon: "WARNING",
          });
        } else if (data?.[i]?.O_STATUS === "0") {
          await MessageBox({
            messageTitle: "Success",
            message: "InterestAppliedRevertBack",
            icon: "SUCCESS",
          });
          closeDialog();
        }
      }
    },
    onError: (error: any, variables: any) => {
      enqueueSnackbar(error?.error_msg, {
        variant: "error",
      });
      CloseMessageBox();
    },
  });

  const revertAccountInt = useMutation(API.revertAccountInt);
  const handleApplyRevertInt = async () => {
    const btnName = await MessageBox({
      message: "AreyousuretoApplyInterest",
      messageTitle: "Confirmation",
      buttonNames: ["Yes", "No"],
      loadingBtnName: ["Yes"],
      icon: "CONFIRM",
    });
    if (btnName === "Yes") {
      applyAccountInt.mutate({
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: acctInfo?.BRANCH_CD ?? "",
        ACCT_TYPE: acctInfo?.ACCT_TYPE ?? "",
        ACCT_CD: acctInfo?.ACCT_CD ?? "",
        FROM_DT: date?.FROM_DT ?? "",
        TO_DT: date?.TO_DT ?? "",
        NPA_CD: reportDetail?.NPA_CD_PARENT ?? "00",
        SCREEN_REF: docCD ?? "",
      });
    }
  };

  const handlePrintPage = useReactToPrint({
    content: () => printRef.current,
  });
  useEffect(() => {
    let timer;
    timer = setTimeout(() => {
      if (divRef.current) {
        divRef.current.focus();
      }
    }, 50);
    return () => {
      clearTimeout(timer);
    };
  }, []);

  return (
    <Fragment>
      <Dialog
        open={open}
        className="Report"
        fullWidth
        PaperProps={{
          style: {
            width: "100%",
          },
        }}
        maxWidth="md"
        onKeyUp={(event) => {
          if (event.key === "Escape") {
            closeDialog();
          }
        }}
      >
        {isLoader ? (
          <LoaderPaperComponent />
        ) : (
          <Box
            ref={printRef}
            sx={{
              margin: "20px",
              overflow: "auto",

              "@media print": {
                width: "200mm",
                margin: "5px auto",
                pageBreakBefore: "always",
                overflow: "hidden",
                pageBreakInside: "auto",
              },
            }}
          >
            {/* Display header */}
            <Box
              sx={{
                display: "flex",
                width: "100%",
                justifyContent: "space-between",
                verticalAlign: "middle",
                alignItems: "center",
              }}
            >
              {reportHeading?.RPT_IMG ? (
                <Box
                  sx={{
                    width: "10%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "left",
                  }}
                >
                  <img
                    src={URL.createObjectURL(
                      utilFunction?.base64toBlob(reportHeading.RPT_IMG)
                    )}
                    style={{
                      objectFit: "contain",
                      maxWidth: "100%",
                      maxHeight: "100%",
                    }}
                  />
                </Box>
              ) : null}
              <Box
                sx={{
                  width: "90%",
                  display: "flex",
                  justifyContent: "center",
                  flexDirection: "column",
                  paddingLeft: "5px",
                }}
              >
                <Typography className={classes?.typoStyle}>
                  {reportHeading?.LINE1 ?? ""}
                </Typography>
                <Typography className={classes?.typoStyle}>
                  {reportHeading?.LINE2 ?? ""}
                </Typography>
                <Divider sx={{ border: "1px dashed black" }} />
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <pre className={classes?.typoStyle}>
                    {reportHeading?.LINE3_P1 ?? ""}
                  </pre>
                  <pre className={classes?.typoStyle}>
                    {reportHeading?.LINE3_P2 ?? ""}
                  </pre>
                </Box>
              </Box>
            </Box>
            <pre className={classes?.typoStyle}>
              {reportDetail?.RPT_HEADING ?? ""}
            </pre>

            {/* Display middle section */}
            <Box>
              <MiddleTable reportDetail={reportDetail} acctInfo={acctInfo} />
            </Box>

            {/* Display Interest details in table */}
            <Box>
              <InterestDetailsTable
                reportDetail={reportDetail}
                acctInfo={acctInfo}
                classes={classes}
              />
            </Box>
            <Box display="flex" justifyContent="space-between">
              <pre>{reportDetail?.INT_REMARKS}</pre>
              <Box>
                <pre style={{ textAlign: "right" }}>
                  Total with Interest:{" "}
                  <span style={{ fontWeight: "bold" }}>
                    {parseFloat(
                      Number(reportDetail?.TRAN_BAL || 0) +
                        Number(reportDetail?.PROVISIONAL_BAL || 0) +
                        Number(reportDetail?.CHARGE_BAL || 0) +
                        (acctInfo?.PARENT_TYPE?.trim() === "SB"
                          ? reportDetail?.INT_ROWS?.reduce(
                              (sum, row) => sum + (Number(row?.TOT_INT) || 0),
                              0
                            ) || 0
                          : -1 *
                              reportDetail?.INT_ROWS?.reduce(
                                (sum, row) => sum + (Number(row?.TOT_INT) || 0),
                                0
                              ) || 0)
                    ).toFixed(2)}
                  </span>
                </pre>
                {reportDetail?.HOLD_AMT_VISIBLE === "Y" && (
                  <pre style={{ textAlign: "right" }}>
                    Total with interest and Hold amount:
                    <span style={{ fontWeight: "bold" }}>
                      {parseFloat(
                        (reportDetail?.INT_ROWS?.reduce(
                          (sum, row) => sum + (Number(row?.TOT_INT) || 0),
                          0
                        ) ||
                          0 - reportDetail?.HOLD_AMT) ??
                          0
                      ).toFixed(2)}
                    </span>
                  </pre>
                )}
              </Box>
            </Box>
          </Box>
        )}
        <DialogActions>
          <div
            ref={divRef}
            tabIndex={0}
            onKeyDown={(e) => utilFunction.handleEnterToFocus(e, scopeId)}
            {...scopeProps}
          >
            {isLoader ? (
              <GradientButton
                onClick={() => {
                  closeDialog();
                }}
                shortcut="alt"
                eventKey="c"
              >
                {t("Close")}
              </GradientButton>
            ) : (
              <>
                <GradientButton
                  onClick={() => {
                    if (reportDetail?.REVERT_BUTTON !== "Y") {
                      handlePrintPage();
                    }
                  }}
                  disabled={reportDetail?.REVERT_BUTTON === "Y"}
                  shortcut="alt"
                  eventKey="p"
                >
                  {t("Print")}
                </GradientButton>

                {reportDetail?.REVERT_BUTTON === "Y" ? (
                  <GradientButton
                    onClick={handleApplyRevertInt}
                    color={"primary"}
                    shortcut="alt"
                    eventKey="r"
                  >
                    {t("Revert")}
                  </GradientButton>
                ) : (
                  <GradientButton
                    onClick={handleApplyRevertInt}
                    color={"primary"}
                    shortcut="alt"
                    eventKey="a"
                  >
                    {t("Apply")}
                  </GradientButton>
                )}
                <GradientButton
                  onClick={() => {
                    closeDialog();
                  }}
                  shortcut="alt"
                  eventKey="c"
                >
                  {t("Close")}
                </GradientButton>
              </>
            )}
          </div>
        </DialogActions>
      </Dialog>
    </Fragment>
  );
};

type SingleAccountInterestCustomProps = {
  closeDialog?: any;
  open?: any;
  reqData?: any;
  date?: any;
  reportHeading?: any;
  reportDetail?: any;
  acctInfo?: any;
  isLoader?: any;
};
export const SingleAccountInterestReport: React.FC<
  SingleAccountInterestCustomProps
> = ({
  closeDialog,
  open,
  date,
  reportHeading,
  reportDetail,
  acctInfo,
  isLoader,
}) => {
  return (
    <ClearCacheProvider>
      <SingleAccountInterestCustom
        closeDialog={closeDialog}
        open={open}
        date={date}
        reportHeading={reportHeading}
        reportDetail={reportDetail}
        acctInfo={acctInfo}
        isLoader={isLoader}
      />
    </ClearCacheProvider>
  );
};
