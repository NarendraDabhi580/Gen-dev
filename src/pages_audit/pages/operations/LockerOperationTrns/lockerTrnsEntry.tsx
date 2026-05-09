import React, {
  forwardRef,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  useCallback,
  useMemo,
} from "react";
import {
  Alert,
  extractMetaData,
  FormWrapper,
  MetaDataType,
  SubmitFnType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { useMutation } from "react-query";
import { useLocation } from "react-router-dom";
import { format } from "date-fns";
import { enqueueSnackbar } from "notistack";
import { t } from "i18next";

import { AuthContext } from "pages_audit/auth";
import { dataContext, SaveEntryHandle } from "./lockerOperationTrns";
import { lockerTrnsEntryFormMetadata } from "./formMetaData";
import { getLockerOperationReciept, saveLockerOperationEntry } from "./api";
import { getVoucherList } from "../payslip-issue-entry/api";
import { RecieptPrint } from "./recieptPrint";
import { getdocCD } from "components/utilFunction/function";
import PhotoSignWithHistory from "components/common/custom/photoSignWithHistory/photoSignWithHistory";
import { cloneDeep } from "lodash";
import { SearchLockerNoData } from "../lockerRentTrns/viewLockerNoGrid";
import { DialogProvider } from "components/common/custom/DialogContext";
import { Grid, Typography } from "@mui/material";

/** ---------- Types ---------- */
interface EntryFormState {
  receiptData: any[];
  receiptPrint: boolean;
  signatureOpen: boolean;
  callCount: number;
}
interface ApiError {
  error_msg?: string;
  error_detail?: string;
}
type LockerTrnsEntryProps = {
  acctData: any;
  setDisableButton: React.Dispatch<React.SetStateAction<boolean>>;
  disableButton: boolean;
};

export const LockerTrnsEntry = forwardRef<any, LockerTrnsEntryProps>(
  ({ acctData, setDisableButton, disableButton }, ref) => {
    const { authState } = useContext(AuthContext);
    const { state, setState } = useContext(dataContext);

    const { payload } = state;
    const { MessageBox, CloseMessageBox, isMessageBoxOpen } = usePopupContext();
    const [formMode, setFormMode] = useState<"add" | "edit">("add");
    const [uiState, setUiState] = useState<any>({
      setValueOnDoubleClick: () => {},
      receiptData: [],
      receiptPrint: false,
      lockerType: "",
      formMode: "",
      isPhotoSignOpen: false,
      searchLockerNoGrid: false,
      reqParaObj: {},
      refreshCount: 0,
    });

    const formRef = useRef<any>(null);
    const isErrorFuncRef = useRef<any>(null);
    const optionDataRef = useRef<any>(null);
    const formdataRef = useRef<any>({});
    const [formDataState, setFormDataState] = useState<any>({});
    const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

    /** ---------- Helpers ---------- */
    const handleReset = useCallback(() => {
      formRef.current?.handleFormReset?.({ preventDefault: () => {} }, "Reset");
      setUiState((p) => ({ ...p, callCount: p.callCount + 1 }));
      setState((p) => ({
        ...p,
        payload: null,
        formData: null,
        gridData: null,
      }));
    }, [setState]);
    const prevAccountRef = useRef<string | null>(null);

    /** ----------  Save Entry ---------- */
    useImperativeHandle(ref, () => ({
      saveEntry: async () => {
        if (!disableButton) {
          formRef.current?.handleSubmit?.({ preventDefault: () => {} }, "SAVE");
        }
      },
    }));
    useEffect(() => {
      if (typeof document !== "undefined") {
        const style = document.createElement("style");
        style.id = "permanent-grid-layout-fix";
        style.innerHTML = `
            .ag-header { display: none !important; height: 0 !important; }
            .ag-body-horizontal-scroll { display: none !important; height: 0 !important; }
            .ag-body-viewport { overflow-x: hidden !important; }
            .ag-root-wrapper { border: none !important; }
          `;
        document.head.appendChild(style);

        return () => {
          const existingStyle = document.getElementById(
            "permanent-grid-layout-fix"
          );
          if (existingStyle) {
            existingStyle.remove();
          }
        };
      }
    }, []);
    /** ---------- Mutations ---------- */
    const receiptMutation = useMutation(getLockerOperationReciept, {
      onSuccess: async (data) => {
        if (isErrorFuncRef.current?.data?.OPER_STATUS === "I") {
          setUiState((p) => ({ ...p, receiptData: data }));
          const btn = await MessageBox({
            messageTitle: "Print",
            message: t("receiptPrintCnfmMsg"),
            buttonNames: ["Yes", "No"],
            icon: "CONFIRM",
          });
          if (btn === "Yes") setUiState((p) => ({ ...p, receiptPrint: true }));
        }
        CloseMessageBox();
      },
      onError: CloseMessageBox,
    });
    const handleStoreData = async () => {
      let event: any = { preventDefault: () => {} };
      formRef?.current?.handleSubmit(event, "DATA");
    };

    useEffect(() => {
      if (state?.activeView === "joint" && state?.visiterName?.trim()) {
        handleStoreData();
      }
    }, [state?.activeView, state?.visiterName]);

    const voucherMutation = useMutation(getVoucherList, {
      onSuccess: async (data: any) => {
        if (data?.[0]?.VOUCHER_MSG) {
          await MessageBox({
            message: data[0].VOUCHER_MSG,
            messageTitle: t("voucherConfirmationMSG"),
            icon: "INFO",
            buttonNames: ["Ok"],
          });
        }
        CloseMessageBox();
      },
    });
    const acctName = useMemo(() => acctData?.[0]?.ACCT_NM, [acctData]);

    useEffect(() => {
      if (!state?.payload?.ACCT_CD || !acctName) return;

      formRef.current?.setFieldData(["REMARKS", acctName]);
    }, [state?.payload?.ACCT_CD, acctName]);
    const saveOperationMutation = useMutation(saveLockerOperationEntry, {
      onSuccess: async (data: any) => {
        handleReset();
        isErrorFuncRef.current?.endSubmit(false);
        setFormMode("add");
        setUiState((p) => ({ ...p, refreshCount: p?.refreshCount + 1 }));
        if (data?.[0]?.TRAN_CD) {
          voucherMutation.mutate({
            A_ENT_COMP_CD: authState?.companyID,
            A_ENT_BRANCH_CD: authState?.user?.branchCode,
            A_TRAN_DT: format(new Date(authState?.workingDate), "dd/MMM/yyyy"),
            A_TRAN_CD: data[0].TRAN_CD,
            A_TRN_FLAG: "IO",
            A_SDC: "LOCO",
            A_SR_CD: "0",
          });
        }

        enqueueSnackbar("Success", { variant: "success" });
        receiptMutation.mutate({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
          ACCT_TYPE: payload?.ACCT_TYPE,
          ACCT_CD: payload?.ACCT_CD,
          WORKING_DT: authState?.workingDate,
        });
        formdataRef.current = {};
        setFormDataState({});
        setState((prev) => ({
          ...prev,
          visiterName: "",
        }));
        CloseMessageBox();
      },
      onError: () => {
        CloseMessageBox();
      },
    });

    /** ---------- Handlers ---------- */
    const onSubmitHandler: SubmitFnType = async (
      data: Record<string, any>,
      displayData,
      endSubmit,
      setFieldError,
      hiddenFlag
    ) => {
      endSubmit(true);
      if (hiddenFlag === "DATA") {
        formdataRef.current = data;
        setFormDataState(data);
        setState((prev) => ({
          ...prev,
          reqdata: {
            ...data,
          },
        }));
      }
      if (hiddenFlag === "CHANGE_ACCT") {
        const acctKey = `${data?.ACCT_TYPE}-${data?.ACCT_CD}`;
        if (prevAccountRef.current === null) {
          prevAccountRef.current = acctKey;
          return;
        }
        if (prevAccountRef.current !== acctKey) {
          prevAccountRef.current = acctKey;
          formdataRef.current = { ...data, REMARKS: acctData?.[0]?.ACCT_NM };
          setFormDataState({ ...data, REMARKS: acctData?.[0]?.ACCT_NM });
        }
      } else if (hiddenFlag === "SAVE") {
        const reqData = {
          _isNewRow: true,
          TRAN_DT: authState?.workingDate ?? "",
          ACCT_CD: data?.AUTO_ACCT_CD ?? "",
          ACCT_TYPE: data?.ACCT_TYPE_ ?? "",
          ACCT_NM: data?.ACCT_NM ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          COMP_CD: authState?.companyID ?? "",
          CHEQUE_NO: data?.CHEQUE_NO ?? "",
          CHRG_AMT: data?.CHRG_AMT ?? "",
          CL_TIME: data?.CL_TIME ?? "",
          ST_TIME: data?.ST_TIME ?? "",
          CUST_SIGNATURE: "",
          EMP_ID: data?.EMP_ID ?? "",
          LOCKER_NO: data?.LOCKER_NO_ ?? "",
          LOC_SIZE_CD: data?.LOC_SIZE_CD ?? "",
          OPER_STATUS: data?.OPER_STATUS ?? "",
          REMARKS: data?.REMARKS ?? "",
          SERVICE_TAX: data?.SERVICE_CHRGE_AUTO ?? "",
          TRN_ACCT_CD: data?.TRF_ACCT_CD ?? "",
          TRN_ACCT_TYPE: data?.TRF_ACCT_TYPE ?? "",
          TRN_BRANCH_CD: data?.OPER_STATUS === "B" ? data?.TRF_BRANCH_CD : "",
          TRN_COMP_CD: data?.OPER_STATUS === "B" ? authState?.companyID : "",
          TYPE_CD: data?.TRX_CD ?? "",
        };

        isErrorFuncRef.current = {
          data: reqData,
          displayData,
          endSubmit,
          setFieldError,
        };

        const btn = await MessageBox({
          messageTitle: "Confirmation",
          message: `${t("Proceed")}?`,
          icon: "CONFIRM",
          loadingBtnName: ["Yes"],
          buttonNames: ["Yes", "No"],
        });

        if (btn === "Yes") saveOperationMutation.mutate(reqData);
      }
      endSubmit(true);
    };

    /** Keyboard events (F9, Esc) */
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "F9" && payload?.ACCT_CD) {
          e.preventDefault();
          setUiState((p) => ({ ...p, signatureOpen: true }));
        } else if (e.key === "Escape") {
          e.preventDefault();
          setUiState((p) => ({ ...p, signatureOpen: false }));
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }, [payload]);

    const memoizedMetadata = useMemo(() => {
      const cloned: any = cloneDeep(lockerTrnsEntryFormMetadata);
      cloned?.fields?.forEach((field: any) => {
        field.handleKeyDown = (
          e: any,
          _: any,
          __: any,
          ___: any,
          setFieldDataFn: Function
        ) => {
          if (e.key === "F9" && e.target?.value) {
            e.preventDefault();
            setUiState((p) => ({ ...p, isPhotoSignOpen: true }));
          }

          if (e.key === "F5") {
            e.preventDefault();
            setUiState((p) => ({
              ...p,
              searchLockerNoGrid: true,
              setValueOnDoubleClick: setFieldDataFn,
            }));
          }
        };
      });

      return cloned;
    }, [lockerTrnsEntryFormMetadata]);
    const handleButonDisable = (disable) => {
      setDisableButton(disable);
    };
    /** Collect error states once */
    const errorStates = [
      receiptMutation,
      saveOperationMutation,
      voucherMutation,
    ];

    const scopeId = "emiCalculator";
    const scopeProps = scopeId ? { "data-scope-id": scopeId } : {};
    return (
      <>
        {errorStates.map(
          ({ error, isError }, idx) =>
            isError && (
              <Alert
                key={idx}
                severity="error"
                errorMsg={
                  (error as ApiError)?.error_msg || t("Somethingwenttowrong")
                }
                errorDetail={(error as ApiError)?.error_detail ?? ""}
                color="error"
              />
            )
        )}
        <Grid
          sx={{
            backgroundColor: "var(--theme-color2)",
            boxShadow: "rgba(100, 100, 111, 0.2) 0px 7px 29px 0px",
            margin: "10px 0px 0px 10px",
            padding: "0px",
            border: "1px dotted rgba(0,0,0,0.12)",
            borderRadius: "10px",
          }}
          container
          item
          xs={11.8}
          direction={"column"}
        >
          <Grid container item>
            <Typography
              sx={{
                color: "var(--theme-color3)",
                marginLeft: "15px",
                marginTop: "6px",
              }}
              gutterBottom={true}
              variant={"h6"}
            >
              {t("newEntry")}
            </Typography>
          </Grid>
        </Grid>

        {!saveOperationMutation?.isLoading && (
          <div
            onKeyDown={(e) => utilFunction.handleEnterToFocus(e, scopeId)}
            {...scopeProps}
          >
            <FormWrapper
              key={
                "lockerTrnsEntryFormMetadata" +
                uiState?.formMode +
                uiState?.refreshCount +
                memoizedMetadata
              }
              ref={formRef}
              setValidationRunning={setDisableButton}
              metaData={
                extractMetaData(
                  memoizedMetadata,
                  uiState?.formMode
                ) as MetaDataType
              }
              displayMode={uiState?.formMode}
              onSubmitHandler={onSubmitHandler}
              hideHeader
              formStyle={{ background: "white", padding: "5px" }}
              onFormButtonClickHandel={(id) =>
                id === "SIGN" &&
                setUiState((p) => ({ ...p, signatureOpen: true }))
              }
              onFormDataChange={(data, field) => {
                setUiState((prevState) => ({
                  ...prevState,
                  lockerType: field?.value,
                }));
              }}
              initialValues={formDataState}
              formState={{
                MessageBox,
                Mode: formMode,
                handleButonDisable: handleButonDisable,
                REMARKS: state?.visiterName ?? formDataState?.REMARKS,
                saveFn: () =>
                  ref &&
                  (ref as React.RefObject<SaveEntryHandle>).current?.saveEntry(
                    state?.formData,
                    state?.gridData
                  ),
                docCD,
                acctDtlReqPara: {
                  TRF_ACCT_CD: {
                    ACCT_TYPE: "TRF_ACCT_TYPE",
                    BRANCH_CD: "TRF_BRANCH_CD",
                    SCREEN_REF: docCD ?? "",
                  },
                },
              }}
              setDataOnFieldChange={(action, payload) => {
                if (action === "VIEWMST_PAYLOAD") {
                  setState((p) => ({ ...p, payload }));
                }
                if (action === "DROPDOWN_DATA") optionDataRef.current = payload;
              }}
            />
          </div>
        )}

        <Grid container item xs={11.8} direction={"column"}>
          <Grid
            item
            sx={{
              marginLeft: "10px",
            }}
          >
            <Typography
              sx={{
                color: "grey",
                fontWeight: 600,
                alignSelf: "flex-start",
              }}
            >
              Note:-
            </Typography>

            <ul
              style={{
                margin: 0,
                paddingLeft: "18px",
                color: "grey",
                fontWeight: 500,
              }}
            >
              <li>{t("lockerInstruction")}</li>
              <li>{t("enterLockerDetails")}</li>
            </ul>
          </Grid>
        </Grid>

        {uiState.receiptPrint && (
          <RecieptPrint
            cardData={uiState.receiptData}
            close={() => setUiState((p) => ({ ...p, receiptPrint: false }))}
          />
        )}

        {uiState?.isPhotoSignOpen ? (
          <PhotoSignWithHistory
            data={{
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: authState?.user?.branchCode ?? "",
              ACCT_TYPE: payload?.ACCT_TYPE ?? "",
              ACCT_CD: payload?.ACCT_CD ?? "",
            }}
            onClose={() => {
              if (uiState?.isPhotoSignOpen) {
                setUiState((prevState) => ({
                  ...prevState,
                  isPhotoSignOpen: false,
                }));
              }
              if (uiState?.receiptPrint) {
                setUiState((p) => ({ ...p, signatureOpen: false }));
              }
            }}
            screenRef={docCD}
          />
        ) : null}
        {uiState?.searchLockerNoGrid ? (
          <DialogProvider>
            <SearchLockerNoData
              acctType={uiState?.lockerType}
              open={uiState?.searchLockerNoGrid}
              close={(fieldData) => {
                if (fieldData) {
                  uiState?.setValueOnDoubleClick(fieldData);
                }
                setUiState((prevState) => ({
                  ...prevState,
                  searchLockerNoGrid: false,
                }));
              }}
            />
          </DialogProvider>
        ) : null}
      </>
    );
  }
);
