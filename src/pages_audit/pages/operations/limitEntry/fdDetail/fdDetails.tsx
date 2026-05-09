import React, { useContext, useEffect, useState } from "react";
import { useMutation } from "react-query";
import { getLimitFDdetail } from "../api";
import { AppBar, Dialog } from "@mui/material";
import { AuthContext } from "pages_audit/auth";
import { fdDetailGridData } from "./fdDetailsGridMetaData";
import {
  usePopupContext,
  Alert,
  GridWrapper,
  ActionTypes,
} from "@acuteinfo/common-base";
import { useDialogContext } from "components/common/custom/DialogContext";

export const FdDetails = ({ navigate, reqData }) => {
  const fdAction: ActionTypes[] = [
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
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const { trackDialogClass } = useDialogContext();
  const fdDetail: any = useMutation("getLimitFDdetail", getLimitFDdetail, {
    onSuccess: (data) => {
      CloseMessageBox();
      if (data?.[0]?.MESSAGE) {
        navigate(".");
        MessageBox({
          messageTitle: "AccountDescription",
          message: data?.[0]?.MESSAGE,
        });
      } else {
        setOpenDialog(true);
      }
    },
  });

  useEffect(() => {
    async function apiCall() {
      let buttonName = await MessageBox({
        messageTitle: "confirmation",
        message: `WhichFDdoyouwanttoview`,
        buttonNames: ["LienMarked", "All", "Cancel"],
        loadingBtnName: ["LienMarked", "All"],
        defFocusBtnName: "LienMarked",
        icon: "CONFIRM",
      });
      if (buttonName === "LienMarked" || buttonName === "All") {
        trackDialogClass("main");
        let flagValue: string | null = null;
        if (buttonName === "LienMarked") {
          flagValue = "L";
        } else if (buttonName === "All") {
          flagValue = "C";
        }
        fdDetail.mutate({
          COMP_CD: authState?.companyID,
          ACCT_CD: reqData?.ACCT_CD,
          ACCT_TYPE: reqData?.ACCT_TYPE,
          BRANCH_CD: reqData?.BRANCH_CD,
          LOGIN_COMP_CD: authState?.companyID,
          FLAG: flagValue,
        });
      } else {
        trackDialogClass("main");
        navigate(".");
      }
    }
    apiCall();
  }, []);

  return (
    <Dialog
      open={openDialog}
      fullWidth={true}
      PaperProps={{
        style: {
          maxWidth: "1150px",
          padding: "5px",
        },
      }}
    >
      <>
        {fdDetail.isError && (
          <AppBar position="relative" color="primary">
            <Alert
              severity="error"
              errorMsg={fdDetail?.error?.error_msg ?? "Unknow Error"}
              errorDetail={fdDetail?.error?.error_detail ?? ""}
              color="error"
            />
          </AppBar>
        )}
        <GridWrapper
          key={`fd-Detail-GridData`}
          finalMetaData={fdDetailGridData}
          data={fdDetail.data ?? []}
          setData={() => {}}
          loading={fdDetail.isLoading}
          actions={fdAction}
          setAction={() => {
            navigate(".");
          }}
        />
      </>
    </Dialog>
  );
};
