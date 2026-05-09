import { useLocation, useNavigate } from "react-router-dom";
import { forwardRef, useContext, useRef, useState } from "react";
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
  RemarksAPIWrapper,
} from "@acuteinfo/common-base";
import { _isVisible } from "ag-grid-community";
import { t } from "i18next";
import { tradeMainMetadata } from "../entry/metadata/meteDataForm";
import { SCFBillContext } from "../context/SCFBillForm";
import { AppBar, Toolbar, Typography } from "@mui/material";
import { format } from "date-fns";
import { useMutation } from "react-query";
import * as API from "../entry/api";
import { enqueueSnackbar } from "notistack";

const TradeMainForm = forwardRef<any, any>(
  ({ defaultView, flag, confirm, reject }, ref) => {
    const { authState } = useContext(AuthContext);
    const { MessageBox, CloseMessageBox } = usePopupContext();
    const { state: rows } = useLocation();
    const navigate = useNavigate();
    const [masterFormData, setMasterFormData] = useState({ masterField: "" });
    const [isOpen, setIsOpen] = useState(false);
    const { userState } = useContext(SCFBillContext);
    const rejectResolveRef = useRef<((val: any) => void) | null>(null);
    const onClose = () => {
      if (flag === "viewMode" || flag === "addMode") {
        navigate("/EnfinityCore/ETF/operation/scf-bill-upload-entry/");
      } else if (flag === "confMode") {
        navigate("/EnfinityCore/ETF/operation/scf-bill-upload-confirm/");
      }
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
          (rows?.CONF_STATUS
            ? "     " + t("ConfirmStatus") + ": " + rows.CONF_STATUS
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

      setMasterFormData({ ...masterFormData, masterField: data });
    };

    const confirmMutation = useMutation(API.doTradeDualConfirmReject, {
      onError: (error: any) => {
        setIsOpen(false);
        enqueueSnackbar(error?.error_msg ?? "Unknown Error occurred", {
          variant: "error",
        });
        CloseMessageBox();
      },
      onSuccess: async (data) => {
        setIsOpen(false);
        const msg = data?.[0]?.MSG[0];
        if (msg?.O_STATUS === "999") {
          await MessageBox({
            messageTitle: msg?.O_MSG_TITLE ?? "ValidationFailed",
            message: msg?.O_MESSAGE ?? "",
            icon: "ERROR",
          });
          return;
        }
        //}
        const btnOk = await MessageBox({
          message: msg?.O_MESSAGE ?? "",
          messageTitle: msg?.O_MSG_TITLE ?? "",
          buttonNames: ["OK"],
          icon: "SUCCESS",
        });
        if (btnOk === "OK") {
          navigate("/EnfinityCore/ETF/operation/scf-bill-upload-entry/");
        }
      },
    });

    const Reject = (source: string) => {
      // Return a promise that will resolve when the Remarks dialog action occurs.
      return new Promise<string>((resolve) => {
        rejectResolveRef.current = resolve;
        // open the Remarks dialog
        setIsOpen(true);
      });
    };

    const currentBillState = userState;
    const realize = rows?.REALIZE ?? "NN";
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
                        // Condition 1: if realize === 'N' then never enable (always disabled)
                        // Condition 2: if realize !== 'N' and it's the last step, enable
                        String(realize) === "N" || !currentBillState.isLastStep
                      }
                    >
                      {t("Confirm")}
                    </GradientButton>
                    <GradientButton onClick={() => reject("button")}>
                      {t("Reject")}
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
          key={"TradeMainForm" + tradeMainMetadata + defaultView}
          metaData={
            extractMetaData(tradeMainMetadata, defaultView) as MetaDataType
          }
          displayMode={
            defaultView === "view"
              ? flag === "confMode"
                ? defaultView
                : "edit"
              : defaultView
          }
          onSubmitHandler={onSubmitHandler}
          formState={{
            MessageBox: MessageBox,
            authState: authState?.role,
            formMode: defaultView,
            reject: Reject,
            flag: flag,
          }}
          hideHeader={true}
          initialValues={
            {
              FUNCTION_ID: rows?.FUNCTION_TYPE,
              CUSTOMER_ID: rows?.CUSTOMER_ID,
              REMITTANCE_CCY: rows?.REMITTANCE_CCY,
              BRANCH_CODE: rows?.BRANCH_CD,
              ACCOUNT_TYPE: rows?.ACCT_TYPE,
              ACCOUNT_CODE: rows?.ACCT_CD,
              ACCOUNT_NAME: rows?.ACCT_NM,
              WORKING_DATE: rows?.TRAN_DT ?? authState?.workingDate,
              BILL_NO: rows?.AD_BILL_NO ?? "",
              TRAN_CD: rows?.TRAN_CD ?? "",
              ACTIVE: rows?.ACTIVE ?? "",
            } as InitialValuesType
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
        <RemarksAPIWrapper
          key={"RejectBillUpload" + isOpen}
          TitleText={`${t("Reject")}`}
          onActionNo={(val) => {
            // User cancelled the reject flow -> resolve the pending promise with "No"
            try {
              rejectResolveRef.current?.("No");
            } catch (err) {
              console.warn("rejectResolve failed onActionNo", err);
            }
            setIsOpen(false);
          }}
          defaultValue={`${t("REJECTED BY")} ${
            authState?.user?.name?.toUpperCase() ?? ""
          } ON ${authState?.workingDate}`}
          onActionYes={(val) => {
            // User confirmed reject -> resolve pending promise with "Yes"
            try {
              rejectResolveRef.current?.("Yes");
            } catch (err) {
              console.warn("rejectResolve failed onActionYes", err);
            }
            rejectResolveRef.current = null;
            // proceed with mutation
            confirmMutation?.mutate({
              COMP_CD: rows?.ENTERED_COMP_CD ?? "",
              ENT_BRANCH_CD: rows?.ENTERED_BRANCH_CD ?? "",
              BRANCH_CD: rows?.BRANCH_CD ?? "",
              ACCT_TYPE: rows?.ACCT_TYPE ?? "",
              ACCT_CD: rows?.ACCT_CD ?? "",
              TRAN_DT: format(new Date(rows?.TRAN_DT), "dd/MMM/yyyy") ?? "",
              TRAN_CD: rows?.TRAN_CD ?? "",
              SR_CD: rows?.SR_CD ?? "",
              DOC_SUB_TYPE: rows?.DOC_SUB_TYPE ?? "",
              FUNCTION_TYPE: rows?.FUNCTION_TYPE ?? "",
              AMOUNT: rows?.AMOUNT ?? "",
              ENTERED_BY: rows?.ENTERED_BY ?? "",
              USER_REMARKS: val ?? "",
              MODIFIED_CNT: rows?.MODIFIED_CNT ?? "",
              CONFIRMED: rows?.CONFIRMED ?? "",
              CONF_REJECT: "R",
            });
            return "Yes";
          }}
          isLoading={confirmMutation.isLoading}
          isEntertoSubmit={true}
          AcceptbuttonLabelText={`${t("Reject")}`}
          CanceltbuttonLabelText="Cancel"
          open={isOpen}
          rows={{}}
          isRequired={true}
          // isRequired={false}
        />
      </>
    );
  }
);
export default TradeMainForm;
