import { useLocation, useNavigate } from "react-router-dom";
import { forwardRef, useContext } from "react";
import { AuthContext } from "pages_audit/auth";
import {
  currencySymbol,
  extractMetaData,
  GradientButton,
  utilFunction,
} from "@acuteinfo/common-base";
import {
  InitialValuesType,
  usePopupContext,
  SubmitFnType,
  FormWrapper,
  MetaDataType,
} from "@acuteinfo/common-base";
import { format, isValid } from "date-fns";
import { t } from "i18next";
import { PurchaseContext } from "../context/PurchaseForm";
import { AppBar, Toolbar, Typography } from "@mui/material";

const TradeMainForm = forwardRef<any, any>(
  ({ defaultView, flag, accept, reject, onRTGSClick, viewMemo }, ref) => {
    const { authState } = useContext(AuthContext);
    const { MessageBox } = usePopupContext();
    const { state: rows } = useLocation();
    const navigate = useNavigate();
    const { userState, resetAllData } = useContext(PurchaseContext);

    const name = utilFunction.getDynamicLabel(
      useLocation().pathname,
      authState?.menulistdata,
      true
    );

    const handleClose = () => {
      resetAllData();
      navigate("../");
    };

    const formMetadata = {
      form: {
        name: "tradeParaMetaData",
        label: "",
        showUserCode: true,
        resetFieldOnUnmount: false,
        validationRun: "onBlur",
        submitAction: "home",
        render: {
          ordering: "auto",
          renderType: "simple",
          gridConfig: {
            item: {
              xs: 4,
              sm: 4,
              md: 4,
              lg: 6,
              xl: 5,
            },
            container: {
              direction: "row",
              spacing: 1,
            },
          },
        },
        componentProps: {
          textField: {
            fullWidth: true,
          },
          select: {
            fullWidth: true,
          },
          datePicker: {
            fullWidth: true,
          },
          numberFormat: {
            fullWidth: true,
          },
          inputMask: {
            fullWidth: true,
          },
          datetimePicker: {
            fullWidth: true,
          },
          formbutton: {
            fullWidth: true,
          },
        },
      },
      fields: [
        {
          render: {
            componentType: "divider",
            sequence: 20,
          },
          name: "BillDetail",
          label: "Bill Details",
          DividerProps: {
            sx: { color: "var(--theme-color1)", fontWeight: "500" },
          },
          GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
        },

        {
          render: {
            componentType: "textField",
          },
          name: "CUSTOMER_ID",
          label: "Customer ID",
          type: "text",
          GridProps: {
            xs: 3,
            sm: 2,
            md: 2,
            lg: 2,
            xl: 2,
          },
          isReadOnly: true,
        },
        {
          render: {
            componentType: "textField",
          },
          name: "ACCOUNT_NAME",
          label: "Name",
          type: "text",
          GridProps: {
            xs: 6,
            sm: 2,
            md: 2,
            lg: 4,
            xl: 4,
          },
          isReadOnly: true,
        },
        {
          render: {
            componentType: "datePicker",
          },
          name: "LODGE_DATE",
          label: "Lodge Date",
          type: "text",
          GridProps: {
            xs: 3,
            sm: 3,
            md: 3,
            lg: 2,
            xl: 2,
          },
          isReadOnly: true,
        },
        {
          render: {
            componentType: "textField",
          },
          name: "REF_NO",
          label: "AD Bill No",
          type: "text",
          GridProps: {
            xs: 6,
            sm: 3,
            lg: 2,
            xl: 2,
          },
          isReadOnly: true,
        },

        {
          render: {
            componentType: "amountField",
          },
          name: "BILL_AMOUNT",
          label: "Bill Amount",
          type: "text",
          StartAdornment: (formState) => {
            const currency = formState?.currency?.value;
            return currency ? currencySymbol[currency] : null;
          },
          FormatProps: {
            thousandSeparator: true,
            thousandsGroupStyle: "lakh",
            allowNegative: false,
            allowLeadingZeros: false,
            decimalScale: 2,
            fixedDecimalScale: true,
            placeholder: "00.00",
            isAllowed: (values) => {
              if (values?.value?.length > 15) {
                return false;
              }
              if (values.floatValue === 0) {
                return false;
              }
              return true;
            },
          },
          enableNumWords: false,
          GridProps: {
            xs: 3,
            sm: 2,
            lg: 2,
            xl: 2,
          },
          isReadOnly: true,
        },
        {
          render: {
            componentType: "amountField",
          },
          name: "RE_PENDING",
          label: "Pending Amount",
          type: "text",
          GridProps: {
            xs: 3,
            sm: 2,
            lg: 2,
            xl: 2,
          },
          StartAdornment: (formState) => {
            const currency = formState?.currency?.value;
            return currency ? currencySymbol[currency] : null;
          },
          FormatProps: {
            thousandSeparator: true,
            thousandsGroupStyle: "lakh",
            allowNegative: false,
            allowLeadingZeros: false,
            decimalScale: 2,
            fixedDecimalScale: true,
            placeholder: "00.00",
            isAllowed: (values) => {
              if (values?.value?.length > 15) {
                return false;
              }
              if (values.floatValue === 0) {
                return false;
              }
              return true;
            },
          },
          enableNumWords: false,
          isReadOnly: true,
        },
        {
          render: {
            componentType: "datePicker",
          },
          name: "TRAN_DT",
          label: "Value Date",
          type: "text",
          GridProps: {
            xs: 3,
            sm: 3,
            md: 3,
            lg: 2,
            xl: 2,
          },
          isReadOnly: true,
        },
        {
          render: {
            componentType: "amountField",
          },
          name: "LIMIT_AMT",
          label: "Available Limit",
          sequence: 10,
          type: "text",
          isReadOnly: true,
          StartAdornment: (formState) => {
            const currency = formState?.currency?.value;
            return currency ? currencySymbol[currency] : null;
          },
          FormatProps: {
            thousandSeparator: true,
            thousandsGroupStyle: "lakh",
            allowNegative: false,
            allowLeadingZeros: false,
            decimalScale: 2,
            fixedDecimalScale: true,
            placeholder: "00.00",
            isAllowed: (values) => {
              if (values?.value?.length > 15) {
                return false;
              }
              if (values.floatValue === 0) {
                return false;
              }
              return true;
            },
          },
          enableNumWords: false,
          GridProps: {
            xs: 6,
            sm: 4,
            md: 2,
            lg: 2,
            xl: 2,
          },
        },
      ],
    };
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
      actionFlag
    ) => {
      endSubmit(true);
    };
    const currentState = userState;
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
                {flag === "confMode" || defaultView === "view" ? (
                  <>
                    {flag === "confMode" && (
                      <>
                        <GradientButton
                          onClick={accept}
                          disabled={
                            String(rows?.CONFIRMED) === "Y" ||
                            !currentState.isLastStep
                          }
                        >
                          {t("Confirm")}
                        </GradientButton>
                        <GradientButton onClick={reject}>
                          {t("Reject")}
                        </GradientButton>
                      </>
                    )}
                    <GradientButton onClick={viewMemo}>
                      {t("ViewMemo")}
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
                <GradientButton onClick={handleClose}>
                  {t("Close")}
                </GradientButton>
              </>
            </Toolbar>
          </AppBar>
        </div>
        <FormWrapper
          key={"PurchaseBillDiscount" + formMetadata}
          metaData={extractMetaData(formMetadata, defaultView) as MetaDataType}
          displayMode={defaultView}
          onSubmitHandler={onSubmitHandler}
          formState={{
            MessageBox: MessageBox,
            authState: authState?.role,
          }}
          hideHeader={true}
          initialValues={
            defaultView === "view"
              ? {
                  ...rows,
                  ACCOUNT_NAME: rows?.CUST_NM,
                }
              : ({
                  CUSTOMER_ID: rows?.CUSTOMER_ID,
                  REF_NO: rows?.REF_NO,
                  DUE_DATE: rows?.DUE_DATE,
                  BILL_AMOUNT: rows?.BILL_AMOUNT,
                  COLLECTION_AMOUNT: rows?.COLLECTION_AMOUNT,
                  RE_PENDING: rows?.RE_PENDING,
                  LODGE_DATE:
                    rows.LODGE_DATE && isValid(new Date(rows.LODGE_DATE))
                      ? format(new Date(rows.LODGE_DATE), "dd/MM/yyyy HH:mm:ss")
                      : "",
                  TRAN_DT: format(
                    new Date(authState?.workingDate ?? ""),
                    "dd/MMM/yyyy"
                  ),
                  ACCOUNT_NAME: rows?.ACCOUNT_NAME,
                  REMITTANCE_CCY: rows?.CURR_CD,
                  BRANCH_CODE: rows?.BRANCH_CD,
                  ACCOUNT_TYPE: rows?.ACCT_TYPE,
                  ACCOUNT_CODE: rows?.ACCT_CD,
                  LIMIT_AMT: rows?.LIMIT_AMT,
                  PUR_ACCT_CD: rows?.ACCT_CD,
                  PUR_ACCT_TYPE: rows?.ACCT_TYPE,
                  PUR_BRANCH_CD: rows?.BRANCH_CD,
                  FUNCTION_TYPE: rows?.FUNCTION_TYPE,
                } as InitialValuesType)
          }
          formStyle={{
            background: "white",
            padding: "10px 10px 10px 10px",
            // remove negative margin so form starts directly below the AppBar
            marginTop: "-20px",
            // width: "100%",
            border: "1px solid var(--theme-color4)",
            // round only bottom corners to match the AppBar top corners
            borderRadius: "0 0 8px 8px",
            boxShadow:
              "0px 2px 1px -1px rgba(0,0,0,0.2), 0px 1px 1px 0px rgba(0,0,0,0.14), 0px 1px 3px 0px rgba(0,0,0,0.12)",
          }}
          ref={ref}
        ></FormWrapper>
      </>
    );
  }
);
export default TradeMainForm;
