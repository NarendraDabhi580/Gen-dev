import { useContext, useEffect, useRef, useState } from "react";
import { Grid } from "@mui/material";
import { declaration_meta_data } from "../../metadata/individual/declarationdetails";
import { useTranslation } from "react-i18next";
import { CkycContext } from "../../../../CkycContext";
import * as API from "../../../../api";
import { useMutation } from "react-query";
import { AuthContext } from "pages_audit/auth";
import _ from "lodash";
import TabNavigate from "../TabNavigate";
import { getdocCD } from "components/utilFunction/function";
import {
  Alert,
  FormWrapper,
  MetaDataType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { useLocation } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import { ClonedCkycContext } from "../legalComps/ClonedCkycContext";
import { handleFormState } from "pages_audit/pages/operations/c-kyc/formHandler";
import CollapsibleSectionGrid from "../../CollapsibleSectionGrid";

const DeclarationDetails = ({ headerFormRef, isModal }) => {
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const { t } = useTranslation();
  const {
    state,
    stateRef,
    onDraftSavectx,
    handleFormDataonSavectx,
    handleStepStatusctx,
    handleReqCDctx,
    handleModifiedColsctx,
    handleCurrFormctx,
    handleFormDataonRetrievectx,
    toNextTab,
    toPrevTab,
    tabFormRefs,
    handleColTabChangectx,
    handleUpdateLoader,
    handleFormDataonSavectxNew,
    mergePersonalDetailsInUpdatedReq,
    deepRemoveKeysIfExist,
    deepUpdateKeys,
    handleUpdateDocument,
    handleFormDataChange,
  } = useContext(isModal ? ClonedCkycContext : CkycContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const DeclarationFormRef = useRef<any>("");
  const formFieldsRef = useRef<any>([]); // array, all form-field to compare on update
  const [formStatus, setFormStatus] = useState<any[]>([]);
  const stepStatusRef = useRef<any>("");
  const [isDeclarationExpanded, setIsDeclarationExpanded] = useState(true);

  const syncFormStatus = ({
    declaration = true,
    header = true,
  }: {
    declaration?: boolean;
    header?: boolean;
  }) => {
    const formRefs = stateRef?.current?.currentFormctx?.currentFormRefctx;
    const formCount = Array.isArray(formRefs) ? formRefs?.length : 0;

    if (formCount <= 0) {
      setFormStatus([]);
      return;
    }

    const nextStatus = Array.from({ length: formCount }, (_, index) => {
      if (index === 0) return declaration;
      if (index === 1) return header;
      return true;
    });

    setFormStatus(nextStatus);
  };

  useEffect(() => {
    let refs = [DeclarationFormRef, headerFormRef];
    handleCurrFormctx({
      currentFormRefctx: refs,
      colTabValuectx: state?.colTabValuectx,
      currentFormSubmitted: null,
    });
  }, []);

  useEffect(() => {
    const tabIndex = state?.tabNameList?.findIndex(
      (tab) => tab.tabNameFlag === "Declaration Details"
    );
    if (tabFormRefs && tabIndex !== -1) {
      tabFormRefs.current[tabIndex] = DeclarationFormRef.current;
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

  const mutation: any = useMutation(API.updateCustomerID, {
    onSuccess: async (data) => {
      CloseMessageBox();
      if (data?.[0]?.REQ_CD) {
        let req_cd = parseInt(data?.[0]?.REQ_CD) ?? "";
        handleReqCDctx(req_cd);
        onDraftSavectx();
        if (state?.finalUpdatedReq?.DOC_MST)
          delete state?.finalUpdatedReq?.DOC_MST;
        handleUpdateDocument({
          documents: state?.retrieveFormDataApiRes?.DOC_MST ?? [],
        });
        enqueueSnackbar(
          `${t(`SavedAsDraftSuccessfully`, {
            req_cd: parseInt(data?.[0]?.REQ_CD),
          })}`,
          { variant: "success" }
        );
        let payload = {
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          REQUEST_CD: (req_cd || state?.req_cd_ctx) ?? "",
          CUSTOMER_ID: state?.customerIDctx ?? "",
          SCREEN_REF: docCD,
        };
        retrieveMutation.mutate(payload);
      } else {
        for (let i = 0; i < data?.length; i++) {
          if (data[i]?.O_STATUS === "999") {
            const btnName = await MessageBox({
              messageTitle: data[i]?.O_MSG_TITLE ?? "ValidationFailed",
              message: data[i]?.O_MESSAGE,
              icon: "ERROR",
            });
            if (btnName === "Ok") {
              syncFormStatus({ declaration: false, header: false });
              handleUpdateLoader(false);
            }
          }
        }
      }
    },
    onError: (error: any) => {
      CloseMessageBox();
      syncFormStatus({ declaration: false, header: false });
      handleUpdateLoader(false);
    },
  });

  // get customer form details
  const retrieveMutation: any = useMutation(API.getCustomerDetailsonEdit, {
    onSuccess: (data) => {
      handleFormDataonRetrievectx(data[0]);
      handleFormDataonSavectx({});
      handleModifiedColsctx({});
      syncFormStatus({ declaration: true, header: true });
      handleUpdateLoader(false);
      toNextTab();
    },
    onError: (error: any) => {
      syncFormStatus({ declaration: false, header: false });
      handleUpdateLoader(false);
    },
  });

  const DeclarationSubmitHandler = async (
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
      let event: any = { preventDefault: () => {} };
      const headerData = await headerFormRef?.current?.handleSubmit(
        event,
        "save",
        false,
        state
      );
      if (!Boolean(headerData?.hasError)) {
        stepStatusRef.current = actionFlag;
        let formFields = Object.keys(data); // array, get all form-fields-name
        formFieldsRef.current = _.uniq([
          ...formFieldsRef.current,
          ...formFields,
        ]); // array, added distinct all form-field names
        let formData: any = _.pick(data, formFieldsRef.current);
        let newData = state?.formDatactx ?? {};
        newData["PERSONAL_DETAIL"] = {
          ...newData["PERSONAL_DETAIL"],
          ...formData,
        };
        handleFormDataonSavectx(newData);
        if (!state?.isFreshEntryctx || state?.fromctx === "new-draft") {
          let tabModifiedCols: any = state?.modifiedFormCols;
          let updatedCols = tabModifiedCols.PERSONAL_DETAIL
            ? _.uniq([
                ...tabModifiedCols?.PERSONAL_DETAIL,
                ...formFieldsRef?.current,
              ])
            : _.uniq([...formFieldsRef?.current]);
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
        await handleFormDataonSavectxNew({
          PERSONAL_DETAIL_DEC: Boolean(
            Object?.keys(
              state?.retrieveFormDataApiRes?.["PERSONAL_DETAIL"] ?? {}
            )?.length > 0
          )
            ? req
            : data,
        });

        if (
          !Boolean(state?.req_cd_ctx) &&
          !Boolean(state?.customerIDctx) &&
          Boolean(actionFlag !== "savePre")
        ) {
          const buttonName = await MessageBox({
            messageTitle: "Confirmation",
            message: "DoYouWantToSaveEntryAsDraft",
            buttonNames: ["Yes", "No"],
            loadingBtnName: ["Yes"],
            icon: "CONFIRM",
          });
          if (buttonName === "Yes") {
            handleUpdateLoader(true);
            newData["PERSONAL_DETAIL"] = {
              ...newData["PERSONAL_DETAIL"],
              ...headerData?.data,
            };
            const updatedMergedReq = await mergePersonalDetailsInUpdatedReq({
              ...optional?.updatedReq,
              PERSONAL_DETAIL_DEC: req,
            });

            setTimeout(async () => {
              let payload = {
                PERSONAL_DETAIL: {
                  ...updatedMergedReq?.PERSONAL_DETAIL,
                  ...headerData?.data,
                  APPLICATION_TYPE: "Y",
                  REQ_FLAG: "F",
                  CUSTOMER_TYPE: state?.entityTypectx,
                  CONSTITUTION_TYPE: state?.constitutionValuectx,
                  COMP_CD: authState?.companyID ?? "",
                  BRANCH_CD: authState?.user?.branchCode ?? "",
                  ENT_COMP_CD: authState?.companyID ?? "",
                  ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
                  IsNewRow: true,
                },
                DOC_MST: state?.finalUpdatedReq?.DOC_MST ?? [],
                OTHER_DTL:
                  state?.entityTypectx === "C"
                    ? optional?.updatedOtherDtlReq?.COMPANY_INFO
                    : {
                        COMP_CD: authState?.companyID ?? "",
                        BRANCH_CD: authState?.user?.branchCode ?? "",
                        REFERRED_BY_STAFF: "N",
                        BLINDNESS: "N",
                        POLITICALLY_CONNECTED: "N",
                      },
              };
              mutation.mutate({
                reqPara: payload,
                state: optional,
                save_flag: "D",
                authState,
                deepRemoveKeysIfExist,
                deepUpdateKeys,
              });
            }, 0);
          } else if (buttonName === "No") {
            handleUpdateLoader(true);
            if (optional?.finalUpdatedReq?.DOC_MST)
              delete optional?.finalUpdatedReq?.DOC_MST;
            handleUpdateLoader(false);
            syncFormStatus({ declaration: true, header: true });
            // toNextTab();
          }
        } else {
          syncFormStatus({ declaration: true, header: true });
        }
      } else {
        handleUpdateLoader(false);
        handleStepStatusctx({
          status: "error",
          coltabvalue: state?.colTabValuectx,
        });
        syncFormStatus({ declaration: true, header: false });
      }
    } else {
      handleUpdateLoader(false);
      handleStepStatusctx({
        status: "error",
        coltabvalue: state?.colTabValuectx,
      });
      syncFormStatus({ declaration: false, header: true });
    }
    if (stateRef?.current?.formmodectx !== "view") endSubmit(true);
  };
  const handleSave = async (e, btnFlag) => {
    await DeclarationFormRef.current.handleSubmit(
      e,
      btnFlag === "PREVIOUS" ? "savePre" : "save",
      false,
      state
    );
  };

  const handleDeclarationExpand = () => {
    setIsDeclarationExpanded(!isDeclarationExpanded);
  };

  const declarationDetailsTab = state?.tabsApiResctx?.find(
    (tab) => tab.TAB_NAME === "Declaration Details"
  );

  return (
    <Grid container rowGap={3}>
      {mutation.isError ? (
        <Alert
          severity={mutation.error?.severity ?? "error"}
          errorMsg={mutation.error?.error_msg ?? t("Somethingwenttowrong")}
          errorDetail={mutation.error?.error_detail}
          color="error"
        />
      ) : (
        retrieveMutation.isError && (
          <Alert
            severity={retrieveMutation.error?.severity ?? "error"}
            errorMsg={
              retrieveMutation.error?.error_msg ?? t("Somethingwenttowrong")
            }
            errorDetail={retrieveMutation.error?.error_detail}
            color="error"
          />
        )
      )}
      <CollapsibleSectionGrid
        isExpanded={isDeclarationExpanded}
        onToggle={handleDeclarationExpand}
        title={
          declarationDetailsTab?.subtitles[0]?.SUB_TITLE_NAME ??
          t("DeclarationDetails")
        }
      >
        <FormWrapper
          ref={DeclarationFormRef}
          onSubmitHandler={DeclarationSubmitHandler}
          initialValues={{
            ...(state?.retrieveFormDataApiRes?.["PERSONAL_DETAIL"] ?? {}),
            ...(state?.updatedReq?.PERSONAL_DETAIL_DEC ?? {}),
          }}
          displayMode={state?.formmodectx}
          key={
            "declaration-form-kyc" +
            state?.retrieveFormDataApiRes["PERSONAL_DETAIL"] +
            state?.formmodectx
          }
          metaData={declaration_meta_data as MetaDataType}
          formStyle={{}}
          formState={{ state }}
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
    </Grid>
  );
};

export default DeclarationDetails;
