import {
  extractMetaData,
  FormWrapper,
  MetaDataType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AcctMSTContext } from "../AcctMSTContext";
import { Grid } from "@mui/material";
import { termLoan_metadata } from "../tabMetadata/termLoanMetadata";
import TabNavigate from "../TabNavigate";
import _ from "lodash";
import CurrentTabButtons from "../buttonComponent/CurrentTabButtons";
import TermLoanButtons from "../buttonComponent/TermLoanButtons";
import { AuthContext } from "pages_audit/auth";
import { useCommonFunctions } from "../function";
import { useLocation } from "react-router-dom";
import { focusMetaField, getdocCD } from "components/utilFunction/function";
import { format } from "date-fns";
import { useMutation } from "react-query";
import * as API from "../api";
import { enqueueSnackbar } from "notistack";
import { t } from "i18next";
import NextDisbursementButton from "../buttonComponent/NextDisbursementButton";

const TermLoanTab = () => {
  const {
    AcctMSTState,
    handleCurrFormctx,
    handleSavectx,
    handleStepStatusctx,
    handleFormDataonSavectx,
    handleModifiedColsctx,
    handleCustFieldsReadOnlyctx,
    tabFormRefs,
    onFinalUpdatectx,
    handleColTabChangectx,
    handleUpdateLoader,
    handleBtnDataonRetrievectx,
    submitRefs,
    floatedValue,
    handleUpdatectx,
    deepRemoveKeysIfExist,
  } = useContext(AcctMSTContext);
  const formRef = useRef<any>(null);
  const [isNextLoading, setIsNextLoading] = useState(false);
  const [formStatus, setFormStatus] = useState<any[]>([]);
  const formFieldsRef = useRef<any>([]); // array, all form-field to compare on update
  const [openPTSGrid, setOpenPTSGrid] = useState(false);
  const [columnName, setColumnName] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [buttonName, setButtonName] = useState("");
  const { authState } = useContext(AuthContext);
  const { showMessageBox } = useCommonFunctions();
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const stepStatusRef = useRef<any>("");
  const contextDataref = useRef<any>();
  const formSubmitCallbackRef = useRef<any>(null);
  const validationResultRef = useRef<boolean>(true);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const [otherData, setOtherData] = useState({});
  const [openNextDisbursementDtl, setOpenNextDisbursementDtl] = useState(false);
  const [pendingValidation, setPendingValidation] = useState(false);
  const pendingValidationDataRef = useRef<any>(null);
  const UpdatedMetadata = useMemo(() => {
    const UpdateMeta = { ...termLoan_metadata };
    handleCustFieldsReadOnlyctx(UpdateMeta);
    return UpdateMeta;
  }, []);
  const currentTabIndex = AcctMSTState?.colTabValuectx ?? 0;
  const currentTabData = AcctMSTState?.tabsApiResctx?.[currentTabIndex] ?? {};
  const tabName = currentTabData.TAB_NAME;
  useEffect(() => {
    const tabIndex = AcctMSTState?.tabNameList?.findIndex(
      (tab) =>
        tab.tabNameFlag === "TL" ||
        tab.tabNameFlag === "GDL" ||
        tab.tabNameFlag === "LTL"
    );
    if (tabFormRefs && tabIndex !== -1) {
      tabFormRefs.current[tabIndex] = formRef.current;
    }
  }, [tabFormRefs, AcctMSTState?.tabNameList]);

  const getOtherSecurityBtnData = useMutation(API.getOtherSecurityBtnDetail, {
    onError: (error: any) => {
      let errorMsg = t("Unknownerroroccured");
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
    },
    onSuccess: (data) => {
      handleBtnDataonRetrievectx(data[0]);
    },
  });
  const getOrnamentBtnData = useMutation(API.getOrnamentGridData, {
    onError: (error: any) => {
      let errorMsg = t("Unknownerroroccured");
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
    },
    onSuccess: (data) => {
      handleBtnDataonRetrievectx(data, "ORNAMENT");
    },
  });
  const getNextDisbBtnData = useMutation(API.getNextDisbursementData, {
    onError: (error: any) => {
      let errorMsg = t("Unknownerroroccured");
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
    },
    onSuccess: (data) => {
      if (data && Array.isArray(data) && data.length > 0) {
        let finalData = data?.map((item, index, arr) => {
          const cumulativeSum = arr
            .slice(0, index + 1)
            .reduce((sum, obj) => sum + (parseFloat(obj.INST_RS) || 0), 0);
          return {
            ...item,
            COMPOUND_CALCULATION: cumulativeSum || 0,
          };
        });
        handleBtnDataonRetrievectx(finalData, "NEXT_DISBURSEMENT_BUTTON_DTL");
      }
    },
  });

  const validateAcctMutation: any = useMutation(API.validateNewAcct, {
    onSuccess: async (data, variables) => {
      let hasError = false;
      validationResultRef.current = true; // Reset to true at start
      const filterdata = data?.[0]?.MSG;

      // Sort messages by O_STATUS to show in order: 9, then 99, then 999, then 0
      const sortedFilterdata = filterdata?.sort((a, b) => {
        const statusOrder = { "9": 1, "99": 2, "999": 3, "0": 4 };
        const orderA = statusOrder[a?.O_STATUS] ?? 5;
        const orderB = statusOrder[b?.O_STATUS] ?? 5;
        return orderA - orderB;
      });

      for (let i = 0; i < sortedFilterdata?.length; i++) {
        if (sortedFilterdata[i]?.O_STATUS === "9") {
          await MessageBox({
            messageTitle: sortedFilterdata[i]?.O_MSG_TITLE
              ? sortedFilterdata[i]?.O_MSG_TITLE
              : "Alert",
            message: sortedFilterdata[i]?.O_MESSAGE,
            icon: "WARNING",
          });
        } else if (sortedFilterdata[i]?.O_STATUS === "99") {
          const btnName = await MessageBox({
            messageTitle: sortedFilterdata[i]?.O_MSG_TITLE
              ? sortedFilterdata[i]?.O_MSG_TITLE
              : "Confirmation",
            message: sortedFilterdata[i]?.O_MESSAGE,
            buttonNames: ["Yes", "No"],
            icon: "CONFIRM",
          });
          if (btnName === "No") {
            onFinalUpdatectx(false);
            CloseMessageBox();
            hasError = true;
            validationResultRef.current = false; // Don't open dialog
          }
        } else if (sortedFilterdata[i]?.O_STATUS === "999") {
          await MessageBox({
            messageTitle: sortedFilterdata[i]?.O_MSG_TITLE
              ? sortedFilterdata[i]?.O_MSG_TITLE
              : "ValidationFailed",
            message: sortedFilterdata[i]?.O_MESSAGE,
            buttonNames: ["Ok"],
            icon: "ERROR",
          });
          onFinalUpdatectx(false);
          hasError = true;
          CloseMessageBox();
          validationResultRef.current = false; // Don't open dialog
        } else if (sortedFilterdata[i]?.O_STATUS === "0") {
          // Status 0 - success, continue
          continue;
        }
      }
      // Set final validation result
      if (hasError) {
        validationResultRef.current = false;
      }
    },
    onError: (error: any) => {
      validationResultRef.current = false;
      onFinalUpdatectx(false);
      CloseMessageBox();
      throw error;
    },
  });
  const handleSave = (e) => {
    handleCurrFormctx({
      isLoading: true,
    });
    const refs = [formRef.current.handleSubmit(e, "save", false)];
    handleSavectx(e, refs);
  };

  useEffect(() => {
    let refs = [formRef];
    handleCurrFormctx({
      currentFormRefctx: refs,
      colTabValuectx: AcctMSTState?.colTabValuectx,
      currentFormSubmitted: null,
      isLoading: false,
    });
  }, []);

  useEffect(() => {
    if (
      Boolean(
        AcctMSTState?.currentFormctx.currentFormRefctx &&
          AcctMSTState?.currentFormctx.currentFormRefctx.length > 0
      ) &&
      Boolean(formStatus && formStatus.length > 0)
    ) {
      if (
        AcctMSTState?.currentFormctx.currentFormRefctx.length ===
        formStatus.length
      ) {
        setIsNextLoading(false);
        let submitted;
        submitted = formStatus.filter((form) => !Boolean(form));
        if (submitted && Array.isArray(submitted) && submitted.length > 0) {
          submitted = false;
        } else {
          let isTab = stepStatusRef.current?.split(" ");
          if (isTab[0] === "TabChange") {
            submitted = true;
            handleStepStatusctx({
              status: "completed",
              coltabvalue: AcctMSTState?.colTabValuectx,
            });
            handleColTabChangectx(Number(isTab[1]));
          } else {
            submitted = true;
            handleStepStatusctx({
              status: "completed",
              coltabvalue: AcctMSTState?.colTabValuectx,
            });
          }
        }
        handleUpdateLoader(false);
        handleCurrFormctx({
          currentFormSubmitted: submitted,
          isLoading: false,
        });
        setFormStatus([]);
        submitRefs.current = false;
      }
    }
  }, [formStatus]);

  useEffect(() => {
    contextDataref.current = AcctMSTState;
  }, [AcctMSTState]);

  // Effect to handle validation after state update
  useEffect(() => {
    if (pendingValidation && pendingValidationDataRef.current) {
      const performValidation = async () => {
        try {
          const { updated_tab_format } = await handleUpdatectx({
            COMP_CD:
              AcctMSTState?.retrieveFormDataApiRes?.MAIN_DETAIL?.COMP_CD ?? "",
            BRANCH_CD:
              AcctMSTState?.retrieveFormDataApiRes?.MAIN_DETAIL?.BRANCH_CD ??
              "",
            ACCT_TYPE: AcctMSTState?.accTypeValuectx ?? "",
            ACCT_CD: AcctMSTState?.acctNumberctx ?? "",
          });
          let newRequest = {
            BRANCH_CD: AcctMSTState?.rowBranchCodectx,
            COMP_CD: authState?.companyID,
            ACCT_TYPE: AcctMSTState?.accTypeValuectx,
            ACCT_CD: AcctMSTState?.acctNumberctx,
            CUSTOMER_ID:
              AcctMSTState?.retrieveFormDataApiRes?.MAIN_DETAIL?.CUSTOMER_ID,
            REQ_CD: AcctMSTState?.req_cd_ctx ?? "",
            REQ_FLAG: AcctMSTState?.acctNumberctx ? "E" : "F",
            SAVE_FLAG: "F",
            ENTRY_TYPE: "",
            IS_FROM_MAIN: "N",
          };

          const validateReq = {
            IsNewRow: false,
            SCREEN_REF: docCD,
            NEW_REQ_DATA: { ...newRequest },
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: authState?.user?.branchCode ?? "",
            ACCT_TYPE: AcctMSTState?.accTypeValuectx,
            formData: AcctMSTState?.formDatactx,
            oldData: AcctMSTState?.retrieveFormDataApiRes?.["MAIN_DETAIL"],
            oldDocData: AcctMSTState?.retrieveFormDataApiRes?.["DOC_MST"],
            oldJointData:
              AcctMSTState?.retrieveFormDataApiRes?.["JOINT_ACCOUNT_DTL"],
            updated_tab_format: updated_tab_format,
            REQ_CD: AcctMSTState?.req_cd_ctx ?? "",
            deepRemoveKeysIfExist,
          };

          // Await the validation mutation to complete including all message boxes
          await validateAcctMutation.mutateAsync(validateReq);

          // Call the stored callback with the validation result from ref
          if (pendingValidationDataRef.current?.callback) {
            pendingValidationDataRef.current.callback(
              validationResultRef.current
            );
          }
        } catch (error) {
          if (pendingValidationDataRef.current?.callback) {
            pendingValidationDataRef.current.callback(false);
          }
        } finally {
          setPendingValidation(false);
          pendingValidationDataRef.current = null;
        }
      };

      performValidation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    pendingValidation,
    AcctMSTState?.formDatactx,
    AcctMSTState?.modifiedFormCols,
  ]);

  const onFormSubmitHandler = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag,
    hasError
  ) => {
    if (data && Boolean(data?.RATE_WEF) && !hasError) {
      if (AcctMSTState?.formmodectx === "new" && tabName === "GDL") {
        const hasOrnamentData =
          contextDataref.current?.btnDatactx?.["ORNAMENT_BUTTON_DTL"];
        if (Array?.isArray(hasOrnamentData) && hasOrnamentData?.length > 0) {
        } else {
          await MessageBox({
            messageTitle: "ValidationFailed",
            message: "PleaseEnterOrnamentDetails",
            buttonNames: ["OK"],
            icon: "ERROR",
          });
          submitRefs.current = false;
          endSubmit(true);
          return;
        }
      }
      handleUpdateLoader(true);
      stepStatusRef.current = actionFlag;
      await floatedValue(
        [
          "APPLIED_AMT",
          "SANCTIONED_AMT",
          "LIMIT_AMOUNT",
          "INST_RS",
          "DUE_AMT",
          "INT_RATE",
          "PENAL_RATE",
          "INSURANCE_EXPIRY_PENAL_RT",
        ],
        data
      );
      let formFields = Object.keys(data); // array, get all form-fields-name
      formFields = formFields.filter(
        (field) => !field.includes("_ignoreField")
      ); // array, removed divider field
      formFieldsRef.current = _.uniq([...formFieldsRef.current, ...formFields]); // array, added distinct all form-field names
      const formData = _.pick(data, formFieldsRef.current);
      const dateFields: string[] = [
        "NPA_DT",
        "APPLY_DT",
        "SANCTION_DT",
        "DISBURSEMENT_DT",
        "RATE_WEF",
        "INS_START_DT",
        "INST_DUE_DT",
        "DATE_OF_COMMENCEMENT",
      ];
      const allFields = Object.keys(formData);
      allFields.forEach((field) => {
        if (dateFields.includes(field)) {
          formData[field] = Boolean(formData[field])
            ? format(utilFunction.getParsedDate(formData[field]), "dd/MMM/yyyy")
            : "";
        }
      });
      let newData = AcctMSTState?.formDatactx;
      const commonData = {
        IsNewRow: !AcctMSTState?.req_cd_ctx ? true : false,
        // COMP_CD: "",
        // BRANCH_CD: "",
        // REQ_FLAG: "",
        // REQ_CD: "",
        // SR_CD: "",
      };
      newData["MAIN_DETAIL"] = {
        ...newData["MAIN_DETAIL"],
        ...formData,
        ...commonData,
      };
      handleFormDataonSavectx(newData);
      if (!AcctMSTState?.isFreshEntryctx) {
        let tabModifiedCols: any = AcctMSTState?.modifiedFormCols;
        let updatedCols = tabModifiedCols.MAIN_DETAIL
          ? _.uniq([...tabModifiedCols.MAIN_DETAIL, ...formFieldsRef.current])
          : _.uniq([...formFieldsRef.current]);

        tabModifiedCols = {
          ...tabModifiedCols,
          MAIN_DETAIL: [...updatedCols],
        };
        handleModifiedColsctx(tabModifiedCols);
      }
      // Notify that form submission is complete (for validation trigger)
      if (formSubmitCallbackRef.current) {
        formSubmitCallbackRef.current();
        formSubmitCallbackRef.current = null;
      }

      setFormStatus((old) => [...old, true]);
      if (actionFlag === "UpdateData") {
        onFinalUpdatectx(true);
      }
    } else {
      handleStepStatusctx({
        status: "error",
        coltabvalue: AcctMSTState?.colTabValuectx,
      });
      submitRefs.current = false;
      if (Boolean(!data?.RATE_WEF)) {
        const buttonMsg = await MessageBox({
          messageTitle: "ValidationFailed",
          message: "PleaseEnterRateWefDate",
          buttonNames: ["OK"],
          icon: "ERROR",
        });
        if (buttonMsg === "OK") {
          await focusMetaField(UpdatedMetadata, "RATE_WEF");
        }
      }
    }
    endSubmit(true);
  };
  const [flagUpdate, setflagUpdate] = useState(false);
  const [footercalc, setFooterCalc] = useState({
    totalLimitAmount: 0,
    totalInstallmentAmount: 0,
  });
  const initialVal = useMemo(() => {
    const dateFields: string[] = [
      "NPA_DT",
      "APPLY_DT",
      "SANCTION_DT",
      "DISBURSEMENT_DT",
      "RATE_WEF",
      "INS_START_DT",
      "INST_DUE_DT",
      "DATE_OF_COMMENCEMENT",
    ];
    const IntSkipFlag =
      AcctMSTState?.retrieveFormDataApiRes?.MAIN_DETAIL?.["INT_SKIP_FLAG"];
    let formData: any = {
      ...(AcctMSTState?.retrieveFormDataApiRes["MAIN_DETAIL"] ?? {}),
      INT_SKIP_FLAG:
        IntSkipFlag === ""
          ? ""
          : IntSkipFlag === true || IntSkipFlag === "Y"
          ? "Y"
          : "N",
    };
    if (
      !Boolean(AcctMSTState?.isFreshEntryctx) &&
      !Boolean(AcctMSTState?.formDatactx["MAIN_DETAIL"])
    ) {
      dateFields.forEach((field) => {
        if (Object.hasOwn(formData, field)) {
          formData[field] = Boolean(formData[field])
            ? utilFunction.getParsedDate(formData[field])
            : "";
        }
      });
    }
    let AcctMstTermLoanTab = AcctMSTState?.isFreshEntryctx
      ? {
          ...AcctMSTState?.formDatactx["MAIN_DETAIL"],
          // INSTALLMENT_TYPE: AcctMSTState?.defaultInstallmentTypectx ?? "",
          // TYPE_CD: AcctMSTState?.defaultTypeCdctx ?? "",
        }
      : AcctMSTState?.formDatactx["MAIN_DETAIL"]
      ? {
          ...(AcctMSTState?.retrieveFormDataApiRes["MAIN_DETAIL"] ?? {}),
          ...(AcctMSTState?.formDatactx["MAIN_DETAIL"] ?? {}),
        }
      : { ...formData };
    return {
      ...AcctMstTermLoanTab,
    };
  }, [
    AcctMSTState?.isFreshEntryctx,
    AcctMSTState?.retrieveFormDataApiRes,
    AcctMSTState?.formDatactx["MAIN_DETAIL"],
    flagUpdate,
    footercalc,
  ]);

  termLoan_metadata.fields[0].label =
    AcctMSTState?.changeRecommandedLabelctx === "Y"
      ? "LeaderDetails"
      : "RecommendedBy";

  termLoan_metadata.fields[7].render.componentType =
    AcctMSTState?.changeRelationshipCompctx === "Y"
      ? "autocomplete"
      : "textField";
  termLoan_metadata.fields[7].placeholder =
    AcctMSTState?.changeRelationshipCompctx === "Y"
      ? "SelectRelationship"
      : "EnterRelationship";
  termLoan_metadata.fields[7].maxLength =
    AcctMSTState?.changeRelationshipCompctx === "Y" ? 0 : 27;

  const handleDialogClose = useCallback(() => {
    setOpenPTSGrid(false);
    setColumnName("");
  }, []);
  const handleValidateNxtDisb = async (e) => {
    return new Promise((resolve) => {
      // Create a callback that will be called when form submission completes
      formSubmitCallbackRef.current = () => {
        // Store the callback for after validation completes
        pendingValidationDataRef.current = { callback: resolve };
        // Trigger the validation effect by setting the flag
        setPendingValidation(true);
      };

      // Submit the form (this will eventually call our callback)
      formRef.current.handleSubmit(e, "SubmitBtn", false);
    });
  };
  const handleNextDisbursementSave = useCallback((totals) => {
    if (totals?.totalLimitAmount || totals?.totalSanctionedAmount) {
      setflagUpdate(true);
      setFooterCalc(totals);
      formRef.current?.setFieldData({
        LIMIT_AMOUNT: totals?.totalLimitAmount ?? "",
        INST_RS: totals?.totalInstallmentAmount ?? "",
      });
    }
  }, []);
  const handleAfterNextDisbSave = useCallback(() => {
    // Force React to flush state before submit
    requestAnimationFrame(() => {
      const syntheticEvent = { preventDefault: () => {} } as any;

      if (formRef.current?.handleSubmit) {
        formRef.current.handleSubmit(syntheticEvent, "UpdateData", false);
      }
    });
  }, []);
  return (
    <Grid>
      <FormWrapper
        ref={formRef}
        onSubmitHandler={onFormSubmitHandler}
        // initialValues={AcctMSTState?.formDatactx["PERSONAL_DETAIL"] ?? {}}
        initialValues={{
          ...initialVal,
          INST_RS: !isNaN(Number(initialVal?.INST_RS))
            ? Number(initialVal?.INST_RS).toFixed(2)
            : "",
          LIMIT_AMOUNT: !isNaN(Number(initialVal?.LIMIT_AMOUNT))
            ? Number(initialVal?.LIMIT_AMOUNT).toFixed(2)
            : "",
          INT_RATE: !isNaN(Number(initialVal?.INT_RATE))
            ? Number(initialVal?.INT_RATE).toFixed(2)
            : "",
          PENAL_RATE: !isNaN(Number(initialVal?.PENAL_RATE))
            ? Number(initialVal?.PENAL_RATE).toFixed(2)
            : "",
          INSURANCE_EXPIRY_PENAL_RT: !isNaN(
            Number(initialVal?.INSURANCE_EXPIRY_PENAL_RT)
          )
            ? Number(initialVal?.INSURANCE_EXPIRY_PENAL_RT).toFixed(2)
            : "",
          SANCTIONED_AMT: !isNaN(Number(initialVal?.SANCTIONED_AMT))
            ? Number(initialVal?.SANCTIONED_AMT).toFixed(2)
            : "",
        }}
        key={
          "acct-mst-term-loan-tab-form" + initialVal + AcctMSTState?.formmodectx
        }
        metaData={
          extractMetaData(
            UpdatedMetadata,
            AcctMSTState?.formmodectx
          ) as MetaDataType
        }
        formStyle={{
          height: "auto !important",
        }}
        formState={{
          GPARAM155: AcctMSTState?.gparam155,
          DISABLE_INT_RATE: AcctMSTState?.disableIntRatectx,
          DISABLE_PENAL_RATE: AcctMSTState?.disablePanelRatectx,
          DISABLE_INT_TYPE: AcctMSTState?.disableInterestTypectx,
          DISABLE_INSTALLMENT_TYPE: AcctMSTState?.disableInstallmentTypectx,
          DISABLE_CLASS_CD: AcctMSTState?.disableRiskCategoryctx,
          DISABLE_INSU_DUE_RATE: AcctMSTState?.disableInsuDueRatectx,
          DISABLE_TYPE_CD: AcctMSTState?.disableTypeCdctx,
          OPEN_DATE:
            AcctMSTState?.retrieveFormDataApiRes["MAIN_DETAIL"]?.OP_DATE,
          WORKING_DATE: authState?.workingDate,
          showMessageBox: showMessageBox,
          INT_RATE_BASE_ON: AcctMSTState?.setInterestRatectx,
          PARA_297: AcctMSTState?.para_297ctx,
          ACCT_TYPE: AcctMSTState?.accTypeValuectx,
          ACCT_CD: AcctMSTState?.acctNumberctx,
          BRANCH_CD: AcctMSTState?.rowBranchCodectx,
          CUSTOMER_ID: AcctMSTState?.formDatactx["MAIN_DETAIL"]?.CUSTOMER_ID
            ? AcctMSTState?.formDatactx["MAIN_DETAIL"]?.CUSTOMER_ID
            : AcctMSTState?.retrieveFormDataApiRes["MAIN_DETAIL"]
                ?.CUSTOMER_ID ?? "",
          docCD: docCD,
          SHARE_ACCT_TYPE:
            AcctMSTState?.formDatactx["MAIN_DETAIL"]?.SHARE_ACCT_TYPE ?? "",
          SHARE_ACCT_CD:
            AcctMSTState?.formDatactx["MAIN_DETAIL"]?.SHARE_ACCT_CD ?? "",
          formMode: AcctMSTState?.formmodectx,
          MessageBox: MessageBox,
          tabFlag: tabName,
          defaultInterestTypectx: AcctMSTState?.defaultInterestTypectx ?? "",
          defaultInstallmentTypectx:
            AcctMSTState?.defaultInstallmentTypectx ?? "",
          defaultTypeCdctx: AcctMSTState?.defaultTypeCdctx ?? "",
          SHOW_NEXT_DISB:
            AcctMSTState?.retrieveFormDataApiRes["MAIN_DETAIL"]
              ?.SHOW_NEXT_DISB ?? "",
          oldIntSkipValue:
            AcctMSTState?.retrieveFormDataApiRes["MAIN_DETAIL"]
              ?.INT_SKIP_FLAG ?? "",
          oldDisbursementDt:
            AcctMSTState?.retrieveFormDataApiRes["MAIN_DETAIL"]
              ?.DISBURSEMENT_DT ?? "",
          maintabdata:
            AcctMSTState?.retrieveFormDataApiRes["MAIN_DETAIL"] ?? {},
          DISABLE_INST_RS: AcctMSTState?.DISABLE_INST_RS ?? "",
          DISABLE_DISBURSEMENT_DT: AcctMSTState?.DISABLE_DISBURSEMENT_DT ?? "",
          disableFields: AcctMSTState?.disableFields ?? {},
        }}
        hideHeader={true}
        displayMode={AcctMSTState?.formmodectx}
        controlsAtBottom={false}
        onFormButtonClickHandel={async (id, dependentFields) => {
          if (id === "PTS_ignoreField") {
            setOpenPTSGrid(true);
            setColumnName("PTS");
          } else if (id === "PURPOSE_ignoreField") {
            setOpenPTSGrid(true);
            setColumnName("PURPOSE_CD");
          } else if (id === "NPA_ignoreField") {
            setOpenPTSGrid(true);
            setColumnName("NPA_CD");
          } else if (id === "SECURITY_ignoreField") {
            setOpenPTSGrid(true);
            setColumnName("SECURITY_CD");
          } else if (id === "PRIORITY_ignoreField") {
            setOpenPTSGrid(true);
            setColumnName("PRIORITY_CD");
          } else if (id === "machineryDTL_ignoreField") {
            if (
              !AcctMSTState?.isFreshEntryctx &&
              !AcctMSTState?.retrievebtnDataApiRes["TERMLOAN_BTN_MAC"]
            ) {
              getOtherSecurityBtnData.mutate({
                COMP_CD: authState?.companyID ?? "",
                BRANCH_CD: authState?.user?.branchCode ?? "",
                ACCT_TYPE: AcctMSTState?.accTypeValuectx ?? "",
                ACCT_CD: AcctMSTState?.acctNumberctx ?? "",
                SECURITY_CD: "",
                SR_CD: "1",
                SECURITY_TYPE: "N",
                REQ_CD: AcctMSTState?.req_cd_ctx ?? "",
              });
            }
            setButtonName("MACHINERY");
            setOpenForm(true);
          } else if (id === "vhcleDTL_ignoreField") {
            if (
              !AcctMSTState?.isFreshEntryctx &&
              !AcctMSTState?.retrievebtnDataApiRes["TERMLOAN_BTN_VEH"]
            ) {
              getOtherSecurityBtnData.mutate({
                COMP_CD: authState?.companyID ?? "",
                BRANCH_CD: authState?.user?.branchCode ?? "",
                ACCT_TYPE: AcctMSTState?.accTypeValuectx ?? "",
                ACCT_CD: AcctMSTState?.acctNumberctx ?? "",
                SECURITY_CD: "",
                SR_CD: "1",
                SECURITY_TYPE: "V",
                REQ_CD: AcctMSTState?.req_cd_ctx ?? "",
              });
            }
            setButtonName("VEHICLE");
            setOpenForm(true);
          } else if (id === "ornamentDTL_ignoreField") {
            const appliedAmtValue = dependentFields?.APPLIED_AMT?.value;
            const sanctionedAmtValue = dependentFields?.SANCTIONED_AMT?.value;
            if (!appliedAmtValue || !sanctionedAmtValue) {
              let message = "";
              if (!appliedAmtValue && !sanctionedAmtValue) {
                message = "PleaseAppliedSactionedAmount";
              } else if (!appliedAmtValue) {
                message = "PleaseAppliedAmount";
              } else if (!sanctionedAmtValue) {
                message = "PleaseSactionedAmount";
              }
              await MessageBox({
                messageTitle: "ValidationFailed",
                message: message,
                buttonNames: ["OK"],
                icon: "ERROR",
              });
              return;
            }
            if (
              !AcctMSTState?.isFreshEntryctx &&
              !AcctMSTState?.retrievebtnDataApiRes["ORNAMENT_BUTTON_DTL"]
            ) {
              getOrnamentBtnData.mutate({
                COMP_CD: authState?.companyID ?? "",
                BRANCH_CD: AcctMSTState?.rowBranchCodectx ?? "",
                PACKET_NO: dependentFields?.PACKET_NO?.value ?? "",
                REQ_CD: AcctMSTState?.req_cd_ctx ?? "",
                ACCT_TYPE: AcctMSTState?.accTypeValuectx ?? "",
              });
            }
            setOpenForm(true);
            setButtonName("ORNAMENT");
            setOtherData(dependentFields);
          } else if (id === "nxtDisburse_ignoreField") {
            if (
              AcctMSTState?.gparam155 === "N" &&
              AcctMSTState?.formmodectx !== "view"
            ) {
              let event: any = { preventDefault: () => {} };
              const isValid = await handleValidateNxtDisb(event);
              if (isValid) {
                if (
                  !AcctMSTState?.isFreshEntryctx &&
                  !AcctMSTState?.retrievebtnDataApiRes[
                    "NEXT_DISBURSEMENT_BUTTON_DTL"
                  ]
                ) {
                  await getNextDisbBtnData.mutateAsync({
                    COMP_CD: authState?.companyID ?? "",
                    BRANCH_CD: AcctMSTState?.rowBranchCodectx ?? "",
                    ACCT_TYPE: AcctMSTState?.accTypeValuectx ?? "",
                    ACCT_CD: AcctMSTState?.acctNumberctx ?? "",
                    // REQ_CD: AcctMSTState?.req_cd_ctx ?? "",
                  });
                }
                // Open dialog after data is loaded
                setOpenNextDisbursementDtl(true);
                setOtherData(dependentFields);
              }
            } else {
              // Load data if not already loaded
              if (
                !AcctMSTState?.isFreshEntryctx &&
                !AcctMSTState?.retrievebtnDataApiRes[
                  "NEXT_DISBURSEMENT_BUTTON_DTL"
                ]
              ) {
                await getNextDisbBtnData.mutateAsync({
                  COMP_CD: authState?.companyID ?? "",
                  BRANCH_CD: AcctMSTState?.rowBranchCodectx ?? "",
                  ACCT_TYPE: AcctMSTState?.accTypeValuectx ?? "",
                  ACCT_CD: AcctMSTState?.acctNumberctx ?? "",
                  // REQ_CD: AcctMSTState?.req_cd_ctx ?? "",
                });
              }
              // Open dialog after data is loaded
              setOpenNextDisbursementDtl(true);
              setOtherData(dependentFields);
            }
          }
        }}
      ></FormWrapper>

      {openForm && (
        <TermLoanButtons
          closeDialog={() => {
            setOpenForm(false);
            setButtonName("");
          }}
          openDilog={openForm}
          btnData={
            buttonName !== "ORNAMENT"
              ? getOtherSecurityBtnData
              : getOrnamentBtnData
          }
          buttonName={buttonName}
          otherData={otherData}
        />
      )}
      {openNextDisbursementDtl && (
        <NextDisbursementButton
          closeDialog={() => {
            setOpenNextDisbursementDtl(false);
          }}
          btnData={getNextDisbBtnData}
          otherData={otherData}
          openDilog={openNextDisbursementDtl}
          onSaveCallback={handleNextDisbursementSave}
          onAfterSaveComplete={handleAfterNextDisbSave}
        />
      )}
      {openPTSGrid && (
        <CurrentTabButtons
          handleDialogClose={handleDialogClose}
          columnName={columnName}
        />
      )}
      <TabNavigate
        handleSave={handleSave}
        displayMode={AcctMSTState?.formmodectx ?? "new"}
        isNextLoading={isNextLoading}
      />
    </Grid>
  );
};

export default TermLoanTab;
