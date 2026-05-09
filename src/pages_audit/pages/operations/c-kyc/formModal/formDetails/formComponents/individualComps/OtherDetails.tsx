import { useState, useEffect, useRef, useContext } from "react";
import { Grid } from "@mui/material";
import {
  FormWrapper,
  MetaDataType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { other_details_meta_data } from "../../metadata/individual/otherdetails";
import { CkycContext } from "../../../../CkycContext";
import { useTranslation } from "react-i18next";
import { AuthContext } from "pages_audit/auth";
import _ from "lodash";
import { other_details_legal_meta_data } from "../../metadata/legal/legalotherdetails";
import TabNavigate from "../TabNavigate";
import { ClonedCkycContext } from "../legalComps/ClonedCkycContext";
import { handleFormState } from "pages_audit/pages/operations/c-kyc/formHandler";
import CollapsibleSectionGrid from "../../CollapsibleSectionGrid";

const OtherDetails = ({ isModal }) => {
  const { authState } = useContext(AuthContext);
  const {
    state,
    stateRef,
    handleFormDataonSavectx,
    handleStepStatusctx,
    handleModifiedColsctx,
    handleCurrFormctx,
    toNextTab,
    toPrevTab,
    tabFormRefs,
    handleColTabChangectx,
    handleUpdateLoader,
    handleFormOtherDtlData,
    floatedValue,
    handleFormDataChange,
  } = useContext(isModal ? ClonedCkycContext : CkycContext);
  const { t } = useTranslation();
  const OtherDTLFormRef = useRef<any>("");
  const [isOtherDetailsExpanded, setIsOtherDetailsExpanded] = useState(true);
  const [formStatus, setFormStatus] = useState<any[]>([]);
  const { MessageBox } = usePopupContext();
  const stepStatusRef = useRef<any>("");
  const handleOtherDetailsExpand = () => {
    setIsOtherDetailsExpanded(!isOtherDetailsExpanded);
  };
  const otherDtlMetadata =
    state?.entityTypectx === "I"
      ? other_details_meta_data
      : other_details_legal_meta_data;

  useEffect(() => {
    let refs = [OtherDTLFormRef];
    handleCurrFormctx({
      currentFormRefctx: refs,
      colTabValuectx: state?.colTabValuectx,
      currentFormSubmitted: null,
    });
  }, []);

  useEffect(() => {
    const tabIndex = state?.tabNameList?.findIndex(
      (tab) => tab.tabNameFlag === "More Details"
    );
    if (tabFormRefs && tabIndex !== -1) {
      tabFormRefs.current[tabIndex] = OtherDTLFormRef.current;
    }
  }, [tabFormRefs, state?.tabNameList]);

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

  const OtherDTLSubmitHandler = async (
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
      const formData = _.pick(data, formFields);

      let newData = state?.formDatactx;
      const commonData = {
        IsNewRow: true,
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: authState?.user?.branchCode ?? "",
        REQ_FLAG: "F",
        // REQ_CD: state?.req_cd_ctx,
        // SR_CD: "3",
        ENT_COMP_CD: authState?.companyID ?? "",
        ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
      };
      newData["OTHER_DTL"] = {
        ...newData["OTHER_DTL"],
        ...formData,
        ...commonData,
      };
      handleFormDataonSavectx(newData);
      if (!state?.isFreshEntryctx && state?.fromctx !== "new-draft") {
        let tabModifiedCols: any = state?.modifiedFormCols;
        let updatedCols = tabModifiedCols.OTHER_DTL
          ? _.uniq([...tabModifiedCols.OTHER_DTL, ...formFields])
          : _.uniq([...formFields]);
        tabModifiedCols = {
          ...tabModifiedCols,
          OTHER_DTL: [...updatedCols],
        };
        handleModifiedColsctx(tabModifiedCols);
      }
      await floatedValue(
        ["WORK_EXP", "THRESHOLD_AMT", "NON_FUNDED_AMT", "FUNDED_AMT"],
        data
      );

      let req = {
        ...data,
        ...utilFunction.transformDetailsData(
          data,
          optional?.retrieveFormDataApiRes?.["OTHER_DTL"] ?? {}
        ),
      };
      if (Object?.keys(data)?.length > 0) {
        handleFormOtherDtlData({
          MORE_DTL:
            Object?.keys(optional?.retrieveFormDataApiRes?.["OTHER_DTL"] ?? {})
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

  const handleSave = async (e, btnFlag) => {
    await OtherDTLFormRef.current?.handleSubmit(
      e,
      btnFlag === "PREVIOUS" ? "savePre" : "save",
      false,
      state
    );
  };

  const moreDetailsTab = state?.tabsApiResctx?.find(
    (tab) => tab.TAB_NAME === "More Details"
  );

  return (
    <Grid container rowGap={3}>
      <CollapsibleSectionGrid
        title={moreDetailsTab?.subtitles[0]?.SUB_TITLE_NAME ?? t("MoreDetails")}
        isExpanded={isOtherDetailsExpanded}
        onToggle={handleOtherDetailsExpand}
      >
        <FormWrapper
          ref={OtherDTLFormRef}
          onSubmitHandler={OtherDTLSubmitHandler}
          key={
            "other-details-form-kyc" +
            state?.retrieveFormDataApiRes["OTHER_DTL"] +
            state?.formmodectx
          }
          metaData={otherDtlMetadata as MetaDataType}
          displayMode={state?.formmodectx}
          initialValues={{
            ...(state?.retrieveFormDataApiRes?.["OTHER_DTL"] ?? {}),
            ...(state?.updatedOtherDtlReq?.["MORE_DTL"] ?? {}),
          }}
          formStyle={{}}
          hideHeader={true}
          formState={{
            MessageBox: MessageBox,
            WORKING_DATE: authState?.workingDate,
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
      <TabNavigate
        handleSave={handleSave}
        displayMode={state?.formmodectx ?? "new"}
        isModal={isModal}
      />
    </Grid>
  );
};

export default OtherDetails;
