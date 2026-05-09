import { rtgsAccountFormDetailMetadata } from "./metadataForm";
import { useLocation } from "react-router-dom";
import { forwardRef, useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "pages_audit/auth";
import * as API from "./api";

import {
  InitialValuesType,
  usePopupContext,
  GradientButton,
  extractMetaData,
  FormWrapper,
  MetaDataType,
  utilFunction,
  ClearCacheContext,
  queryClient,
} from "@acuteinfo/common-base";
import { useQuery } from "react-query";

const RTGSNEFTAcctDetailsForm = forwardRef<any, any>(
  (
    {
      defaultView,
      sharing,
      flag,
      handleButtonDisable,
      initialVal,
      gridData,
      allStepData,
      hideHeader,
      handleDialogClose,
      // handleSubmit
      onSaveConfirm,
      rtgsRef,
      rtgsNeftAccount,
    },
    ref
  ) => {
    const { authState } = useContext(AuthContext);
    const { MessageBox } = usePopupContext();
    const { state: rows } = useLocation();
    const [Modes, setModes] = useState(defaultView);
    const myRef = useRef<any>(null);
    const [submittedData, setSubmittedData] = useState<any>(null);
    const [girdData, setGridData] = useState<any>([]);
    const { getEntries } = useContext<any>(ClearCacheContext);
    const {
      data: rtgsDetail,
      isLoading: loading,
      refetch: refetchValue,
    } = useQuery<any, any>(
      ["getScfDispRTGSData"],
      () =>
        API.getScfDispRTGSData({
          A_COMP_CD: authState?.companyID ?? "",
          A_BRANCH_CD: authState?.user?.branchCode ?? "",
          A_TRAN_CD: rows?.TRAN_CD ?? "",
          A_SR_CD: rows?.SR_CD ?? "",
          A_FLAG: "V",
        }),
      {
        keepPreviousData: true,
        enabled: defaultView === "view",
      }
    );

    useEffect(() => {
      return () => {
        queryClient.removeQueries(["getScfDispRTGSData"]);
      };
    }, [getEntries]);

    useEffect(() => {
      if (Array.isArray({ rtgsDetail }) && rtgsDetail.length > 0) {
        setGridData(rtgsDetail);
      } else {
        setGridData([]);
      }
    }, [rtgsDetail]);

    const onAPPSubmitHandler = async (
      data,
      displayData,
      endSubmit,
      setFieldError,
      actionFlag,
      hasError
    ) => {
      // Validation: PAYMENT_AMOUNT must equal FINAL_TOTAL
      const paymentAmount = Number(data?.PAYMENT_AMOUNT ?? 0);
      const finalTotal = Number(data?.FINAL_TOTAL ?? 0);
      if (paymentAmount !== finalTotal) {
        await MessageBox({
          messageTitle: "Warning",
          message: `Total Amount (${finalTotal}) must be equal to Payment Amount (${paymentAmount}).`,
          buttonNames: ["OK"],
          icon: "ERROR",
        });
        endSubmit(false);
        return;
      }
      endSubmit(true);
      if (hasError) {
        // tabRefs.current = false;
        return;
      } else {
        rtgsRef.current = data;
        if (onSaveConfirm) {
          await onSaveConfirm(data);
        }
      }
    };

    const handleClose = () => {
      if (rtgsRef?.current) {
        rtgsRef.current = null;
      }
      handleDialogClose?.();
    };

    return (
      <>
        <FormWrapper
          key={"ScfRTGSDtl" + Modes + rtgsDetail + girdData}
          metaData={
            extractMetaData(
              rtgsAccountFormDetailMetadata,
              Modes
            ) as MetaDataType
          }
          displayMode={Modes}
          onSubmitHandler={onAPPSubmitHandler}
          formState={{
            sharing: sharing,
            MessageBox: MessageBox,
            authState: authState,
            handleButtonDisable: handleButtonDisable,
            ACCTTYPE: rows,
            gridData: gridData,
            rtgsNeftAccount: rtgsNeftAccount,
            formMode: Modes,
          }}
          formStyle={{
            background: "white",
            padding: "0 10px 0px 10px",
            border: "1px solid var(--theme-color4)",
            borderRadius: "10px",
            boxShadow:
              "0px 2px 1px -1px rgba(0,0,0,0.2), 0px 1px 1px 0px rgba(0,0,0,0.14), 0px 1px 3px 0px rgba(0,0,0,0.12)",
          }}
          initialValues={
            defaultView === "view"
              ? { RTGSNEFTDETAILS: rtgsDetail }
              : {
                  PAYMENT_AMOUNT: rtgsNeftAccount?.PAYMENT_AMOUNT,
                  RTGSNEFTDETAILS: [{}],
                }
          }
          ref={ref}
          hideHeader={hideHeader ?? true}
        >
          {({ isSubmitting, handleSubmit }) => (
            <>
              {defaultView === "view" ? (
                <GradientButton onClick={handleClose} color="primary">
                  {"Close"}
                </GradientButton>
              ) : (
                <>
                  <GradientButton
                    onClick={(event) => {
                      event.preventDefault();
                      handleSubmit(event);
                    }}
                    disabled={isSubmitting}
                    color="primary"
                  >
                    {"Save"}
                  </GradientButton>
                  <GradientButton onClick={handleClose} color="primary">
                    {"Close"}
                  </GradientButton>
                </>
              )}
            </>
          )}
        </FormWrapper>
      </>
    );
  }
);
export default RTGSNEFTAcctDetailsForm;
