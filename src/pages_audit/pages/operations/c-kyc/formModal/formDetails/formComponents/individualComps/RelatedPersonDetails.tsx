import { useContext, useEffect, useRef, useState } from "react";
import { Grid, Dialog } from "@mui/material";
import { related_person_detail_data } from "../../metadata/individual/relatedpersondetails";
import { useTranslation } from "react-i18next";
import { CkycContext } from "../../../../CkycContext";
import { AuthContext } from "pages_audit/auth";
import _ from "lodash";
import TabNavigate from "../TabNavigate";
import {
  FormWrapper,
  MetaDataType,
  queryClient,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import PhotoSignWithHistory from "components/common/custom/photoSignWithHistory/photoSignWithHistory";
import { ClonedCkycContext } from "../legalComps/ClonedCkycContext";
import { handleFormState } from "pages_audit/pages/operations/c-kyc/formHandler";
import CollapsibleSectionGrid from "../../CollapsibleSectionGrid";
import { replaceOldRowUniqueId } from "utils/commonFunction";

const RelatedPersonDetails = ({ isModal }) => {
  const { t } = useTranslation();
  const { MessageBox } = usePopupContext();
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
    handleFinalUpdateReq,
    addArrCommonData,
    checkArrFieldLength,
    handleSaveMultipleRowctx,
    handleButtonDisable,
    handleAbortSubmit,
    handleFormDataChange,
  } = useContext(isModal ? ClonedCkycContext : CkycContext);
  const RelPersonFormRef = useRef<any>("");
  const photoSignReqRef = useRef({});
  const [isRelatedPDExpanded, setIsRelatedPDExpanded] = useState(true);
  const [formStatus, setFormStatus] = useState<any[]>([]);
  const [openPhotoSign, setOpenPhotoSign] = useState<boolean>(false);
  const stepStatusRef = useRef<any>("");
  const handleRelatedPDExpand = () => {
    setIsRelatedPDExpanded(!isRelatedPDExpanded);
  };
  useEffect(() => {
    let refs = [RelPersonFormRef];
    handleCurrFormctx({
      currentFormRefctx: refs,
      colTabValuectx: state?.colTabValuectx,
      currentFormSubmitted: null,
    });
  }, []);

  useEffect(() => {
    const tabIndex = state?.tabNameList?.findIndex(
      (tab) => tab.tabNameFlag === "Details of Related Person"
    );
    if (tabFormRefs && tabIndex !== -1) {
      tabFormRefs.current[tabIndex] = RelPersonFormRef.current;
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

  const RelPersonSubmitHandler2 = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag,
    hasError,
    optional
  ) => {
    let hasValidationError = false;
    if (data?.RELATED_PERSON_DTL) {
      for (let i = 0; i < data?.RELATED_PERSON_DTL?.length; i++) {
        const row = data.RELATED_PERSON_DTL[i];
        const dlKey = `RELATED_PERSON_DTL[${i}].DRIVING_LICENSE_EXPIRY_DT`;
        if (row?.DRIVING_LICENSE_NO && !row?.DRIVING_LICENSE_EXPIRY_DT) {
          handleAbortSubmit(true);
          setFieldError({ [dlKey]: "DrivingLicExpDtRequired" });
          hasValidationError = true;
        } else {
          setFieldError({ [dlKey]: "" });
        }
        const passportKey = `RELATED_PERSON_DTL[${i}].PASSPORT_EXPIRY_DT`;
        if (row?.PASSPORT_NO && !row?.PASSPORT_EXPIRY_DT) {
          handleAbortSubmit(true);
          setFieldError({ [passportKey]: "PassportExpDtRequired" });
          hasValidationError = true;
        } else {
          setFieldError({ [passportKey]: "" });
        }
        // const firstNameKey = `RELATED_PERSON_DTL[${i}].REF_FIRST_NM`;
        // if (row?.REF_FIRST_NM === "") {
        //   handleAbortSubmit(true);
        //   setFieldError({ [firstNameKey]: "FirstNameIsRequired" });
        //   hasValidationError = true;
        // } else {
        //   setFieldError({ [firstNameKey]: "" });
        // }
      }
    }
    if (hasError || hasValidationError) {
      handleUpdateLoader(false);
      handleStepStatusctx({
        status: "error",
        coltabvalue: state?.colTabValuectx,
      });
      setFormStatus((old) => [...old, false]);
      handleAbortSubmit(true);
      return endSubmit(true);
    }

    if (
      {
        ...(optional?.retrieveFormDataApiRes?.PERSONAL_DETAIL ?? {}),
        ...(optional?.updatedReq?.PERSONAL_DETAIL_OD ?? {}),
      }?.LF_NO?.trim() === "M"
    ) {
      const hasActive = data?.RELATED_PERSON_DTL?.some(
        (item) =>
          item?.RELATED_PERSON_TYPE?.trim() === "1" &&
          (item?.ACTIVE === true || item?.ACTIVE === "Y")
      );
      if (hasActive) {
        handleAbortSubmit(false);
      } else {
        handleAbortSubmit(true);
        await MessageBox({
          messageTitle: "HOBranchValidMessageTitle",
          message: `InCaseOfMinorKYCAtleastOneRelatedPersonShouldHaveAsAGuardianOfMinor`,
          buttonNames: ["Ok"],
          icon: "ERROR",
        });
        handleStepStatusctx({
          status: "error",
          coltabvalue: optional?.colTabValuectx,
        });
        handleCurrFormctx({
          currentFormSubmitted: null,
        });
        setFormStatus((old) => [...old, false]);
        hasValidationError = true;
      }
    }
    if (!hasError && !hasValidationError) {
      handleUpdateLoader(true);
      stepStatusRef.current = actionFlag;
      let newData = optional?.formDatactx;
      const commonData = {
        IsNewRow: true,
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: authState?.user?.branchCode ?? "",
        REQ_FLAG: "F",
        ENT_COMP_CD: authState?.companyID ?? "",
        ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
      };
      if (
        state?.isFreshEntryctx &&
        state?.formDatactx["PERSONAL_DETAIL"]?.LF_NO === "M" &&
        !(
          Array.isArray(data?.RELATED_PERSON_DTL) &&
          data?.RELATED_PERSON_DTL?.filter(
            (row) => row?.RELATED_PERSON_TYPE?.trim() === "1"
          )?.length > 0
        )
      ) {
        handleStepStatusctx({
          status: "error",
          coltabvalue: state?.colTabValuectx,
        });
        await MessageBox({
          messageTitle: "HOBranchValidMessageTitle",
          message: `InCaseOfMinorKYCAtleastOneRelatedPersonShouldHaveAsAGuardianOfMinor`,
          buttonNames: ["Ok"],
          icon: "ERROR",
        });
        setFormStatus((old) => [...old, false]);
      } else {
        if (data?.RELATED_PERSON_DTL) {
          let filteredCols: any[] = [];
          filteredCols = Object.keys(data?.RELATED_PERSON_DTL[0]);
          let newFormatRelPerDtl = data?.RELATED_PERSON_DTL?.map(
            (formRow, i) => {
              let formFields = Object.keys(formRow);
              const formData = _.pick(data?.RELATED_PERSON_DTL[i], formFields);
              return { ...formData, ...commonData };
            }
          );
          newData["RELATED_PERSON_DTL"] = [...newFormatRelPerDtl];
          handleFormDataonSavectx(newData);
          if (!optional?.isFreshEntryctx && optional?.fromctx !== "new-draft") {
            let tabModifiedCols: any = optional?.modifiedFormCols;
            tabModifiedCols = {
              ...tabModifiedCols,
              RELATED_PERSON_DTL: [...filteredCols],
            };
            handleModifiedColsctx(tabModifiedCols);
          }
        } else {
          if (optional?.finalUpdatedReq?.RELATED_PERSON_DTL) {
            delete optional?.finalUpdatedReq?.RELATED_PERSON_DTL;
          }
          handleSaveMultipleRowctx({ RELATED_PERSON_DTL: [] });
          newData["RELATED_PERSON_DTL"] = [];
          handleFormDataonSavectx(newData);
          if (!optional?.isFreshEntryctx && optional?.fromctx !== "new-draft") {
            let tabModifiedCols: any = optional?.modifiedFormCols;
            tabModifiedCols = {
              ...tabModifiedCols,
              RELATED_PERSON_DTL: [],
            };
            handleModifiedColsctx(tabModifiedCols);
          }
        }

        let req = {
          ...utilFunction.transformDetailDataForDML(
            optional?.retrieveFormDataApiRes?.["RELATED_PERSON_DTL"] ?? [],
            data?.["RELATED_PERSON_DTL"] ?? [],
            ["SR_CD"]
          ),
        };

        let relatedPersonDtl;
        const reqCd = optional?.req_cd_ctx;
        const customerId = optional?.customerIDctx;
        if (!reqCd && !customerId) {
          relatedPersonDtl =
            data?.["RELATED_PERSON_DTL"]?.map((row) => {
              return {
                ...row,
                IsNewRow: true,
                COMP_CD: authState?.companyID ?? "",
                BRANCH_CD: authState?.user?.branchCode ?? "",
                REQ_FLAG: optional?.customerIDctx ? "E" : "F",
                REQ_CD: reqCd ?? "",
                CUSTOMER_ID: customerId ?? "",
              };
            }) ?? [];
        } else if (reqCd && !customerId) {
          const replacedData = replaceOldRowUniqueId(req);
          relatedPersonDtl = [
            {
              ...replacedData,
              IsNewRow: false,
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: authState?.user?.branchCode ?? "",
              REQ_FLAG: optional?.customerIDctx ? "E" : "F",
              REQ_CD: reqCd ?? "",
              CUSTOMER_ID: customerId ?? "",
            },
          ];
        } else {
          relatedPersonDtl = {
            DETAILS_DATA: {
              ...req,
            },
            IsNewRow: false,
            COMP_CD:
              optional?.retrieveFormDataApiRes?.PERSONAL_DETAIL?.COMP_CD ?? "",
            BRANCH_CD:
              optional?.retrieveFormDataApiRes?.PERSONAL_DETAIL?.BRANCH_CD ??
              "",
            REQ_FLAG: optional?.customerIDctx ? "E" : "F",
            REQ_CD: reqCd ?? "",
            CUSTOMER_ID: customerId ?? "",
            IS_FROM_OTH_REF: reqCd ? "N" : "Y",
          };
        }

        const commonDataAdd = await addArrCommonData(
          relatedPersonDtl,
          optional,
          reqCd,
          customerId
        );
        const checkLength = await checkArrFieldLength(
          commonDataAdd,
          reqCd,
          customerId
        );

        if (checkLength) {
          handleAbortSubmit(false);
          handleSaveMultipleRowctx(data ?? []);
          handleFinalUpdateReq({
            RELATED_PERSON_DTL: commonDataAdd,
          });
        }
        setFormStatus((old) => [...old, true]);
      }
    }
    if (stateRef?.current?.formmodectx !== "view") endSubmit(true);
  };

  const handleSave = (e, btnFlag) => {
    RelPersonFormRef.current?.handleSubmit(
      e,
      btnFlag === "PREVIOUS" ? "savePre" : "save",
      false,
      state
    );
  };
  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getAttestData"]);
    };
  }, []);

  const relatedDetailsTab = state?.tabsApiResctx?.find(
    (tab) => tab.TAB_NAME === "Details of Related Person"
  );

  const handleSignViewClick = async ({ id, dependentFields }) => {
    const custId =
      dependentFields?.["RELATED_PERSON_DTL.REF_CUST_ID"]?.value ?? "";
    if (custId) {
      photoSignReqRef.current = {
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: authState?.user?.branchCode ?? "",
        ACCT_TYPE: "",
        ACCT_CD: "",
        CUSTOMER_ID: custId,
      };
      return setOpenPhotoSign(true);
    }
  };

  return (
    <Grid container rowGap={3}>
      <CollapsibleSectionGrid
        title={
          relatedDetailsTab?.subtitles[0]?.SUB_TITLE_NAME ??
          t("DetailsOfRelatedPerson")
        }
        isExpanded={isRelatedPDExpanded}
        onToggle={handleRelatedPDExpand}
      >
        <FormWrapper
          ref={RelPersonFormRef}
          onSubmitHandler={RelPersonSubmitHandler2}
          initialValues={{
            RELATED_PERSON_DTL:
              state?.multipleRows?.RELATED_PERSON_DTL?.length > 0
                ? state?.multipleRows?.RELATED_PERSON_DTL
                : [],
          }}
          displayMode={state?.formmodectx}
          key={
            "new-form-in-kyc" +
            state?.retrieveFormDataApiRes["RELATED_PERSON_DTL"] +
            state?.formmodectx
          }
          metaData={related_person_detail_data as MetaDataType}
          formStyle={{}}
          formState={{
            MessageBox: MessageBox,
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: authState?.user?.branchCode ?? "",
            CATEG_CD: state?.categoryValuectx ?? "",
            CUSTOMER_ID: state?.customerIDctx ?? "",
            REQ_FLAG:
              state?.isFreshEntryctx || state?.isDraftSavedctx ? "F" : "E",
            RESIDENCE_STATUS:
              state?.formDatactx["PERSONAL_DETAIL"]?.RESIDENCE_STATUS ?? "",
            LF_NO:
              {
                ...(state?.retrieveFormDataApiRes?.PERSONAL_DETAIL ?? {}),
                ...(state?.updatedReq?.PERSONAL_DETAIL_OD ?? {}),
              }?.LF_NO ?? "",
            BIRTH_DT:
              {
                ...(state?.retrieveFormDataApiRes?.PERSONAL_DETAIL ?? {}),
                ...(state?.updatedReq?.PERSONAL_DETAIL_OD ?? {}),
              }?.BIRTH_DT ?? "",
            attestData: state?.attestatioDtl,
            state,
            handleButtonDisable,
            isModal,
          }}
          onFormButtonClickHandel={async (id, dependentFields) =>
            handleSignViewClick({ id, dependentFields })
          }
          hideHeader={true}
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

      {openPhotoSign ? (
        <Dialog
          open={true}
          fullWidth={true}
          PaperProps={{
            style: {
              width: "100%",
              overflow: "auto",
            },
          }}
          maxWidth="lg"
        >
          <PhotoSignWithHistory
            data={{
              ...photoSignReqRef.current,
              SCREEN_REF: "REFCUST",
              AC_CUST_LEVEL: "C",
            }}
            onClose={() => {
              setOpenPhotoSign(false);
            }}
          />
        </Dialog>
      ) : null}
    </Grid>
  );
};

export default RelatedPersonDetails;
