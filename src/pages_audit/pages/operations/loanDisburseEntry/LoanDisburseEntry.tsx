import React, {
  Fragment,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  DisburseEntryMetadata,
  formatDateField,
} from "./LoanDisburseEntryMetaData";
import {
  ClearCacheProvider,
  FormWrapper,
  getGridRowData,
  GradientButton,
  LoaderPaperComponent,
  MetaDataType,
  PDFViewer,
  SubmitFnType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import * as API from "./api";
import { AuthContext } from "pages_audit/auth";
import { CircularProgress, Dialog, Paper } from "@mui/material";
import { t } from "i18next";
import { useLocation } from "react-router-dom";
import { getdocCD } from "components/utilFunction/function";
import { useEnter } from "components/custom/useEnter";
import LoanRepayment from "./Grid/LoanRepayment";
import TransactionDeatils from "./Grid/TransactionDetails";
import { useMutation } from "react-query";
import { enqueueSnackbar } from "notistack";
import { PayslipAndDDForm } from "../recurringPaymentEntry/payslipAndNEFT/payslipAndDDForm";
import { BeneficiaryAcctDetailsForm } from "../recurringPaymentEntry/payslipAndNEFT/beneficiaryAcctDetailsForm";
import { SIEntry } from "../disburseEntry/SIEntry";
import useGridTransactionSummary from "./GridBottomRow/TransactionSummaryOutward";
import {
  DialogProvider,
  useDialogContext,
} from "components/common/custom/DialogContext";

const DisburseEntryMain = (closeDialog) => {
  const transactionApi = useRef<any>();
  const loanRepaymentApi = useRef<any>();
  const formRef = useRef<any>();
  const dataRef = useRef<any>();
  const formDeatilsRef = useRef(null);
  const confTrn = useRef<any>();

  let currentPath = useLocation().pathname;
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const { commonClass, dialogClassNames } = useDialogContext();

  const [gridData, setGridData] = useState({
    firstGrid: [],
    secondGrid: [],
  });
  const [dataClass, setDataClass] = useState("");
  const [acctCd, setAcctCd] = useState(true);
  const [isProceedEnabled, setIsProceedEnabled] = useState(false);
  const [openNEFT, setOpenNEFT] = useState(false);
  const [openDD, setOpenDD] = useState(false);
  const [openSI, setOpenSI] = useState(false);
  const [siEntryData, setSiEntryData] = useState<any>([]);
  const [fileBlob, setFileBlob] = useState<any>(null);
  const [openPrint, setOpenPrint] = useState<any>(false);
  const [disableButton, setDisableButton] = useState(false);

  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

  const handleButtonDisable = (disable) => {
    setDisableButton(disable);
  };

  const requestParameter = {
    ENT_BRANCH_CD: dataRef?.current?.ENT_BRANCH_CD,
    COMP_CD: dataRef?.current?.COMP_CD,
    BRANCH_CD: dataRef?.current?.BRANCH_CD,
    ACCT_TYPE: dataRef?.current?.ACCT_TYPE,
    ACCT_CD: dataRef?.current?.ACCT_CD,
    LIMIT_AMOUNT: dataRef?.current?.NEW_AMT,
    INT_RATE: dataRef?.current?.INT_RATE,
    INST_TYPE: dataRef?.current?.INSTALLMENT_TYPE,
    TYPE_CD: dataRef?.current?.TYPE_CD,
    INT_SKIP_FLAG: dataRef?.current?.INT_SKIP_FLAG,
    INT_SKIP_REASON_TRAN_CD: dataRef?.current?.INT_SKIP_REASON_TRAN_CD,
    PARA_162: dataRef?.current?.PARA_162,
    A_TRN_DTL: Array.isArray(getGridRowData(transactionApi))
      ? getGridRowData(transactionApi).map(({ errors, loader, ...item }) => {
          return {
            ...item,
            CHEQUE_NO: "",
            CHEQUE_DT: "",
            NEFT_THROUGH_BANK: item?.FROM_INST_ID || item?.FROM_INST || "",
          };
        })
      : [],
    A_CHRG_AMT: dataRef?.current?.A_CHRG_AMT ?? "",
  };

  const getScheduleMutation = useMutation(API.getDisbSchedule, {
    onError: async (error: any) => {
      await MessageBox({
        messageTitle: "ValidationFailed",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
    onSuccess: async (data) => {
      for (let i = 0; i < data?.[0]?.MSG?.length; i++) {
        if (data?.[0]?.MSG[i]?.O_STATUS === "999") {
          await MessageBox({
            messageTitle: data?.[0]?.MSG[i]?.O_MSG_TITLE ?? "ValidationFailed",
            message: data?.[0]?.MSG[i]?.O_MESSAGE,
            icon: "ERROR",
          });
          setOpenPrint(false);
        } else if (data?.[0]?.MSG[i]?.O_STATUS === "9") {
          await MessageBox({
            messageTitle: data?.[0]?.MSG[i]?.O_MSG_TITLE ?? "Alert",
            message: data?.[0]?.MSG[i]?.O_MESSAGE,
            icon: "WARNING",
          });
        } else if (data?.[0]?.MSG[i]?.O_STATUS === "99") {
          const buttonName = await MessageBox({
            messageTitle: data?.[0]?.MSG[i]?.O_MSG_TITLE ?? "Confirmation",
            message: data?.[0]?.MSG[i]?.O_MESSAGE,
            buttonNames: ["Yes", "No"],
            defFocusBtnName: "Yes",
            icon: "CONFIRM",
          });
          if (buttonName === "No") {
            break;
          }
        }
      }
      let blobData = utilFunction.blobToFile(data, "");
      if (blobData) {
        setOpenPrint(true);
        setFileBlob(blobData);
        setIsProceedEnabled(true);
      }
    },
  });

  const viewMemoRequestParameter = {
    COMP_CD: authState?.companyID ?? "",
    BRANCH_CD: dataRef?.current?.BRANCH_CD ?? "",
    ACCT_TYPE: dataRef?.current?.ACCT_TYPE ?? "",
    ACCT_CD: dataRef?.current?.ACCT_CD ?? "",
    TRAN_DT: authState?.workingDate ?? "",
    SCREEN_REF: docCD ?? "",
  };

  const viewMemoMutation = useMutation(API.viewmemo, {
    onError: async (error: any) => {
      await MessageBox({
        messageTitle: "ValidationFailed",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
    onSuccess: async (data) => {
      for (let i = 0; i < data?.[0]?.MSG?.length; i++) {
        if (data?.[0]?.MSG[i]?.O_STATUS === "999") {
          await MessageBox({
            messageTitle: data?.[0]?.MSG[i]?.O_MSG_TITLE ?? "ValidationFailed",
            message: data?.[0]?.MSG[i]?.O_MESSAGE,
            icon: "ERROR",
          });
          setOpenPrint(false);
        } else if (data?.[0]?.MSG[i]?.O_STATUS === "9") {
          await MessageBox({
            messageTitle: data?.[0]?.MSG[i]?.O_MSG_TITLE ?? "Alert",
            message: data?.[0]?.MSG[i]?.O_MESSAGE,
            icon: "WARNING",
          });
        } else if (data?.[0]?.MSG[i]?.O_STATUS === "99") {
          const buttonName = await MessageBox({
            messageTitle: data?.[0]?.MSG[i]?.O_MSG_TITLE ?? "Confirmation",
            message: data?.[0]?.MSG[i]?.O_MESSAGE,
            buttonNames: ["Yes", "No"],
            defFocusBtnName: "Yes",
            icon: "CONFIRM",
          });
          if (buttonName === "No") {
            break;
          }
        }
      }
      let blobData = utilFunction.blobToFile(data, "");
      if (blobData) {
        setFileBlob(blobData);
        setOpenPrint(true);
      }
    },
  });

  const InsertAPI = useMutation(API.insertAPi, {
    onSuccess: async (data) => {
      for (let i = 0; i < data?.[0]?.MSG?.length; i++) {
        if (openDD) setOpenDD(false);
        if (openNEFT) setOpenNEFT(false);
        const msg = data?.[0]?.MSG[i];
        if (msg?.O_STATUS === "999") {
          await MessageBox({
            messageTitle: msg?.O_MSG_TITLE ?? "ValidationFailed",
            message: msg?.O_MESSAGE,
            icon: "ERROR",
          });
        } else if (msg?.O_STATUS === "9") {
          const okButton = await MessageBox({
            messageTitle: msg?.O_MSG_TITLE ?? "Alert/Information",
            message: msg?.O_MESSAGE,
            buttonNames: ["Ok"],
            icon: "INFO",
          });
          if (okButton === "Ok") {
            const hasStatus99 = data?.[0]?.MSG?.some(
              (msg99) => msg99?.O_STATUS === "99"
            );
            if (hasStatus99) {
              const status99Msg = data?.[0]?.MSG?.find(
                (msg99) => msg99?.O_STATUS === "99"
              );
              const btnName = await MessageBox({
                messageTitle: status99Msg?.O_MSG_TITLE ?? "Confirmation",
                message: status99Msg?.O_MESSAGE,
                buttonNames: ["Yes", "No"],
                icon: "CONFIRM",
              });
              if (btnName === "No") {
                setOpenSI(false);
                setSiEntryData([]);
                setGridData({ firstGrid: [], secondGrid: [] });
                formDeatilsRef.current = null;
                setIsProceedEnabled(false);
                setAcctCd(true);
                viewMemoMutation?.mutate({
                  ...viewMemoRequestParameter,
                  TRAN_CD: data?.[0]?.TRAN_CD ?? "",
                });
                CloseMessageBox();
                return;
              } else {
                setOpenSI(true);
                setSiEntryData(data);
                setAcctCd(true);
              }
            } else {
              setSiEntryData([]);
              viewMemoMutation?.mutate({
                ...viewMemoRequestParameter,
                TRAN_CD: data?.[0]?.TRAN_CD ?? "",
              });
            }
          }
          formRef?.current?.handleFormReset({ preventDefault: () => {} });
          setGridData({ firstGrid: [], secondGrid: [] });
          formDeatilsRef.current = null;
          setIsProceedEnabled(false);
        }
      }
      CloseMessageBox();
    },
    onError: (error: any) => {
      const errorMsg = error?.error_msg ?? "Unknown Error occurred";
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
      CloseMessageBox();
    },
  });

  const DisbConfentry = useMutation(API.validateDisbentry, {
    onSuccess: async (data) => {
      confTrn.current = data?.[0];
      for (let i = 0; i < data?.[0]?.MSG?.length; i++) {
        if (data?.[0]?.MSG[i]?.O_STATUS === "999") {
          await MessageBox({
            messageTitle: data?.[0]?.MSG[i]?.O_MSG_TITLE ?? "ValidationFailed",
            message: data?.[0]?.MSG[i]?.O_MESSAGE,
            icon: "ERROR",
          });
        } else if (data?.[0]?.MSG[i]?.O_STATUS === "99") {
          const confirmResponse = await MessageBox({
            messageTitle: data?.[0]?.MSG[i]?.O_MSG_TITLE ?? "Confirmation",
            message: data?.[0]?.MSG[i]?.O_MESSAGE,
            buttonNames: ["Yes", "No"],
            icon: "CONFIRM",
          });
          if (confirmResponse === "Yes") {
            const type_cd = getGridRowData(transactionApi);
            if (type_cd?.[0]?.TYPE_CD === "DD  ") {
              setOpenDD(true);
            } else if (type_cd?.[0]?.TYPE_CD === "NEFT") {
              setOpenNEFT(true);
            } else {
              const secondgrid: any = gridData?.secondGrid;
              const rowData = secondgrid?.map((secondgrid) => ({
                INS_START_DT: formatDateField(secondgrid?.INS_START_DT),
                FROM_INST: secondgrid?.FROM_INST ?? "",
                TO_INST: secondgrid?.TO_INST ?? "",
                EMI_RS: secondgrid?.INST_RS ?? "",
              }));
              InsertAPI?.mutate({
                ...requestParameter,
                INST_NO: secondgrid?.[0]?.INST_NO,
                SCHEDULE_DTL: rowData ?? "",
                GEN_NEFT_DD: confTrn?.current?.GEN_NEFT_DD,
                A_NEFT_DD_DTL: [],
              });
            }
          }
        } else if (data?.[0]?.MSG[i]?.O_STATUS === "9") {
          await MessageBox({
            messageTitle: data?.[0]?.MSG[i]?.O_MSG_TITLE ?? "Alert",
            message: data?.[0]?.MSG[i]?.O_MESSAGE,
            icon: "WARNING",
          });
        }
      }
      CloseMessageBox();
    },
    onError: async (error: any) => {
      await MessageBox({
        messageTitle: "ValidationFailed",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
  });

  const handleGetSchedule = async () => {
    const formData = await dataRef?.current;
    const row: any = gridData?.secondGrid;

    let le_total_amt = 0,
      le_CR_amt = 0,
      le_DR_amt = 0,
      toataldiffamt = 0,
      firstRowAmount = 0,
      disb_amt = 0;
    disb_amt = parseFloat(formData?.NEW_AMT ?? 0);
    // validate transaction details fields
    const transactionRow = getGridRowData(transactionApi);
    for (let i = 0; i < transactionRow.length; i++) {
      const row = transactionRow[i];

      if (row?.DEL_FLAG === "Y") continue;

      const type = row?.TYPE_CD;
      if (i != 0) {
        // if (row?.TYPE_CD.trim() === "3") {
        //   le_CR_amt += parseFloat(row?.DISB_AMT ?? 0) + parseFloat(row?.gst ?? 0);
        // } else {
        le_DR_amt += parseFloat(row?.DISB_AMT ?? 0) + parseFloat(row?.gst ?? 0);
        // }
      } else {
        firstRowAmount = parseFloat(row?.DISB_AMT ?? 0);
      }

      if (type === "NEFT" || type === "DD  ") {
        if (!row?.TYPE_CD || !row?.DISB_AMT || !row?.REMARKS) {
          MessageBox({
            message: t("RequiredTransactionDetailsfields") + `${i + 1}`,
            messageTitle: "Validation Failed",
            icon: "ERROR",
          });
          return;
        }
      } else {
        if (
          !row?.TYPE_CD ||
          !row?.DISB_AMT ||
          !row?.REMARKS ||
          !row?.OPP_BRANCH_CD ||
          !row?.OPP_ACCT_TYPE ||
          !row?.OPP_ACCT_CD
        ) {
          MessageBox({
            message: t("RequiredTransactionDetailsfields") + `${i + 1}`,
            messageTitle: "Validation Failed",
            icon: "ERROR",
          });
          return;
        }
      }
    }
    //le_total_amt = Math.abs(le_CR_amt - le_DR_amt);
    toataldiffamt = disb_amt - le_DR_amt;
    if (toataldiffamt < 0) {
      const btnName = await MessageBox({
        message: "NetDisbursementNegative",
        messageTitle: "AmountNotTally",
        icon: "ERROR",
      });
      return;
    }

    if (firstRowAmount != toataldiffamt) {
      const btnName = await MessageBox({
        message:
          t("AmountShuoldbeEqualtoNetDisbursementAmount") + " " + toataldiffamt,
        messageTitle: "AmountNotTally",
        icon: "ERROR",
      });

      if (btnName === "Ok") {
        const updatedRowData =
          transactionApi.current?.getDisplayedRowAtIndex(0).data;
        updatedRowData.DISB_AMT = toataldiffamt;
        await transactionApi.current.applyTransaction({
          update: [updatedRowData],
        });
      }
      return;
    }
    // validate loan repayment fields
    const loanRow = getGridRowData(loanRepaymentApi);
    for (let i = 0; i < loanRow.length; i++) {
      const row = loanRow[i];
      if (!row?.FROM_INST || !row?.TO_INST) {
        MessageBox({
          message: `Please fill required fields in Loan Repayment Schedule. Missing fields at row ${
            i + 1
          }`,
          messageTitle: "Validation Failed",
          icon: "ERROR",
        });
        return;
      }
    }

    const SecondGrid = loanRow?.map((row: any) => ({
      INS_START_DT: formatDateField(row?.INS_START_DT),
      FROM_INST: row?.FROM_INST ?? "",
      TO_INST: row?.TO_INST ?? "",
      EMI_RS: row?.INST_RS ?? "",
    }));

    const reqParameters = {
      COMP_CD: authState?.companyID ?? "",
      BRANCH_CD: formData?.BRANCH_CD ?? "",
      ACCT_TYPE: formData?.ACCT_TYPE ?? "",
      ACCT_CD: formData?.ACCT_CD ?? "",
      NEW_AMT: formData?.NEW_AMT ?? "",
      INT_RATE: formData?.INT_RATE ?? "",
      INST_NO: row?.[0]?.INST_NO ?? "",
      INSTALLMENT_TYPE: formData?.INSTALLMENT_TYPE ?? "",
      TYPE_CD: formData?.TYPE_CD ?? "",
      SCHEDULE_DTL: SecondGrid,
      INS_START_DT: formatDateField(loanRow?.[0]?.INS_START_DT),
      INT_SKIP_FLAG: formData?.INT_SKIP_FLAG ?? "",
      INT_SKIP_REASON_TRAN_CD: formData?.INT_SKIP_REASON_TRAN_CD ?? "",
      SANCTION_DT: formatDateField(formData?.SANCTION_DT),
      WORKING_DATE: authState?.workingDate ?? "",
      USERNAME: authState?.user?.id ?? "",
      USERROLE: authState?.role ?? "",
      SCREEN_REF: docCD ?? "",
      A_CHRG_AMT: formData?.A_CHRG_AMT ?? "",
    };
    getScheduleMutation.mutate({
      ...reqParameters,
    });
    formDeatilsRef.current = { ...formData, ...gridData?.secondGrid };
  };

  const handleProceed = async () => {
    const formData = await dataRef?.current;
    const secondgrid: any = gridData?.secondGrid;
    const rowData = secondgrid?.map((secondgrid) => ({
      INS_START_DT: formatDateField(secondgrid?.INS_START_DT),
      FROM_INST: secondgrid?.FROM_INST ?? "",
      TO_INST: secondgrid?.TO_INST ?? "",
      EMI_RS: secondgrid?.INST_RS ?? "",
    }));

    let le_total_amt = 0,
      le_CR_amt = 0,
      le_DR_amt = 0,
      toataldiffamt = 0,
      firstRowAmount = 0,
      disb_amt = 0;
    disb_amt = parseFloat(formData?.NEW_AMT ?? 0);
    // validate transaction details fields
    const transactionRow = getGridRowData(transactionApi);
    for (let i = 0; i < transactionRow.length; i++) {
      const row = transactionRow[i];

      if (row?.DEL_FLAG === "Y") continue;

      const type = row?.TYPE_CD;
      if (i != 0) {
        // if (row?.TYPE_CD.trim() === "3") {
        //   le_CR_amt += parseFloat(row?.DISB_AMT ?? 0) + parseFloat(row?.gst ?? 0);
        // } else {
        le_DR_amt += parseFloat(row?.DISB_AMT ?? 0) + parseFloat(row?.gst ?? 0);
        // }
      } else {
        firstRowAmount = parseFloat(row?.DISB_AMT ?? 0);
      }

      if (type === "NEFT" || type === "DD  ") {
        if (!row?.TYPE_CD || !row?.DISB_AMT || !row?.REMARKS) {
          MessageBox({
            message: t("RequiredTransactionDetailsfields") + `${i + 1}`,
            messageTitle: "Validation Failed",
            icon: "ERROR",
          });
          return;
        }
      } else {
        if (
          !row?.TYPE_CD ||
          !row?.DISB_AMT ||
          !row?.REMARKS ||
          !row?.OPP_BRANCH_CD ||
          !row?.OPP_ACCT_TYPE ||
          !row?.OPP_ACCT_CD
        ) {
          MessageBox({
            message: t("RequiredTransactionDetailsfields") + `${i + 1}`,
            messageTitle: "Validation Failed",
            icon: "ERROR",
          });
          return;
        }
      }
    }

    toataldiffamt = disb_amt - le_DR_amt;
    if (toataldiffamt < 0) {
      const btnName = await MessageBox({
        message: "NetDisbursementNegative",
        messageTitle: "AmountNotTally",
        icon: "ERROR",
      });
      return;
    }

    if (firstRowAmount != toataldiffamt) {
      const btnName = await MessageBox({
        message:
          t("AmountShuoldbeEqualtoNetDisbursementAmount") + " " + toataldiffamt,
        messageTitle: "AmountNotTally",
        icon: "ERROR",
      });

      if (btnName === "Ok") {
        const updatedRowData =
          transactionApi.current?.getDisplayedRowAtIndex(0).data;
        updatedRowData.DISB_AMT = toataldiffamt;
        await transactionApi.current.applyTransaction({
          update: [updatedRowData],
        });
      }
      return;
    }

    DisbConfentry?.mutate({
      COMP_CD: dataRef?.current?.COMP_CD ?? "",
      BRANCH_CD: dataRef?.current?.BRANCH_CD ?? "",
      ACCT_TYPE: dataRef?.current?.ACCT_TYPE ?? "",
      ACCT_CD: dataRef?.current?.ACCT_CD ?? "",
      INST_NO: secondgrid?.[0]?.INST_NO ?? "",
      SCHEDULE_DTL: rowData ?? "",
      TRN_DTL: Array.isArray(getGridRowData(transactionApi))
        ? getGridRowData(transactionApi).map(
            ({ errors, loader, ...item }) => item
          )
        : "",
    });
  };

  const paysBenefSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    action
  ) => {
    const Accept = await MessageBox({
      messageTitle: "Confirmation",
      message: "DoYouWantToSave",
      icon: "CONFIRM",
      buttonNames: ["Yes", "No"],
      loadingBtnName: ["Yes"],
    });
    if (Accept === "Yes") {
      endSubmit(true);
      const secondgrid: any = getGridRowData(loanRepaymentApi);
      const rowData = secondgrid?.map((secondgrid) => ({
        INS_START_DT: formatDateField(secondgrid?.INS_START_DT),
        FROM_INST: secondgrid?.FROM_INST ?? "",
        TO_INST: secondgrid?.TO_INST ?? "",
        EMI_RS: secondgrid?.INST_RS ?? "",
      }));
      const type_cd = getGridRowData(transactionApi);
      const txnType = type_cd?.[0]?.TYPE_CD;

      if (txnType === "DD  " || txnType === "NEFT") {
        if (Number(data?.TOTAL_AMOUNT) !== Number(data?.PAYMENT_AMOUNT)) {
          let msg =
            txnType === "DD  "
              ? "PayslipAmountShouldTallyWithPaymentAmount"
              : "NEFTAmountShouldTallyWithPaymentAmount";

          let buttonName = await MessageBox({
            messageTitle: "PaymentAmountNotTally",
            message: msg,
            buttonNames: ["Ok"],
            icon: "ERROR",
          });

          if (buttonName === "Ok") {
            CloseMessageBox();
          }
          return;
        }
      }
      InsertAPI?.mutate({
        ...requestParameter,
        INST_NO: secondgrid?.[0]?.INST_NO,
        SCHEDULE_DTL: rowData ?? "",
        GEN_NEFT_DD: confTrn?.current?.GEN_NEFT_DD,
        A_NEFT_DD_DTL:
          type_cd?.[0]?.TYPE_CD === "DD  "
            ? [...(data?.PAYSLIPDD || [])]
            : [...(data?.BENEFIACCTDTL || [])],
      });
    } else {
      endSubmit(false);
      return;
    }
  };

  //Initial values for Payslip Form
  const accountDetailsForDD = {
    PAYSLIPDD: [
      {
        INSTRUCTION_REMARKS: `NEW DISBURSEMENT:-${
          dataRef?.current?.BRANCH_CD?.trim() ?? ""
        }-${dataRef?.current?.ACCT_TYPE?.trim() ?? ""}-${
          dataRef?.current?.ACCT_CD?.trim() ?? ""
        }`,
        FROM_CERTI_NO: "",
        INFAVOUR_OF: dataRef?.current?.ACCT_NM ?? "",
      },
    ],
    PAYMENT_AMOUNT: Number(getGridRowData(transactionApi)?.[0]?.DISB_AMT ?? 0),
    BRANCH_CD: dataRef?.current?.BRANCH_CD,
    ACCT_TYPE: dataRef?.current?.ACCT_TYPE,
    ACCT_CD: dataRef?.current?.ACCT_CD,
    SCREEN_REF: docCD ?? "",
    SCREEN_NAME:
      utilFunction.getDynamicLabel(
        currentPath,
        authState?.menulistdata,
        false
      ) ?? "",
    COMP_CD: authState?.companyID ?? "",
  };

  //Initial values For Beneficiary Form
  const accountDetailsForBen = {
    BENEFIACCTDTL: [
      {
        AMOUNT: Number(getGridRowData(transactionApi)?.[0]?.DISB_AMT ?? 0),
        REMARKS: `NEW DISBURSEMENT:-${
          dataRef?.current?.BRANCH_CD?.trim() ?? ""
        }-${dataRef?.current?.ACCT_TYPE?.trim() ?? ""}-${
          dataRef?.current?.ACCT_CD?.trim() ?? ""
        }`,
      },
    ],
    PAYMENT_AMOUNT: getGridRowData(transactionApi)?.[0]?.DISB_AMT,
    ACCT_TYPE: dataRef?.current?.ACCT_TYPE ?? "",
    BRANCH_CD: dataRef?.current?.BRANCH_CD ?? "",
    ACCT_CD: dataRef?.current?.ACCT_CD ?? "",
    ENTRY_TYPE: "NEFT",
    SCREEN_NAME:
      utilFunction.getDynamicLabel(
        currentPath,
        authState?.menulistdata,
        false
      ) ?? "",
  };

  DisburseEntryMetadata.form.label = utilFunction.getDynamicLabel(
    currentPath,
    authState?.menulistdata,
    true
  );

  useEffect(() => {
    const newData =
      commonClass !== null
        ? commonClass
        : dialogClassNames
        ? `${dialogClassNames}`
        : "main";

    setDataClass(newData);
  }, [commonClass, dialogClassNames]);

  useEnter(`${dataClass}`);

  const { updatePinnedBottomRow } = useGridTransactionSummary({
    gridApi: transactionApi,
    dilogueOpen: true,
    formRef: formRef,
  });

  return (
    <Fragment>
      <FormWrapper
        key={"disburse-entry"}
        metaData={DisburseEntryMetadata as MetaDataType}
        initialValues={{}}
        onSubmitHandler={() => {}}
        formStyle={{
          background: "white",
        }}
        ref={formRef}
        setDataOnFieldChange={(action, payload) => {
          if (action === "NEW_AMT") {
            if (!payload?.value) {
              setGridData({ firstGrid: [], secondGrid: [] });
              setIsProceedEnabled(false);
              setAcctCd(true);
            }
          }
          if (action === "ACCT_CD") {
            setGridData({ firstGrid: [], secondGrid: [] });
            setIsProceedEnabled(false);
            setAcctCd(true);
          }
          if (action === "GRID_DATA") {
            // transactionApi.current?.redrawRows();
            // setGridData((prev) => ({
            //   firstGrid: [],
            //   secondGrid: [],
            // }));
            setGridData((prev) => ({
              firstGrid: payload?.GRID_DATA?.[0]?.TRN_DTL,
              secondGrid: payload?.GRID_DATA?.map((row) => ({
                INST_NO: row?.INST_NO,
                INST_RS: row?.INST_RS,
                INS_START_DT: row?.INS_START_DT,
                TO_INST: row?.TO_INST,
                FROM_INST: row?.FROM_INST,
                DISABLE_INS_START_DT: row?.DISABLE_INS_START_DT,
              })),
            }));

            if (payload?.GRID_DATA && payload.GRID_DATA.length > 0) {
              updatePinnedBottomRow();
              setAcctCd(false);
            }
          }
        }}
        formState={{
          docCD: docCD,
          MessageBox: MessageBox,
          dataRef: dataRef,
          acctDtlReqPara: {
            ACCT_CD: {
              ACCT_TYPE: "ACCT_TYPE",
              BRANCH_CD: "BRANCH_CD",
              SCREEN_REF: docCD ?? "",
            },
          },
        }}
      />

      <TransactionDeatils
        formRef={formRef}
        gridData={gridData?.firstGrid}
        transactionApi={transactionApi}
        updatePinnedBottomRow={updatePinnedBottomRow}
      />

      <LoanRepayment
        formRef={dataRef}
        gridData={gridData?.secondGrid}
        loanRepaymentApi={loanRepaymentApi}
      />

      {(openDD || openNEFT) && (
        <Dialog
          open={true}
          fullWidth={true}
          PaperProps={{
            style: {
              maxWidth: "1335px",
            },
          }}
        >
          {openDD && (
            <PayslipAndDDForm
              defaultView="new"
              accountDetailsForPayslip={accountDetailsForDD}
              onSubmitHandler={paysBenefSubmitHandler}
              handleDialogClose={() => setOpenDD(false)}
              hideHeader={false}
              handleDisableButton={handleButtonDisable}
            />
          )}
          {openNEFT && (
            <BeneficiaryAcctDetailsForm
              accountDetailsForBen={accountDetailsForBen}
              defaultView="new"
              onSubmitHandler={paysBenefSubmitHandler}
              handleDialogClose={() => setOpenNEFT(false)}
              hideHeader={false}
              handleDisableButton={handleButtonDisable}
            />
          )}
        </Dialog>
      )}

      {openSI && (
        <SIEntry
          closeDialog={() => setOpenSI(false)}
          dataRef={dataRef}
          insertApiData={siEntryData}
          viewMemoMutation={viewMemoMutation}
          viewMemoRequestParameter={viewMemoRequestParameter}
        />
      )}

      <Paper style={{ marginTop: "2px" }}>
        <GradientButton disabled={acctCd} onClick={handleGetSchedule}>
          {t("getSchedule")}
        </GradientButton>
        <GradientButton
          disabled={!isProceedEnabled || DisbConfentry?.isLoading}
          onClick={handleProceed}
          endIcon={
            DisbConfentry?.isLoading ? <CircularProgress size={20} /> : null
          }
        >
          {t("Proceed")}
        </GradientButton>
      </Paper>

      {getScheduleMutation.isLoading || viewMemoMutation?.isLoading ? (
        <Dialog
          open={true}
          PaperProps={{
            style: {
              overflow: "auto",
              padding: "10px",
              width: "600px",
              height: "100px",
            },
          }}
          maxWidth="md"
        >
          <LoaderPaperComponent />
        </Dialog>
      ) : (
        Boolean(fileBlob && fileBlob?.type?.includes("pdf")) &&
        Boolean(openPrint) && (
          <Dialog
            open={openPrint}
            PaperProps={{
              style: {
                width: "100%",
                overflow: "auto",
                padding: "10px",
                height: "100%",
              },
            }}
            maxWidth="xl"
          >
            <PDFViewer
              blob={fileBlob}
              fileName={`${"Disbursement Entry"}`}
              onClose={() => setOpenPrint(false)}
            />
          </Dialog>
        )
      )}
    </Fragment>
  );
};

export const DisburseEntry = (closeDialog) => {
  return (
    <ClearCacheProvider>
      <DialogProvider>
        <div className="main">
          <DisburseEntryMain />
        </div>
      </DialogProvider>
    </ClearCacheProvider>
  );
};
