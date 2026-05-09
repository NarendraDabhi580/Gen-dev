import {
  usePopupContext,
  utilFunction,
  RemarksAPIWrapper,
  queryClient,
  LoaderPaperComponent,
  Alert,
} from "@acuteinfo/common-base";
import { AuthContext } from "pages_audit/auth";
import React, { useContext, useEffect, useState } from "react";
import { useMutation, useQuery } from "react-query";

import { enqueueSnackbar } from "notistack";
import { t } from "i18next";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import { chequeBookCfm, saveChequebookData, validateCheqbkCfm } from "../api";
import EnfinityLoader from "components/common/loader/EnfinityLoader";
import { AppBar, Box, Dialog } from "@mui/material";

export const ChequebookCFMActions = ({
  rowData,
  result,
  id,
  trigger,
  setActionData,
  navigate,
}) => {
  const { authState } = useContext(AuthContext);
  const [isDelete, setIsDelete] = useState(false);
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

  // API calling function for data confirm od reject
  const chequeBkCfm: any = useMutation("chequeBookCfm", chequeBookCfm, {
    onError: () => {
      CloseMessageBox();
    },
    onSuccess: (data, variables) => {
      navigate(".");
      CloseMessageBox();
      const resultData = {
        screenFlag: "chequebookCFM",
        COMP_CD: authState?.companyID,
        BRANCH_CD: rowData?.BRANCH_CD,
        FROM_DATE: result?.variables?.FROM_DATE ?? authState.workingDate,
        TO_DATE: result?.variables?.TO_DATE ?? authState.workingDate,
        USERNAME: authState?.user?.id ?? "",
        FLAG: variables?.FLAG ?? "",
      };

      if (data?.[0]?.STATUS === "999") {
        MessageBox({
          messageTitle: "InvalidConfirmation",
          message: data?.message || data?.[0]?.MESSAGE,
          icon: "ERROR",
        });
      } else {
        result.mutate(resultData);
        enqueueSnackbar(
          t(
            variables?.IS_CONFIMED ? "DataConfirmMessage" : "DataRejectMessage"
          ),
          { variant: "success" }
        );
      }
    },
  });

  const chequeBkDeleteData: any = useMutation(
    "saveChequebookData",
    saveChequebookData,
    {
      onSuccess: (data, variables) => {
        navigate(".");
        setIsDelete(false);
        result.mutate({
          screenFlag: "chequebookCFM",
          COMP_CD: authState?.companyID,
          BRANCH_CD: rowData?.BRANCH_CD,
          FROM_DATE: result?.variables?.FROM_DATE ?? authState.workingDate,
          TO_DATE: result?.variables?.TO_DATE ?? authState.workingDate,
          USERNAME: authState?.user?.id ?? "",
          FLAG: rowData?.REQ_FLAG ?? "",
        });
        enqueueSnackbar(t("deleteSuccessfully"), { variant: "success" });
      },
      onError: () => {
        setIsDelete(false);
      },
    }
  );

  const { isLoading, isError, isFetching, error } = useQuery<any, any>(
    ["validateCheqbkCfm", trigger],
    () =>
      validateCheqbkCfm({
        BRANCH_CD: rowData?.BRANCH_CD,
        CONFIRMFLAG: id === "CONFIRM" ? "Y" : "N",
        BFRAFLR: rowData?.REQ_FLAG,
        AUTO_CHQBK_FLAG: rowData?.AUTO_CHQBK_FLAG,
        AUTO_CHQBK_PRINT_FLAG: rowData?.AUTO_CHQBK_PRINT_FLAG,
        SCREEN_REF: docCD,
      }),
    {
      onSuccess: async (data) => {
        const messagebox = async (msgTitle, msg, buttonNames, icon) => {
          let buttonName = await MessageBox({
            messageTitle: msgTitle,
            message: msg,
            buttonNames: buttonNames,
            icon: icon,
          });
          return buttonName;
        };
        let apiReq = {
          IS_CONFIMED: id === "CONFIRM" ? true : false,
          FLAG: rowData?.REQ_FLAG,
          COMP_CD: authState?.companyID,
          BRANCH_CD: rowData?.BRANCH_CD,
          TRAN_CD: rowData?.TRAN_CD,
          AUTO_CHQBK_PRINT_FLAG: rowData?.AUTO_CHQBK_PRINT_FLAG,
          LAST_ENTERED_BY: rowData?.LAST_ENTERED_BY,
          AUTO_CHQBK_FLAG: rowData?.AUTO_CHQBK_FLAG,
        };
        if (data?.length) {
          for (let i = 0; i < data?.length; i++) {
            if (data[i]?.O_STATUS !== "0") {
              let btnName = await messagebox(
                data[i]?.O_MSG_TITLE
                  ? data[i]?.O_MSG_TITLE
                  : data[i]?.O_STATUS === "999"
                  ? "ValidationFailed"
                  : data[i]?.O_STATUS === "99"
                  ? "confirmation"
                  : "ALert",
                data[i]?.O_MESSAGE,
                data[i]?.O_STATUS === "99" ? ["Yes", "No"] : ["Ok"],
                data[i]?.O_STATUS === "999"
                  ? "ERROR"
                  : data[i]?.O_STATUS === "99"
                  ? "CONFIRM"
                  : "WARNING"
              );
              if (btnName === "No" || data[i]?.O_STATUS === "999") {
                return;
              }
            } else {
              if (id === "CONFIRM" && data[i]?.O_STATUS === "0") {
                let res = await MessageBox({
                  messageTitle: t("confirmation"),
                  message: t("AreYouSureToConfirm"),
                  buttonNames: ["Yes", "No"],
                  defFocusBtnName: "Yes",
                  loadingBtnName: ["Yes"],
                  icon: "CONFIRM",
                });
                if (res === "Yes") {
                  chequeBkCfm.mutate(apiReq);
                }
              } else if (id === "REJECT" && data[i]?.O_STATUS === "0") {
                setIsDelete(true);
              }
            }
          }
        }
      },
    }
  );

  const hasError =
    isError || chequeBkDeleteData?.isError || chequeBkCfm?.isError;

  const isLoadingState = isLoading || isFetching;

  const errorMsg =
    error?.error_msg ??
    chequeBkDeleteData?.error?.error_msg ??
    chequeBkCfm?.error?.error_msg ??
    "Unknown Error";

  const errorDetail =
    error?.error_detail ??
    chequeBkDeleteData?.error?.error_detail ??
    chequeBkCfm?.error?.error_detail ??
    "";

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["validateCheqbkCfm", trigger]);
    };
  }, []);

  return (
    <>
      {/* 🔴 Error Dialog */}
      {hasError && (
        <Dialog
          open
          fullWidth
          onClose={() => setActionData((prev) => ({ ...prev, isOpen: false }))}
          PaperProps={{
            style: { maxWidth: "1200px", padding: "5px" },
          }}
        >
          <AppBar position="relative" color="primary">
            <Alert
              severity="error"
              errorMsg={errorMsg}
              errorDetail={errorDetail}
              color="error"
            />
          </AppBar>
        </Dialog>
      )}

      {/* 🟡 Delete Remarks */}
      {!hasError && isDelete && (
        <RemarksAPIWrapper
          TitleText={t("EnterRemovalRemarks", {
            label,
            interpolation: { escapeValue: false },
          })}
          label="RemovalRemarks"
          onActionNo={() => setIsDelete(false)}
          preventSpecialChars={sessionStorage.getItem("specialChar")}
          onActionYes={(val, rows) => {
            const SpecialChar = sessionStorage.getItem("specialChar");

            const hasSpecialChar = [...val].some((ch) =>
              SpecialChar?.includes(ch)
            );

            if (hasSpecialChar) {
              MessageBox({
                messageTitle: "ValidationFailed",
                icon: "WARNING",
                message: "SpecialCharacterNotAllowedRemove",
                defFocusBtnName: "Ok",
              });
              return;
            }

            chequeBkDeleteData.mutate({
              _isNewRow: false,
              _isDeleteRow: true,
              BRANCH_CD: rows.BRANCH_CD,
              COMP_CD: rows.COMP_CD,
              TRAN_CD: rows.TRAN_CD,
              ENTERED_COMP_CD: rows.ENTERED_COMP_CD,
              ENTERED_BRANCH_CD: rows.ENTERED_BRANCH_CD,
              ACCT_TYPE: rows.ACCT_TYPE,
              ACCT_CD: rows.ACCT_CD,
              ACTIVITY_TYPE: "CHEQUE BOOK CONFIRMATION",
              TRAN_DT: rows.TRAN_DT,
              CONFIRMED: rows.CONFIRMED,
              USER_DEF_REMARKS: val || defaultRemarkValue,
              ENTERED_BY: rows.ENTERED_BY,
              AMOUNT: rows.AMOUNT,
            });
          }}
          isLoading={chequeBkDeleteData?.isLoading}
          isEntertoSubmit
          AcceptbuttonLabelText="Ok"
          CanceltbuttonLabelText="Cancel"
          open={isDelete}
          rows={rowData}
          defaultValue={defaultRemarkValue}
        />
      )}

      {/* 🔵 Loader */}
      {!hasError && !isDelete && isLoadingState && (
        <Dialog
          open
          fullWidth
          onClose={() => setActionData((prev) => ({ ...prev, isOpen: false }))}
          PaperProps={{
            style: {
              maxWidth: "1215px",
              padding: "5px",
              backgroundColor: "transparent",
              height: "20vh",
            },
          }}
        >
          <EnfinityLoader loading={isLoadingState} />
        </Dialog>
      )}
    </>
  );
};
