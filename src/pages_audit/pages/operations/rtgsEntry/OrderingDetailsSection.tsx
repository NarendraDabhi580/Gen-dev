import React from "react";
import { format } from "date-fns";
import { useTranslation } from "react-i18next";
import { Grid, Typography, IconButton, Collapse } from "@mui/material";
import {
  FormWrapper,
  GridWrapper,
  MetaDataType,
  extractMetaData,
  utilFunction,
} from "@acuteinfo/common-base";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Box } from "@mui/system";
import { RtgsEntryFormMetaData } from "./metaData/rtgsEntryFormMetaData";
import { SlipJoinDetailGridMetaData } from "./metaData/slipJoinDetailGridMetaData";

export const OrderingDetailsSection = ({
  state,
  setState,
  setSteps,
  formData,
  setFormData,
  getRtgsOrderingData,
  MessageBox,
  docCD,
  myFormRef,
  setBeneficiaryDtlData,
  setDisableBtn,
  actions,
  acctDtlParaRef,
  beneficiaryDtlData,
  setOrderingApiChargeBase,
  resetBeneficiaryChargeTracker,
  handleAccountDetailResponse,
  handleCommSerManualEdit,
  scopeId,
  scopeProps,
  disableBtn,
}) => {
  const { t } = useTranslation();
  return (
    <Box
      onKeyDown={(e) => utilFunction.handleEnterToFocus(e, scopeId)}
      {...scopeProps}
    >
      <FormWrapper
        key={`RtgsEntry${state?.formMode}${formData?.COMM_AMT}${state?.activeStep}`}
        metaData={
          extractMetaData(
            RtgsEntryFormMetaData,
            state?.formMode
          ) as MetaDataType
        }
        enableEnterToFocus={false}
        initialValues={
          state?.formMode === "new"
            ? { ...formData }
            : { ...getRtgsOrderingData?.data?.[0], ...formData }
        }
        onSubmitHandler={async (data: any, displayData, endSubmit) => {
          endSubmit(true);

          const hasExistingOrderingContext = Boolean(
            String(formData?.ENTRY_TYPE ?? "") ||
              String(formData?.ACCT_CD ?? "")
          );
          const isEntryTypeChanged =
            String(formData?.ENTRY_TYPE ?? "") !==
            String(data?.ENTRY_TYPE ?? "");
          const isAcctCdChanged =
            String(formData?.ACCT_CD ?? "") !== String(data?.ACCT_CD ?? "");
          const shouldResetBeneficiaryData =
            state?.formMode === "new" &&
            hasExistingOrderingContext &&
            (isEntryTypeChanged || isAcctCdChanged);

          ["CHEQUE_DT", "TRAN_DT"].forEach((key) => {
            if (data[key])
              data[key] = format(new Date(data[key]), "dd/MMM/yyyy");
          });

          const upd = utilFunction.transformDetailsData(
            data,
            getRtgsOrderingData?.data?.[0] ?? {}
          );
          setFormData({ ...upd, ...data, SCREEN_REF: docCD });

          setState((old) => ({ ...old, activeStep: old.activeStep + 1 }));

          if (state?.formMode === "new") {
            if (shouldResetBeneficiaryData) {
              setBeneficiaryDtlData({
                beneficiaryAcDetails: [{ AMOUNT: "", TO_ACCT_NO: "" }],
                ORDERING_AMOUNT: data?.AMOUNT ?? "0",
                BENIFICIARY_AMOUNT: "0",
              });
              resetBeneficiaryChargeTracker?.();
            } else {
              setBeneficiaryDtlData({
                beneficiaryAcDetails: [
                  ...(beneficiaryDtlData?.beneficiaryAcDetails ?? []),
                ],
                ORDERING_AMOUNT: data?.AMOUNT,
              });
            }
            setState((old) => ({
              ...old,
              beneficiaryDtlRefresh: old.beneficiaryDtlRefresh + 1,
            }));
          }
        }}
        setDataOnFieldChange={(action, payload) => {
          const updates = {
            IFSC_DATA: { isIfscCdData: payload },
            JOINT_DETAIL: { gridData: payload },
          };
          if (action in updates)
            setState((old) => ({ ...old, ...updates[action] }));

          if (action === "AMOUNT_API_CHARGE_BASE") {
            setOrderingApiChargeBase?.(payload);
          }

          if (action === "ACCOUNT_DETAIL_RESPONSE") {
            handleAccountDetailResponse?.(payload);
          }

          if (action === "COMM_SER_MANUAL_EDIT") {
            handleCommSerManualEdit?.(payload?.COMM_AMT);
          }

          if (action === "RTGS/NEFT") {
            const steps =
              payload === "NEFT"
                ? [t("NewNEFTEntry"), t("BeneficiaryACDetail")]
                : [t("NewRTGSEntry"), t("BeneficiaryACDetail")];
            setSteps(steps);
          }
          if (action === "ACSHRTCTKEY_REQ") acctDtlParaRef.current = payload;
        }}
        displayMode={state?.formMode}
        formStyle={{ background: "white", width: "100%", padding: "5px" }}
        formState={{
          MessageBox,
          docCD,
          disableBtn,
          acctDtlReqPara: {
            ACCT_CD: {
              ACCT_TYPE: "ACCT_TYPE",
              BRANCH_CD: "BRANCH_CD",
              SCREEN_REF: docCD ?? "",
            },
          },
          setDisableBtn,
        }}
        ref={myFormRef}
        hideHeader
      />

      {state?.formMode === "new" && (
        <Grid
          sx={{
            backgroundColor: "var(--theme-color2)",
            margin: "0px 0px 10px 10px",
            padding: state?.gridData?.length
              ? state?.isJointDtlExpand
                ? "10px"
                : "0px"
              : "0px",
            border: "1px solid rgba(0,0,0,0.12)",
            borderRadius: "20px",
          }}
          container
          item
          xs={11.8}
          direction={"column"}
          data-scope-id={scopeId}
        >
          <Grid
            container
            item
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Typography
              sx={{
                color: "var(--theme-color3)",
                marginLeft: "15px",
                marginTop: "6px",
              }}
              gutterBottom
              variant="h6"
            >
              {t("JointDetails")}
              <Typography
                sx={{
                  fontSize: "15px",
                  marginLeft: "20px",
                  display: "inline-block",
                }}
              >
                {t("PressCtrlJToViewJointInformation")}
              </Typography>
            </Typography>

            <IconButton
              onClick={() =>
                setState((old) => ({
                  ...old,
                  isJointDtlExpand: !old.isJointDtlExpand,
                }))
              }
            >
              {state?.isJointDtlExpand ? (
                <ExpandLessIcon />
              ) : (
                <ExpandMoreIcon />
              )}
            </IconButton>
          </Grid>

          <Collapse in={state?.isJointDtlExpand}>
            {state?.gridData?.length > 0 && (
              <GridWrapper
                key="JoinDetailGridMetaData"
                finalMetaData={SlipJoinDetailGridMetaData}
                data={state?.gridData ?? []}
                setData={() => null}
                actions={actions}
                setAction={{}}
                focusScopeId={scopeId}
              />
            )}
          </Collapse>
        </Grid>
      )}
    </Box>
  );
};
