import React, { FC } from "react";
import { Dialog, AppBar, Toolbar, Typography, Box } from "@mui/material";
import Alert from "@mui/material/Alert";
import { useTranslation } from "react-i18next";
import { OTPModel } from "pages_audit/auth/otpPopup";

interface RtgsOtpDialogProps {
  open: boolean;
  onClose: () => void;
  isOTP: boolean;
  setIsOTP: (val: boolean) => void;
  loginState: any;
  VerifyOTP: (otp: string) => void;
  dispatch: any;
  hoConfirmation?: any;
  getGenerateOtp?: any;
  classes?: any;
  CloseMessageBox?: () => void;
}

const RtgsBrachConfirmOtpModal: FC<RtgsOtpDialogProps> = ({
  open,
  onClose,
  isOTP,
  setIsOTP,
  loginState,
  VerifyOTP,
  dispatch,
  hoConfirmation,
  getGenerateOtp,
  classes,
  CloseMessageBox,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog
      fullWidth
      maxWidth="sm"
      open={open}
      onKeyUp={(event) => {
        if (event.key === "Escape") onClose();
      }}
      key="rtgsConfirmDialog"
      PaperProps={{
        style: {
          width: "36%",
          height: "55%",
        },
      }}
    >
      <AppBar
        position="static"
        sx={{
          height: "auto",
          background: "var(--theme-color5)",
          margin: "10px",
          width: "auto",
        }}
      >
        <Toolbar>
          <Typography
            variant="h6"
            style={{ flexGrow: 1 }}
            sx={{
              fontWeight: 700,
              color: "var(--theme-color2)",
              fontSize: "1.3rem",
            }}
          >
            {t("RTGSHOConfirmation")}
          </Typography>
          <Box
            sx={{
              display: "flex",
              gap: 1,
              flexWrap: "wrap",
            }}
          ></Box>
        </Toolbar>

        {(hoConfirmation?.isError || getGenerateOtp?.isError) && (
          <Alert severity="error" sx={{ m: 1 }}>
            {hoConfirmation?.error?.error_msg ??
              getGenerateOtp?.error?.error_msg ??
              "Unknown Error"}
          </Alert>
        )}
      </AppBar>

      <OTPModel
        classes={classes}
        open={isOTP}
        handleClose={() => setIsOTP(false)}
        loginState={loginState}
        VerifyOTP={VerifyOTP}
        OTPError={loginState.OtpuserMessage}
        setOTPError={(error) =>
          dispatch({
            type: "OTPVerificationFailed",
            payload: { error, otpmodelclose: false },
          })
        }
        previousStep={() => {
          setIsOTP(false);
          CloseMessageBox?.();
        }}
        resendFlag="RN_HO_CONF"
        marginCondition="0"
      />
    </Dialog>
  );
};

export default RtgsBrachConfirmOtpModal;
