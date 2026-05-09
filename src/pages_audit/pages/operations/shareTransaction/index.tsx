import { Alert, GradientButton } from "@acuteinfo/common-base";
import { AppBar, Card, Toolbar, Typography } from "@mui/material";
import PhotoSignWithHistory from "components/common/custom/photoSignWithHistory/photoSignWithHistory";
import { t } from "i18next";
import { isEmpty } from "lodash";
import { useDialogStyles } from "../acct-mst/style";
import ShareTransactionForm from "./form/shareTransactionForm";
import SharedTransactionTabs from "./tabs/sharedTransactionTabs";
import useShareTrn from "./useShareTrn";

const ShareTransaction = ({
  mode = "new",
  result,
}: {
  mode: string;
  result?: any;
}) => {
  const classes = useDialogStyles();

  const {
    maxHeight,
    label,
    setOpenPhotoSign,
    rowData,
    handleConfirmReject,
    navigate,
    shareTrnFormRef,
    confirmRejectMutation,
    accountDetails,
    setAccountDetails,
    openPhotoSign,
    docCD,
  } = useShareTrn();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        maxHeight: maxHeight,
        marginTop: "-5px",
      }}
    >
      {/* PAGE HEADER */}
      <AppBar
        className="app__bar__header"
        position="sticky"
        color="secondary"
        style={{
          background: "var(--theme-color5)",
          zIndex: "99",
        }}
      >
        <Toolbar variant="dense" sx={{ display: "flex", alignItems: "center" }}>
          <Typography
            className={classes.title}
            color="inherit"
            variant={"h6"}
            component="div"
          >
            {label}
          </Typography>

          {mode === "view" ? (
            <>
              <GradientButton
                onClick={() => {
                  setOpenPhotoSign({
                    isAcctPhotoSignOpen: true,
                    isOppAcctPhotoSignOpen: false,
                  });
                }}
              >
                {t("AcSign")}
              </GradientButton>
              <GradientButton
                onClick={() => {
                  setOpenPhotoSign({
                    isAcctPhotoSignOpen: false,
                    isOppAcctPhotoSignOpen: true,
                  });
                }}
                disabled={isEmpty(rowData?.REV_ACCT_CD)}
              >
                {t("OppAcSign")}
              </GradientButton>
              <GradientButton
                onClick={() => {
                  handleConfirmReject("Y");
                }}
                shortcut="alt"
                eventKey="c"
              >
                {t("Confirm")}
              </GradientButton>
              <GradientButton
                onClick={() => {
                  handleConfirmReject("N");
                }}
                shortcut="alt"
                eventKey="r"
              >
                {t("Reject")}
              </GradientButton>
              <GradientButton
                onClick={() => {
                  navigate("/EnfinityCore/operation/sharetrn-confirmation");
                }}
              >
                {t("Close")}
              </GradientButton>
            </>
          ) : (
            <GradientButton
              onClick={() => {
                let event: any = { preventDefault: () => {} };
                shareTrnFormRef?.current?.handleSubmit(event, "save");
              }}
              // endIcon={
              //   getmetadataMutation.isLoading ? (
              //     <CircularProgress size={20} />
              //   ) : null
              // }
              // disabled={!Boolean(myRef.current.verifyFlag)}
              shortcut="alt"
              eventKey="s"
            >
              {t("Save")}
            </GradientButton>
          )}
        </Toolbar>
      </AppBar>
      {confirmRejectMutation?.isError && (
        <Alert
          severity="error"
          errorMsg={
            confirmRejectMutation?.error?.error_msg ?? t("Somethingwenttowrong")
          }
          errorDetail={confirmRejectMutation?.error?.error_detail ?? ""}
          color="error"
        />
      )}
      {/* TOP CARD: TABS + SCROLLABLE CONTENT */}
      <Card
        className="ACCOUNT_DTL"
        sx={{
          boxShadow: "0px 1px 4px -1px #999999",
          borderRadius: "5px",
          padding: "8px",
          margin: "2px",
          marginBottom: "10px",
          height: 460, // fixed area for tabs + content
          display: "flex",
          flexDirection: "column",
          minHeight: 0, // important so inner flex box can scroll
        }}
      >
        <SharedTransactionTabs accountDetails={accountDetails} />
      </Card>

      {/* BOTTOM CARD: MAIN SHARE TRANSACTION FORM */}
      <div className="main" style={{ flex: 0.3 }}>
        <Card
          className="ACCOUNT_DTL"
          sx={{
            boxShadow: "0px 1px 4px -1px #999999",
            borderRadius: "5px",
            ".MuiContainer": { padding: "3px !important" },
            margin: "2px",
          }}
        >
          <ShareTransactionForm
            shareTrnFormRef={shareTrnFormRef}
            setAccountDetails={setAccountDetails}
            mode={mode}
            result={result}
          />
        </Card>
      </div>

      {openPhotoSign?.isAcctPhotoSignOpen &&
        !isEmpty(accountDetails?.requestData) && (
          <PhotoSignWithHistory
            data={accountDetails?.requestData}
            onClose={() =>
              setOpenPhotoSign({
                isAcctPhotoSignOpen: false,
                isOppAcctPhotoSignOpen: false,
              })
            }
            screenRef={docCD}
          />
        )}
      {openPhotoSign?.isOppAcctPhotoSignOpen &&
        !isEmpty(accountDetails?.oppAcctData) && (
          <PhotoSignWithHistory
            data={accountDetails?.oppAcctData}
            onClose={() =>
              setOpenPhotoSign({
                isAcctPhotoSignOpen: false,
                isOppAcctPhotoSignOpen: false,
              })
            }
            screenRef={docCD}
          />
        )}
    </div>
  );
};

export default ShareTransaction;
