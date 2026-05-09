import {
  FormWrapper,
  GradientButton,
  MetaDataType,
  SubmitFnType,
  usePopupContext,
} from "@acuteinfo/common-base";
import { AcctStatementMetadata } from "./acctStmtMetadata";
import { useContext, useRef, useState } from "react";
import { Dialog, Grid, IconButton, Tooltip, Typography } from "@mui/material";
import { t } from "i18next";
import { getdocCD } from "components/utilFunction/function";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "pages_audit/auth";
import i18n from "components/multiLanguage/languagesConfiguration";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import AccountDetails from "pages_audit/pages/STATEMENT/accountDetails";
import {
  formatSafeDate,
  safeJSONParse,
  safeSessionRemove,
  safeSessionSet,
} from "./helper";

export const AcctStatementReport = () => {
  const [openRetrieval, setOpenRetrieval] = useState(true);
  const [reopenRetrieve, setReOpenRetrieve] = useState(false);
  const [refreshSignal, setRefreshSignal] = useState(0);
  const [openAccStmtl, setOpenAccStmt] = useState(false);
  const [hasRetrieved, setHasRetrieved] = useState(false);

  const formRef = useRef<any>(null);
  const { authState } = useContext(AuthContext);
  const { MessageBox } = usePopupContext();
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    _displayData: any,
    endSubmit,
    _setFieldError,
    _actionFlag
  ) => {
    const {
      BRANCH_CD,
      ACCT_TYPE,
      ACCT_CD,
      FROM_DATE,
      TO_DATE,
      PRINT_LESS_ACCT_DTL,
    } = data ?? {};

    const apiReq = {
      COMP_CD: authState?.companyID ?? "",
      A_BASE_BRANCH: authState?.user?.baseBranchCode ?? "",
      A_USER_NM: authState?.user?.id ?? "",
      A_GD_DATE: authState?.workingDate ?? "",
      A_USER_LEVEL: authState?.role ?? "",
      A_SCREEN_REF: docCD ?? "",
      ACCT_CD: ACCT_CD ?? "",
      ACCT_TYPE: ACCT_TYPE ?? "",
      BRANCH_CD: BRANCH_CD ?? "",
      FULL_ACCT_NO: "",
      FROM_DT: formatSafeDate(FROM_DATE),
      TO_DT: formatSafeDate(TO_DATE),
      METADATA: "STMT",
      A_LANG: i18n.resolvedLanguage,
      PRINT_LESS_ACCT_DTL,
      LST_STATEMENT_DT: formatSafeDate(FROM_DATE),
      STMT_FROM_DATE: formatSafeDate(FROM_DATE),
      WK_STMT_TO_DATE: formatSafeDate(TO_DATE),
    };

    const dataString = JSON.stringify(apiReq);
    safeSessionSet("statementOfAcc_A4", dataString);
    setRefreshSignal((prev) => prev + 1);
    const parsed = safeJSONParse(dataString);

    const hasRequired =
      parsed &&
      Boolean(parsed.ACCT_CD) &&
      Boolean(parsed.ACCT_TYPE) &&
      Boolean(parsed.BRANCH_CD);

    if (!hasRequired) {
      await MessageBox({
        messageTitle: t("ValidationFailed"),
        message:
          t("NoDataToOpenStatement") || "No valid data to open statement",
        buttonNames: ["Ok"],
        icon: "ERROR",
      });
      // cleanup and stop
      safeSessionRemove("statementOfAcc_A4");
      endSubmit(false);
      return;
    }
    setHasRetrieved(true);

    setOpenAccStmt(true);
    handleClose();

    // Clear session key shortly after so it doesn't persist as stale data
    setTimeout(() => {
      safeSessionRemove("statementOfAcc_A4");
    }, 800);

    endSubmit(true);
  };

  const handleClose = () => {
    setOpenRetrieval(false);
    setReOpenRetrieve(false);
  };

  const handleRetrieve = (data) => {
    setReOpenRetrieve(data);
  };

  return (
    <>
      {openRetrieval || reopenRetrieve ? (
        <Dialog
          open={openRetrieval || reopenRetrieve}
          PaperProps={{
            style: {
              width: "100%",
              overflow: "auto",
            },
          }}
          maxWidth="sm"
        >
          <FormWrapper
            key={"Acctstatementmetadata"}
            metaData={AcctStatementMetadata as MetaDataType}
            displayMode={""}
            onSubmitHandler={onSubmitHandler}
            initialValues={{}}
            controlsAtBottom={true}
            formStyle={{
              background: "white",
              margin: "10px 0",
            }}
            formState={{
              SCREEN_REF: docCD,
              MessageBox,
              acctDtlReqPara: {
                ACCT_CD: {
                  ACCT_TYPE: "ACCT_TYPE",
                  BRANCH_CD: "BRANCH_CD",
                  SCREEN_REF: docCD ?? "",
                },
              },
            }}
            ref={formRef}
          >
            {({ isSubmitting, handleSubmit }) => (
              <>
                <GradientButton
                  onClick={(event) => {
                    handleSubmit(event, "Save");
                  }}
                  color={"primary"}
                  disabled={isSubmitting}
                >
                  {t("Ok")}
                </GradientButton>
                <GradientButton
                  onClick={() => handleClose()}
                  color={"primary"}
                  disabled={isSubmitting}
                >
                  {t("Close")}
                </GradientButton>
              </>
            )}
          </FormWrapper>
        </Dialog>
      ) : null}

      {hasRetrieved && openAccStmtl ? (
        <AccountDetails
          screenFlag="statementOfAcc_A4"
          handleRetrieve={handleRetrieve}
          refreshSignal={refreshSignal}
        />
      ) : (
        <Grid
          container
          sx={{
            minHeight: "auto",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <Grid
            item
            sx={{
              minHeight: "100vh",
              width: "90%",
              padding: "10px 0px",
            }}
          >
            <Typography
              variant="h4"
              sx={{
                fontWeight: "bold",
                fontFamily: "Roboto, sans-serif",
                backgroundColor: "var(--theme-color3)",
                padding: "10px",
                textAlign: "center",
                marginBottom: "20px",
                color: "var(--theme-color2)",
                borderRadius: "10px",
                display: "flex",
                fontSize: "24px",
              }}
            >
              <Grid
                item
                xs={11}
                sm={11}
                md={11}
                lg={11}
                xl={11}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                {t("AccountStatement")}
              </Grid>
              <Grid
                item
                xs={1}
                sm={1}
                md={1}
                lg={1}
                xl={1}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "end",
                }}
              >
                <Tooltip
                  title="Retrieve"
                  disableFocusListener
                  disableTouchListener
                >
                  <IconButton onClick={() => handleRetrieve(true)}>
                    <ReceiptLongIcon sx={{ color: "var(--theme-color2)" }} />
                  </IconButton>
                </Tooltip>
              </Grid>
            </Typography>
          </Grid>
        </Grid>
      )}
    </>
  );
};
