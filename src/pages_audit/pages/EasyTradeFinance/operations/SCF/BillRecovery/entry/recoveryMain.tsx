import { useLocation, useNavigate } from "react-router-dom";
import { forwardRef, useContext } from "react";
import { AuthContext } from "pages_audit/auth";

import {
  InitialValuesType,
  usePopupContext,
  GradientButton,
  SubmitFnType,
  extractMetaData,
  FormWrapper,
  MetaDataType,
  utilFunction,
} from "@acuteinfo/common-base";
import { _isVisible } from "ag-grid-community";
import { t } from "i18next";
import { recoveryMainForm } from "./metadata/metadataForm";
import { SCFRecoveryContext } from "../context/SCFBillRecovery";
import { AppBar, Toolbar, Typography } from "@mui/material";

const RecoveryMainForm = forwardRef<any, any>(
  (
    { defaultView, flag, confirm, reject, docSubType, functionID, onRTGSClick },
    ref
  ) => {
    const { authState } = useContext(AuthContext);
    const { MessageBox } = usePopupContext();
    const { state: rows } = useLocation();
    const navigate = useNavigate();
    const {
      recoveryState,
      setPartRecovery,
      setBillAmt,
      setisVoucherDtl,
      resetAllData,
    } = useContext(SCFRecoveryContext);

    const onClose = () => {
      resetAllData();
      navigate("../");
    };

    const name = utilFunction.getDynamicLabel(
      useLocation().pathname,
      authState?.menulistdata,
      true
    );

    const makerChecker =
      defaultView === "view"
        ? t("EnteredBy") +
          ": " +
          (rows?.ENTERED_BY ?? "") +
          (rows?.VERIFIED_BY
            ? "     " + t("VerifiedBy") + ": " + rows.VERIFIED_BY
            : "") +
          (rows?.CONFIRM_STATUS
            ? "     " + t("ConfirmStatus") + ": " + rows.CONFIRM_STATUS
            : "")
        : "";

    const onSubmitHandler: SubmitFnType = async (
      data: any,
      displayData,
      endSubmit,
      setFieldError,
      actionFlag,
      hasError
    ) => {
      endSubmit(true);
      if (hasError) {
        return false;
      }
    };

    const currentRecovery = recoveryState;
    const confirmed = rows?.CONFIRMED;

    return (
      <>
        <div style={{ padding: "10px 10px" }}>
          <AppBar
            position="static"
            // className="PRINT_DTL"
            sx={{
              background: "var(--theme-color5)",
              // make AppBar full width and remove extra margins so it aligns with the form
              width: "auto",
              margin: "0",
              marginBottom: "0px",
              // round only top corners so the form can round the bottom corners
              borderRadius: "8px 8px 0 0",
              overflow: "hidden",
            }}
          >
            <Toolbar
              sx={{
                paddingLeft: "8px",
                paddingRight: "8px",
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
                {name}
              </Typography>
              <Typography
                component="div"
                style={{ flexGrow: 1 }}
                sx={{
                  color: "var(--theme-color2)",
                  fontSize: "small",
                  fontFamily: "Roboto, Helvetica, Arial, sans-serif",
                  fontWeight: 500,
                  lineHeight: "1.6px",
                  letterSpacing: "0.0075em",
                  textAlign: "right",
                  pl: 1,
                  right: "36%",
                  position: "absolute",
                }}
              >
                {makerChecker}
              </Typography>
              <>
                {flag === "confMode" ? (
                  <>
                    <GradientButton
                      onClick={confirm}
                      disabled={
                        String(confirmed) === "Y" || !currentRecovery.isLastStep
                      }
                    >
                      {t("Confirm")}
                    </GradientButton>
                    <GradientButton onClick={reject}>
                      {t("Reject")}
                    </GradientButton>
                    <GradientButton
                      onClick={() => {
                        if (onRTGSClick) onRTGSClick();
                      }}
                    >
                      {t("RTGS")}
                    </GradientButton>
                  </>
                ) : null}
                <GradientButton
                  onClick={() => {
                    onClose();
                  }}
                >
                  {t("Close")}
                </GradientButton>
              </>
            </Toolbar>
          </AppBar>
        </div>
        <FormWrapper
          key={"RecoveryMainForm" + recoveryMainForm}
          metaData={
            extractMetaData(recoveryMainForm, defaultView) as MetaDataType
          }
          displayMode={defaultView}
          onSubmitHandler={onSubmitHandler}
          setDataOnFieldChange={(action, data) => {
            setPartRecovery(data);
          }}
          formState={{
            MessageBox: MessageBox,
            authState: authState?.role,
            formMode: defaultView,
            flag: flag,
            setBillAmt,
            setPartRecovery,
            setisVoucherDtl,
            recoveryState,
          }}
          hideHeader={true}
          initialValues={
            defaultView === "view"
              ? { ...rows }
              : ({
                  TRAN_CD: rows?.TRAN_CD ?? "",
                  CUSTOMER_ID: rows?.CUSTOMER_ID ?? "",
                  REMITTANCE_CCY: rows?.REMITTANCE_CCY ?? "",
                  TRAN_DT: rows?.TRAN_DT ?? authState?.workingDate,
                  REF_NO: rows?.REF_NO ?? "",
                  CUST_NM: rows?.CUST_NM ?? "",
                  R_AMOUNT: rows?.BILL_AMT ?? "",
                  DISCOUNT_AMT: rows?.DISBURSED_AMT ?? "",
                  PENDING_AMT: rows?.RE_PENDING ?? "",
                  LAN_NO: rows?.LAN_NO ?? "",
                  BRANCH_CD: rows?.BRANCH_CD ?? "",
                  ACCT_TYPE: rows?.ACCT_TYPE ?? "",
                  ACCT_CD: rows?.ACCT_CD ?? "",
                  FUNCTION_TYPE: functionID ?? "",
                } as InitialValuesType)
          }
          formStyle={{
            background: "white",
            padding: "10px 10px 10px 10px",
            border: "1px solid var(--theme-color4)",
            borderRadius: "0 0 8px 8px",
            boxShadow:
              "0px 2px 1px -1px rgba(0,0,0,0.2), 0px 1px 1px 0px rgba(0,0,0,0.14), 0px 1px 3px 0px rgba(0,0,0,0.12)",
            marginTop: "-20px",
          }}
          ref={ref}
        ></FormWrapper>
      </>
    );
  }
);
export default RecoveryMainForm;
