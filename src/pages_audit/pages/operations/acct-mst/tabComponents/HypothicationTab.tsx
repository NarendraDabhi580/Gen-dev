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
import { hypothication_metadata } from "../tabMetadata/hypoMetadata";
import TabNavigate from "../TabNavigate";
import _ from "lodash";
import CurrentTabButtons from "../buttonComponent/CurrentTabButtons";
import { LetterOfContinuityButtonGrid } from "../buttonComponent/LetterofContinuityButtonGrid";
import { AuthContext } from "pages_audit/auth";
import { useLocation } from "react-router-dom";
import { getdocCD } from "components/utilFunction/function";
import { useCommonFunctions } from "../function";
import { format } from "date-fns";
import { useMutation } from "react-query";
import { enqueueSnackbar } from "notistack";
import * as API from "../api";
import { t } from "i18next";
import TermLoanButtons from "../buttonComponent/TermLoanButtons";

const HypothicationTab = () => {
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
    submitRefs,
    floatedValue,
    handleBtnDataonRetrievectx,
  } = useContext(AcctMSTContext);
  const formRef = useRef<any>(null);
  const [isNextLoading, setIsNextLoading] = useState(false);
  const [formStatus, setFormStatus] = useState<any[]>([]);
  const formFieldsRef = useRef<any>([]); // array, all form-field to compare on update
  const [openPTSGrid, setOpenPTSGrid] = useState(false);
  const [columnName, setColumnName] = useState("");
  const [openLetterOfContDetails, setOpenLetterOfContDetails] = useState(false);
  const { authState } = useContext(AuthContext);
  const { MessageBox } = usePopupContext();
  const { showMessageBox } = useCommonFunctions();
  const stepStatusRef = useRef<any>("");
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const [openForm, setOpenForm] = useState(false);
  const [buttonName, setButtonName] = useState("");
  const [otherData, setOtherData] = useState({});
  const UpdatedMetadata = useMemo(() => {
    const UpdateMeta = { ...hypothication_metadata };
    handleCustFieldsReadOnlyctx(UpdateMeta);
    return UpdateMeta;
  }, []);
  const currentTabIndex = AcctMSTState?.colTabValuectx ?? 0;
  const currentTabData = AcctMSTState?.tabsApiResctx?.[currentTabIndex] ?? {};
  const contextDataref = useRef<any>();
  const tabName = currentTabData.TAB_NAME;
  useEffect(() => {
    const tabIndex = AcctMSTState?.tabNameList?.findIndex(
      (tab) => tab.tabNameFlag === "CC" || tab.tabNameFlag === "GLD"
    );
    if (tabFormRefs && tabIndex !== -1) {
      tabFormRefs.current[tabIndex] = formRef.current;
    }
  }, [tabFormRefs, AcctMSTState?.tabNameList]);

  useEffect(() => {
    contextDataref.current = AcctMSTState;
  }, [AcctMSTState]);

  const onFormSubmitHandler = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag,
    hasError
  ) => {
    stepStatusRef.current = actionFlag;
    if (data && !hasError) {
      if (AcctMSTState?.formmodectx === "new" && tabName === "GLD") {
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
      let formFields = Object.keys(data); // array, get all form-fields-name
      await floatedValue(
        [
          "SANCTIONED_AMT",
          "INT_RATE",
          "CR_INT",
          "AG_CLR_RATE",
          "PENAL_RATE",
          "INSURANCE_EXPIRY_PENAL_RT",
          "STOCK_EXPIRY_PENAL_RT",
        ],
        data
      );
      formFields = formFields.filter(
        (field) => !field.includes("_ignoreField")
      ); // array, removed divider field
      formFieldsRef.current = _.uniq([...formFieldsRef.current, ...formFields]); // array, added distinct all form-field names
      const formData = _.pick(data, formFieldsRef.current);
      const dateFields: string[] = [
        "NPA_DT",
        "SANCTION_DT",
        "INST_DUE_DT",
        "RATE_WEF",
        "LST_INT_COMPUTE_DT",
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
    }
    endSubmit(true);
  };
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
    const currentFormRefs = AcctMSTState?.currentFormctx.currentFormRefctx;
    if (!currentFormRefs?.length || !formStatus.length) return;
    if (currentFormRefs.length === formStatus.length) {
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
  }, [formStatus]);

  const getLetterofCntData = useMutation(API.getLetterOfCntGridData, {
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
      handleBtnDataonRetrievectx(data, "LETTER_OF_CONTINUITY");
    },
  });
  const initialVal = useMemo(() => {
    const {
      isFreshEntryctx,
      retrieveFormDataApiRes,
      formDatactx,
      defaultInterestTypectx,
    } = AcctMSTState || {};

    const mainDetailApi = retrieveFormDataApiRes?.["MAIN_DETAIL"] ?? {};
    const mainDetailCtx = formDatactx?.["MAIN_DETAIL"];
    const dateFields = [
      "NPA_DT",
      "SANCTION_DT",
      "INST_DUE_DT",
      "RATE_WEF",
      "LST_INT_COMPUTE_DT",
      "DATE_OF_COMMENCEMENT",
    ];

    // Start with MAIN_DETAIL data from API
    let formData: Record<string, any> = { ...mainDetailApi };

    // Convert date fields only when not a fresh entry and no MAIN_DETAIL in context
    if (!isFreshEntryctx && !mainDetailCtx) {
      dateFields.forEach((field) => {
        if (Object.hasOwn(formData, field)) {
          formData[field] = formData[field]
            ? utilFunction.getParsedDate(formData[field])
            : "";
        }
      });
    }

    const AcctMstHypoTab = isFreshEntryctx
      ? mainDetailCtx
      : mainDetailCtx
      ? { ...mainDetailApi, ...mainDetailCtx }
      : formData;

    return {
      ...AcctMstHypoTab,
    };
  }, [
    AcctMSTState?.isFreshEntryctx,
    AcctMSTState?.retrieveFormDataApiRes,
    AcctMSTState?.formDatactx?.["MAIN_DETAIL"],
  ]);

  hypothication_metadata.fields[0].label =
    AcctMSTState?.changeRecommandedLabelctx === "Y"
      ? "LeaderDetails"
      : "RecommendedBy";
  hypothication_metadata.fields[7].render.componentType =
    AcctMSTState?.changeRelationshipCompctx === "Y"
      ? "autocomplete"
      : "textField";
  hypothication_metadata.fields[7].placeholder =
    AcctMSTState?.changeRelationshipCompctx === "Y"
      ? "SelectRelationship"
      : "EnterRelationship";
  hypothication_metadata.fields[7].maxLength =
    AcctMSTState?.changeRelationshipCompctx === "Y" ? 0 : 27;

  const handleDialogClose = useCallback(() => {
    setOpenPTSGrid(false);
    setColumnName("");
  }, []);

  return (
    <Grid>
      <FormWrapper
        ref={formRef}
        onSubmitHandler={onFormSubmitHandler}
        initialValues={initialVal}
        key={
          "acct-mst-hypothication-tab-form" +
          initialVal +
          AcctMSTState?.formmodectx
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
          DISABLE_AG_CLR_RATE: AcctMSTState?.disableAgClearingRatectx,
          DISABLE_INSU_DUE_RATE: AcctMSTState?.disableInsuDueRatectx,
          DISABLE_INT_TYPE: AcctMSTState?.disableInterestTypectx,
          DISABLE_CLASS_CD: AcctMSTState?.disableRiskCategoryctx,
          DISABLE_INST_DUE_DT: AcctMSTState?.disableInstDueDatectx,
          INT_RATE_BASE_ON: AcctMSTState?.setInterestRatectx,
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
          APPLIED_AMT:
            AcctMSTState?.formDatactx["MAIN_DETAIL"]?.APPLIED_AMT ?? "",
          LIMIT_AMOUNT:
            AcctMSTState?.formDatactx["MAIN_DETAIL"]?.LIMIT_AMOUNT ?? "",
          formMode: AcctMSTState?.formmodectx,
          MessageBox: MessageBox,
          showMessageBox: showMessageBox,
          defaultInterestTypectx: AcctMSTState?.defaultInterestTypectx ?? "",
          tabFlag: tabName,
          maintabdata:
            AcctMSTState?.retrieveFormDataApiRes["MAIN_DETAIL"] ?? {},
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
          } else if (id === "PRIORITY_ignoreField") {
            setOpenPTSGrid(true);
            setColumnName("PRIORITY_CD");
          } else if (id === "letterofCont_ignoreField") {
            if (
              !AcctMSTState?.isFreshEntryctx &&
              !AcctMSTState?.retrievebtnDataApiRes["LETTER_OF_CONTINUITY_DTL"]
            ) {
              getLetterofCntData.mutate({
                COMP_CD: authState?.companyID ?? "",
                BRANCH_CD: AcctMSTState?.rowBranchCodectx
                  ? AcctMSTState?.rowBranchCodectx
                  : authState?.user?.branchCode ?? "",
                ACCT_TYPE: AcctMSTState?.accTypeValuectx ?? "",
                ACCT_CD: AcctMSTState?.acctNumberctx ?? "",
                REQ_CD: AcctMSTState?.req_cd_ctx ?? "",
              });
            }
            setOpenLetterOfContDetails(true);
          } else if (id === "ornamentDTL_ignoreField") {
            const sanctionedAmtValue = dependentFields?.SANCTIONED_AMT?.value;
            if (!sanctionedAmtValue) {
              await MessageBox({
                messageTitle: "ValidationFailed",
                message: "PleaseSactionedAmount",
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
            // setOpenNextDisbursementDtl(true);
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
          btnData={getOrnamentBtnData}
          buttonName={buttonName}
          otherData={otherData}
        />
      )}
      {openPTSGrid && (
        <CurrentTabButtons
          handleDialogClose={handleDialogClose}
          columnName={columnName}
        />
      )}
      {openLetterOfContDetails && (
        <LetterOfContinuityButtonGrid
          handleDialogClose={() => setOpenLetterOfContDetails(false)}
          btnData={getLetterofCntData}
          handleDialogOpen={openLetterOfContDetails}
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

export default HypothicationTab;
