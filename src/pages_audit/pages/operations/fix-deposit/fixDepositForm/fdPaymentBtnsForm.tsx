import { Dialog } from "@mui/material";
import { useCallback, useContext, useMemo, useState } from "react";
import { AuthContext } from "pages_audit/auth";
import { FDContext } from "../context/fdContext";
import { PaymentRenewBtnsMetadata } from "./metaData/fdPaymentMetadata";
import { useMutation } from "react-query";
import * as API from "../api";
import { useLocation } from "react-router-dom";
import {
  FormWrapper,
  GradientButton,
  MetaDataType,
  usePopupContext,
} from "@acuteinfo/common-base";
import FDPaymentStepperForm from "./fdPaymentStepper";
import { useTranslation } from "react-i18next";
import { useCommonFunctions } from "../function";

type FDPaymentProps = {
  handleDialogClose?: () => void;
  isDataChangedRef?: React.MutableRefObject<boolean>;
};

type LocationState = {
  data: {
    BRANCH_CD: string;
    ACCT_TYPE: string;
    ACCT_CD: string;
    FD_NO: string;
  };
}[];

export const FDPaymentBtns: React.FC<FDPaymentProps> = ({
  handleDialogClose,
  isDataChangedRef,
}) => {
  const { FDState, updateFDPaymentData } = useContext(FDContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const [openPayment, setOpenPayment] = useState<boolean>(false);
  const [openRenew, setOpenRenew] = useState<boolean>(false);
  const { state: rows } = useLocation() as { state: LocationState };
  const { t } = useTranslation();
  const { showMessageBox } = useCommonFunctions();

  const reqParam = useMemo(
    () => ({
      A_LOGIN_BR: authState?.user?.branchCode ?? "",
      A_COMP_CD: authState?.companyID ?? "",
      A_BRANCH_CD: rows?.[0]?.data?.BRANCH_CD ?? "",
      A_ACCT_TYPE: rows?.[0]?.data?.ACCT_TYPE ?? "",
      A_ACCT_CD: rows?.[0]?.data?.ACCT_CD ?? "",
      A_FD_NO: rows?.[0]?.data?.FD_NO ?? "",
      A_IS_PREMATURE: FDState?.checkAllowFDPayApiData?.IS_PREMATURE ?? "",
      A_PRE_RATE:
        FDState?.checkAllowFDPayApiData?.IS_PREMATURE === "Y"
          ? FDState?.prematureRateData?.INT_RATE ?? ""
          : "",
      A_SPL_AMT: FDState?.fdParaDetailData?.SPL_AMT ?? "",
      A_TDS_METHOD: FDState?.fdParaDetailData?.TDS_METHOD ?? "",
      WORKING_DATE: authState?.workingDate ?? "",
      A_INT_RATE: "",
      A_PAID_DT: "",
    }),
    [
      authState?.user?.branchCode,
      authState?.companyID,
      authState?.workingDate,
      rows,
      FDState?.checkAllowFDPayApiData?.IS_PREMATURE,
      FDState?.prematureRateData?.INT_RATE,
      FDState?.fdParaDetailData?.SPL_AMT,
      FDState?.fdParaDetailData?.TDS_METHOD,
    ]
  );

  // Mutation for get Payment/Renew and Int payment form data
  const getFDPaymentDtlMutation = useMutation(API.getFDPaymentDtl, {
    onError: (error: any) => {},
    onSuccess: async (data) => {
      for (const response of data?.[0]?.MSG ?? []) {
        const continueProcess = await showMessageBox(response);
        if (!continueProcess) {
          break;
        }
        if (response?.O_STATUS === "0") {
          updateFDPaymentData(data?.[0]);
        }
      }

      CloseMessageBox();
    },
  });

  // Handler for payment/renew button clicks
  const handleFormButtonClick = useCallback(
    async (flag: string) => {
      const mutationParams = {
        ...reqParam,
        A_FLAG: flag === "FD_PAYMENT" ? "P" : "R",
      };

      if (flag === "FD_PAYMENT") {
        setOpenPayment(true);
        getFDPaymentDtlMutation.mutate(mutationParams);
      } else if (flag === "RENEW_FD") {
        setOpenRenew(true);
        getFDPaymentDtlMutation.mutate(mutationParams);
      }
    },
    [reqParam, getFDPaymentDtlMutation]
  );

  // Handler for close button
  const handleClose = useCallback(() => {
    handleDialogClose?.();
  }, [handleDialogClose]);

  return (
    <>
      <Dialog
        open={true}
        PaperProps={{
          style: {
            width: "100%",
            overflow: "auto",
          },
        }}
        maxWidth="xs"
        onKeyUp={(event) => {
          if (event.key === "Escape") {
            handleClose?.();
          }
        }}
      >
        <FormWrapper
          key={"paymentrenewbtns"}
          metaData={PaymentRenewBtnsMetadata as MetaDataType}
          onSubmitHandler={() => {}}
          formStyle={{
            background: "white",
          }}
          onFormButtonClickHandel={handleFormButtonClick}
          formState={{
            MessageBox,
          }}
        >
          <GradientButton onClick={handleClose}>{t("Close")}</GradientButton>
        </FormWrapper>
      </Dialog>

      {(openPayment || openRenew) && (
        <FDPaymentStepperForm
          handleDialogClose={handleClose}
          isDataChangedRef={isDataChangedRef}
          openPayment={openPayment}
          openRenew={openRenew}
          fdPmtDtlMutError={getFDPaymentDtlMutation}
        />
      )}
    </>
  );
};
