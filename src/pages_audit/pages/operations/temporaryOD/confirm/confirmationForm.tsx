import { AppBar, Dialog, LinearProgress } from "@mui/material";
import React, { useContext } from "react";
import { useLocation } from "react-router-dom";
import { temporaryODcfmMetadata } from "./confirmFormMetadata";
import { AuthContext } from "pages_audit/auth";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery } from "react-query";
import { enqueueSnackbar } from "notistack";
import { getDocdtl, tempODConfirmation } from "../api";
import {
  Alert,
  usePopupContext,
  GradientButton,
  MasterDetailsForm,
} from "@acuteinfo/common-base";
import { LinearProgressBarSpacer } from "components/common/custom/linerProgressBarSpacer";
export const TempODConfirmationForm = ({ closeDialog, result }) => {
  const { state: rows }: any = useLocation();
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { t } = useTranslation();

  const docData = useQuery<any, any, any>(
    [
      "getDocdtl",
      rows?.[0]?.data?.COMP_CD ?? authState?.companyID,
      rows?.[0]?.data?.BRANCH_CD,
      rows?.[0]?.data?.ACCT_TYPE,
      rows?.[0]?.data?.ACCT_CD,
      rows?.[0]?.data?.SR_CD,
    ],
    () =>
      getDocdtl({
        COMP_CD: rows?.[0]?.data?.COMP_CD ?? authState?.companyID,
        BRANCH_CD: rows?.[0]?.data?.BRANCH_CD,
        ACCT_TYPE: rows?.[0]?.data?.ACCT_TYPE,
        ACCT_CD: rows?.[0]?.data?.ACCT_CD,
        SR_CD: rows?.[0]?.data?.SR_CD,
      })
  );
  const tempODConfirm: any = useMutation(
    "lienConfirmation",
    tempODConfirmation,
    {
      onError: () => {
        CloseMessageBox();
      },
      onSuccess: (data, variables) => {
        CloseMessageBox();
        closeDialog();
        result.mutate({
          screenFlag: "tempOdCFM",
          COMP_CD: authState.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        });
        if (Boolean(variables?._isNewRow)) {
          enqueueSnackbar(t("DataConfirmMessage"), {
            variant: "success",
          });
        } else if (!Boolean(variables?._isNewRow)) {
          enqueueSnackbar(t("DataRejectMessage"), {
            variant: "success",
          });
        }
      },
    }
  );

  const handleChange = async (Flag) => {
    let buttonName = await MessageBox({
      messageTitle: t("confirmation"),
      message:
        Flag === "C" ? t("AreYouSureToConfirm") : t("AreYouSureToReject"),
      buttonNames: ["Yes", "No"],
      defFocusBtnName: "Yes",
      loadingBtnName: ["Yes"],
      icon: "CONFIRM",
    });
    if (buttonName === "Yes") {
      tempODConfirm.mutate({
        COMP_CD: authState?.companyID,
        BRANCH_CD: rows?.[0]?.data?.BRANCH_CD,
        ACCT_TYPE: rows?.[0]?.data?.ACCT_TYPE,
        ACCT_CD: rows?.[0]?.data?.ACCT_CD,
        SR_CD: rows?.[0]?.data?.SR_CD,
        _isNewRow: Flag === "C" ? true : false,
        _isDeleteRow: Flag === "C" ? false : true,
        LAST_ENTERED_BY: rows?.[0]?.data?.LAST_ENTERED_BY,
        FORCE_EXP_DT: rows?.[0]?.data?.FORCE_EXP_DT,
        FORCE_EXP_BY: rows?.[0]?.data?.FORCE_EXP_BY,
      });
    }
  };

  return (
    <Dialog
      open={true}
      fullWidth={true}
      PaperProps={{
        style: {
          maxWidth: "calc(100vw - 350px)",
        },
      }}
    >
      <>
        {docData?.isLoading || docData?.isFetching ? (
          <LinearProgress color="inherit" />
        ) : tempODConfirm.isError ? (
          <AppBar position="relative" color="primary">
            <Alert
              severity="error"
              errorMsg={
                tempODConfirm?.error?.error_msg ??
                docData?.error?.error_msg ??
                "Unknow Error"
              }
              errorDetail={
                tempODConfirm?.error?.error_detail ??
                docData?.error?.error_detail ??
                ""
              }
              color="error"
            />
          </AppBar>
        ) : (
          <LinearProgressBarSpacer />
        )}

        <MasterDetailsForm
          key={"tempOD-confirmation-Form" + docData?.dataUpdatedAt}
          metaData={temporaryODcfmMetadata}
          initialData={{ ...rows?.[0]?.data, DETAILS_DATA: docData?.data }}
          displayMode="view"
          subHeaderLabelStyle={{ paddingLeft: "0px !important" }}
          onSubmitData={() => {}}
          formStyle={{}}
        >
          {({ isSubmitting, handleSubmit }) => {
            return (
              <>
                <GradientButton
                  color="primary"
                  onClick={() => handleChange("C")}
                  shortcut="alt"
                  eventKey="c"
                >
                  {t("Confirm")}
                </GradientButton>
                <GradientButton
                  color="primary"
                  onClick={() => handleChange("R")}
                  shortcut="alt"
                  eventKey="d"
                >
                  {t("Reject")}
                </GradientButton>
                <GradientButton
                  color="primary"
                  onClick={() => closeDialog()}
                  shortcut="alt"
                  eventKey="x"
                >
                  {t("Close")}
                </GradientButton>
              </>
            );
          }}
        </MasterDetailsForm>
      </>
    </Dialog>
  );
};
