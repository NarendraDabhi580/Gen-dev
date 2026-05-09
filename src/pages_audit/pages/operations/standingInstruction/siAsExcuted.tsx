import { useContext, useEffect, useRef, useState } from "react";
import { siasExecutedGridMetadata } from "./metaData/gridMetaData";
import { AuthContext } from "pages_audit/auth";
import * as API from "./api";
import { CircularProgress, Dialog } from "@mui/material";
import { siasExecute } from "./metaData/metaData";
import { useMutation } from "react-query";
import { enqueueSnackbar } from "notistack";
import { t } from "i18next";
import {
  GridWrapper,
  ActionTypes,
  usePopupContext,
  GradientButton,
  queryClient,
  utilFunction,
  FormWrapper,
  MetaDataType,
} from "@acuteinfo/common-base";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";

const actions: ActionTypes[] = [];

const SIAsExcutedGrid = ({ open, onClose }) => {
  const authController = useContext(AuthContext);
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const formRef = useRef<any>(null);
  const [apiData, setApiData] = useState<any>(null);
  const [oldData, setOldData] = useState(null);
  const isErrorFuncRef = useRef<any>(null);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

  const showData = async () => {
    const formdata = await formRef?.current?.getFieldData();
    if (formdata.ACCT_TYPE && formdata.ACCT_CD) {
      showMutation.mutate({
        companyID: authController?.authState?.companyID ?? "",
        branchCode: authController?.authState?.user?.branchCode ?? "",
        acct_type: formdata.ACCT_TYPE ?? "",
        acct_cd: formdata.ACCT_CD ?? "",
      });
    }
  };

  const showMutation = useMutation(API.getSIAsExcutedData, {
    onError: (error: any) => {
      let errorMsg = t("Unknownerroroccured");
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
      CloseMessageBox();
    },
    onSuccess: (data) => {
      setApiData(data);
      setOldData(data);
      CloseMessageBox();
    },
  });
  const hasErrors = (data = []) => {
    return data?.some(
      (item: any) =>
        item?._error &&
        typeof item?._error === "object" &&
        Object.values(item._error).some((value) => String(value).trim() !== "")
    );
  };
  const handleAllExecutedClick = async () => {
    if (apiData && apiData?.length > 0) {
      const btnName = await MessageBox({
        message: t("CannotRevertBack"),
        messageTitle: t("Confirmation"),
        buttonNames: ["Yes", "No"],
        icon: "CONFIRM",
      });
      if (btnName === "Yes") {
        const updatedData = apiData.map((item) => ({
          ...item,
          SI_EXECUTE_FLG: "C",
        }));
        setApiData(updatedData);
      }
    } else {
      const btnName = await MessageBox({
        message: t("NoRecordFound"),
        messageTitle: t("Error"),
        buttonNames: ["Ok"],
        icon: "ERROR",
        loadingBtnName: ["Ok"],
      });
      if (btnName === "Ok") {
        CloseMessageBox();
      }
    }
  };

  const mutation = useMutation(API.updateSiAsExecute, {
    onError: (error: any) => {
      let errorMsg = t("Unknownerroroccured");
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
      CloseMessageBox();
    },
    onSuccess: (data) => {
      enqueueSnackbar(t("DataUpdatedSuccessfully"), {
        variant: "success",
      });
      showData();
      CloseMessageBox();
    },
  });

  const saveData = async () => {
    const flag = hasErrors(apiData);
    if (flag) {
      const btnName = await MessageBox({
        message: t("PleaseEnterRequiredField"),
        messageTitle: t("Error"),
        buttonNames: ["Ok"],
        icon: "ERROR",
        loadingBtnName: ["Ok"],
      });
      if (btnName === "Ok") {
        CloseMessageBox();
      }
    } else if (apiData && apiData?.length > 0) {
      const olddata: any = oldData;
      const newData: any = apiData;
      const UpdatedNewData = newData.map((rowData) => {
        const {
          COMP_CD,
          DR_ACCT_CD,
          CR_COMP_CD,
          SI_AMOUNT,
          CR_BRANCH_CD,
          CR_ACCT_CD,
          LAST_MODIFIED_DATE,
          EXECUTE_DT,
          DR_ACCT_TYPE,
          LAST_ENTERED_BY,
          BRANCH_CD,
          ENTERED_DATE,
          LAST_MACHINE_NM,
          CR_ACCT_TYPE,
          _displaySequence,
          _error,
          _isTouchedCol,
          _oldData,
          _touched,
          ...others
        } = rowData;
        return { ...others };
      });
      const UpdatedOldData = olddata.map((rowData) => {
        const {
          COMP_CD,
          DR_ACCT_CD,
          CR_COMP_CD,
          SI_AMOUNT,
          CR_BRANCH_CD,
          CR_ACCT_CD,
          LAST_MODIFIED_DATE,
          EXECUTE_DT,
          DR_ACCT_TYPE,
          LAST_ENTERED_BY,
          BRANCH_CD,
          ENTERED_DATE,
          LAST_MACHINE_NM,
          CR_ACCT_TYPE,
          _displaySequence,
          _error,
          _isTouchedCol,
          _oldData,
          _touched,
          ...others
        } = rowData;
        return { ...others };
      });

      const updatedNewData = UpdatedNewData
        ? UpdatedNewData.map((item) => {
            if (item.SI_EXECUTE_FLG === "C") {
              return {
                ...item,
                PROCESS_DT: authController?.authState?.workingDate,
              };
            } else {
              return item;
            }
          })
        : [];
      let updPara: any = utilFunction.transformDetailDataForDML(
        UpdatedOldData || [],
        updatedNewData || [],
        ["INDEX"]
      );
      isErrorFuncRef.current = {
        data: {
          _isNewRow: false,
          DETAILS_DATA: {
            ...updPara,
          },
        },
      };

      const btnName = await MessageBox({
        message: t("SaveData"),
        messageTitle: t("Confirmation"),
        buttonNames: ["Yes", "No"],
        icon: "CONFIRM",
        loadingBtnName: ["Yes"],
      });

      if (btnName === "Yes") {
        mutation.mutate({
          data: { ...isErrorFuncRef.current?.data },
        });
      }
    } else {
      const btnName = await MessageBox({
        message: t("NoDataFound"),
        messageTitle: t("Error"),
        buttonNames: ["Ok"],
        icon: "ERROR",
        loadingBtnName: ["Ok"],
      });
      if (btnName === "Ok") {
        CloseMessageBox();
      }
    }
  };

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getSIAsExcutedData"]);
    };
  }, []);

  return (
    <Dialog
      open={open}
      PaperProps={{
        style: {
          width: "80%",
          overflow: "auto",
          maxWidth: "100%",
          padding: "0px 10px 10px 10px",
        },
      }}
      maxWidth="lg"
      onKeyUp={(event) => {
        if (event.key === "Escape") {
          onClose();
        }
      }}
    >
      <FormWrapper
        key={"siasExecute"}
        metaData={siasExecute as MetaDataType}
        onSubmitHandler={(data) => showData()}
        formStyle={{ background: "white" }}
        containerstyle={{ padding: "0px" }}
        ref={formRef}
        onFormButtonClickHandel={(id) => {
          if (id === "SUBMIT") {
            showData();
          }
        }}
        formState={{ MessageBox: MessageBox, docCd: docCD }}
      />

      <GridWrapper
        key={"standingInsructionViewGridMetaData"}
        finalMetaData={siasExecutedGridMetadata}
        loading={showMutation.isLoading}
        data={apiData ?? []}
        setData={setApiData}
        actions={actions}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "end",
          margin: "10px 10px 0 0",
        }}
      >
        <GradientButton onClick={handleAllExecutedClick}>
          {t("allSIasExecute")}
        </GradientButton>
        <GradientButton
          onClick={saveData}
          disabled={
            mutation?.isLoading ||
            !Array.isArray(apiData) ||
            apiData?.length === 0
          }
          endIcon={mutation?.isLoading ? <CircularProgress size={20} /> : null}
        >
          {t("Save")}
        </GradientButton>
        <GradientButton onClick={onClose}> Close </GradientButton>
      </div>
    </Dialog>
  );
};

export default SIAsExcutedGrid;
