import {
  ActionTypes,
  Alert,
  GridWrapper,
  queryClient,
  RemarksAPIWrapper,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import React, { useCallback, useContext, useEffect, useRef } from "react";
import { limitEntryGridMetaData } from "./limtEntryGridMetadata";
import { isEqual, startOfDay } from "date-fns";
import { AuthContext } from "pages_audit/auth";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQueries } from "react-query";
import { crudLimitEntryData, getLimitDTL, validateDelete } from "../api";
import { AppBar, Dialog } from "@mui/material";
import { ForceExpire } from "./forceExpire/forceExpire";
import { t } from "i18next";
import { enqueueSnackbar } from "notistack";

export const LimitDetails = ({ setIsData, reqData }) => {
  const { authState } = useContext(AuthContext);
  const { MessageBox } = usePopupContext();
  const navigate = useNavigate();
  const [isDelete, setIsDelete] = React.useState(false);
  const myDeleteRef = useRef<any>({});
  const label =
    utilFunction.getDynamicLabel(
      useLocation().pathname,
      authState?.menulistdata,
      true
    ) ?? "";
  let defaultRemarkValue = t("WrongEntry", {
    label: label?.toUpperCase(),
    interpolation: { escapeValue: false },
  });
  const actions: ActionTypes[] = [
    {
      actionName: "forceExpire",
      actionLabel: "",
      multiple: false,
      rowDoubleClick: true,
      isNodataThenShow: true,
    },

    {
      actionName: "forceExpire",
      actionLabel: "ForceExpire",
      multiple: false,
      rowDoubleClick: false,
      shouldExclude: (data) => data?.[0]?.data?.ALLOW_FORCE_EXP !== "Y",
    },
    {
      actionName: "forceExpire",
      actionLabel: "ViewDetail",
      multiple: false,
      rowDoubleClick: false,
      shouldExclude: (data) => {
        return data?.[0]?.data?.ALLOW_FORCE_EXP === "Y";
      },
    },
    {
      actionName: "close",
      actionLabel: "Close",
      multiple: undefined,
      rowDoubleClick: false,
      alwaysAvailable: true,
      shortcut: "alt",
      eventKey: "x",
    },
  ];

  const getLimitDetail: any = useQueries([
    {
      queryKey: [
        "getLimitGridData",
        authState?.companyID,
        reqData?.ACCT_CD,
        reqData?.ACCT_TYPE,
        reqData?.BRANCH_CD,
        authState?.workingDate,
        authState?.role,
      ],
      queryFn: () =>
        getLimitDTL({
          COMP_CD: authState?.companyID,
          ACCT_CD: reqData?.ACCT_CD,
          ACCT_TYPE: reqData?.ACCT_TYPE,
          BRANCH_CD: reqData?.BRANCH_CD,
          GD_TODAY_DT: authState?.workingDate,
          USER_LEVEL: authState?.role,
        }),
    },
  ]);
  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getLimitGridData"]);
    };
  }, []);

  useEffect(() => {
    limitEntryGridMetaData.gridConfig.subGridLabel = `\u00A0\u00A0 ${(
      authState?.companyID +
      " - " +
      reqData?.BRANCH_CD +
      " - " +
      reqData?.ACCT_TYPE +
      " - " +
      reqData?.ACCT_CD?.padStart(6, "0")?.padEnd(20, " ")
    ).replaceAll(/\s/g, "")} —  ${reqData?.ACCT_NM}`;
  }, []);

  const validateDeleteData: any = useMutation(
    "validateDelete",
    validateDelete,
    {
      onSuccess: async (data, variables) => {
        if (data?.[0]?.O_STATUS === "999" && data?.[0]?.O_RESTRICT) {
          MessageBox({
            messageTitle: "InvalidDeleteOperation",
            message: data?.[0]?.O_RESTRICT,
            icon: "ERROR",
            defFocusBtnName: "Ok",
          });
        } else if (data?.[0]?.O_STATUS === "0") {
          setIsDelete(true);
          myDeleteRef.current.deleteReq = variables;
        }
      },
    }
  );

  const removeLimitData: any = useMutation(
    "crudLimitEntryData",
    crudLimitEntryData,
    {
      onSuccess: () => {
        setIsDelete(false);
        enqueueSnackbar(t("deleteSuccessfully"), { variant: "success" });
        getLimitDetail?.[0]?.refetch();
      },
    }
  );

  const setCurrentAction = useCallback(
    async (data) => {
      const areTimesEqual = isEqual(
        startOfDay(new Date(authState?.workingDate)) ?? "",
        startOfDay(new Date(data?.rows?.[0]?.data?.ENTERED_DATE)) ?? ""
      );
      if (data?.name === "close") {
        setIsData((old) => ({ ...old, isDetailsOpen: false }));
      } else if (data?.name === "forceExpire" && areTimesEqual) {
        MessageBox({
          messageTitle: "ValidationFailed",
          message: "SamedayForceExpirenotallowed",
          icon: "ERROR",
        });
      } else if (data?.name === "forceExpire") {
        const shouldForceExp = data?.rows?.[0]?.data?.ALLOW_FORCE_EXP === "Y";
        if (shouldForceExp) {
          const res = await MessageBox({
            messageTitle: "confirmation",
            message: "AreYouSureForceExpLimit",
            buttonNames: ["Yes", "No"],
            defFocusBtnName: "Yes",
            icon: "CONFIRM",
          });

          if (res !== "Yes") return;
        }
        navigate(data?.name, { state: data?.rows });
      }
    },
    [navigate]
  );

  return (
    <Dialog
      open={true}
      className="limitDetails"
      PaperProps={{
        style: {
          maxWidth: "1385px",
          padding: "5px",
        },
      }}
    >
      {getLimitDetail?.[0]?.isError ||
      validateDeleteData?.isError ||
      removeLimitData?.isError ? (
        <AppBar position="relative" color="primary">
          <Alert
            severity="error"
            errorMsg={
              getLimitDetail?.[0]?.error?.error_msg ??
              validateDeleteData?.error?.error_msg ??
              removeLimitData?.error?.error_msg ??
              "Unknow Error"
            }
            errorDetail={
              getLimitDetail?.[0]?.error?.error_detail ??
              validateDeleteData?.error?.error_detail ??
              removeLimitData?.error?.error_detail ??
              ""
            }
            color="error"
          />
        </AppBar>
      ) : null}
      <GridWrapper
        key={`limitentrygridMetaData`}
        finalMetaData={limitEntryGridMetaData}
        data={getLimitDetail?.[0]?.data ?? []}
        loading={
          getLimitDetail?.[0]?.isLoading ||
          getLimitDetail?.[0]?.isFetching ||
          validateDeleteData?.isLoading
        }
        setData={() => {}}
        actions={actions}
        setAction={setCurrentAction}
        refetchData={() => getLimitDetail?.[0]?.refetch()}
        onClickActionEvent={(index, id, data) => {
          validateDeleteData.mutate({
            ...data,
            COMP_CD: authState?.companyID ?? "",
            WORKING_DATE: authState?.workingDate ?? "",
          });
        }}
      />
      <Routes>
        <Route
          path="forceExpire/*"
          element={
            <ForceExpire navigate={navigate} getLimitDetail={getLimitDetail} />
          }
        />
      </Routes>

      {isDelete && (
        <RemarksAPIWrapper
          TitleText={t("EnterRemovalRemarks", {
            label: label,
            interpolation: { escapeValue: false },
          })}
          label="Removal Remarks"
          onActionNo={() => {
            setIsDelete(false);
          }}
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
              let deleteReqPara = {
                _isNewRow: false,
                _isDeleteRow: true,
                BRANCH_CD: rows.BRANCH_CD,
                TRAN_CD: rows.TRAN_CD,
                ACCT_TYPE: rows.ACCT_TYPE,
                ACCT_CD: rows.ACCT_CD,
                LIMIT_AMOUNT: rows.LIMIT_AMOUNT,
                ACTIVITY_TYPE: "LIMIT ENTRY SCREEN",
                TRAN_DT: rows.TRAN_DT,
                CONFIRMED: rows.CONFIRMED,
                ENTERED_BY: rows.ENTERED_BY,
                SHORT_LMT_FLAG: rows.SHORT_LMT_FLAG,
                USER_DEF_REMARKS: val ?? defaultRemarkValue,
              };
              removeLimitData.mutate(deleteReqPara);
            }
          }}
          isLoading={removeLimitData?.isLoading}
          isEntertoSubmit={true}
          AcceptbuttonLabelText="Ok"
          CanceltbuttonLabelText="Cancel"
          open={isDelete}
          rows={myDeleteRef.current.deleteReq}
          defaultValue={defaultRemarkValue}
        />
      )}
    </Dialog>
  );
};
