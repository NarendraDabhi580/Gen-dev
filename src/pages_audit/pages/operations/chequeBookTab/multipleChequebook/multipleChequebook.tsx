import { AppBar, Dialog } from "@mui/material";
import React, { useCallback, useContext, useEffect, useState } from "react";
import { multipleChequebookGridData } from "./multipleChequebookMetadata";
import { useLocation } from "react-router-dom";
import {
  GridWrapper,
  GridMetaDataType,
  ActionTypes,
  queryClient,
  Alert,
} from "@acuteinfo/common-base";
import { getdocCD } from "components/utilFunction/function";
import { AuthContext } from "pages_audit/auth";
import { useDialogContext } from "components/common/custom/DialogContext";
import { useQuery } from "react-query";
import { getMultiChequeBkDtl } from "../api";
export const MultipleChequebook = ({ navigate, validateInsertData }) => {
  const ChequeBKPopUpAction: ActionTypes[] = [
    {
      actionName: "save",
      actionLabel: "Save",
      multiple: false,
      rowDoubleClick: false,
      alwaysAvailable: true,
      shortcut: "alt",
      eventKey: "s",
    },
    {
      actionName: "close",
      actionLabel: "Close",
      multiple: false,
      rowDoubleClick: false,
      alwaysAvailable: true,
      shortcut: "alt",
      eventKey: "x",
    },
  ];

  const { state: rowsData }: any = useLocation();
  const { authState } = useContext(AuthContext);
  const { trackDialogClass } = useDialogContext();
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

  const multipleChequeBkDtl = useQuery<any, any>(["getMultiChequeBkDtl"], () =>
    getMultiChequeBkDtl({
      BRANCH_CD: rowsData?.BRANCH_CD ?? "",
      ACCT_TYPE: rowsData?.ACCT_TYPE ?? "",
      ACCT_CD: rowsData?.ACCT_CD ?? "",
      CHEQUE_FROM: rowsData?.CHEQUE_FROM ?? "",
      CHEQUE_TO: rowsData?.CHEQUE_TO ?? "",
      NO_OF_CHQBK: rowsData?.NO_OF_CHQBK ?? "",
      CHQ_TOTAL: rowsData?.CHEQUE_TOTAL ?? rowsData?.CHEQUE_TOTALS,
      AMOUNT: rowsData?.AMOUNT ?? "",
      GST: rowsData?.SERVICE_TAX ?? "",
      SCREEN_REF: docCD ?? "",
    })
  );

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getMultiChequeBkDtl"]);
    };
  }, []);

  const setCurrentAction = useCallback(
    (data) => {
      if (data.name === "save") {
        validateInsertData.mutate({
          COMP_CD: rowsData?.COMP_CD,
          BRANCH_CD: rowsData?.BRANCH_CD,
          ACCT_TYPE: rowsData?.ACCT_TYPE,
          ACCT_CD: rowsData?.ACCT_CD,
          AMOUNT: rowsData?.AMOUNT,
          SERVICE_TAX: rowsData?.SERVICE_TAX,
          CHEQUE_FROM: rowsData?.CHEQUE_FROM,
          CHEQUE_TO: rowsData?.CHEQUE_TO,
          AUTO_CHQBK_FLAG: rowsData?.AUTO_CHQBK_FLAG,
          SR_CD: rowsData?.SR_CD,
          STATUS: rowsData?.STATUS,
          SCREEN_REF: docCD,
        });
        navigate(".");
      } else {
        navigate(".");
      }
      trackDialogClass("main");
    },
    [navigate]
  );

  return (
    <>
      <Dialog
        open={true}
        fullWidth={true}
        className="multiChequebook"
        PaperProps={{
          style: {
            maxWidth: "644px",
            padding: "5px",
          },
        }}
      >
        {multipleChequeBkDtl?.isError && (
          <AppBar position="relative" color="primary">
            <Alert
              severity="error"
              errorMsg={multipleChequeBkDtl?.error?.error_msg ?? "Unknow Error"}
              errorDetail={multipleChequeBkDtl?.error?.error_detail ?? ""}
              color="error"
            />
          </AppBar>
        )}
        <GridWrapper
          key={`multiple-ChequebookGridData`}
          finalMetaData={multipleChequebookGridData as GridMetaDataType}
          data={multipleChequeBkDtl?.data ?? []}
          setData={() => {}}
          actions={ChequeBKPopUpAction}
          loading={
            multipleChequeBkDtl?.isLoading || multipleChequeBkDtl?.isFetching
          }
          setAction={setCurrentAction}
        />
      </Dialog>
    </>
  );
};
