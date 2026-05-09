import {
  Alert,
  GradientButton,
  LoaderPaperComponent,
} from "@acuteinfo/common-base";
import { AppBar, Dialog, Theme, Toolbar, Typography } from "@mui/material";
import React from "react";
import { ChequeSignImage } from "../../inwardClearing/inwardClearingForm/chequeSignImage";
import { t } from "i18next";
import { makeStyles } from "@mui/styles";

const useTypeStyles = makeStyles((theme: Theme) => ({
  root: {
    paddingLeft: theme.spacing(1.5),
    paddingRight: theme.spacing(1.5),
    background: "var(--theme-color5)",
  },
  title: {
    flex: "1 1 100%",
    color: "var(--white)",
    letterSpacing: "1px",
    fontSize: "1.5rem",
  },
  refreshiconhover: {},
}));

const ChequeSignDialog = ({ onClose, setIsChequeSign, mutation }) => {
  const headerClasses = useTypeStyles();

  return (
    <Dialog
      fullWidth
      maxWidth="md"
      open={true} // Assuming this is controlled by a state
      onKeyUp={(event) => {
        if (event.key === "Escape") {
          onClose();
        }
      }}
      key="chequeSignDialog"
      PaperProps={{
        style: {
          width: "100%",
        },
      }}
    >
      <AppBar position="relative" color="secondary">
        <Toolbar className={headerClasses.root} variant={"dense"}>
          <Typography
            className={headerClasses.title}
            color="inherit"
            variant={"h6"}
            component="div"
          >
            Inward Return Confirmation
          </Typography>
          <GradientButton
            onClick={() => {
              setIsChequeSign(false);
            }}
            shortcut="alt"
            eventKey="c"
          >
            {t("Close")}
          </GradientButton>
        </Toolbar>
      </AppBar>

      {mutation.isLoading ? (
        <LoaderPaperComponent />
      ) : mutation.isError ? (
        <Alert
          severity="error"
          errorMsg={mutation.error?.error_msg ?? "Unknown error occured"}
          errorDetail={mutation.error?.error_detail ?? ""}
        />
      ) : (
        <div style={{ paddingTop: 10 }}>
          <ChequeSignImage
            imgData={mutation?.data}
            formData={{ WITH_SIGN: "N" }}
          />
        </div>
      )}
    </Dialog>
  );
};

export default ChequeSignDialog;
