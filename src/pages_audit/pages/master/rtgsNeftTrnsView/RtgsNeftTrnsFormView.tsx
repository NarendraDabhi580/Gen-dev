import {
  Alert,
  extractMetaData,
  FormWrapper,
  GradientButton,
  LoaderPaperComponent,
  MetaDataType,
} from "@acuteinfo/common-base";
import { AuthContext } from "pages_audit/auth";
import { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { benificiaryAcDtlFormMetadata } from "./benificiaryDetails";
import { orderingAcDtlFormMetadata } from "./orderingAcDetails";
import { Dialog, Box } from "@mui/material";
import { t } from "i18next";
import * as API from "./api";
import { useQueries } from "react-query";
import { TransactionView } from "./TransactionView";
export const RtgsNeftTrnsFormView = ({
  closeDialouge,
  setRtgsTrnsAppAppState,
}) => {
  const { state: rows }: any = useLocation();
  const { authState } = useContext(AuthContext);
  const [isMsgDtlOpen, setIsMsgDtlOpen] = useState(false);
  const results = useQueries([
    {
      queryKey: ["getBenificiaryAcDetailsData", rows?.[0]?.data?.REF_TRAN_CD],
      queryFn: () =>
        API.getBenificiaryAcDetailsData({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          TRAN_CD: rows?.[0]?.data?.REF_TRAN_CD ?? "",
        }),
      enabled: !!rows?.[0]?.data?.REF_TRAN_CD,
    },
    {
      queryKey: [
        "getOrderingAcDetailsData",
        rows?.[0]?.data?.REF_SR_CD,
        rows?.[0]?.data?.REF_TRAN_CD,
      ],
      queryFn: () =>
        API.getOrderingAcDetailsData({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          TRAN_CD: rows?.[0]?.data?.REF_TRAN_CD ?? "",
          SR_CD: rows?.[0]?.data?.REF_SR_CD ?? "",
        }),
      enabled: !!rows?.[0]?.data?.REF_TRAN_CD && !!rows?.[0]?.data?.REF_SR_CD,
    },
  ]);
  useEffect(() => {
    setRtgsTrnsAppAppState((prev) => ({
      ...prev,
      retrievalMode: false,
    }));
  }, []);

  const [
    {
      data: benificiaryData,
      isLoading: benificiaryLoading,
      isError: isBenificiaryError,
      error: benificiaryErr,
    },
    {
      data: orderingData,
      isLoading: orderingLoading,
      isError: isOrderingError,
      error: orderingErr,
    },
  ] = results;

  const SimpleBox = ({ children }) => {
    return (
      <Box
        sx={{
          width: 250,
          height: 150,
          color: "red",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#fff",
          border: "2px solid #2c3e75",
          borderRadius: "6px",
          p: 1,
        }}
      >
        {children}
      </Box>
    );
  };
  type ApiError = {
    error_msg?: string;
    error_detail?: string;
  };

  const combinedError = benificiaryErr || orderingErr;
  const isAnyError = isBenificiaryError || isOrderingError;
  const isLoading = benificiaryLoading || orderingLoading;
  return (
    <Dialog open={true} maxWidth="xl" fullWidth>
      {isLoading ? (
        <LoaderPaperComponent />
      ) : (
        <Box
          sx={{
            p: 1,
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <Box>
            {isAnyError && (
              <Alert
                severity="error"
                errorMsg={
                  (combinedError as ApiError)?.error_msg ||
                  t("Somethingwenttowrong")
                }
                errorDetail={(combinedError as ApiError)?.error_detail}
                color="error"
              />
            )}
            <FormWrapper
              key={"RtgsNeftTrnsFormView"}
              metaData={
                extractMetaData(
                  benificiaryAcDtlFormMetadata,
                  "view"
                ) as MetaDataType
              }
              displayMode={"view"}
              onSubmitHandler={() => {}}
              initialValues={benificiaryData?.[0]}
              formStyle={{ background: "white" }}
            >
              <GradientButton
                onClick={() => {
                  setIsMsgDtlOpen(true);
                }}
                shortcut="alt"
                eventKey="m"
              >
                {t("msgDtl")}
              </GradientButton>
              <GradientButton
                onClick={closeDialouge}
                shortcut="alt"
                eventKey="c"
              >
                {t("Close")}
              </GradientButton>
            </FormWrapper>

            {rows?.[0]?.data?.IO_IDENTIFIER === "O" && (
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  mt: 1,
                  paddingInlineStart: 2,
                }}
              >
                <SimpleBox>{benificiaryData?.[0]?.BR_FLAG}</SimpleBox>
                <SimpleBox>{benificiaryData?.[0]?.HO_FLAG}</SimpleBox>
              </Box>
            )}
          </Box>

          <Box>
            <FormWrapper
              key={"orderingAcDtlFormMetadata"}
              metaData={
                extractMetaData(
                  orderingAcDtlFormMetadata,
                  "view"
                ) as MetaDataType
              }
              displayMode={"view"}
              hideHeader={true}
              onSubmitHandler={() => {}}
              initialValues={orderingData?.[0]}
              formStyle={{ background: "white" }}
            />

            {rows?.[0]?.data?.IO_IDENTIFIER === "O" && (
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  mt: 1,
                  paddingInlineStart: 2,
                }}
              >
                <SimpleBox>
                  {rows?.[0]?.data?.PI_RESPONSE === "Y"
                    ? `PI STATUS :'PI Success,${rows?.[0]?.data?.PI_REASON_DESC}`
                    : "PI STATUS :'PI Pending"}
                </SimpleBox>
                <SimpleBox>
                  {rows?.[0]?.data?.RBI_RESPONSE === "Y"
                    ? `RBI STATUS :'RBI Settle,${rows?.[0]?.data?.RBI_REASON_DESC}`
                    : "PI STATUS :'PI Pending"}
                </SimpleBox>
              </Box>
            )}
          </Box>

          {isMsgDtlOpen && (
            <TransactionView
              open={isMsgDtlOpen}
              onClose={() => {
                setIsMsgDtlOpen(false);
              }}
            />
          )}
        </Box>
      )}
    </Dialog>
  );
};
