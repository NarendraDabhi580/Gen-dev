import { useEffect, useRef } from "react";
import { format } from "date-fns";
import { useMutation, useQueryClient } from "react-query";
import { SubmitFnType, utilFunction } from "@acuteinfo/common-base";
import { t } from "i18next";
import {
  getJointDetailsList,
  getVoucherList,
  savePayslipEntry,
  validatePayslipData,
} from "./api";
import { PayslipState } from "./PayslipIsuueEntryform";
import { enqueueSnackbar } from "notistack";
import {
  getdocCD,
  handleDisplayMessages,
  modifyRows,
} from "components/utilFunction/function";
import { CUSTOM_DATE_FORMAT } from "components/utilFunction/constant";
import { useLocation } from "react-router-dom";

interface UsePayslipProps {
  draftDtlData: Record<string, any>[];
  acctDtlData: Record<string, any>[];
  draftDtlError: any;
  payslipState: PayslipState;
  authState: any;
  MessageBox: any;
  closeDialog: () => void;
  CloseMessageBox: any;
  updatePayslipState: (updates: Partial<PayslipState>) => void;
  slipTransCd: Record<string, any>[];
  slipdataRefetch: any;
  rows: Record<string, any>;
}

export const usePayslip = ({
  draftDtlData,
  acctDtlData,
  payslipState,
  authState,
  MessageBox,
  CloseMessageBox,
  closeDialog,
  updatePayslipState,
  slipTransCd,
  slipdataRefetch,
  rows,
}: UsePayslipProps) => {
  const queryClient = useQueryClient();
  const myChequeFormRef = useRef<any>(null);
  const formDataRef = useRef<any>(null);
  const isErrorFuncRef = useRef<any>(null);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

  /** prepare old draft/acct data */
  const olddraftData =
    draftDtlData?.map((item) => {
      const { REGION, AMOUNT, ...rest } = item;
      return {
        ...rest,
        REGION,
        AMOUNT: parseFloat(item.AMOUNT).toFixed(2),
      };
    }) ?? [];

  const oldaccttData =
    acctDtlData?.map((item) => {
      const { ...rest } = item;
      return rest;
    }) ?? [];
  /** mutations */
  const olddraft = draftDtlData
    ? draftDtlData.map((item) => {
        const {
          COL_SER_CHARGE,
          REASON_CD,
          LAST_ENTERED_BY,
          REQUEST_CD,
          TRAN_DT,
          LAST_MACHINE_NM,
          ISSUE_DT,
          DIFF_AMT,
          PENDING_FLAG,
          REALIZE_COMP_CD,
          LAST_MODIFIED_DATE,
          ENABLE,
          ACCT_CD,
          ACCT_TYPE,
          REALIZE_DATE,
          ENTERED_DATE,
          REALIZE_BY,
          REALIZE_AMT,
          CHEQUE_NO,
          ENTERED_BY,
          C_C_T_SP_C,
          REALIZE_BRANCH_CD,
          THROUGH_CHANNEL,
          DESCRIPTION,
          COMP_CD,
          COMM_TRX_CD,
          MACHINE_NM,
          COLLECT_COMISSION,
          REALIZE_FLAG,
          DOC_DATE,
          PRINT_CNT,
          BALANCE,
          REGION,
          TRAN_CD,
          ...rest
        } = item;
        return {
          ...rest,
          REGION: item.REGION,
          AMOUNT: parseFloat(item.AMOUNT).toFixed(2),
        };
      })
    : [];
  const oldacct = acctDtlData
    ? acctDtlData.map((item) => {
        const {
          COMP_CD,
          ENABLE,
          ENABLE_ALL,
          TRAN_DT,
          ENTERED_BRANCH_CD,
          ENTERED_COMP_CD,
          ISSUE_DT,
          DUMMY_CHECK,
          DOC_DATE,
          TRAN_CD,
          ...rest
        } = item;
        return rest;
      })
    : [];
  /** submit handler */
  const onSubmitHandler: SubmitFnType = async (
    data: Record<string, any>,
    displayData,
    endSubmit,
    setFieldError,
    action
  ) => {
    data.PAYSLIP_DRAFT_DTL?.sort(
      (a, b) => Number(a.PAYSLIP_NO) - Number(b.PAYSLIP_NO)
    );

    endSubmit(true);

    if (!formDataRef.current) {
      formDataRef.current = { data: {} };
    }

    // let srCount = utilFunction.GetMaxCdForDetails(olddraft, "SR_CD");
    let filteredDraftData =
      data?.PAYSLIP_DRAFT_DTL?.map((item) => ({
        ...item,
        // SR_CD: item?.isOldRow === "Y" ? item?.SR_CD : String(srCount++),

        SERVICE_CHARGE: Number.isInteger(+item.SERVICE_CHARGE)
          ? (+item.SERVICE_CHARGE).toFixed(2)
          : item.SERVICE_CHARGE,

        OTHER_COMISSION: Number.isInteger(+item.OTHER_COMISSION)
          ? (+item.OTHER_COMISSION).toFixed(2)
          : item.OTHER_COMISSION,

        COMMISSION: Number.isInteger(+item.COMMISSION)
          ? (+item.COMMISSION).toFixed(2)
          : item.COMMISSION,

        AMOUNT: Number.isInteger(+item.AMOUNT)
          ? (+item.AMOUNT).toFixed(2)
          : item.AMOUNT,
      })) ?? [];

    filteredDraftData.forEach((item) => {
      delete item.REGIONBTN;
      delete item.INS_FLAG;
      delete item.BILL_TYPE;
      delete item.DISP_REGION;
      delete item.DISP_SIGN1;
      delete item.DISP_SIGN2;
      delete item.PENDING_FLAG;
      delete item.HIDDEN_PAYSLIPNO;
      delete item.TAX_RATE;
      delete item.signature1;
      delete item.signature2;
      delete item.GST_ROUND;
      delete item.INFAVOUR_OF_OPTION;
      delete item.BALANCE;
    });

    let srCount1 = utilFunction.GetMaxCdForDetails(oldacct, "SR_CD");
    let filteredAcctData =
      data?.PAYSLIP_MST_DTL?.map((item) => ({
        ...item,
        SR_CD: item?.isOldRow === "Y" ? item?.SR_CD : srCount1++,
        DUMMY_CHECK: item["DUMMY_CHECK"] ? "Y" : "N",
        SERVICE_CHARGE: Number.isInteger(+item.SERVICE_CHARGE)
          ? (+item.SERVICE_CHARGE).toFixed(2)
          : item.SERVICE_CHARGE,

        COMMISSION: Number.isInteger(+item.COMMISSION)
          ? (+item.COMMISSION).toFixed(2)
          : item.COMMISSION,

        AMOUNT: Number.isInteger(+item.AMOUNT)
          ? (+item.AMOUNT).toFixed(2)
          : item.AMOUNT,

        CHEQUE_DATE: item?.CHEQUE_DATE
          ? format(
              new Date(item?.CHEQUE_DATE ?? ""),
              CUSTOM_DATE_FORMAT?.APP_DATE_FORMAT
            )
          : "",
      })) ?? [];

    filteredAcctData.forEach((item) => {
      delete item.TYPE_CD;
      delete item.JOINT_DTL;
      delete item.PENDING_FLAG;
      if (payslipState?.formMode === "edit") {
        delete item.DUMMY_CHECK;
      }
    });

    const validatePayslipReq = {
      ISSUE_DT: authState?.workingDate,
      PENDING_FLAG: data?.PENDING_FLAG === "Confirmed" ? "Y" : "N",
      SLIP_CD: data?.SLIP_CD,
      SCREEN_REF: "RPT/14",
      ENTRY_TYPE: payslipState?.formMode === "new" ? "N" : "M",
      ENT_COMP: authState?.companyID ?? "",
      ENT_BRANCH: authState?.user?.branchCode ?? "",
      WORKING_DATE: authState?.workingDate ?? "",
      USERNAME: authState?.user?.id ?? "",
      USERROLE: authState?.role ?? "",
      DTL_CLOB: filteredAcctData ?? "",
      MST_CLOB: filteredDraftData ?? "",
    };
    isErrorFuncRef.current = {
      validatePayslipReq,
      displayData,
      endSubmit,
      setFieldError,
    };

    const updPara1 = utilFunction.transformDetailDataForDML(
      oldaccttData ?? [],
      filteredAcctData ?? [],
      ["SR_CD"]
    );

    const updPara2: any = utilFunction.transformDetailDataForDML(
      olddraftData ?? [],
      filteredDraftData ?? [],
      ["SR_CD"]
    );

    if (updPara2?.isNewRow?.length) {
      updPara2.isNewRow = updPara2.isNewRow.map(
        ({ SR_CD, ...rest }: any) => rest
      );
    }
    if (
      data.MST_TOTAL !== data.FINAL_DRAFT_TOTAL &&
      payslipState?.formMode === "new"
    ) {
      await MessageBox({
        messageTitle: t("ValidationFailed"),
        message: t("amountCheckMsg"),
        icon: "ERROR",
        buttonNames: ["Ok"],
      });
    } else {
      validDataNutation.mutate({
        ...isErrorFuncRef.current?.validatePayslipReq,
      });
    }

    if (formDataRef.current) {
      formDataRef.current.data = {
        ISSUE_DT: format(new Date(data.TRAN_DT), "dd/MMM/yyyy"),
        SLIP_CD: data?.SLIP_CD ?? "",
        REQ_FLAG: payslipState?.formMode === "new" ? "I" : "U",
        COMP_CD: authState?.companyID ?? "",
        _isNewRow: payslipState?.formMode === "new",
        BRANCH_CD: authState?.user?.baseBranchCode ?? "",
        PAYSLIP_MST_DTL: updPara2,
        PAYSLIP_DRAFT_DTL:
          payslipState?.formMode === "edit" ? updPara2 : updPara1,
        ADD_DRAFT_DATA: updPara2?.isNewRow?.length !== 0 ? "Y" : "N",
        SCREEN_REF: docCD,
      };
    }
  };

  /** Ctrl+S hotkey */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.key === "s") || (e.ctrlKey && e.key === "S")) {
        e.preventDefault();
        myChequeFormRef.current?.handleSubmit(e);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey && e.key === "S") || (e.ctrlKey && e.key === "s")) {
        e.preventDefault();
        handleClick(e);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  /** submit form */
  const handleClick = (e) => {
    myChequeFormRef.current.handleSubmit(e);
  };

  /** nutations  */

  const voucherMutation = useMutation(getVoucherList, {
    onError: async (error: any) => {
      isErrorFuncRef.current?.endSubmit(false);
      CloseMessageBox();
    },
    onSuccess: async (data) => {
      if (data[0]?.VOUCHER_MSG === "") {
        return;
      } else {
        await MessageBox({
          message: data[0]?.VOUCHER_MSG,
          messageTitle: t("voucherConfirmationMSG"),
          icon: "INFO",
          buttonNames: ["Ok"],
        });
      }
      closeDialog();
      CloseMessageBox();
    },
  });
  const jointDetailMutation = useMutation(getJointDetailsList, {
    onError: async (error: any) => {
      CloseMessageBox();
    },
    onSuccess: async (data) => {
      updatePayslipState({
        jointDtlData: data,
      });
    },
  });
  const PayslipSaveMutation = useMutation(savePayslipEntry, {
    onError: async (error: any) => {
      isErrorFuncRef.current?.endSubmit(false);
      CloseMessageBox();
    },
    onSuccess: async (data) => {
      queryClient.removeQueries(["getCommonTypeList"]);
      isErrorFuncRef.current?.endSubmit(true);
      CloseMessageBox();
      if (data?.data?.[0]?.TRAN_CD) {
        voucherMutation.mutate({
          A_ENT_COMP_CD: authState?.companyID ?? "",
          A_ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
          A_TRAN_DT:
            format(new Date(authState?.workingDate), "dd/MMM/yyyy") ?? "",
          A_TRAN_CD: data?.data?.[0]?.TRAN_CD ?? "",
          A_TRN_FLAG: "N",
          A_SDC: "PSLP",
          A_SR_CD: "0",
        });
      }
      queryClient.clear();
      slipdataRefetch();
      enqueueSnackbar(t("success"), {
        variant: "success",
      });
      closeDialog();
      CloseMessageBox();
    },
  });
  const validDataNutation = useMutation(validatePayslipData, {
    onError: async (error: any) => {
      isErrorFuncRef.current?.endSubmit(false);
      CloseMessageBox();
    },
    onSuccess: async (data) => {
      if (!data || !formDataRef.current) return;

      const firstItem = data[0] ?? {};

      const addedData = modifyRows({
        data: formDataRef.current.data?.PAYSLIP_MST_DTL,
        rowName: "isNewRow",
        action: "add",
        mutationData: {
          COMP_CD: firstItem.COMP_CD ?? "",
          BRANCH_CD: firstItem.BRANCH_CD ?? "",
          ACCT_CD: firstItem.ACCT_CD ?? "",
          ACCT_TYPE: firstItem.ACCT_TYPE ?? "",
          SLIP_CD: formDataRef.current.data?.SLIP_CD ?? "",
        },
      });
      const addedData2: any = modifyRows({
        data: formDataRef.current.data?.PAYSLIP_DRAFT_DTL,
        rowName: "isNewRow",
        action: "add",
        mutationData: {
          SLIP_CD: formDataRef.current.data?.SLIP_CD ?? "",
        },
      });

      formDataRef.current.data = {
        ...formDataRef.current.data,
        PAYSLIP_MST_DTL: addedData,
        PAYSLIP_DRAFT_DTL: addedData2,
        DRAFT_MST_DATA: [
          {
            COMP_CD: firstItem.COMP_CD ?? "",
            BRANCH_CD: firstItem.BRANCH_CD ?? "",
            ACCT_CD: firstItem.ACCT_CD ?? "",
            ACCT_TYPE: firstItem.ACCT_TYPE ?? "",
          },
        ],
      };

      const msgDtl: any = await handleDisplayMessages(data, MessageBox, {
        onNo: async () => {
          if (payslipState?.formMode === "edit") {
            updatePayslipState({ formMode: "edit" });
          }
          return {};
        },
      });
      if (msgDtl?.O_STATUS === "0") {
        const tranCd =
          payslipState?.formMode === "new"
            ? slipTransCd?.[0]?.TRAN_CD
            : rows?.[0]?.data?.TRAN_CD;
        const isNewRow = formDataRef.current.data?.PAYSLIP_MST_DTL?.isNewRow;

        PayslipSaveMutation.mutate({
          ...formDataRef.current.data,
          TRAN_CD: tranCd,
          PAYSLIP_HDR_DTL: [
            {
              TRAN_CD: tranCd,
              SLIP_CD: formDataRef.current.data?.SLIP_CD ?? "",
            },
          ],
        });
      }
      isErrorFuncRef.current?.endSubmit(false);
    },
  });

  /** cleanup react-query cache */
  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getpaySliptranscd"]);
      queryClient.removeQueries(["regionData"]);
      queryClient.removeQueries(["draftdata"]);
      queryClient.removeQueries(["headerData"]);
      queryClient.removeQueries(["getSlipNo"]);
    };
  }, [queryClient]);

  return {
    onSubmitHandler,
    myChequeFormRef,
    formDataRef,
    handleClick,
    voucherMutation,
    jointDetailMutation,
    validDataNutation,
    PayslipSaveMutation,
  };
};
