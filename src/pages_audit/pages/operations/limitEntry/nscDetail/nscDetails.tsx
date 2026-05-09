import React, { useCallback, useContext } from "react";
import { useQueries } from "react-query";
import { getLimitNSCdetail } from "../api";
import { AppBar, Dialog } from "@mui/material";
import { AuthContext } from "pages_audit/auth";
import { nscDetailGridData } from "./nscDetailsGridMetadata";
import { Route, Routes, useNavigate } from "react-router-dom";
import { NSCFormDetail } from "./nscFormDetail/nscFormDetail";
import { Alert, GridWrapper, ActionTypes } from "@acuteinfo/common-base";
import { useDialogContext } from "components/common/custom/DialogContext";

export const NscDetails = ({ navigate, reqData }) => {
  const nscAction: ActionTypes[] = [
    {
      actionName: "nscFormDetail",
      actionLabel: "ViewDetail",
      multiple: false,
      rowDoubleClick: true,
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
  const { authState } = useContext(AuthContext);
  const navigateForm = useNavigate();

  const nscDetails: any = useQueries([
    {
      queryKey: [
        "nscDetails",
        authState?.companyID,
        reqData?.BRANCH_CD,
        reqData?.ACCT_TYPE,
        reqData?.ACCT_CD,
      ],
      queryFn: () =>
        getLimitNSCdetail({
          COMP_CD: authState?.companyID,
          BRANCH_CD: reqData?.BRANCH_CD,
          ACCT_TYPE: reqData?.ACCT_TYPE,
          ACCT_CD: reqData?.ACCT_CD,
        }),
    },
  ]);

  const { trackDialogClass } = useDialogContext();

  const setCurrentAction = useCallback(
    (data) => {
      if (data?.name === "nscFormDetail") {
        navigateForm(data?.name, {
          state: data?.rows,
        });
      } else if (data?.name === "close") {
        trackDialogClass("main");
        navigate(".");
      } else {
        navigate(data?.name, {
          state: data?.rows,
        });
      }
    },
    [navigate]
  );

  return (
    <Dialog
      open={true}
      className="nscDetail"
      PaperProps={{
        style: {
          maxWidth: "1385px",
          padding: "5px",
        },
      }}
    >
      <>
        {nscDetails?.[0]?.isError && (
          <AppBar position="relative" color="primary">
            <Alert
              severity="error"
              errorMsg={nscDetails?.[0]?.error?.error_msg ?? "Unknow Error"}
              errorDetail={nscDetails?.[0]?.error?.error_detail ?? ""}
              color="error"
            />
          </AppBar>
        )}
        <GridWrapper
          key={`nsc-Details-GridData`}
          finalMetaData={nscDetailGridData}
          data={nscDetails?.[0]?.data ?? []}
          setData={() => {}}
          loading={nscDetails?.[0]?.isLoading || nscDetails?.[0]?.isFetching}
          actions={nscAction}
          setAction={setCurrentAction}
        />
        <Routes>
          <Route
            path="nscFormDetail"
            element={
              <NSCFormDetail navigate={navigateForm} reqData={reqData} />
            }
          />
        </Routes>
      </>
    </Dialog>
  );
};
