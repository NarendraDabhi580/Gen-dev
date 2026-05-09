import { useRef, useState, useEffect, useContext } from "react";
import { Grid } from "@mui/material";
import {
  kyc_proof_of_address_meta_data,
  kyc_proof_of_identity_meta_data,
} from "./metadata/individual/kycdetails";
import { useTranslation } from "react-i18next";
import { CkycContext } from "../../CkycContext";
import { company_info_meta_data } from "./metadata/legal/legalcompanyinfo";
import _ from "lodash";
import { AuthContext } from "pages_audit/auth";
import TabNavigate from "./formComponents/TabNavigate";
import {
  usePopupContext,
  MetaDataType,
  FormWrapper,
  utilFunction,
} from "@acuteinfo/common-base";
import { useLocation } from "react-router-dom";
import { getdocCD } from "components/utilFunction/function";
import { getCkycPanDupDtl } from "../../api";
import { useMutation } from "react-query";
import { DupPanDetailGridMetaData } from "./dupPanDetailsGridMetadata";
import { ClonedCkycContext } from "./formComponents/legalComps/ClonedCkycContext";
import { handleFormState } from "../../formHandler";
import KycDupReasonForm from "./KycDupReasonForm";
import PaidFdModal from "./PaidFdModal";
import CollapsibleSectionGrid from "./CollapsibleSectionGrid";
import { attachCustomTooltip } from "utils/helper";

const KYCDetails = ({ isModal }) => {
  const { t } = useTranslation();
  const {
    state,
    stateRef,
    handleFormDataonSavectx,
    handleStepStatusctx,
    handleModifiedColsctx,
    handleCurrFormctx,
    toNextTab,
    toPrevTab,
    handleColTabChangectx,
    tabFormRefs,
    handleUpdateLoader,
    handleFormDataonSavectxNew,
    handleFormOtherDtlData,
    handleButtonDisable,
    handleFormDataChange,
  } = useContext(isModal ? ClonedCkycContext : CkycContext);
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const [isPoIExpanded, setIsPoIExpanded] = useState(true);
  const [isCompanyInfoExpanded, setIsCompanyInfoExpanded] = useState(true);
  const [isPoAExpanded, setIsPoAExpanded] = useState(true);
  const KyCPoIFormRef = useRef<any>("");
  const KyCCompanyInfoFormRef = useRef<any>("");
  const KyCPoAFormRef = useRef<any>("");
  const formFieldsRef = useRef<any>([]); // array, all form-field to compare on update
  const [dialogOpen, setDialogOpen] = useState(false);
  const [panDupDtlOpen, setPanDupDtlOpen] = useState(false);
  const [resolveDialog, setResolveDialog] = useState<any>("");
  const stepStatusRef = useRef<any>("");
  const preParentAreaRef = useRef<any>("");
  const setParentRef = useRef<any>(null);
  const setPinRef = useRef<any>(null);
  const [formStatus, setFormStatus] = useState<any[]>([]);
  const { MessageBox } = usePopupContext();
  const handlePoIExpand = () => {
    setIsPoIExpanded(!isPoIExpanded);
  };
  const handlePoAExpand = () => {
    setIsPoAExpanded(!isPoAExpanded);
  };
  const handleCompanyInfoExpand = () => {
    setIsCompanyInfoExpanded(!isCompanyInfoExpanded);
  };

  const panDupDtl: any = useMutation(getCkycPanDupDtl, {
    onSuccess: (data) => {},
    onError: (error: any) => {},
  });

  const getKYCRefs = () =>
    state?.entityTypectx === "C"
      ? [KyCCompanyInfoFormRef, KyCPoIFormRef, KyCPoAFormRef]
      : [KyCPoIFormRef, KyCPoAFormRef];

  useEffect(() => {
    const tabIndex = state?.tabNameList?.findIndex(
      (tab: { tabNameFlag: string }) => tab.tabNameFlag === "KYC Details"
    );

    if (tabFormRefs && tabIndex !== -1) {
      tabFormRefs.current[tabIndex] = getKYCRefs().map((ref) => ref.current);
    }
  }, [tabFormRefs, state?.tabNameList]);

  useEffect(() => {
    handleCurrFormctx({
      currentFormRefctx: getKYCRefs(),
      colTabValuectx: state?.colTabValuectx,
      currentFormSubmitted: null,
    });
  }, []);

  useEffect(() => {
    handleFormState({
      currentFormRefs: state?.currentFormctx?.currentFormRefctx || [],
      formStatus,
      colTabValue: state?.colTabValuectx,
      customerID: state?.customerIDctx,
      lastActionFlag: stepStatusRef.current,
      callbacks: {
        handleStepStatus: handleStepStatusctx,
        handleColTabChange: handleColTabChangectx,
        toPrevTab,
        toNextTab,
        handleUpdateLoader,
        handleCurrForm: handleCurrFormctx,
        setFormStatus,
      },
    });
  }, [formStatus]);
  const CompanyInfoSubmitHandler = (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag,
    hasError,
    optional
  ) => {
    if (data && !hasError) {
      handleUpdateLoader(true);
      let newData = state?.formDatactx;
      newData["OTHER_DTL"] = {
        ...newData["OTHER_DTL"],
        ...data,
      };
      handleFormDataonSavectx(newData);
      if (!state?.isFreshEntryctx || state?.fromctx === "new-draft") {
        // on edit/view
        let tabModifiedCols: any = state?.modifiedFormCols;
        let updatedCols = tabModifiedCols.OTHER_DTL
          ? _.uniq([...tabModifiedCols.OTHER_DTL, ...formFieldsRef.current])
          : _.uniq([...formFieldsRef.current]);
        tabModifiedCols = {
          ...tabModifiedCols,
          OTHER_DTL: [...updatedCols],
        };
        handleModifiedColsctx(tabModifiedCols);
      }
      let req = {
        ...data,
        ...utilFunction.transformDetailsData(
          data,
          optional?.retrieveFormDataApiRes?.["OTHER_DTL"] ?? {}
        ),
      };

      if (data && Object.keys(data).length > 0) {
        handleFormOtherDtlData({
          COMPANY_INFO:
            optional?.retrieveFormDataApiRes?.["OTHER_DTL"] &&
            Object.keys(optional.retrieveFormDataApiRes?.["OTHER_DTL"])
              ?.length > 0
              ? req
              : data,
        });
      }

      setFormStatus((old) => [...old, true]);
    } else {
      handleUpdateLoader(false);
      handleStepStatusctx({
        status: "error",
        coltabvalue: state?.colTabValuectx,
      });
      setFormStatus((old) => [...old, false]);
    }
    if (stateRef?.current?.formmodectx !== "view") endSubmit(true);
  };
  const PoISubmitHandler = (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag,
    hasError,
    optional
  ) => {
    if (data && !hasError) {
      handleUpdateLoader(true);
      stepStatusRef.current = actionFlag;
      let formFields = Object.keys(data); // array, get all form-fields-name
      formFieldsRef.current = _.uniq([...formFieldsRef.current, ...formFields]); // array, added distinct all form-field names
      let formData: any = _.pick(data, formFieldsRef.current);
      let newData = state?.formDatactx;
      newData["PERSONAL_DETAIL"] = {
        ...newData["PERSONAL_DETAIL"],
        ...formData,
      };
      handleFormDataonSavectx(newData);
      if (!state?.isFreshEntryctx || state?.fromctx === "new-draft") {
        // on edit/view
        let tabModifiedCols: any = state?.modifiedFormCols;
        let updatedCols = tabModifiedCols.PERSONAL_DETAIL
          ? _.uniq([
              ...tabModifiedCols.PERSONAL_DETAIL,
              ...formFieldsRef.current,
            ])
          : _.uniq([...formFieldsRef.current]);
        tabModifiedCols = {
          ...tabModifiedCols,
          PERSONAL_DETAIL: [...updatedCols],
        };
        handleModifiedColsctx(tabModifiedCols);
      }

      let req = {
        ...data,
        ...utilFunction.transformDetailsData(
          data,
          optional?.retrieveFormDataApiRes?.["PERSONAL_DETAIL"] ?? {}
        ),
      };
      handleFormDataonSavectxNew({
        PERSONAL_DETAIL_KYC_POI: Boolean(
          Object?.keys(state?.retrieveFormDataApiRes?.["PERSONAL_DETAIL"] ?? {})
            ?.length > 0
        )
          ? req
          : data,
      });

      setFormStatus((old) => [...old, true]);
    } else {
      handleUpdateLoader(false);
      handleStepStatusctx({
        status: "error",
        coltabvalue: state?.colTabValuectx,
      });
      setFormStatus((old) => [...old, false]);
    }
    if (stateRef?.current?.formmodectx !== "view") endSubmit(true);
  };
  const PoASubmitHandler = (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag,
    hasError,
    optional
  ) => {
    if (data && !hasError) {
      handleUpdateLoader(true);
      let formFields = Object.keys(data); // array, get all form-fields-name
      formFieldsRef.current = _.uniq([...formFieldsRef.current, ...formFields]); // array, added distinct all form-field names
      let formData = _.pick(data, formFieldsRef.current);
      let newData = state?.formDatactx;
      newData["PERSONAL_DETAIL"] = {
        ...newData["PERSONAL_DETAIL"],
        ...formData,
      };
      handleFormDataonSavectx(newData);
      if (!state?.isFreshEntryctx || state?.fromctx === "new-draft") {
        // on edit/view
        let tabModifiedCols: any = state?.modifiedFormCols;
        let updatedCols = tabModifiedCols.PERSONAL_DETAIL
          ? _.uniq([
              ...tabModifiedCols.PERSONAL_DETAIL,
              ...formFieldsRef.current,
            ])
          : _.uniq([...formFieldsRef.current]);
        tabModifiedCols = {
          ...tabModifiedCols,
          PERSONAL_DETAIL: [...updatedCols],
        };
        handleModifiedColsctx(tabModifiedCols);
      }
      let req = {
        ...data,
        ...utilFunction.transformDetailsData(
          data,
          optional?.retrieveFormDataApiRes?.["PERSONAL_DETAIL"] ?? {}
        ),
      };
      handleFormDataonSavectxNew({
        PERSONAL_DETAIL_KYC_POA: Boolean(
          Object?.keys(state?.retrieveFormDataApiRes?.["PERSONAL_DETAIL"] ?? {})
            ?.length > 0
        )
          ? req
          : data,
      });
      setFormStatus((old) => [...old, true]);
    } else {
      handleUpdateLoader(false);
      handleStepStatusctx({
        status: "error",
        coltabvalue: state?.colTabValuectx,
      });
      setFormStatus((old) => [...old, false]);
    }
    if (stateRef?.current?.formmodectx !== "view") endSubmit(true);
  };
  const DupReasonFormubmitHandler = (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag,
    hasError
  ) => {
    endSubmit(true);
    const reqPara = {
      ...data,
      ...utilFunction.transformDetailsData(data, {
        PAN_DUP_REASON: "",
      }),
    };
    handleFormDataonSavectxNew({
      PERSONAL_DETAIL_PAN_DUP: Boolean(
        Object?.keys(state?.retrieveFormDataApiRes?.["PERSONAL_DETAIL"] ?? {})
          ?.length > 0
      )
        ? reqPara
        : data,
    });
    handleDialogClose("Saved");
  };

  const handleSave = async (e, btnFlag) => {
    const action = btnFlag === "PREVIOUS" ? "savePre" : "save";
    const forms = [
      KyCPoAFormRef,
      KyCPoIFormRef,
      ...(state?.entityTypectx === "C" ? [KyCCompanyInfoFormRef] : []),
    ];
    await Promise.all(
      forms.map((formRef) =>
        formRef.current.handleSubmit(e, action, false, state)
      )
    );
  };

  const openDialogandReturnValue = () => {
    return new Promise((resolve) => {
      setResolveDialog(() => resolve);
      setDialogOpen(true);
    });
  };

  const handleDialogClose = (result) => {
    setDialogOpen(false);
    if (resolveDialog) {
      resolveDialog(result);
      setResolveDialog("");
    }
  };
  const kycDetailsTab = state?.tabsApiResctx?.find(
    (tab) => tab.TAB_NAME === "KYC Details"
  );

  const uniqueId =
    state?.retrieveFormDataApiRes?.PERSONAL_DETAIL?.UNIQUE_ID ?? {};
  const isFromConfirmation = state?.fromctx === "confirmation-entry";

  useEffect(() => {
    if (!isFromConfirmation) return;

    const cleanup = attachCustomTooltip(
      "kyc_poi_details_form/MASKED_UNIQUE_ID",
      uniqueId ?? ""
    );

    return cleanup;
  }, [uniqueId]);

  return (
    <Grid container rowGap={3}>
      {state?.entityTypectx === "C" && (
        <CollapsibleSectionGrid
          title=" Company Info"
          isExpanded={isCompanyInfoExpanded}
          onToggle={handleCompanyInfoExpand}
        >
          <FormWrapper
            ref={KyCCompanyInfoFormRef}
            onSubmitHandler={CompanyInfoSubmitHandler}
            initialValues={{
              ...(state?.retrieveFormDataApiRes?.["OTHER_DTL"] ?? {}),
              ...(state?.updatedOtherDtlReq?.["COMPANY_INFO"] ?? {}),
            }}
            displayMode={state?.formmodectx}
            key={
              "compnayInfo-form-kyc" +
              state?.retrieveFormDataApiRes["OTHER_DTL"] +
              state?.formmodectx
            }
            metaData={company_info_meta_data(state) as MetaDataType}
            formStyle={{}}
            hideHeader={true}
            formState={{
              MessageBox,
              state,
            }}
            enableEnterToFocus={false}
            onFormDataChange={(
              fieldName,
              fieldData,
              dependentFields,
              formState
            ) =>
              handleFormDataChange(
                fieldName,
                fieldData,
                dependentFields,
                formState
              )
            }
          />
        </CollapsibleSectionGrid>
      )}

      <CollapsibleSectionGrid
        title={
          kycDetailsTab?.subtitles?.[0]?.SUB_TITLE_NAME ?? t("ProofOfIdentity")
        }
        isExpanded={isPoIExpanded}
        onToggle={handlePoIExpand}
      >
        <FormWrapper
          ref={KyCPoIFormRef}
          onSubmitHandler={PoISubmitHandler}
          initialValues={{
            ...(state?.retrieveFormDataApiRes?.["PERSONAL_DETAIL"] ?? {}),
            ...(state?.updatedReq?.["PERSONAL_DETAIL_KYC_POI"] ?? {}),
          }}
          displayMode={state?.formmodectx}
          key={
            "poi-form-kyc" +
            state?.retrieveFormDataApiRes["PERSONAL_DETAIL"] +
            state?.formmodectx
          }
          metaData={kyc_proof_of_identity_meta_data(state) as MetaDataType}
          formStyle={{}}
          hideHeader={true}
          formState={{
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: authState?.user?.branchCode ?? "",
            CATEG_CD: state?.categoryValuectx ?? "",
            CUSTOMER_ID: state?.customerIDctx ?? "",
            REQ_FLAG:
              state?.isFreshEntryctx || state?.isDraftSavedctx ? "F" : "E",
            RESIDENCE_STATUS:
              state?.formDatactx["PERSONAL_DETAIL"]?.RESIDENCE_STATUS ?? "",
            TIN_ISSUING_COUNTRY: state?.isFreshEntryctx
              ? state?.formDatactx["PERSONAL_DETAIL"]?.TIN_ISSUING_COUNTRY ?? ""
              : state?.retrieveFormDataApiRes?.["PERSONAL_DETAIL"]
                  ?.TIN_ISSUING_COUNTRY ?? "",
            TIN: state?.isFreshEntryctx
              ? state?.formDatactx["PERSONAL_DETAIL"]?.TIN ?? ""
              : state?.retrieveFormDataApiRes?.["PERSONAL_DETAIL"]?.TIN ?? "",
            LF_NO:
              {
                ...(state?.retrieveFormDataApiRes?.PERSONAL_DETAIL ?? {}),
                ...(state?.updatedReq?.PERSONAL_DETAIL_OD ?? {}),
              }?.LF_NO ?? "",
            MessageBox: MessageBox,
            asyncFunction: openDialogandReturnValue,
            state,
            handleButtonDisable,
            setParentRef,
            setPinRef,
          }}
          onFormDataChange={(
            fieldName,
            fieldData,
            dependentFields,
            formState
          ) =>
            handleFormDataChange(
              fieldName,
              fieldData,
              dependentFields,
              formState
            )
          }
          onFormButtonClickHandel={async (fieldID, dependentFields) => {
            if (
              fieldID === "PAN_DUP_DTL_BTN" &&
              dependentFields?.PAN_NO?.value
            ) {
              setPanDupDtlOpen(true);
              DupPanDetailGridMetaData.gridConfig.gridLabel = `${t(
                "PANDuplicationDetails"
              )} ${dependentFields?.PAN_NO?.value}`;
              panDupDtl?.mutate({
                COMP_CD: authState?.companyID ?? "",
                PAN_NO: dependentFields?.PAN_NO?.value ?? "",
              });
            }
          }}
          enableEnterToFocus={false}
        />
      </CollapsibleSectionGrid>

      <CollapsibleSectionGrid
        title={
          kycDetailsTab?.subtitles?.[1]?.SUB_TITLE_NAME ?? t("ProofOfAddress")
        }
        subtitle={kycDetailsTab?.subtitles?.[1]?.SUB_TITLE_DESC ?? ""}
        isExpanded={isPoAExpanded}
        onToggle={handlePoAExpand}
      >
        <FormWrapper
          ref={KyCPoAFormRef}
          onSubmitHandler={PoASubmitHandler}
          initialValues={{
            ...(state?.retrieveFormDataApiRes?.["PERSONAL_DETAIL"] ?? {}),
            ...(state?.updatedReq?.PERSONAL_DETAIL_KYC_POA ?? {}),
          }}
          displayMode={state?.formmodectx}
          key={
            "poa-form-kyc" +
            state?.retrieveFormDataApiRes["PERSONAL_DETAIL"] +
            state?.formmodectx
          }
          metaData={kyc_proof_of_address_meta_data as MetaDataType}
          formStyle={{}}
          hideHeader={true}
          formState={{
            MessageBox: MessageBox,
            docCD: docCD,
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: authState?.user?.branchCode ?? "",
            CATEG_CD: state?.categoryValuectx ?? "",
            CUSTOMER_ID: state?.customerIDctx ?? "",
            CONTACT2_ENABLE: state?.isValidateCustCtx?.ENABLE_CONTACT2,
            REQ_FLAG:
              state?.isFreshEntryctx || state?.isDraftSavedctx ? "F" : "E",
            state,
            handleButtonDisable,
            preParentAreaRef: preParentAreaRef?.current,
          }}
          enableEnterToFocus={false}
          onFormDataChange={(
            fieldName,
            fieldData,
            dependentFields,
            formState
          ) =>
            handleFormDataChange(
              fieldName,
              fieldData,
              dependentFields,
              formState
            )
          }
        />
      </CollapsibleSectionGrid>

      <TabNavigate
        handleSave={handleSave}
        displayMode={state?.formmodectx ?? "new"}
        isModal={isModal}
      />
      {dialogOpen && (
        <KycDupReasonForm
          dialogOpen={dialogOpen}
          DupReasonFormubmitHandler={DupReasonFormubmitHandler}
          handleDialogClose={() => handleDialogClose("Clear")}
        />
      )}
      {panDupDtlOpen && (
        <PaidFdModal
          panDupDtlOpen={panDupDtlOpen}
          setPanDupDtlOpen={setPanDupDtlOpen}
          panDupDtl={panDupDtl}
        />
      )}
    </Grid>
  );
};

export default KYCDetails;
