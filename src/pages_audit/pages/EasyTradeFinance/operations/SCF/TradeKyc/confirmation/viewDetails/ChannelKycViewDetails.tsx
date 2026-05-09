import { useCallback, useContext, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useMutation, useQuery } from "react-query";
import { useTranslation } from "react-i18next";
import { useSnackbar } from "notistack";
import { AuthContext } from "pages_audit/auth";
import * as API from "../../api";
import { AppBar, Dialog, LinearProgress } from "@mui/material";
import {
  usePopupContext,
  LoaderPaperComponent,
  MasterDetailsForm,
  GradientButton,
  Alert,
  queryClient,
} from "@acuteinfo/common-base";
import { KycViewDetailsMetaData } from "./metadata/KycViewDetails";
import { LinearProgressBarSpacer } from "components/common/custom/linerProgressBarSpacer";

export const ChannelKycDetails = ({ closeDialog, defaultView }) => {
  const { authState } = useContext(AuthContext);
  const { enqueueSnackbar } = useSnackbar();
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { state: rows }: any = useLocation();
  const { t } = useTranslation();

  const { data, isLoading, isFetching, isError, error } = useQuery<any, any>(
    ["ChannelKycUserDetials"],
    () =>
      API.ChannelKycViewUserDetials({
        COMP_CD: authState?.companyID ?? "",
        A_CUSTOMER_ID: rows?.[0]?.data?.CUSTOMER_ID ?? "",
      })
  );
  const confirmMutation = useMutation(API.ConfirmationKycDetails, {
    onError: (error: any) => {
      let errorMsg = t("Unknownerroroccured");
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
      CloseMessageBox();
    },
    onSuccess: (data) => {
      enqueueSnackbar(t("DataConfirmMessage"), {
        variant: "success",
      });
      CloseMessageBox();
      closeDialog("Close");
    },
  });

  const handleChange = useCallback(
    async (flag: "Y" | "N") => {
      const buttonName = await MessageBox({
        messageTitle: t("confirmation"),
        message:
          flag === "Y" ? t("AreYouSureToConfirm") : t("AreYouSureToReject"),
        buttonNames: ["Yes", "No"],
        defFocusBtnName: "Yes",
        loadingBtnName: ["Yes"],
        icon: "CONFIRM",
      });

      if (buttonName === "Yes") {
        let reqPayload = {
          COMP_CD: authState?.companyID ?? "",
          CUSTOMER_ID: rows?.[0]?.data?.CUSTOMER_ID ?? "",
          CONFIRM: flag,
          TRAN_CD: rows?.[0]?.data?.TRAN_CD ?? "",
        };
        confirmMutation.mutate(reqPayload);
      }
    },
    [MessageBox, t]
  );

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["ChannelKycUserDetials"]);
    };
  }, []);

  return (
    <>
      {isLoading || isFetching ? (
        <LinearProgress color="inherit" />
      ) : isError ? (
        <AppBar position="relative" color="primary">
          <Alert
            severity="error"
            errorMsg={error?.error_msg ?? "Unknow Error"}
            errorDetail={error?.error_detail ?? ""}
            color="error"
          />
        </AppBar>
      ) : (
        <LinearProgressBarSpacer />
      )}
      <MasterDetailsForm
        key={"channelKyc-confirmation" + data?.CUSTOMER_ID}
        metaData={KycViewDetailsMetaData}
        initialData={{ ...data, DETAILS_DATA: data?.DETAILS_DATA ?? [] }}
        displayMode={defaultView}
        onSubmitData={() => {}}
        formStyle={{}}
      >
        {({ isSubmitting, handleSubmit }) => {
          return (
            <>
              <GradientButton color="primary" onClick={() => handleChange("Y")}>
                {t("Confirm")}
              </GradientButton>
              <GradientButton color="primary" onClick={() => handleChange("N")}>
                {t("Reject")}
              </GradientButton>
              <GradientButton color="primary" onClick={closeDialog}>
                {t("Close")}
              </GradientButton>
            </>
          );
        }}
      </MasterDetailsForm>
    </>
  );
};

export const ChannelKycDetailData = ({
  closeDialog,
  defaultView,
  gridData,
}) => {
  return (
    <Dialog
      open={true}
      className="channel-kyc-view-details-dialog"
      onKeyUp={(event) => {
        if (event.key === "Escape") {
          closeDialog();
        }
      }}
      PaperProps={{
        style: {
          width: "auto",
          overflow: "auto",
        },
      }}
      maxWidth="lg"
    >
      {gridData ? (
        <ChannelKycDetails
          closeDialog={closeDialog}
          defaultView={defaultView}
        />
      ) : (
        <LoaderPaperComponent />
      )}
    </Dialog>
  );
};
