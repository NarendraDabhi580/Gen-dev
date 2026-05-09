import {
  FC,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as API from "./api";
import { useMutation } from "react-query";
import { AuthContext } from "pages_audit/auth";
import {
  AppBar,
  Box,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Toolbar,
  Typography,
  Dialog,
  CircularProgress,
} from "@mui/material";
import { useSnackbar } from "notistack";
import SettingsIcon from "@mui/icons-material/Settings";
import GroupAddIcon from "@mui/icons-material/GroupAdd";
import { AddNewBeneficiaryDetail } from "./addNewBeneficiaryAcDetail";
import { makeStyles } from "@mui/styles";
import { RetrieveClearingForm } from "./retrieveClearing";
import { format } from "date-fns";
import { useTranslation } from "react-i18next";
import { t } from "i18next";
import { useLocation } from "react-router-dom";
import {
  ColorlibStepIconRoot,
  ColorlibConnector,
  utilFunction,
  ClearCacheProvider,
  RemarksAPIWrapper,
  usePopupContext,
  Alert,
  GridWrapper,
  ActionTypes,
  LoaderPaperComponent,
  GradientButton,
  SubmitFnType,
  queryClient,
} from "@acuteinfo/common-base";
import { Theme } from "@mui/system";
import { getdocCD } from "components/utilFunction/function";
import { OrderingDetailsSection } from "./OrderingDetailsSection";
import { BeneficiaryDetailsSection } from "./BeneficiaryDetailsSection";
import { DialogProvider } from "components/common/custom/DialogContext";
import CommonMutationError from "utils/commonFunction";
import EnfinityLoader from "components/common/loader/EnfinityLoader";
import { useCommonFunctions } from "../fix-deposit/function";
import { IFSCBankDetailGridMetaData } from "./metaData/IFSCBankDetailGridMetaData";
const actions: ActionTypes[] = [
  {
    actionName: "Close",
    actionLabel: t("Cancel"),
    multiple: undefined,
    rowDoubleClick: false,
    alwaysAvailable: true,
  },
];
const useTypeStyles = makeStyles((theme: Theme) => ({
  root: {
    paddingLeft: theme.spacing(1.5),
    paddingRight: theme.spacing(1.5),
    background: "var(--theme-color5)",
  },
  title: {
    flex: "1 1 100%",
    color: "var(--white)",
    letterSpacing: "1px",
    fontSize: "1.5rem",
  },
  refreshiconhover: {},
}));
const RtgsEntryForm: FC<{}> = () => {
  const headerClasses = useTypeStyles();
  const { authState } = useContext(AuthContext);
  const { enqueueSnackbar } = useSnackbar();
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const myFormRef: any = useRef(null);
  const myBenFormRef: any = useRef(null);
  const finalReqDataRef: any = useRef(null);
  const retrieveDataRef: any = useRef(null);
  const { t } = useTranslation();
  const { focusRef, setFocus } = useCommonFunctions();
  let currentPath = useLocation().pathname;
  const docCD = getdocCD(currentPath, authState?.menulistdata);
  const label =
    utilFunction.getDynamicLabel(currentPath, authState?.menulistdata, true) ??
    "";
  const acctDtlParaRef = useRef<any>(null);
  const [beneficiaryDtlData, setBeneficiaryDtlData] = useState<any>({
    beneficiaryAcDetails: [{ AMOUNT: "", TO_ACCT_NO: "" }],
    ORDERING_AMOUNT: "0",
  });
  const [disableBtn, setDisableBtn] = useState(false);
  const [state, setState] = useState<any>({
    formMode: "new",
    isJointDtlExpand: false,
    gridData: [],
    beneficiaryDtlRefresh: 0,
    activeStep: 0,
    ifscGrid: false,
    isIfscCode: [],
    isIfscCdData: [],
    isOpenAddBeneficiaryAc: false,
    isOpenRetrieve: false,
    isDeleteRemark: false,
  });
  const [steps, setSteps] = useState<string[]>([
    t("NewRTGSEntry"),
    t("BeneficiaryACDetail"),
  ]);
  const scopeId = "focus";
  const scopeProps = { "data-scope-id": scopeId };
  const [formData, setFormData] = useState<any>({});
  const beneficiaryAmountPostValidationCalledRef = useRef<boolean>(false);
  const beneficiaryRowCountRef = useRef<number>(-1);
  const beneficiaryChargeTrackerRef = useRef({
    TOT_CHRG_AMT: 0,
  });
  const orderingApiChargeBaseRef = useRef({
    COMM_AMT: 0,
  });
  const chargeBaseAmountRef = useRef<string>("");
  const chargeBaseVersionRef = useRef<number>(0);
  const lastAppliedChargeBaseVersionRef = useRef<number>(0);
  const paraCommFlagRef = useRef<string>("N");
  const commSerManuallyEditedRef = useRef<boolean>(false);
  const getInitialBeneficiaryDtlData = useCallback(() => {
    return {
      beneficiaryAcDetails: [{ AMOUNT: "", TO_ACCT_NO: "" }],
      ORDERING_AMOUNT: "0",
      BENIFICIARY_AMOUNT: "0",
    };
  }, []);

  const getNumericValue = useCallback((value: any) => {
    const parsedValue = Number(value);
    return Number.isFinite(parsedValue) ? parsedValue : 0;
  }, []);

  const mergeBeneficiaryCharges = useCallback(
    (baseData: any, beneficiaryData: any, forceRecalculate = false) => {
      const currentTotChrgAmt = getNumericValue(beneficiaryData?.TOT_CHRG_AMT);

      const previousTotChrgAmt = getNumericValue(
        beneficiaryChargeTrackerRef.current?.TOT_CHRG_AMT
      );

      const chrgDelta = currentTotChrgAmt - previousTotChrgAmt;
      const isChargeBaseUpdated =
        chargeBaseVersionRef.current !==
        lastAppliedChargeBaseVersionRef.current;

      // PARA_COMM=Y: Only merge if COMM/SER were NOT manually edited
      // PARA_COMM=N: Always merge (current flow)
      const shouldSkipMergeDueToManualEdit =
        paraCommFlagRef.current === "Y" && commSerManuallyEditedRef.current;

      // Skip merge if PARA_COMM=Y and values are manually edited
      if (shouldSkipMergeDueToManualEdit) {
        return {
          mergedData: baseData,
          hasChargeChanged: false,
        };
      }

      if (!forceRecalculate && !isChargeBaseUpdated && chrgDelta === 0) {
        return {
          mergedData: baseData,
          hasChargeChanged: false,
        };
      }

      const mergedData = {
        ...baseData,
        COMM_AMT: String(
          Number(
            getNumericValue(orderingApiChargeBaseRef.current?.COMM_AMT) +
              currentTotChrgAmt
          ).toFixed(2)
        ),
      };

      beneficiaryChargeTrackerRef.current = {
        TOT_CHRG_AMT: currentTotChrgAmt,
      };
      lastAppliedChargeBaseVersionRef.current = chargeBaseVersionRef.current;

      return {
        mergedData,
        hasChargeChanged: true,
      };
    },
    [getNumericValue]
  );

  const resetBeneficiaryChargeTracker = useCallback(() => {
    beneficiaryChargeTrackerRef.current = {
      TOT_CHRG_AMT: 0,
    };
    beneficiaryRowCountRef.current = -1;
    orderingApiChargeBaseRef.current = {
      COMM_AMT: 0,
    };
    chargeBaseAmountRef.current = "";
    chargeBaseVersionRef.current = 0;
    lastAppliedChargeBaseVersionRef.current = 0;
    paraCommFlagRef.current = "N";
    commSerManuallyEditedRef.current = false;
  }, []);

  const setOrderingApiChargeBase = useCallback(
    (apiChargeData: any) => {
      const incomingAmount = String(apiChargeData?.AMOUNT ?? "");
      const incomingCommAmt = getNumericValue(apiChargeData?.COMM_AMT);

      // Keep the amount-API baseline stable for the same amount value.
      // This prevents manual COMM/SER edits from getting mixed into baseline flow.
      if (
        chargeBaseAmountRef.current.length > 0 &&
        incomingAmount === chargeBaseAmountRef.current
      ) {
        return;
      }

      // Store new baseline when amount changes and mark as NOT manually edited
      orderingApiChargeBaseRef.current = {
        COMM_AMT: incomingCommAmt,
      };
      chargeBaseAmountRef.current = incomingAmount;
      chargeBaseVersionRef.current += 1;
      commSerManuallyEditedRef.current = false; // API baseline, not manual
    },
    [getNumericValue]
  );

  /**
   * Capture PARA_COMM flag from account detail API response
   * Also detect if COMM/SER values are being manually edited
   */
  const handleAccountDetailResponse = useCallback((accountData: any) => {
    // Capture PARA_COMM from account detail API response
    paraCommFlagRef.current = accountData?.PARA_COMM ?? "N";
  }, []);

  /**
   * Detect when COMM_AMT is manually edited by comparing with API baseline
   */
  const handleCommSerManualEdit = useCallback(
    (currentCommAmt: any) => {
      const currentCommNumeric = getNumericValue(currentCommAmt);
      const baselineCommAmt = getNumericValue(
        orderingApiChargeBaseRef.current?.COMM_AMT
      );

      // Mark as manually edited if COMM_AMT differs from baseline
      const isManuallyEdited = currentCommNumeric !== baselineCommAmt;

      commSerManuallyEditedRef.current = isManuallyEdited;
    },
    [getNumericValue]
  );

  const calculateGstAmount = useCallback(
    async (amount: any) => {
      const numericAmount = getNumericValue(amount);
      if (numericAmount <= 0) {
        return "";
      }

      setDisableBtn(true);
      try {
        const response = await API.getCalcGstAmt({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: formData?.BRANCH_CD ?? "",
          ACCT_TYPE: formData?.ACCT_TYPE ?? "",
          ACCT_CD: formData?.ACCT_CD ?? "",
          AMOUNT: String(numericAmount),
          ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
          MODULE: `${String(formData?.ENTRY_TYPE ?? "").trim()}O`,
          ASON_DT: authState?.workingDate ?? "",
        });

        return String(response?.[0]?.TAX_AMOUNT ?? "");
      } finally {
        setDisableBtn(false);
      }
    },
    [
      authState?.companyID,
      authState?.user?.branchCode,
      authState?.workingDate,
      formData?.ACCT_CD,
      formData?.ACCT_TYPE,
      formData?.BRANCH_CD,
      formData?.ENTRY_TYPE,
      getNumericValue,
    ]
  );

  /**
   * Centralized handler for resetting to new entry state
   * Clears all refs, state, form data, and query cache to prevent stale data
   */
  const handleNewEntryReset = useCallback(() => {
    // CRITICAL: Clear all refs that hold old retrieved/request data
    retrieveDataRef.current = null;
    finalReqDataRef.current = null;
    acctDtlParaRef.current = null;

    // Clear state - reset to initial new entry mode
    setState((old) => ({
      ...old,
      activeStep: 0,
      formMode: "new",
      isJointDtlExpand: false,
      isOpenRetrieve: false,
      isOpenAddBeneficiaryAc: false,
      isDeleteRemark: false,
    }));

    // Clear all form input data
    setFormData({});

    // Reset beneficiary details to empty
    setBeneficiaryDtlData(getInitialBeneficiaryDtlData());

    // Reset amount tracking
    beneficiaryAmountPostValidationCalledRef.current = false;
    resetBeneficiaryChargeTracker();

    setState((old) => ({
      ...old,
      ifscGrid: false,
      isIfscCode: [],
    }));

    queryClient.removeQueries("getRtgsOrderingData");
    queryClient.removeQueries("getRtgsBenDetailData");

    // Reset form component internal state
    myFormRef?.current?.handleFormReset({ preventDefault: () => {} });
    myFormRef?.current?.handleFormClear({ preventDefault: () => {} });
    myBenFormRef?.current?.handleFormReset({ preventDefault: () => {} });
  }, [getInitialBeneficiaryDtlData, resetBeneficiaryChargeTracker]);

  useEffect(() => {
    return () => {
      queryClient.removeQueries([
        "getIfscCodeList",
        authState?.companyID,
        authState?.user?.branchCode,
      ]);
    };
  }, []);

  const setCurrentAction = useCallback(async (data) => {
    if (data.name === "Close") {
      setState((old) => ({
        ...old,
        ifscGrid: false,
      }));
    }
  }, []);

  const getIfscBankGridData: any = useMutation(API.getIfscBankGridData, {
    onError: (error: any) => {
      let errorMsg = "UnknownErrorOccured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
    },
    onSuccess: (data) => {},
  });
  const validateRtgsDetail: any = useMutation(API.validateRtgsDetail, {
    onError: (error: any) => {
      let errorMsg = "UnknownErrorOccured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
    },

    onSuccess: (data, variables) => {},
  });
  const getRtgsOrderingData: any = useMutation(API.getRtgsOrderingData, {
    onSuccess: (data) => {},
    onError: (error: any) => {},
  });
  const getRtgsBenDetailData: any = useMutation(API.getRtgsBenDetailData, {
    onSuccess: (data) => {
      let sum = data
        ?.map((item) => Number(item?.AMOUNT))
        ?.reduce((acc, amount) => acc + amount, 0); // Sum the values
      let newData = data?.map((item, i) => ({
        ...item,
        TOACCTNO_ACUQID: item?.TO_ACCT_NO ?? "",
        TO_ACCT_TYPE_DIS: item?.TO_ACCT_TYPE ?? "",
        FILED_HIDDEN: "Y",
        isOldRow: "Y",
      }));
      setBeneficiaryDtlData((old) => ({
        beneficiaryAcDetails: [...newData],
        ORDERING_AMOUNT: String(sum),
        BENIFICIARY_AMOUNT: String(sum),
      }));
    },
    onError: (error: any) => {},
  });

  const mutationRtgs = useMutation(API.getRtgsEntryDML, {
    onError: (error: any) => {
      let errorMsg = "UnknownErrorOccured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      CloseMessageBox();
    },
    onSuccess: async (data) => {
      if (state?.formMode === "edit") {
        enqueueSnackbar(t("RecordUpdatedSuccessfully"), {
          variant: "success",
        });
      } else {
        if (data?.[0]?.VOUCHER_MSG) {
          await MessageBox({
            messageTitle: t("VoucherConfirmation"),
            message: data?.[0]?.VOUCHER_MSG,
          });
        }
        if (data?.[0]?.UTR_MSG) {
          await MessageBox({
            messageTitle: t("UTRConfirmation"),
            message: data?.[0]?.UTR_MSG,
          });
        }
      }
      // ✅ NEW: Clear all refs and query cache after successful submission
      retrieveDataRef.current = null;
      finalReqDataRef.current = null;
      acctDtlParaRef.current = null;
      resetBeneficiaryChargeTracker();
      setBeneficiaryDtlData(getInitialBeneficiaryDtlData());
      queryClient.removeQueries("getRtgsOrderingData");
      queryClient.removeQueries("getRtgsBenDetailData");

      setState((old) => ({
        ...old,
        activeStep: 0,
        beneficiaryDtlRefresh: 0,
        formMode: "new",
        ifscGrid: false,
        isIfscCode: [],
      }));
      setFormData({});
      myFormRef?.current?.handleFormReset({ preventDefault: () => {} });
      myBenFormRef?.current?.handleFormReset({ preventDefault: () => {} });
      CloseMessageBox();
    },
  });

  const deleteMutation = useMutation(API.getRtgsEntryDML, {
    onError: (error: any) => {
      let errorMsg = "UnknownErrorOccured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      CloseMessageBox();
      setState((old) => ({
        ...old,
        isDeleteRemark: false,
      }));
    },
    onSuccess: (data) => {
      enqueueSnackbar(t("RecordRemovedMsg"), {
        variant: "success",
      });

      // ✅ NEW: Clear all refs and query cache after successful deletion
      retrieveDataRef.current = null;
      finalReqDataRef.current = null;
      acctDtlParaRef.current = null;
      resetBeneficiaryChargeTracker();
      setBeneficiaryDtlData(getInitialBeneficiaryDtlData());
      queryClient.removeQueries("getRtgsOrderingData");
      queryClient.removeQueries("getRtgsBenDetailData");

      setState((old) => ({
        ...old,
        activeStep: 0,
        beneficiaryDtlRefresh: 0,
        isDeleteRemark: false,
        formMode: "new",
        ifscGrid: false,
        isIfscCode: [],
      }));
      setFormData({});
      myFormRef?.current?.handleFormReset({ preventDefault: () => {} });
      myBenFormRef?.current?.handleFormReset({ preventDefault: () => {} });
      CloseMessageBox();
    },
  });

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey && (event.key === "J" || event.key === "j")) {
        event.preventDefault();
        setState((old) => ({ ...old, isJointDtlExpand: true }));
      } else if (event.key === "Escape") {
        setState((old) => ({ ...old, isJointDtlExpand: false }));
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [state?.formMode]);

  function ColorlibStepIcon(props) {
    const { active, completed, className } = props;
    const icons: { [index: string]: React.ReactElement } = {
      1: <SettingsIcon />,
      2: <GroupAddIcon />,
    };

    return (
      <ColorlibStepIconRoot
        ownerState={{ completed, active }}
        className={className}
      >
        {icons[String(props.icon)]}
      </ColorlibStepIconRoot>
    );
  }
  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    action
  ) => {
    const isFinalSubmit = action === "FINAL";
    endSubmit(true);
    let benData = data;
    let newData: any = [];
    if (
      Boolean(data?.beneficiaryAcDetails) &&
      Array.isArray(data?.beneficiaryAcDetails)
    ) {
      let srCount = utilFunction.GetMaxCdForDetails(
        getRtgsBenDetailData?.data,
        "SR_CD"
      );
      newData = data?.beneficiaryAcDetails?.map((item, i) => ({
        ...item,
        BRANCH_CD: formData?.BRANCH_CD ?? "",
        COMP_CD: authState?.companyID ?? "",
        TO_ACCT_NO: item?.TO_ACCT_NO ?? "",
        DEF_TRAN_CD: formData?.DEF_TRAN_CD ?? "",
        _isNewRow: true,
        AMOUNT: String(parseFloat(item?.AMOUNT)) ?? "0",
        SR_CD: item?.isOldRow === "Y" ? item?.SR_CD : srCount++,
      }));
    }
    newData.forEach((item) => {
      delete item.FILED_HIDDEN;
      delete item.isOldRow;
      delete item._isNewRow;
      delete item.TO_ACCT_TYPE_DIS;
      delete item.TOACCTNO_ACUQID;
    });

    if (
      Number(benData?.BENIFICIARY_AMOUNT) === Number(benData?.ORDERING_AMOUNT)
    ) {
      validateRtgsDetail.mutate(
        {
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: formData?.BRANCH_CD ?? "",
          ACCT_TYPE: formData?.ACCT_TYPE ?? "",
          ACCT_CD: formData?.ACCT_CD ?? "",
          ENTRY_TYPE: formData?.ENTRY_TYPE ?? "",
          TRAN_TYPE: formData?.TRAN_TYPE ?? "",
          DEF_TRAN_CD: formData?.DEF_TRAN_CD ?? "",
          BR_IFSC_CODE: formData?.BR_IFSCCODE,
          CHEQUE_NO: formData?.CHEQUE_NO ?? "",
          ACCT_NM: formData?.ACCT_NM ?? "",
          ADD1: formData?.ADD1 ?? "",
          CONTACT_INFO: formData?.CONTACT_INFO ?? "",
          AMOUNT: formData?.AMOUNT ?? "",
          RTGS_DTL_CLOB: [...newData],
          WORKING_DATE: authState?.workingDate ?? "",
          USERNAME: authState?.user?.id ?? "",
          USERROLE: authState?.role ?? "",
          SCREEN_REF: docCD ?? "",
        },
        {
          onSuccess: async (data, variables) => {
            for (let i = 0; i < data?.length; i++) {
              if (data[i]?.O_STATUS === "999") {
                await MessageBox({
                  messageTitle: data[i]?.O_MSG_TITLE,
                  message: data[i]?.O_MESSAGE,
                  icon: "ERROR",
                });
              } else if (data[i]?.O_STATUS === "0") {
                if (
                  parseFloat(benData?.TOTAL_AMOUNT) === 0 &&
                  newData &&
                  newData.length > 0
                ) {
                  let updPara = utilFunction.transformDetailDataForDML(
                    getRtgsBenDetailData?.data ?? [],
                    newData ?? [],
                    ["SR_CD"]
                  );
                  if (updPara.isNewRow) {
                    updPara.isNewRow.forEach((item) => {
                      delete item.SR_CD;
                      delete item.TRAN_CD;
                    });
                  }
                  updPara.isNewRow.forEach((item) => {
                    delete item.TO_ACCT_TYPE_DIS;
                    delete item.TOACCTNO_ACUQID;
                  });

                  // Add/update COMM_AMT and SER_CHRG_AMT only when AMOUNT
                  let finalPayload: any = { ...formData };

                  if (state?.formMode === "new") {
                    if (beneficiaryAmountPostValidationCalledRef.current) {
                      const { mergedData, hasChargeChanged } =
                        mergeBeneficiaryCharges(finalPayload, benData, true);
                      if (hasChargeChanged) {
                        finalPayload = mergedData;
                        setFormData((prevData) => ({
                          ...prevData,
                          COMM_AMT: mergedData?.COMM_AMT,
                        }));
                      }

                      if (paraCommFlagRef.current === "N") {
                        const gstAmount = await calculateGstAmount(
                          benData?.TOT_CHRG_AMT
                        );
                        finalPayload = {
                          ...finalPayload,
                          SER_CHRG_AMT: gstAmount,
                        };
                        setFormData((prevData) => ({
                          ...prevData,
                          SER_CHRG_AMT: gstAmount,
                        }));
                      }

                      beneficiaryAmountPostValidationCalledRef.current = false;
                    }
                  }

                  finalReqDataRef.current = {
                    ...finalPayload,
                    ENTERED_COMP_CD:
                      getRtgsOrderingData?.data?.[0]?.ENTERED_COMP_CD ?? "",
                    ENTERED_BRANCH_CD:
                      getRtgsOrderingData?.data?.[0]?.ENTERED_BRANCH_CD ?? "",
                    TRAN_CD: getRtgsOrderingData?.data?.[0]?.TRAN_CD ?? "",
                    _isNewRow: state?.formMode === "new" ? true : false,
                    COMP_CD: authState?.companyID ?? "",
                    SCREEN_REF: docCD ?? "",
                    DETAILS_DATA: {
                      ...updPara,
                    },
                    endSubmit,
                  };
                  endSubmit(true);
                  const buttonName = await MessageBox({
                    messageTitle: t("Confirmation"),
                    message: t("ProceedGen"),
                    buttonNames: ["Yes", "No"],
                    loadingBtnName: ["Yes"],
                    defFocusBtnName: "Yes",
                    icon: "CONFIRM",
                  });
                  if (buttonName === "Yes") {
                    const cleanedData = { ...finalReqDataRef.current };
                    delete cleanedData.ENABLE_DISABLE;
                    delete cleanedData.TOTAL;
                    mutationRtgs.mutate(cleanedData);
                  }
                }
              }
            }
          },
        }
      );
    } else {
      if (!isFinalSubmit) {
        return;
      }
      await MessageBox({
        messageTitle: "ValidationFailed",
        message: "RTGSBeneficiaryAmountFinalValidation",
        icon: "ERROR",
      });
    }
  };

  const renderRetrieveButton = (
    <GradientButton
      onClick={() => {
        setFormData({});
        setState((old) => ({
          ...old,
          isOpenRetrieve: true,
        }));
      }}
      shortcut="alt"
      eventKey="r"
    >
      {t("Retrieve")}
    </GradientButton>
  );
  const btnSave = (
    <GradientButton
      onClick={() =>
        myBenFormRef?.current?.handleSubmit({ preventDefault() {} }, "FINAL")
      }
      endIcon={
        validateRtgsDetail?.isLoading ? <CircularProgress size={20} /> : null
      }
      disabled={disableBtn || validateRtgsDetail?.isLoading}
      ref={focusRef}
      shortcut="alt"
      eventKey="s"
    >
      {t("Save")}
    </GradientButton>
  );

  const handleBeneficiarySuccess = () => {
    // Clear cached queries for beneficiary data to fetch fresh options
    queryClient.removeQueries(["getRtgsBenfDtlList"]);
    queryClient.invalidateQueries(["getRtgsBenfDtlList"]);
  };

  const mutationAlertMessage = useMemo(() => {
    return (
      <CommonMutationError
        errors={[
          getRtgsOrderingData,
          deleteMutation,
          mutationRtgs,
          validateRtgsDetail,
        ]}
      />
    );
  }, [getRtgsOrderingData, deleteMutation, mutationRtgs, validateRtgsDetail]);

  return (
    <Fragment>
      {getRtgsOrderingData.isLoading || getRtgsBenDetailData?.isLoading ? (
        <div style={{ height: 100, paddingTop: 10 }}>
          <div style={{ padding: 10 }}>
            <LoaderPaperComponent />
          </div>
        </div>
      ) : (
        <Box
          onKeyDown={(e) => utilFunction.handleEnterToFocus(e, scopeId)}
          {...scopeProps}
          sx={{ position: "relative" }}
        >
          {mutationAlertMessage}
          <EnfinityLoader loading={validateRtgsDetail?.isLoading} />
          <AppBar
            position="relative"
            color="secondary"
            style={{ marginBottom: "5px" }}
            onKeyDown={(e) => utilFunction.handleEnterToFocus(e, scopeId)}
            {...scopeProps}
          >
            <Toolbar className={headerClasses.root} variant={"dense"}>
              <Typography
                className={headerClasses.title}
                color="inherit"
                variant={"h6"}
                component="div"
              >
                {state?.formMode === "new"
                  ? utilFunction.getDynamicLabel(
                      currentPath,
                      authState?.menulistdata,
                      true
                    )
                  : utilFunction.getDynamicLabel(
                      currentPath,
                      authState?.menulistdata,
                      true
                    ) +
                    " " +
                    t("ConfirmStatus") +
                    " " +
                    "-" +
                    " " +
                    getRtgsOrderingData?.data?.[0]?.CONF_STATUS}
              </Typography>
              {state?.formMode === "new" ? (
                <>
                  {renderRetrieveButton}
                  {state?.activeStep === 1 ? btnSave : null}
                </>
              ) : state?.formMode === "view" ? (
                <>
                  {renderRetrieveButton}
                  <GradientButton
                    onClick={async () => {
                      if (retrieveDataRef.current?.BR_CONFIRMED === "Y") {
                        await MessageBox({
                          messageTitle: t("ValidationFailed"),
                          message: t("CannotModifyConfirmedTransaction"),
                          buttonNames: ["Ok"],
                          icon: "ERROR",
                        });
                      } else if (
                        !(
                          format(
                            new Date(retrieveDataRef.current?.TRAN_DT),
                            "dd/MMM/yyyy"
                          ) >=
                          format(
                            new Date(authState?.workingDate),
                            "dd/MMM/yyyy"
                          )
                        )
                      ) {
                        await MessageBox({
                          messageTitle: t("ValidationFailed"),
                          message: t("CannotModifyBackDatedEntry"),
                          buttonNames: ["Ok"],
                          icon: "ERROR",
                        });
                      } else {
                        setState((old) => ({
                          ...old,
                          formMode: "edit",
                        }));
                      }
                    }}
                    shortcut="alt"
                    eventKey="m"
                  >
                    {t("Edit")}
                  </GradientButton>
                  <GradientButton
                    onClick={handleNewEntryReset}
                    shortcut="alt"
                    eventKey="n"
                  >
                    {t("New")}
                  </GradientButton>
                  <GradientButton
                    onClick={async () => {
                      if (retrieveDataRef.current?.BR_CONFIRMED === "Y") {
                        await MessageBox({
                          messageTitle: t("ValidationFailed"),
                          message: t("CannotDeleteConfirmedTransaction"),
                          buttonNames: ["Ok"],
                          icon: "ERROR",
                        });
                      } else if (
                        !(
                          format(
                            new Date(retrieveDataRef.current?.TRAN_DT),
                            "dd/MMM/yyyy"
                          ) >=
                          format(
                            new Date(authState?.workingDate),
                            "dd/MMM/yyyy"
                          )
                        )
                      ) {
                        await MessageBox({
                          messageTitle: t("ValidationFailed"),
                          message: t("CannotDeleteBackDatedEntry"),
                          buttonNames: ["Ok"],
                          icon: "ERROR",
                        });
                      } else {
                        setState((old) => ({
                          ...old,
                          isDeleteRemark: true,
                        }));
                      }
                    }}
                    shortcut="alt"
                    eventKey="d"
                  >
                    {t("Delete")}
                  </GradientButton>
                </>
              ) : state?.formMode === "edit" ? (
                <>
                  {renderRetrieveButton}
                  {state?.activeStep === 1 && btnSave}
                  <GradientButton
                    onClick={handleNewEntryReset}
                    shortcut="alt"
                    eventKey="n"
                  >
                    {t("New")}
                  </GradientButton>
                  <GradientButton
                    onClick={async () => {
                      if (retrieveDataRef.current?.BR_CONFIRMED === "Y") {
                        await MessageBox({
                          messageTitle: t("ValidationFailed"),
                          message: t("CannotDeleteConfirmedTransaction"),
                          buttonNames: ["Ok"],
                          icon: "ERROR",
                        });
                      } else if (
                        !(
                          format(
                            new Date(retrieveDataRef.current?.TRAN_DT),
                            "dd/MMM/yyyy"
                          ) >=
                          format(
                            new Date(authState?.workingDate),
                            "dd/MMM/yyyy"
                          )
                        )
                      ) {
                        await MessageBox({
                          messageTitle: t("ValidationFailed"),
                          message: t("CannotDeleteBackDatedEntry"),
                          buttonNames: ["Ok"],
                          icon: "ERROR",
                        });
                      } else {
                        setState((old) => ({
                          ...old,
                          isDeleteRemark: true,
                        }));
                      }
                    }}
                    shortcut="alt"
                    eventKey="d"
                  >
                    {t("Delete")}
                  </GradientButton>
                </>
              ) : null}
            </Toolbar>
          </AppBar>
          <Stack sx={{ width: "100%" }} spacing={4}>
            <Stepper
              alternativeLabel
              activeStep={state?.activeStep}
              connector={<ColorlibConnector />}
            >
              {steps?.map((label, index) => (
                <Step key={index}>
                  <StepLabel
                    StepIconComponent={ColorlibStepIcon}
                    componentsProps={{
                      label: {
                        style: {
                          marginTop: "2px",
                          color: "var(--theme-color1)",
                        },
                      },
                    }}
                  >
                    {label}
                  </StepLabel>
                </Step>
              ))}
            </Stepper>
            <div style={{ marginTop: "0px" }}>
              {state?.activeStep === 0 ? (
                <OrderingDetailsSection
                  state={state}
                  setState={setState}
                  setSteps={setSteps}
                  formData={formData}
                  setFormData={setFormData}
                  getRtgsOrderingData={getRtgsOrderingData}
                  MessageBox={MessageBox}
                  docCD={docCD}
                  myFormRef={myFormRef}
                  setBeneficiaryDtlData={setBeneficiaryDtlData}
                  setDisableBtn={setDisableBtn}
                  actions={actions}
                  acctDtlParaRef={acctDtlParaRef}
                  beneficiaryDtlData={beneficiaryDtlData}
                  setOrderingApiChargeBase={setOrderingApiChargeBase}
                  resetBeneficiaryChargeTracker={resetBeneficiaryChargeTracker}
                  handleAccountDetailResponse={handleAccountDetailResponse}
                  handleCommSerManualEdit={handleCommSerManualEdit}
                  scopeId={scopeId}
                  scopeProps={scopeProps}
                  disableBtn={disableBtn}
                />
              ) : (
                <BeneficiaryDetailsSection
                  state={state}
                  setState={setState}
                  formData={formData}
                  beneficiaryDtlData={beneficiaryDtlData}
                  getIfscBankGridData={getIfscBankGridData}
                  MessageBox={MessageBox}
                  myBenFormRef={myBenFormRef}
                  authState={authState}
                  setDisableBtn={setDisableBtn}
                  onSubmitHandler={onSubmitHandler}
                  setFocus={setFocus}
                  beneficiaryAmountPostValidationCalledRef={
                    beneficiaryAmountPostValidationCalledRef
                  }
                />
              )}
            </div>
            <Box
              sx={{
                display: "flex",
                margin: "3px 10px 0px 0px !important",
                justifyContent: "right",
                paddingBottom: "3px",
              }}
              data-scope-id={scopeId}
            >
              {state?.activeStep === 0 ? null : (
                <GradientButton
                  disabled={disableBtn || validateRtgsDetail?.isLoading}
                  onClick={async () => {
                    if (state?.activeStep === 1) {
                      const data = await myBenFormRef?.current?.getFieldData();
                      // When going back, recalculate only if AMOUNT post-validation ran.
                      if (data) {
                        if (state?.formMode === "new") {
                          const currentRowCount = Array.isArray(
                            data?.beneficiaryAcDetails
                          )
                            ? data.beneficiaryAcDetails.length
                            : 1;
                          const rowCountChanged =
                            beneficiaryRowCountRef.current !== -1 &&
                            currentRowCount !== beneficiaryRowCountRef.current;
                          const shouldSync =
                            beneficiaryAmountPostValidationCalledRef.current ||
                            rowCountChanged;

                          if (shouldSync) {
                            const { mergedData, hasChargeChanged } =
                              mergeBeneficiaryCharges(formData, data, true);
                            let nextFormData = formData;

                            if (hasChargeChanged) {
                              nextFormData = {
                                ...formData,
                                COMM_AMT: mergedData?.COMM_AMT,
                              };
                            }

                            if (paraCommFlagRef.current === "N") {
                              const gstAmount = await calculateGstAmount(
                                data?.TOT_CHRG_AMT
                              );
                              nextFormData = {
                                ...nextFormData,
                                SER_CHRG_AMT: gstAmount,
                              };
                            }

                            setFormData(nextFormData);
                            beneficiaryAmountPostValidationCalledRef.current =
                              false;
                          }

                          beneficiaryRowCountRef.current = currentRowCount;
                        }

                        setBeneficiaryDtlData({ ...data });
                      }
                    }
                    setState((old) => ({
                      ...old,
                      activeStep: old.activeStep - 1,
                    }));
                  }}
                  shortcut="alt"
                  eventKey="b"
                >
                  {t("Back")}
                </GradientButton>
              )}
              {state?.activeStep !== steps.length && (
                <>
                  {state?.activeStep !== steps.length - 1 ? (
                    <GradientButton
                      disabled={disableBtn}
                      onClick={(event) => {
                        state?.formMode === "new" || state?.formMode === "edit"
                          ? myFormRef?.current?.handleSubmit(event, "CHEQUEDTL")
                          : setState((old) => ({
                              ...old,
                              activeStep: old.activeStep + 1,
                            }));
                      }}
                      shortcut="alt"
                      eventKey="n"
                    >
                      {t("Next")}
                    </GradientButton>
                  ) : null}
                </>
              )}
            </Box>
          </Stack>
          <>
            {state?.ifscGrid ? (
              <Dialog
                open={true}
                PaperProps={{
                  style: {
                    width: "100%",
                  },
                }}
                maxWidth="lg"
              >
                {getIfscBankGridData?.isError && (
                  <Alert
                    severity="error"
                    errorMsg={
                      getIfscBankGridData?.error?.error_msg ??
                      "Somethingwenttowrong"
                    }
                    errorDetail={getIfscBankGridData?.error?.error_detail}
                    color="error"
                  />
                )}
                <GridWrapper
                  key={"IFSCBankDetailGridMetaData"}
                  finalMetaData={IFSCBankDetailGridMetaData}
                  data={getIfscBankGridData?.data ?? []}
                  setData={() => null}
                  actions={actions}
                  setAction={setCurrentAction}
                  loading={getIfscBankGridData?.isLoading}
                />
              </Dialog>
            ) : null}
          </>
          <>
            {state?.isOpenAddBeneficiaryAc && (
              <AddNewBeneficiaryDetail
                isOpen={true}
                onClose={() => {
                  setState((old) => ({
                    ...old,
                    isOpenAddBeneficiaryAc: false,
                  }));
                }}
                isBenAuditTrailData={formData}
                isRefresh={handleBeneficiarySuccess}
              />
            )}
            {state?.isOpenRetrieve && (
              <RetrieveClearingForm
                onClose={(flag, rowsData) => {
                  setState((old) => ({
                    ...old,
                    isOpenRetrieve: false,
                    activeStep: 0,
                  }));
                  retrieveDataRef.current = rowsData?.[0]?.data ?? "";
                  resetBeneficiaryChargeTracker();
                  if (flag === "action") {
                    getRtgsOrderingData.mutate({
                      ENT_BRANCH_CD: authState?.user?.branchCode,
                      COMP_CD: rowsData?.[0]?.data?.COMP_CD ?? "",
                      BRANCH_CD: rowsData?.[0]?.data?.BRANCH_CD ?? "",
                      BRANCH_TRAN_CD: rowsData?.[0]?.data?.BRANCH_TRAN_CD ?? "",
                      FLAG_RTGSC: "",
                    });
                    getRtgsBenDetailData.mutate({
                      COMP_CD: rowsData?.[0]?.data?.ENTERED_COMP_CD ?? "",
                      BRANCH_CD: rowsData?.[0]?.data?.ENTERED_BRANCH_CD ?? "",
                      TRAN_CD: rowsData?.[0]?.data?.TRAN_CD,
                    });
                    setState((old) => ({
                      ...old,
                      formMode: "view",
                    }));
                  }
                  if (rowsData?.[0]?.data?.ENTRY_TYPE === "NEFT") {
                    setSteps([t("NewNEFTEntry"), t("BeneficiaryACDetail")]);
                  } else {
                    setSteps([t("NewRTGSEntry"), t("BeneficiaryACDetail")]);
                  }
                  // rowsData?.[0]?.data
                }}
              />
            )}
            {state?.isDeleteRemark && (
              <RemarksAPIWrapper
                TitleText={t("EnterRemovalRemarks", {
                  label,
                  interpolation: { escapeValue: false },
                })}
                onActionNo={() =>
                  setState((old) => ({
                    ...old,
                    isDeleteRemark: false,
                  }))
                }
                onActionYes={async (val, rows) => {
                  const buttonName = await MessageBox({
                    messageTitle: t("Confirmation"),
                    message: t("DoYouWantDeleteRow"),
                    buttonNames: ["Yes", "No"],
                    defFocusBtnName: "Yes",
                    loadingBtnName: ["Yes"],
                    icon: "CONFIRM",
                  });
                  if (buttonName === "Yes") {
                    deleteMutation.mutate({
                      COMP_CD: retrieveDataRef.current?.COMP_CD,
                      ENTERED_COMP_CD: retrieveDataRef.current?.ENTERED_COMP_CD,
                      ENTERED_BRANCH_CD:
                        retrieveDataRef.current?.ENTERED_BRANCH_CD,
                      TRAN_CD: retrieveDataRef.current?.TRAN_CD,
                      ENTERED_BY: retrieveDataRef.current?.ENTERED_BY,
                      BRANCH_CD: getRtgsOrderingData.data?.[0]?.BRANCH_CD,
                      ACCT_TYPE: getRtgsOrderingData.data?.[0]?.ACCT_TYPE,
                      ACCT_CD: getRtgsOrderingData.data?.[0]?.ACCT_CD,
                      AMOUNT: getRtgsOrderingData.data?.[0]?.AMOUNT,
                      TRAN_DT: getRtgsOrderingData.data?.[0]?.TRAN_DT,
                      SLIP_NO: getRtgsOrderingData.data?.[0]?.SLIP_NO,
                      HO_CONFIRMED: getRtgsOrderingData.data?.[0]?.HO_CONFIRMED,
                      BR_CONFIRMED: getRtgsOrderingData.data?.[0]?.BR_CONFIRMED,
                      USER_DEF_REMARKS: val
                        ? val
                        : t("WrongEntry", {
                            label: label?.toUpperCase(),
                            interpolation: { escapeValue: false },
                          }),

                      ACTIVITY_TYPE: t("RTGSNEFTOutward"),
                      DETAILS_DATA: {
                        isNewRow: [],
                        isDeleteRow: [...getRtgsBenDetailData?.data],
                        isUpdatedRow: [],
                      },
                      _isDeleteRow: true,
                    });
                  }
                }}
                isEntertoSubmit={true}
                AcceptbuttonLabelText="Ok"
                CanceltbuttonLabelText="Cancel"
                open={state?.isDeleteRemark}
                defaultValue={t("WrongEntry", {
                  label: label?.toUpperCase(),
                  interpolation: { escapeValue: false },
                })}
                rows={undefined}
              />
            )}
          </>
        </Box>
      )}
    </Fragment>
  );
};

export const RtgsEntryFormWrapper = () => {
  return (
    <ClearCacheProvider>
      <DialogProvider>
        <RtgsEntryForm key={"RtgsEntryForm"} />
      </DialogProvider>
    </ClearCacheProvider>
  );
};
