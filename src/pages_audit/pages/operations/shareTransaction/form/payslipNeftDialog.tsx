import { Alert, GradientButton } from "@acuteinfo/common-base";
import {
  AppBar,
  CircularProgress,
  Dialog,
  Toolbar,
  Typography,
} from "@mui/material";
import { DialogProvider } from "components/common/custom/DialogContext";
import { t } from "i18next";
import { isEmpty } from "lodash";
import { useDialogStyles } from "../../acct-mst/style";
import { BeneficiaryAcctDetailsForm } from "../../recurringPaymentEntry/payslipAndNEFT/beneficiaryAcctDetailsForm";
import { PayslipAndDDForm } from "../../recurringPaymentEntry/payslipAndNEFT/payslipAndDDForm";
import usePayslipNeftDialog from "./usePayslipNeftDialog";

const PayslipNeftDialog = ({
  popUpRef,
  isOpenDDNeft,
  authState,
  setIsOpenDDNeft,
  docCD,
  handleSubmitShareTrnForm,
}) => {
  const classes = useDialogStyles();
  const {
    neftDDValidationMutation,
    handleSave,
    disableButton,
    handleCloseNEFTDDForm,
    beneficiaryAcctRef,
    payslipNEFTSubmitHandler,
    accountDetailsForBen,
    handleButtonDisable,
    payslipAndDDRef,
    accountDetailsForPayslip,
  } = usePayslipNeftDialog({
    popUpRef,
    authState,
    docCD,
    setIsOpenDDNeft,
    handleSubmitShareTrnForm,
  });
  return (
    <DialogProvider>
      <Dialog
        open={isOpenDDNeft}
        PaperProps={{
          style: {
            width: "auto",
            overflow: "auto",
          },
        }}
        maxWidth="lg"
      >
        {neftDDValidationMutation?.error && (
          <Alert
            severity="error"
            errorMsg={
              neftDDValidationMutation?.error?.error_msg ||
              t("Somethingwenttowrong")
            }
            errorDetail={neftDDValidationMutation?.error?.error_detail || ""}
            color="error"
          />
        )}
        <AppBar
          className="app__bar__header"
          position="sticky"
          color="secondary"
          style={{
            background: "var(--theme-color5)",
            zIndex: "99",
          }}
        >
          <Toolbar
            variant="dense"
            sx={{ display: "flex", alignItems: "center" }}
          >
            <Typography component="span" variant="h5" className={classes.title}>
              {popUpRef?.current?.NEFT
                ? t("BeneficiaryACDetails")
                : popUpRef?.current?.PAYSLIP
                ? t("PayslipAndDemandDraft")
                : ""}
              {!isEmpty(popUpRef?.current?.data)
                ? ` ${t("ACNo")}:${authState?.companyID?.trim() ?? ""}-${
                    popUpRef?.current?.data?.BRANCH_CD?.trim() ?? ""
                  }-${popUpRef?.current?.data?.ACCT_TYPE?.trim() ?? ""}-${
                    popUpRef?.current?.data?.ACCT_CD?.trim() ?? ""
                  }`
                : ""}
            </Typography>

            <GradientButton
              onClick={handleSave}
              endIcon={
                neftDDValidationMutation?.isLoading ? (
                  <CircularProgress size={20} />
                ) : null
              }
              disabled={disableButton}
            >
              {t("Submit")}
            </GradientButton>
            <GradientButton onClick={handleCloseNEFTDDForm}>
              {t("Close")}
            </GradientButton>
          </Toolbar>
        </AppBar>

        {Boolean(popUpRef?.current?.NEFT) && (
          <BeneficiaryAcctDetailsForm
            ref={beneficiaryAcctRef}
            onSubmitHandler={payslipNEFTSubmitHandler}
            accountDetailsForBen={accountDetailsForBen}
            handleDisableButton={handleButtonDisable}
          />
        )}
        {Boolean(popUpRef.current?.PAYSLIP) && (
          <PayslipAndDDForm
            ref={payslipAndDDRef}
            onSubmitHandler={payslipNEFTSubmitHandler}
            accountDetailsForPayslip={accountDetailsForPayslip}
            handleDisableButton={handleButtonDisable}
          />
        )}
      </Dialog>
    </DialogProvider>
  );
};

export default PayslipNeftDialog;
