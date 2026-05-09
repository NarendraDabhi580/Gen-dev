import React from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Chip,
  CircularProgress,
} from "@mui/material";
import { useLocation } from "react-router-dom";
import {
  Alert,
  GradientButton,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";

import { useMutation } from "react-query";
import { saveAccountPhotoDtl, saveMultiCardScanData } from "./api";
import { t } from "i18next";
import { useTypeStyles } from "./style";
import { enqueueSnackbar } from "notistack";
import { isEqual } from "lodash";

type CardScanningHeaderProps = {
  authState: any;
  state: any;
  updateState: any;
  gridRef: any;
  screenFlag: string;
  docCD: string;
};

const CardScanningHeader: React.FC<CardScanningHeaderProps> = ({
  authState,
  state,
  updateState,
  gridRef,
  screenFlag,
  docCD,
}) => {
  const location = useLocation();
  const headerClasses = useTypeStyles();
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const handleFormReset = (data) => {
    enqueueSnackbar(data, {
      variant: "success",
    });

    updateState({
      photo: null,
      sign: null,
      photoSize: "0",
      signSize: "0",
      retrievedData: [],
      accountDetails: [],
      selectedRow: {},
    });
  };

  const savePhotoSign = useMutation(saveAccountPhotoDtl, {
    onError: (error: any) => {
      MessageBox({
        messageTitle: "Error",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
    onSuccess: (data) => {
      updateState({
        isReset: false,
      });
      const messageDetails = data?.messageDetails ?? "";
      if (data?.status === "999") {
        MessageBox({
          messageTitle: "Error",
          message: messageDetails,
          icon: "ERROR",
        });
      } else {
        handleFormReset(data?.message);
        CloseMessageBox();
      }
    },
  });
  const saveMultiPhotoSign = useMutation(saveMultiCardScanData, {
    onError: async (error: any) => {
      await MessageBox({
        messageTitle: "Error",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
    onSuccess: (data) => {
      const status = data?.status;
      const messageDetails = data?.messageDetails ?? "";
      const message = data?.[0]?.O_MESSAGE;

      if (status === "999") {
        MessageBox({
          messageTitle: "Error",
          message: messageDetails,
          icon: "ERROR",
        });
      } else {
        handleFormReset(message);
        CloseMessageBox();
      }
    },
  });

  const handleSaveOrEdit = async () => {
    const { formMode, photo, sign, accountDetails, retrievedData } = state;

    const { user, companyID } = authState || {};
    const firstRecord = retrievedData?.[0];
    const isCardScanning = screenFlag === "CARDSCANING";

    const isPhotoSame = isEqual(firstRecord?.ACCT_PHOTO, photo);
    const isSignSame = isEqual(firstRecord?.ACCT_SIGN, sign);

    const toggleFormMode = (mode: "view" | "edit") =>
      updateState({ formMode: mode });

    if (formMode === "view") return toggleFormMode("edit");

    if (isCardScanning && isPhotoSame && isSignSame) {
      toggleFormMode("view");
      return;
    }

    const btnName = await MessageBox({
      message: "AreYouSaveThisRecord",
      messageTitle: "Confirmation",
      buttonNames: ["Yes", "No"],
      icon: "CONFIRM",
      loadingBtnName: ["Yes"],
    });

    if (btnName !== "Yes") return;

    const commonParams = {
      BRANCH_CD: user?.branchCode ?? "",
      COMP_CD: companyID ?? "",
      ACCT_TYPE: accountDetails?.[1]?.ACCT_TYPE ?? "",
      ACCT_PHOTO: photo ?? "",
      ACCT_SIGN: sign ?? "",
      ACCT_CD: accountDetails?.[1]?.ACCT_CD ?? "",
    };

    if (isCardScanning) {
      return savePhotoSign?.mutateAsync(commonParams);
    }

    const result = gridRef?.current?.cleanData() ?? [];

    const requiredKeys = new Set([
      "FROM_LIMIT",
      "TO_LIMIT",
      "ACT_FLAG",
      "J_TYPE",
      "SR_CD",
      "SIGN_GROUP",
      "ACCT_MODE",
      "SCAN_IMG",
      "SCAN_SIGN",
      "ACCT_PHOTO",
      "ACCT_SIGN",
      "PHOTO_SIZE",
      "SIGN_SIZE",
    ]);

    const filteredDataWithScanFlags = state?.editableGridData?.map((item) => {
      const filteredEntries = item
        ? Object.entries(item).filter(([key]) => requiredKeys.has(key))
        : [];

      const data = Object.fromEntries(filteredEntries);

      if (data.ACCT_PHOTO === "-") {
        data.SCAN_IMG = "N";
      } else if (data.ACCT_PHOTO === "") {
        data.SCAN_IMG = "Y";
      }

      if (data.ACCT_SIGN === "-") {
        data.SCAN_SIGN = "N";
      } else if (data.ACCT_SIGN === "") {
        data.SCAN_SIGN = "Y";
      }
      if (data.SIGN_GROUP === "") {
        data.SIGN_GROUP = "0";
      }
      data.FROM_LIMIT = data.FROM_LIMIT === "" ? "0" : data.FROM_LIMIT;
      data.TO_LIMIT = data.TO_LIMIT === "" ? "0" : data.TO_LIMIT;
      data.ACCT_PHOTO = data.ACCT_PHOTO === "-" ? "" : data.ACCT_PHOTO;
      data.ACCT_SIGN = data.ACCT_SIGN === "-" ? "" : data.ACCT_SIGN;

      return data;
    });

    saveMultiPhotoSign?.mutateAsync({
      A_ACCT_TYPE: commonParams.ACCT_TYPE,
      A_ACCT_CD: commonParams.ACCT_CD,
      A_COMP_CD: commonParams.COMP_CD,
      A_BRANCH_CD: commonParams.BRANCH_CD,
      DOC_CD: docCD,
      A_SCAN_DTL: filteredDataWithScanFlags,
    });
  };

  return (
    <AppBar
      position="sticky"
      sx={{ top: "40px", zIndex: 999 }}
      color="secondary"
    >
      <Toolbar className={headerClasses.root} variant="dense">
        <Typography
          className={headerClasses.title}
          color="inherit"
          variant="h6"
          component="div"
        >
          {utilFunction.getDynamicLabel(
            location.pathname,
            authState?.menulistdata,
            true
          )}
          <Chip
            style={{ color: "white", marginLeft: "8px" }}
            variant="outlined"
            color="primary"
            size="small"
            label={`${state.formMode} mode`}
          />
        </Typography>
        {state?.retrievedData.length > 0 && (
          <GradientButton
            endIcon={
              savePhotoSign.isLoading ? <CircularProgress size={20} /> : null
            }
            onClick={handleSaveOrEdit}
            color="primary"
          >
            {state.formMode === "view" ? "Edit" : "Save"}
          </GradientButton>
        )}

        <GradientButton
          onClick={() => {
            updateState({
              isRetrivalFormOpen: true,
              photo: null,
              sign: null,
              photoSize: "0",
              signSize: "0",
              retrievedData: [],
              accountDetails: [],
              formMode: "new",
              selectedRow: {},
            });
          }}
          color="primary"
          shortcut="alt"
          eventKey="r"
        >
          {t("Retrieve")}
        </GradientButton>
      </Toolbar>
    </AppBar>
  );
};

export default CardScanningHeader;
