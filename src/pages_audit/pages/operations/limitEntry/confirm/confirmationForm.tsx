import { AppBar, Box, Dialog } from "@mui/material";
import { useContext, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useMutation, useQuery } from "react-query";
import { confdynFieldData, limitConfirm } from "../api";
import { AuthContext } from "pages_audit/auth";
import { enqueueSnackbar } from "notistack";
import { format } from "date-fns";
import { useTranslation } from "react-i18next";
import {
  usePopupContext,
  Alert,
  RemarksAPIWrapper,
  MetaDataType,
  FormWrapper,
  GradientButton,
  utilFunction,
  queryClient,
} from "@acuteinfo/common-base";
import { getdocCD } from "components/utilFunction/function";
import { limitEntryDynamicMetaData } from "../limitEntryMetadata";
import EnfinityLoader from "components/common/loader/EnfinityLoader";

export const LimitConfirmationForm = ({ closeDialog, result }) => {
  const { state: rows }: any = useLocation();
  const [deletePopup, setDeletePopup] = useState<any>(false);
  const { authState } = useContext(AuthContext);
  const { t } = useTranslation();
  const reqDataRef = useRef<any>({ updateMetadata: limitEntryDynamicMetaData });
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const label = utilFunction.getDynamicLabel(
    useLocation().pathname,
    authState?.menulistdata,
    true
  );
  let defaultRemarkValue = t("WrongEntry", {
    label: label?.toUpperCase(),
    interpolation: { escapeValue: false },
  });

  const dynFieldData = useQuery<any, any, any>(
    [
      "confdynFieldData",
      authState?.companyID,
      rows?.[0]?.data?.BRANCH_CD,
      rows?.[0]?.data?.ACCT_TYPE,
      rows?.[0]?.data?.SECURITY_CD,
    ],
    () =>
      confdynFieldData({
        COMP_CD: authState?.companyID,
        BRANCH_CD: rows?.[0]?.data?.BRANCH_CD,
        ACCT_TYPE: rows?.[0]?.data?.ACCT_TYPE,
        SECURITY_CD: rows?.[0]?.data?.SECURITY_CD,
      }),
    {
      onSuccess: (data: any) => {
        if (data?.length > 0) {
          reqDataRef.current.updateMetadata = {
            ...limitEntryDynamicMetaData,
            fields: data,
          };
        }
      },
    }
  );
  useEffect(() => {
    return () => {
      queryClient.removeQueries([
        "confdynFieldData",
        authState?.companyID,
        rows?.[0]?.data?.BRANCH_CD,
        rows?.[0]?.data?.ACCT_TYPE,
        rows?.[0]?.data?.SECURITY_CD,
      ]);
    };
  }, []);

  const limitCfm: any = useMutation("limitConfirm", limitConfirm, {
    onError: () => {
      CloseMessageBox();
      setDeletePopup(false);
    },
    onSuccess: (data, variables) => {
      closeDialog();
      CloseMessageBox();
      setDeletePopup(false);
      result.mutate({
        screenFlag: "limitCFM",
        COMP_CD: authState.companyID,
        BRANCH_CD: authState?.user?.branchCode,
      });
      enqueueSnackbar(
        t(variables?.FLAG === "Y" ? "DataConfirmMessage" : "DataRejectMessage"),
        { variant: "success" }
      );
    },
  });

  const onClickHandle = async ({ FLAG }) => {
    let buttonName = await MessageBox({
      messageTitle: "confirmation",
      message: `${t("Security")} : ${rows?.[0]?.data?.DESCRIPTION} \n${t(
        "DoYouWantAllowTheTransaction"
      )}`,
      buttonNames: ["Yes", "No"],
      defFocusBtnName: "Yes",
      loadingBtnName: ["Yes"],
      icon: "CONFIRM",
    });
    if (buttonName === "Yes") {
      const rowData = rows?.[0]?.data;
      if (!rowData) return;

      const baseReq = {
        FLAG,
        COMP_CD: rowData?.COMP_CD,
        BRANCH_CD: rowData?.BRANCH_CD,
        ACCT_TYPE: rowData?.ACCT_TYPE,
        ACCT_CD: rowData?.ACCT_CD,
        TRAN_CD: rowData?.TRAN_CD,
        STATUS_FLAG: rowData?.STATUS_FLAG,
        ENT_COMP_CD: rowData?.COMP_CD,
        ENT_BRANCH_CD: rowData?.BRANCH_CD,
      };

      const extraReq =
        FLAG === "N"
          ? {
              FORCE_EXP_DT: rowData?.FORCE_EXP_DT,
              LIMIT_AMOUNT: rowData?.LIMIT_AMOUNT,
              REMARKS:
                "Reject Force Expire Entry From Limit Confirmation Screen",
              ACTIVITY_TYPE: "LIMIT CONFIRMATION",
              TRAN_DT: rowData?.TRAN_DT,
              CONFIRM_FLAG: rowData?.CONFIRMED,
              USER_DEF_REMARKS: t("WrongLimitConfiramtion", {
                docCD,
                interpolation: { escapeValue: false },
              }),
              ENTERED_BY: rowData?.ENTERED_BY,
              TRAN_TYPE: "Force Expire",
            }
          : {};

      limitCfm.mutate({ ...baseReq, ...extraReq });
    }
  };

  return (
    <Dialog
      open={true}
      fullWidth={true}
      PaperProps={{
        style: {
          maxWidth: "1335px",
        },
      }}
    >
      {limitCfm.isError || dynFieldData?.isError ? (
        <AppBar position="relative" color="primary">
          <Alert
            severity="error"
            errorMsg={
              limitCfm?.error?.error_msg ??
              dynFieldData?.error?.error_msg ??
              "Unknow Error"
            }
            errorDetail={
              limitCfm?.error?.error_detail ??
              dynFieldData?.error?.error_msg ??
              ""
            }
            color="error"
          />
        </AppBar>
      ) : null}

      <Box
        sx={{
          position: "relative",
          height:
            dynFieldData?.isLoading || dynFieldData?.isFetching
              ? "calc(100vh - 600px)"
              : "",
        }}
      >
        <EnfinityLoader
          loading={dynFieldData?.isLoading || dynFieldData?.isFetching}
        />
        <FormWrapper
          key={"limit-confirmation-Form"}
          subHeaderLabel={`${(
            rows?.[0]?.data?.COMP_CD +
            "-" +
            rows?.[0]?.data?.BRANCH_CD +
            "-" +
            rows?.[0]?.data?.ACCT_TYPE +
            "-" +
            rows?.[0]?.data?.ACCT_CD
          ).replaceAll(/\s/g, "")}   \u00A0\u00A0   ${
            rows?.[0]?.data?.ACCT_NM
          }   `}
          metaData={reqDataRef.current.updateMetadata as MetaDataType}
          initialValues={rows?.[0]?.data ?? {}}
          displayMode="view"
          onSubmitHandler={() => {}}
          hideDisplayModeInTitle={true}
          formStyle={{}}
        >
          {({ isSubmitting, handleSubmit }) => {
            return (
              <>
                {!dynFieldData?.isError && (
                  <>
                    <GradientButton
                      color="primary"
                      onClick={() => onClickHandle({ FLAG: "Y" })}
                      shortcut="alt"
                      eventKey="c"
                    >
                      {t("Confirm")}
                    </GradientButton>
                    <GradientButton
                      color="primary"
                      onClick={() => {
                        if (rows?.[0]?.data?.STATUS_FLAG === "E") {
                          onClickHandle({ FLAG: "N" });
                        } else {
                          setDeletePopup(true);
                        }
                      }}
                      shortcut="alt"
                      eventKey="r"
                    >
                      {t("Reject")}
                    </GradientButton>
                  </>
                )}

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
        </FormWrapper>
      </Box>

      {deletePopup && (
        <RemarksAPIWrapper
          TitleText={t("EnterRemovalRemarks", {
            label: label,
            interpolation: { escapeValue: false },
          })}
          label={"RemovalRemarks"}
          onActionNo={() => setDeletePopup(false)}
          onActionYes={(val, rows) => {
            let SpecialChar = sessionStorage.getItem("specialChar");
            const containsAnyCharacter = (value, chars) => {
              for (let i = 0; i < value.length; i++) {
                if (chars.includes(value[i])) {
                  return true;
                }
              }
              return false;
            };

            const result = containsAnyCharacter(val, SpecialChar);
            if (result) {
              MessageBox({
                messageTitle: "ValidationFailed",
                icon: "WARNING",
                message: "SpecialCharacterNotAllowedRemove",
                defFocusBtnName: "Ok",
              });
            } else {
              let ApiReq = {
                COMP_CD: rows.COMP_CD,
                BRANCH_CD: rows.BRANCH_CD,
                TRAN_CD: rows.TRAN_CD,
                FORCE_EXP_DT: rows?.FORCE_EXP_DT
                  ? format(new Date(rows?.FORCE_EXP_DT), "dd-MMM-yyyy")
                  : "",
                ACCT_TYPE: rows.ACCT_TYPE,
                ACCT_CD: rows.ACCT_CD,
                LIMIT_AMOUNT: rows.LIMIT_AMOUNT,
                ENT_COMP_CD: rows?.COMP_CD,
                ENT_BRANCH_CD: rows?.BRANCH_CD,
                REMARKS: rows?.REMARKS ?? "",
                ACTIVITY_TYPE: "LIMIT CONFIRMATION",
                TRAN_DT: rows?.TRAN_DT
                  ? format(new Date(rows?.TRAN_DT), "dd-MMM-yyyy")
                  : "",
                USER_DEF_REMARKS: val ?? defaultRemarkValue,
                CONFIRM_FLAG: rows.CONFIRMED,
                ENTERED_BY: rows.ENTERED_BY,
                STATUS_FLAG: rows?.STATUS_FLAG,
                TRAN_TYPE: "Delete",
                FLAG: "N",
              };
              limitCfm.mutate(ApiReq);
            }
          }}
          isLoading={limitCfm?.isLoading}
          isEntertoSubmit={true}
          AcceptbuttonLabelText="Ok"
          CanceltbuttonLabelText="Cancel"
          open={deletePopup}
          rows={rows?.[0]?.data}
          defaultValue={defaultRemarkValue}
        />
      )}
    </Dialog>
  );
};
