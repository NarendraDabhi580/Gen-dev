import {
  extractMetaData,
  FormWrapper,
  MetaDataType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { AcctMSTContext } from "../AcctMSTContext";
import { Grid } from "@mui/material";
import { savingsDeposit_metadata } from "../tabMetadata/savingsDepositMetadata";
import TabNavigate from "../TabNavigate";
import _ from "lodash";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import { AuthContext } from "pages_audit/auth";
import { format } from "date-fns";

const SavingsDepositTab = () => {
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
    intRateFlag,
  } = useContext(AcctMSTContext);
  const formRef = useRef<any>(null);
  const { authState } = useContext(AuthContext);
  const [isNextLoading, setIsNextLoading] = useState(false);
  const [formStatus, setFormStatus] = useState<any[]>([]);
  const formFieldsRef = useRef<any>([]); // array, all form-field to compare on update
  const { MessageBox } = usePopupContext();
  const stepStatusRef = useRef<any>("");
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

  const UpdatedMetadata = useMemo(() => {
    const UpdateMeta = { ...savingsDeposit_metadata };
    handleCustFieldsReadOnlyctx(UpdateMeta);
    return UpdateMeta;
  }, []);
  const currentTabIndex = AcctMSTState?.colTabValuectx ?? 0;
  const currentTabData = AcctMSTState?.tabsApiResctx?.[currentTabIndex] ?? {};
  const tabName = currentTabData.TAB_NAME;
  useEffect(() => {
    const tabIndex = AcctMSTState?.tabNameList?.findIndex(
      (tab) => tab.tabNameFlag === "SB" || tab.tabNameFlag === "RECM"
    );
    if (tabFormRefs && tabIndex !== -1) {
      tabFormRefs.current[tabIndex] = formRef.current;
    }
  }, [tabFormRefs, AcctMSTState?.tabNameList]);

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

  const onFormSubmitHandler = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag,
    hasError
  ) => {
    if (!hasError) intRateFlag.current = false;
    if (data && !hasError) {
      handleUpdateLoader(true);
      stepStatusRef.current = actionFlag;
      await floatedValue(["INT_RATE"], data);
      const validFields = Object.keys(data).filter(
        (field) => !field.includes("_ignoreField")
      );
      formFieldsRef.current = _.uniq([
        ...formFieldsRef.current,
        ...validFields,
      ]);
      const formData = _.pick(data, formFieldsRef.current);
      const dateFields: string[] = ["LST_INT_COMPUTE_DT"];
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

  const initialVal = useMemo(() => {
    const dateFields = ["LST_INT_COMPUTE_DT"];
    const apiData = AcctMSTState?.retrieveFormDataApiRes["MAIN_DETAIL"] ?? {};
    const savedData = AcctMSTState?.formDatactx["MAIN_DETAIL"];

    if (!AcctMSTState?.isFreshEntryctx && !savedData) {
      dateFields.forEach((field) => {
        if (Object.hasOwn(apiData, field)) {
          apiData[field] = apiData[field]
            ? utilFunction.getParsedDate(apiData[field])
            : "";
        }
      });
    }
    if (AcctMSTState?.isFreshEntryctx) return savedData;
    if (savedData)
      return {
        ...apiData,
        ...savedData,
      };
    return { ...apiData };
  }, [
    AcctMSTState?.isFreshEntryctx,
    AcctMSTState?.retrieveFormDataApiRes,
    AcctMSTState?.formDatactx["MAIN_DETAIL"],
  ]);

  const relationshipField = savingsDeposit_metadata.fields[2];
  const isAutoComplete = AcctMSTState?.changeRelationshipCompctx === "Y";
  relationshipField.render.componentType = isAutoComplete
    ? "autocomplete"
    : "textField";
  relationshipField.placeholder = isAutoComplete
    ? "SelectRelationship"
    : "EnterRelationship";
  relationshipField.maxLength = isAutoComplete ? 0 : 20;

  return (
    <Grid sx={{ mb: 4 }}>
      <FormWrapper
        ref={formRef}
        onSubmitHandler={onFormSubmitHandler}
        initialValues={initialVal}
        key={
          "acct-mst-saving-deposit-tab-form" +
          initialVal +
          AcctMSTState?.formmodectx
        }
        metaData={
          extractMetaData(
            UpdatedMetadata,
            AcctMSTState?.formmodectx
          ) as MetaDataType
        }
        formStyle={{}}
        formState={{
          GPARAM155: AcctMSTState?.gparam155,
          DISABLE_INT_RATE: AcctMSTState?.disableIntRatectx,
          DISABLE_CLASS_CD: AcctMSTState?.disableRiskCategoryctx,
          formMode: AcctMSTState?.formmodectx,
          ACCT_TYPE: AcctMSTState?.accTypeValuectx,
          ACCT_CD: AcctMSTState?.acctNumberctx,
          BRANCH_CD: AcctMSTState?.rowBranchCodectx,
          docCD: docCD,
          CUSTOMER_ID: AcctMSTState?.formDatactx["MAIN_DETAIL"]?.CUSTOMER_ID,
          MessageBox: MessageBox,
          tabFlag: tabName,
          DISABLE_INSTALLMENT_TYPE: AcctMSTState?.disableInstallmentTypectx,
          authState: authState,
          steps: AcctMSTState?.steps,
          intRateFlag: intRateFlag,
        }}
        hideHeader={true}
        displayMode={AcctMSTState?.formmodectx}
        controlsAtBottom={false}
      />
      <TabNavigate
        handleSave={handleSave}
        displayMode={AcctMSTState?.formmodectx ?? "new"}
        isNextLoading={isNextLoading}
      />
    </Grid>
  );
};

export default SavingsDepositTab;
