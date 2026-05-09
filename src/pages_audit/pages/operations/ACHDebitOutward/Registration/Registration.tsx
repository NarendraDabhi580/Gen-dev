import {
  ClearCacheProvider,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { Box } from "@mui/material";
import { DialogProvider } from "components/common/custom/DialogContext";
import { t } from "i18next";
import { enqueueSnackbar } from "notistack";
import { useCallback, useRef, useState } from "react";
import { useMutation } from "react-query";
import * as API from "../api";
import CommonForm from "../CommonForm";

const RegistrationMain = ({ screenFlag }: { screenFlag: string }) => {
  const [commonParams, setCommonParams] = useState<{ formMode: string }>({
    formMode: "new",
  });
  const [initialValues, setInitialValues] = useState<any>({});
  const isErrorFuncRef = useRef<any>(null);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const genSchedDataRef = useRef(null);
  const formRef = useRef<any>(null);
  const importImageRef = useRef<any>(null);
  const oldSchedualDataRef = useRef<any[]>([]);
  function removeTrailingZeroes(number) {
    let str = number.toString();
    if (str.endsWith(".00")) {
      return str.slice(0, -3);
    }
    return str;
  }
  const savemutation = useMutation(API.submitdata, {
    onError: (error: any) => {
      let errorMsg = t("Unknownerroroccured");
      console.log("Error in saving data:", error);
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
      CloseMessageBox();
    },
    onSuccess: (data, variables) => {
      const message =
        commonParams?.formMode === "new"
          ? t("RecordInsertedMsg")
          : t("RecordUpdatedMsg");
      enqueueSnackbar(message, {
        variant: "success",
      });
      importImageRef.current = null;
      genSchedDataRef.current = null;
      CloseMessageBox();
      isErrorFuncRef.current?.endSubmit(true);
    },
  });
  const onSubmitHandler = useCallback(
    async (
      data: any,
      displayData,
      endSubmit,
      setFieldError,
      actionFlag,
      _,
      deletedRowsWithMsg,
      setInitialValuesData
    ) => {
      endSubmit(true);
      const agGridData: any = genSchedDataRef?.current;
      const GridData = agGridData?.map((row) => {
        const newObj = row;
        delete newObj?.PROCESS_FLAG_ID;
        delete newObj?.STATUS_ID;
        delete newObj?.errors;
        newObj.OTHER_AMT =
          (Boolean(newObj?.OTHER_AMT)
            ? removeTrailingZeroes(newObj?.OTHER_AMT)
            : newObj?.OTHER_AMT) || "";
        newObj.AMOUNT =
          (Boolean(newObj?.AMOUNT)
            ? removeTrailingZeroes(newObj?.AMOUNT)
            : newObj?.AMOUNT) || "";
        return newObj;
      });
      const parentData = {
        ...data,
        MANDATE_FILE2: importImageRef?.current?.TIF ?? "",
        MANDATE_FILE1: importImageRef?.current?.JPG ?? "",
        MAX_AMT: data?.MAX_AMT ? "Y" : "N",
        CBS_SCHD: data?.CBS_SCHD ? "Y" : "N",
        AMEND: data?.AMEND ? "Y" : "N",
        ...(commonParams?.formMode === "edit"
          ? {
              TRAN_CD: initialValues?.TRAN_CD ?? "",
              ENTERED_BRANCH_CD: initialValues?.ENTERED_BRANCH_CD ?? "",
              ENTERED_COMP_CD: initialValues?.ENTERED_COMP_CD ?? "",
              AMEND_CD: initialValues?.AMEND_CD ?? "",
            }
          : {}),
        AMOUNT:
          (Boolean(data?.AMOUNT)
            ? removeTrailingZeroes(data?.AMOUNT)
            : data?.AMOUNT) || "",
        MNDT_AMOUNT:
          (Boolean(data?.MNDT_AMOUNT)
            ? removeTrailingZeroes(data?.MNDT_AMOUNT)
            : data?.MNDT_AMOUNT) || "",
      };
      delete parentData?.MANDATE_IMAGE;
      delete parentData?.GENERATE_SCHEDULE;
      // Old / New row comparison and devided into the updated, isnew, and deleted rows
      const updPara2 = utilFunction.transformDetailDataForDML(
        commonParams?.formMode === "new"
          ? []
          : oldSchedualDataRef?.current ?? [],
        GridData ?? [],
        ["SR_CD"]
      );
      let upd = utilFunction.transformDetailsData(parentData, {
        ...initialValues,
        MAX_AMT: initialValues?.MAX_AMT ? "Y" : "N",
        CBS_SCHD: initialValues?.CBS_SCHD ? "Y" : "N",
        AMEND: initialValues?.AMEND ? "Y" : "N",
      });

      const requestData = {
        IsNewRow: commonParams?.formMode === "new",
        ACTION: commonParams?.formMode === "new" ? "INSERT" : "",
        ...parentData,
        DETAILS_DATA: {
          ...updPara2,
        },
        ...(commonParams?.formMode === "new" ? {} : upd),
      };
      isErrorFuncRef.current = {
        data: requestData,
        displayData,
        endSubmit,
        setFieldError,
      };
      // Confirmation popup
      const btnName = await MessageBox({
        message: "SaveData",
        messageTitle: "Confirmation",
        buttonNames: ["Yes", "No"],
        icon: "CONFIRM",
        loadingBtnName: ["Yes"],
      });

      // Api call on confirmation
      if (btnName === "Yes") {
        try {
          await savemutation?.mutateAsync({
            ...requestData,
          });
        } catch (error) {
          console.log("Error in saving data:", error);
        }
        setInitialValuesData();
        setCommonParams({ formMode: "new" });
      }
      endSubmit(false);
    },
    [
      genSchedDataRef,
      importImageRef,
      utilFunction,
      commonParams?.formMode,
      oldSchedualDataRef,
      initialValues,
      savemutation,
      MessageBox,
      setCommonParams,
    ]
  );

  return (
    <>
      <CommonForm
        commonParams={commonParams}
        onSubmitHandler={onSubmitHandler}
        importImageRef={importImageRef}
        genSchedDataRef={genSchedDataRef}
        formRef={formRef}
        setCommonParams={(mode) => setCommonParams({ formMode: mode })}
        setOldSchedualData={(data: any) => (oldSchedualDataRef.current = data)}
        initialValues={initialValues}
        setInitialValues={setInitialValues}
        screenFlag={screenFlag}
      />
    </>
  );
};

export const Registration = ({ screenFlag }: { screenFlag: string }) => {
  return (
    <ClearCacheProvider>
      <DialogProvider>
        <Box sx={{ mx: "10px", my: "5px" }}>
          <RegistrationMain screenFlag={screenFlag} />
        </Box>
      </DialogProvider>
    </ClearCacheProvider>
  );
};
