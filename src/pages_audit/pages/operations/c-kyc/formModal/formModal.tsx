import * as React from "react";
import { useState, useContext, useEffect } from "react";
import {
  Typography,
  Grid,
  Chip,
  AppBar,
  Toolbar,
  Box,
  Stack,
} from "@mui/material";
import PersonalDetails from "./formDetails/formComponents/individualComps/PersonalDetails";
import KYCDetails from "./formDetails/KYCDetails";
import DeclarationDetails from "./formDetails/formComponents/individualComps/DeclarationDetails";
import RelatedPersonDetails from "./formDetails/formComponents/individualComps/RelatedPersonDetails";
import OtherDetails from "./formDetails/formComponents/individualComps/OtherDetails";
import OtherAddressDetails from "./formDetails/formComponents/individualComps/OtherAddressDetails";
import NRIDetails from "./formDetails/formComponents/individualComps/NRIDetails";
import AttestationDetails from "./formDetails/formComponents/individualComps/AttestationDetails";
import { AuthContext } from "pages_audit/auth";
import * as API from "../api";
import { useMutation } from "react-query";
import { useTranslation } from "react-i18next";
import { CkycContext } from "../CkycContext";
import TabStepper from "./TabStepper";
import EntityDetails from "./formDetails/formComponents/legalComps/EntityDetails";
import ControllingPersonDTL from "./formDetails/formComponents/legalComps/ControllingPersonDTL";
import { useLocation } from "react-router-dom";
import { format, isValid } from "date-fns";
import {
  Alert,
  RemarksAPIWrapper,
  queryClient,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";

import PhotoSign from "./formDetails/formComponents/individualComps/PhotoSign";
import { useDialogStyles } from "./style";
import {
  getdocCD,
  handleDisplayMessages,
} from "components/utilFunction/function";
import { enqueueSnackbar } from "notistack";
import HeaderFormNew from "./headerForm/HeaderFormNew";
import EnfinityLoader from "components/common/loader/EnfinityLoader";
import PhotoSignatureCpyDialog from "./formDetails/formComponents/individualComps/PhotoSignCopyDialog";
import TDSSExemptionComp from "../TDSExemption2/TDSExemptionComp";
import i18n from "components/multiLanguage/languagesConfiguration";
import _ from "lodash";
import KycDocuments from "./NewDocumentTab";
import { ClonedCkycContext } from "./formDetails/formComponents/legalComps/ClonedCkycContext";
import TabPanel from "../../../../../components/tabPanel/TabPanel";
import ActionButtons from "./ActionBtns";
import HeaderContent from "./HeaderContent";
import CustUpdateDetails from "./customerUpdateDetails/customerUpdatedDetails";
import { getGridRowData } from "components/agGridTable/utils/helper";

interface FormModalProps {
  onClose: any;
  formmode: any;
  from: any;
  setRetFormData?: any;
  rowData?: any;
  isModal?: any;
  docCDExternal?: any;
}

export default function FormModal({
  onClose,
  formmode,
  from,
  setRetFormData,
  rowData,
  isModal,
  docCDExternal,
}: FormModalProps) {
  const {
    state,
    handleFormModalOpenctx,
    handleFormModalClosectx,
    handleColTabChangectx,
    handleFormDataonRetrievectx,
    handleFormModalOpenOnEditctx,
    onFinalUpdatectx,
    handleCurrFormctx,
    handleUpdatectx,
    handleFromFormModectx,
    handleModifiedColsctx,
    handleFormDataonSavectx,
    handleStepStatusctx,
    handleEnableContactStDFields,
    tabFormRefs,
    handleUpdCustRetData,
    mergePersonalDetailsInUpdatedReq,
    handleFormDataonSavectxNew,
    handleFinalUpdateReq,
    mergeOtherDtlFn,
    handleUpdateLoader,
    deepRemoveKeysIfExist,
    deepUpdateKeys,
    handleMinorMajorVal,
    handleSaveSelectedRowctx,
    handleAbortSubmit,
    handleButtonDisable,
    isFormModified,
  } = useContext(isModal ? ClonedCkycContext : CkycContext);

  const location: any = useLocation();
  const selectedRow = isModal
    ? rowData
    : location?.state?.[0]?.data
    ? location?.state?.[0]?.data
    : location?.state;
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { t } = useTranslation();
  const classes = useDialogStyles();
  const { authState } = useContext(AuthContext);
  const docCD = docCDExternal
    ? docCDExternal
    : getdocCD(location.pathname, authState?.menulistdata);
  const [isOpen, setIsOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<any>(null);
  const [formModalMode, setFormModalMode] = useState<any>(formmode);
  const [openDialog, setOpenDialog] = useState<string | null>(null);
  const [openDependencyDialog, setOpenDependencyDialog] = useState(false);
  const headerFormRef = React.useRef<any>(null);
  const [changeCategDialog, setChangeCategDialog] = useState<boolean>(false);
  const scopeId = "FORM_MODEL_SCOPE";
  const stateRef = React.useRef<any>(state);
  const formFieldsRef = React.useRef<any>([]);
  const inFlightNavActionRef = React.useRef(false);
  const controllerRef = React.useRef<AbortController>();
  stateRef.current = state;
  const dataAttr = { "data-scope-id": scopeId };

  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  const closeForm = () => {
    handleFormModalClosectx();
    onClose();
  };

  // get customer form details
  const mutation = useMutation({
    mutationFn: (reqData) => {
      controllerRef.current = new AbortController();
      return API.getCustomerDetailsonEdit(reqData, controllerRef.current);
    },
    onSuccess: (data) => {
      if (controllerRef?.current?.signal?.aborted) return;
      handleFormDataonRetrievectx(data[0]);
      handleMinorMajorVal(data[0]?.PERSONAL_DETAIL?.ACCT_TYPE ?? "");
    },
    onError: (error: any) => {},
  });
  useEffect(() => {
    if (mutation.isLoading) {
      handleUpdateLoader(true);
      handleButtonDisable(true);
    } else {
      handleUpdateLoader(false);
      handleButtonDisable(false);
    }
  }, [mutation.isLoading]);

  // modify customer
  const modifyCustMutation: any = useMutation(API.updateCustomerID, {
    onSuccess: async (data: any) => {
      const reqCD = Boolean(data?.[0]?.REQ_CD && parseInt(data?.[0]?.REQ_CD))
        ? parseInt(data?.[0]?.REQ_CD)
        : Boolean(state?.req_cd_ctx && parseInt(state?.req_cd_ctx))
        ? parseInt(state?.req_cd_ctx)
        : "";
      handleButtonDisable(false);
      handleUpdateLoader(false);
      CloseMessageBox();
      handleCurrFormctx({
        currentFormSubmitted: null,
      });
      onFinalUpdatectx(false);
      handleModifiedColsctx({});
      handleFormDataonSavectx({});
      const buttonName = await MessageBox({
        messageTitle: "SUCCESS",
        message: `${t("DataUpdatedSuccessfully")} Request ID - ${reqCD}`,
        icon: "SUCCESS",
        buttonNames: ["Ok"],
      });
      if (buttonName === "Ok") {
        handleStepStatusctx({ reset: true });
        closeForm();
        handleUpdCustRetData([]);
        if (typeof setRetFormData === "function") {
          setRetFormData({});
        }
        CloseMessageBox();
        queryClient.invalidateQueries({
          queryKey: [
            "getPendingTabData",
            authState?.companyID ?? "",
            authState?.user?.branchCode ?? "",
            "A",
          ],
        });
        queryClient.removeQueries({
          queryKey: ["getDocumentImagesList"],
        });
      }
    },
    onError: (error: any) => {
      CloseMessageBox();
      handleButtonDisable(false);
      handleUpdateLoader(false);
      handleCurrFormctx({
        currentFormSubmitted: null,
      });
      onFinalUpdatectx(false);
    },
  });

  //validate customer Id on edit entry
  const validateCustIdMutation = useMutation(API.validateCustIdonEdit, {
    onError: (error: any) => {
      const errorMsg =
        typeof error === "object"
          ? error?.error_msg ?? t("Unknownerroroccured")
          : t("Unknownerroroccured");

      enqueueSnackbar(errorMsg, { variant: "error" });
      CloseMessageBox();
    },
    onSuccess: async (data) => {
      let returnVal;
      if (data?.length > 0) {
        const response = await handleDisplayMessages(data, MessageBox);
        if (Object.keys(response).length > 0) {
          returnVal = response;
        } else {
          returnVal = "";
        }
        if (returnVal) {
          handleSaveSelectedRowctx({ ...selectedRow });
          handleFromFormModectx({
            formmode:
              (selectedRow?.CONFIRMED === "P" &&
                (selectedRow?.UPD_TAB_FLAG_NM === "M" ||
                  selectedRow?.UPD_TAB_FLAG_NM === "A")) ||
              selectedRow?.CONFIRMED === "Y" ||
              selectedRow?.CONFIRMED === "R" ||
              selectedRow?.CONFIRMED === "M"
                ? "edit"
                : "view",
            from,
          });
          setFormModalMode("edit");
          handleEnableContactStDFields(returnVal);
          return data;
        }
      }
    },
  });
  const validateCustConfirmation: any = useMutation(
    API.validateCustConfirmation,
    {
      onError: (error: any) => {
        setIsOpen(false);
        setConfirmAction(null);
      },
    }
  );

  const confirmMutation: any = useMutation(API.ConfirmPendingCustomers, {
    onSuccess: async (data, variables) => {
      setIsOpen(false);
      const confirmed: string = variables?.CONFIRMED;
      const customerID = Boolean(
        data?.[0]?.CUSTOMER_ID && parseInt(data?.[0]?.CUSTOMER_ID)
      )
        ? parseInt(data?.[0]?.CUSTOMER_ID)
        : Boolean(state?.customerIDctx && parseInt(state?.customerIDctx))
        ? parseInt(state?.customerIDctx)
        : "";

      const reqId = Boolean(
        variables?.REQUEST_CD && parseInt(variables?.REQUEST_CD)
      )
        ? parseInt(variables?.REQUEST_CD)
        : Boolean(state?.req_cd_ctx && parseInt(state?.req_cd_ctx))
        ? parseInt(state?.req_cd_ctx)
        : "";

      const messageMap: Record<string, string> = {
        Y: `${t("ConfirmedSuccessfully")} Customer ID - ${customerID}`,
        M: `${t("SentForModificationSuccessfully")} Request ID - ${reqId}`,
        R: `${t("RejectedSuccessfully")} Request ID - ${reqId}`,
      };

      const message = messageMap[confirmed] || "No Message";

      const buttonName = await MessageBox({
        messageTitle: "SUCCESS",
        message: message,
        icon: "SUCCESS",
        buttonNames: ["Ok"],
      });
      if (buttonName === "Ok") {
        closeForm();
        CloseMessageBox();
        queryClient.invalidateQueries({
          queryKey: [
            "getConfirmPendingData",
            authState?.companyID ?? "",
            authState?.user?.branchCode ?? "",
            "P",
          ],
        });
        queryClient.removeQueries({
          queryKey: ["getDocumentImagesList"],
        });
      }
    },
    onError: (error: any) => {
      setIsOpen(false);
      setConfirmAction(null);
    },
  });

  useEffect(() => {
    return () => {
      queryClient.invalidateQueries({
        queryKey: [
          "getPendingTabData",
          authState?.companyID ?? "",
          authState?.user?.branchCode ?? "",
          "A",
        ],
      });
      queryClient.removeQueries({
        queryKey: ["getAttestHistory", stateRef.current?.customerIDctx ?? ""],
      });
      queryClient.removeQueries({
        queryKey: ["getDocumentImagesList"],
      });
    };
  }, []);

  useEffect(() => {
    handleFromFormModectx({
      formmode: formmode,
      from,
    });
    if (selectedRow) {
      if (formmode) {
        if (formmode === "new") {
          handleFormModalOpenctx(selectedRow?.entityType);
        } else {
          let data = isModal ? [{ data: rowData }] : location?.state;

          handleFormModalOpenOnEditctx(data);
          let payload: any = {
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: authState?.user?.branchCode ?? "",
            REQUEST_CD: isModal ? "" : selectedRow?.REQUEST_ID ?? "",
            CUSTOMER_ID: selectedRow?.CUSTOMER_ID ?? "",
            SCREEN_REF: isModal ? "RELPER" : docCD,
          };
          mutation.mutate(payload);
        }
      }
    }
  }, []);

  const getIndividualTabComp = (tabName: string) => {
    switch (tabName) {
      case "Personal Details":
        return (
          <PersonalDetails
            isModal={isModal}
            controllerRef={controllerRef}
            setHeaderFormData={headerFormRef.current?.setFieldData}
          />
        );

      case "KYC Details":
        return <KYCDetails isModal={isModal} />;

      case "Declaration Details":
        return (
          <DeclarationDetails headerFormRef={headerFormRef} isModal={isModal} />
        );

      case "KYC Document Upload":
        return <KycDocuments isModal={isModal} />;

      case "Photo & Signature Upload":
        return <PhotoSign isModal={isModal} />;

      case "Details of Related Person":
        return <RelatedPersonDetails isModal={isModal} />;

      case "More Details":
        return <OtherDetails isModal={isModal} />;

      case "Other Address":
        return <OtherAddressDetails isModal={isModal} />;

      case "NRI Details":
        return <NRIDetails isModal={isModal} />;

      case "Attestation Details":
        return (
          <AttestationDetails
            onUpdateForm={handleUpdateButtonClick}
            isModal={isModal}
          />
        );

      default:
        return <p>Not Found - {tabName}</p>;
    }
  };
  const getLegalTabComp = (tabName: string) => {
    switch (tabName) {
      case "Entity Details":
        return (
          <EntityDetails isModal={isModal} controllerRef={controllerRef} />
        );

      case "KYC Details":
        return <KYCDetails isModal={isModal} />;

      case "Declaration Details":
        return (
          <DeclarationDetails headerFormRef={headerFormRef} isModal={isModal} />
        );

      case "KYC Document Upload":
        return <KycDocuments isModal={isModal} />;

      case "Photo & Signature Upload":
        return <PhotoSign isModal={isModal} />;

      case "Details of Controlling Persons":
        return <ControllingPersonDTL isModal={isModal} />;

      case "More Details":
        return <OtherDetails isModal={isModal} />;

      case "Other Address":
        return <OtherAddressDetails isModal={isModal} />;

      case "NRI Details":
        return <NRIDetails isModal={isModal} />;

      case "Attestation Details":
        return (
          <AttestationDetails
            onUpdateForm={handleUpdateButtonClick}
            isModal={isModal}
          />
        );

      default:
        return <p>Not Found - {tabName}</p>;
    }
  };

  const openActionDialog = async (flag: string) => {
    const allTabsViewed = Array.isArray(state?.tabNameList)
      ? state.tabNameList
          .filter((tab) => tab.isVisible)
          .every((tab) => tab.isViewed === true)
      : false;
    if (selectedRow?.ALL_TAB_VIEW === "Y" && !allTabsViewed && flag === "Y") {
      await API.showValidationMessage(MessageBox, "CkycTabVisitMsg");
    } else {
      setIsOpen(true);
      setConfirmAction(flag);
    }
  };
  const CustomerUpdateDetailsValidate: any = useMutation(
    API.validateCkycUpdateDtl
  );

  const customerValidate: any = useMutation(API.validateCustData, {
    onSuccess: async (data, variables) => {
      if (data?.length > 0) {
        for (let i = 0; i < data?.length; i++) {
          if (data?.[i]?.O_STATUS === "999") {
            await MessageBox({
              messageTitle: data?.[i]?.O_MSG_TITLE ?? "ValidationFailed",
              message: data?.[i]?.O_MESSAGE,
              icon: "ERROR",
            });
            handleButtonDisable(false);
            handleUpdateLoader(false);
            handleCurrFormctx({
              currentFormSubmitted: null,
            });
          } else if (data?.[i]?.O_STATUS === "99") {
            const btnName = await MessageBox({
              messageTitle: data?.[i]?.O_MSG_TITLE ?? "Confirmation",
              message: data?.[i]?.O_MESSAGE,
              buttonNames: ["Yes", "No"],
              defFocusBtnName: "Yes",
              loadingBtnName: ["Yes"],
              icon: "CONFIRM",
            });
            if (btnName === "No") {
              handleButtonDisable(false);
              handleUpdateLoader(false);
              handleCurrFormctx({
                currentFormSubmitted: null,
              });
              CloseMessageBox();
              break;
            }
          } else if (data?.[i]?.O_STATUS === "9") {
            await MessageBox({
              messageTitle: data?.[i]?.O_MSG_TITLE ?? "Alert",
              message: data?.[i]?.O_MESSAGE,
              icon: "WARNING",
              loadingBtnName: ["Ok"],
            });
          } else if (data?.[i]?.O_STATUS === "0") {
            if (variables?.fromHeader) {
              CloseMessageBox();
              setChangeCategDialog(true);
            } else {
              const Payload = {
                reqPara: stateRef?.current?.finalUpdatedReq,
                state: stateRef?.current,
                save_flag:
                  stateRef?.current?.finalUpdatedReq?.PERSONAL_DETAIL &&
                  Object?.keys(stateRef?.current?.finalUpdatedReq)?.length === 1
                    ? "D"
                    : "F",
                authState,
                deepRemoveKeysIfExist,
                deepUpdateKeys,
              };
              if (!state?.customerIDctx) {
                modifyCustMutation.mutate(Payload);
                return;
              }
              CustomerUpdateDetailsValidate.mutate(
                {
                  COMP_CD: authState?.companyID ?? "",
                  BRANCH_CD: authState?.user?.branchCode ?? "",
                  CUST_ID: state.customerIDctx ?? "",
                },
                {
                  onSuccess: (validationData) => {
                    const allow = validationData?.[0]?.ALLOW_UPDAC === "Y";
                    allow
                      ? setOpenDependencyDialog(true)
                      : modifyCustMutation.mutate(Payload);
                  },
                }
              );
            }
          }
        }
      }
    },
    onError: (error: any) => {
      handleCurrFormctx({
        currentFormSubmitted: null,
      });
      handleButtonDisable(false);
      handleUpdateLoader(false);
      CloseMessageBox();
    },
  });

  const onUpdateForm = React.useCallback(
    async (e, fromHeader = false) => {
      const submitData = await headerFormRef?.current?.handleSubmit(
        e,
        "UPD",
        false
      );

      if (!submitData?.hasError) {
        let formFields = Object.keys(submitData?.data ?? {});
        formFieldsRef.current = _.uniq([
          ...formFieldsRef.current,
          ...formFields,
        ]);
        const formData = _.pick(submitData?.data, formFieldsRef.current);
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
          ...submitData?.data,
          ...utilFunction.transformDetailsData(
            submitData?.data,
            stateRef?.current?.retrieveFormDataApiRes?.["PERSONAL_DETAIL"] ?? {}
          ),
        };

        const personalDetailHeaderForm =
          Object.keys(
            stateRef?.current?.retrieveFormDataApiRes?.PERSONAL_DETAIL ?? {}
          ).length > 0
            ? req
            : submitData?.data;

        handleFormDataonSavectxNew({
          PERSONAL_DETAIL_HEADER_FORM: personalDetailHeaderForm,
        });

        const patchedUpdatedReq = {
          ...(stateRef.current?.updatedReq ?? {}),
          PERSONAL_DETAIL_HEADER_FORM: personalDetailHeaderForm,
        };

        const updatedMergedReq = await mergePersonalDetailsInUpdatedReq(
          patchedUpdatedReq
        );

        if (!updatedMergedReq || Object.keys(updatedMergedReq).length === 0) {
          delete stateRef.current?.finalUpdatedReq?.PERSONAL_DETAIL;
        } else {
          const newData =
            updatedMergedReq?.PERSONAL_DETAIL?._OLDROWVALUE?.UNIQUE_ID &&
            updatedMergedReq?.PERSONAL_DETAIL?.REQ_CD &&
            !updatedMergedReq?.PERSONAL_DETAIL?.CUSTOMER_ID
              ? {
                  ...updatedMergedReq,
                  PERSONAL_DETAIL: {
                    ...updatedMergedReq?.PERSONAL_DETAIL,
                    _OLDROWVALUE: {
                      ...updatedMergedReq?.PERSONAL_DETAIL?._OLDROWVALUE,
                      UNIQUE_ID:
                        updatedMergedReq?.PERSONAL_DETAIL?.ENC_UNIQUE_ID,
                    },
                  },
                }
              : updatedMergedReq;
          await handleFinalUpdateReq(newData);
        }

        const updatedMergedOtherDtlReq = await mergeOtherDtlFn(
          stateRef.current?.updatedOtherDtlReq
        );
        if (
          !updatedMergedOtherDtlReq ||
          Object.keys(updatedMergedOtherDtlReq).length === 0
        ) {
          delete stateRef.current?.finalUpdatedReq?.OTHER_DTL;
        } else {
          await handleFinalUpdateReq(updatedMergedOtherDtlReq);
        }
        setTimeout(async () => {
          const keys = Object.keys(stateRef?.current?.finalUpdatedReq);
          const hasZeroKeys = keys.length === 0;
          const hasOneAttestation =
            keys.length === 1 && keys[0] === "ATTESTATION_DTL";
          const condition =
            (hasZeroKeys ||
              (hasOneAttestation && !stateRef.current?.isDraftSavedctx)) &&
            !stateRef.current?.isAbortSubmit;

          if (condition && !fromHeader) {
            let buttonName = await MessageBox({
              messageTitle: "Alert",
              message: "YouHaveNotMadeAnyChangesYet",
              buttonNames: ["Ok"],
              icon: "WARNING",
            });
            if (buttonName === "Ok") {
              handleButtonDisable(false);
              handleUpdateLoader(false);
              handleCurrFormctx({
                currentFormSubmitted: null,
              });
              onFinalUpdatectx(false);
              handleModifiedColsctx({});
              handleFormDataonSavectx({});
              handleStepStatusctx({ reset: true });
            }
          } else if (
            Object.keys(stateRef.current?.finalUpdatedReq)?.length > 0 ||
            fromHeader
          ) {
            const latestPerDetails = {
              ...(stateRef.current?.retrieveFormDataApiRes?.PERSONAL_DETAIL ??
                {}),
              ...(stateRef.current?.updatedReq?.PERSONAL_DETAIL_OD ?? {}),
              ...(stateRef.current?.updatedReq?.PERSONAL_DETAIL_HEADER_FORM ??
                {}),
            };
            const resStatus = {
              ...stateRef.current?.retrieveFormDataApiRes?.PERSONAL_DETAIL,
              ...stateRef.current?.updatedReq?.PERSONAL_DETAIL_OD,
            }?.RESIDENCE_STATUS;
            if (
              !latestPerDetails?.ACTIVE_FLAG &&
              latestPerDetails?.REMARKS === ""
            ) {
              await API?.showValidationMessage(
                MessageBox,
                "InactiveValidationMsg"
              );
              const tabList = stateRef.current?.tabNameList || [];
              const relatedTabIndex = tabList.findIndex(
                (tab) => tab?.tabName === "Personal Details"
              );
              handleColTabChangectx(relatedTabIndex);
              // handleAbortSubmit(true);
              return;
            }

            if (latestPerDetails?.LF_NO?.trim() === "M") {
              const relatedPersons =
                stateRef.current?.multipleRows?.RELATED_PERSON_DTL || [];
              const hasGuardian = relatedPersons.some((item) => {
                return (
                  item?.RELATED_PERSON_TYPE?.trim() === "1" &&
                  (item?.ACTIVE === true || item?.ACTIVE === "Y")
                );
              });

              if (relatedPersons?.length === 0 || !hasGuardian) {
                await API.showValidationMessage(
                  MessageBox,
                  "InCaseOfMinorKYCAtleastOneRelatedPersonShouldHaveAsAGuardianOfMinor",
                  "HOBranchValidMessageTitle"
                );

                const tabList = stateRef.current?.tabNameList || [];
                const relatedTabIndex = tabList.findIndex(
                  (tab) => tab?.tabName === "Details of Related Person"
                );
                handleColTabChangectx(relatedTabIndex);
                handleAbortSubmit(true);
                return;
              }
            }
            if (resStatus?.trim() === "02" || resStatus?.trim() === "03") {
              const nriDtl = {
                ...(stateRef.current?.retrieveFormDataApiRes?.NRI_DTL || {}),
                ...(stateRef.current?.finalUpdatedReq?.NRI_DTL || {}),
              };
              const tabList = stateRef.current?.tabNameList || [];
              const relatedTabIndex = tabList.findIndex(
                (tab) => tab?.tabName === "NRI Details"
              );

              if (
                relatedTabIndex !== -1 &&
                (nriDtl?.VISA_DETAIL === "" ||
                  nriDtl?.VISA_ISSUE_DT === "" ||
                  nriDtl?.VISA_EXPIRY_DT === "" ||
                  _.isEmpty(nriDtl))
              ) {
                await API.showValidationMessage(
                  MessageBox,
                  "fillRequiredFieldsInNRITab",
                  "HOBranchValidMessageTitle"
                );
                handleColTabChangectx(relatedTabIndex);
                handleAbortSubmit(true);
                return;
              }
            }
            if (
              (Object?.keys(
                stateRef.current?.finalUpdatedReq?.ATTESTATION_DTL ?? {}
              )?.length > 0 &&
                !stateRef?.current?.isAbortSubmit) ||
              fromHeader
            ) {
              let proceed = false;
              if (
                !fromHeader &&
                (stateRef.current?.req_cd_ctx ||
                  stateRef.current?.customerIDctx)
              ) {
                let buttonName = await MessageBox({
                  messageTitle: "CONFIRMATION",
                  message: "AreYouSureYouWantToApplyChangesAndUpdate",
                  buttonNames: ["Yes", "No"],
                  loadingBtnName: ["Yes"],
                  icon: "CONFIRM",
                });
                proceed = buttonName === "Yes";
              } else {
                proceed = true;
              }
              if (proceed) {
                const { update_type } = await handleUpdatectx({
                  COMP_CD: authState?.companyID ?? "",
                });

                const updatedReqCopy = {
                  ...stateRef.current?.finalUpdatedReq,
                  PERSONAL_DETAIL: {
                    ...stateRef.current?.finalUpdatedReq?.PERSONAL_DETAIL,
                  },
                  OTHER_ADDRESS: stateRef.current?.multipleRows?.OTHER_ADDRESS,
                };
                // Now safely delete from the copy
                delete updatedReqCopy.PERSONAL_DETAIL._OLDROWVALUE;
                delete updatedReqCopy.PERSONAL_DETAIL._UPDATEDCOLUMNS;

                let personalDtl =
                  state?.retrieveFormDataApiRes?.PERSONAL_DETAIL ?? {};
                const personalDtlDateFields: string[] = [
                  "VERIFIED_DATE",
                  "LAST_MODIFIED_DATE",
                  "ENTERED_DATE",
                ];
                personalDtlDateFields.forEach((fieldNm) => {
                  if (personalDtl[fieldNm]) {
                    personalDtl[fieldNm] = format(
                      utilFunction.getParsedDate(personalDtl[fieldNm]),
                      "dd-MMM-yyyy"
                    );
                  }
                });
                if (
                  updatedReqCopy.PERSONAL_DETAIL?.hasOwnProperty(
                    "ENTERED_DATE"
                  ) &&
                  Boolean(updatedReqCopy.PERSONAL_DETAIL?.ENTERED_DATE)
                ) {
                  updatedReqCopy.PERSONAL_DETAIL["ENTERED_DATE"] = format(
                    utilFunction.getParsedDate(
                      updatedReqCopy.PERSONAL_DETAIL["ENTERED_DATE"]
                    ),
                    "dd-MMM-yyyy"
                  );
                }
                let docs = [];
                if (Array.isArray(stateRef?.current?.documentObj)) {
                  docs = stateRef?.current?.documentObj;
                } else if (
                  Array.isArray(
                    stateRef?.current?.retrieveFormDataApiRes?.DOC_MST
                  )
                ) {
                  docs = stateRef?.current?.retrieveFormDataApiRes?.DOC_MST;
                }
                const REF_PER_DATA = (
                  stateRef?.current?.multipleRows?.RELATED_PERSON_DTL ?? []
                )?.map((item) => ({
                  REF_CUST_ID: item?.REF_CUST_ID ?? "",
                  RELATED_PERSON_TYPE: item?.RELATED_PERSON_TYPE ?? "",
                  ACTIVE: item?.ACTIVE ?? "",
                  REF_TYPE: item?.REF_TYPE ?? "",
                  PREFIX_CD: item?.PREFIX_CD ?? "",
                  REF_FIRST_NM: item?.REF_FIRST_NM ?? "",
                }));
                const reqPara = {
                  COMP_CD: authState?.companyID ?? "",
                  BRANCH_CD: authState?.user?.branchCode ?? "",
                  MAIN_DATA: {
                    ...(personalDtl ?? {}),
                    ...(updatedReqCopy.PERSONAL_DETAIL ?? {}),
                    APPLICATION_TYPE: "01",
                    CUSTOMER_TYPE: state?.entityTypectx,
                    CONSTITUTION_TYPE: state?.constitutionValuectx,
                    COMP_CD: authState?.companyID ?? "",
                    BRANCH_CD: authState?.user?.branchCode ?? "",
                    ENT_COMP_CD: authState?.companyID ?? "",
                    ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
                  },
                  REF_PER_DATA,
                  OTHER_ADDRESS: [...(updatedReqCopy.OTHER_ADDRESS ?? [])],
                  REQ_CD: state?.req_cd_ctx ?? "",
                  ENTRY_TYPE: "1",
                  CUSTOMER_ID: state?.customerIDctx ?? "",
                  ENT_COMP_CD: authState?.companyID ?? "",
                  ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
                  DOC_DATA: docs
                    .filter((item: any) => item?._isDeleteRow !== true)
                    .map((item: any) => ({
                      ...item,
                      SUBMIT:
                        item?.SUBMIT === true
                          ? "Y"
                          : item?.SUBMIT === false
                          ? "N"
                          : item?.SUBMIT === ""
                          ? ""
                          : item?.SUBMIT ?? "N",
                    })),
                  SAVE_TYPE: state?.customerIDctx
                    ? "E"
                    : update_type === "full_save"
                    ? "F"
                    : update_type === "save_as_draft"
                    ? "D"
                    : "",
                  WORKING_DATE: authState?.workingDate ?? "",
                  DISPLAY_LANGUAGE: i18n?.resolvedLanguage ?? "",
                  USERNAME: authState?.user?.id ?? "",
                  USERROLE: authState?.role ?? "",
                };
                if (!fromHeader) {
                  handleButtonDisable(true);
                }
                customerValidate.mutate({
                  reqPara: reqPara,
                  deepRemoveKeysIfExist,
                  deepUpdateKeys,
                  authState,
                  fromHeader,
                });
              } else {
                onFinalUpdatectx(false);
                handleButtonDisable(false);
                handleUpdateLoader(false);
              }
            } else if (!stateRef?.current?.isAbortSubmit) {
              const attestationIndex = stateRef.current?.tabNameList?.findIndex(
                (tab) => tab?.tabName === "Attestation Details"
              );

              await API.showValidationMessage(
                MessageBox,
                "fillRequiredFieldsInAttestation"
              );

              onFinalUpdatectx(false);
              handleButtonDisable(false);
              handleUpdateLoader(false);
              handleModifiedColsctx({});
              handleFormDataonSavectx({});
              handleStepStatusctx({ reset: true });
              handleColTabChangectx(attestationIndex);
            }
          }
        }, 10);
      } else {
        handleUpdateLoader(false);
        handleButtonDisable(false);
      }
    },
    [
      state?.currentFormctx.currentFormRefctx,
      state?.modifiedFormCols,
      state?.formmodectx,
      state?.updatedReq,
      state?.updatedReq?.PERSONAL_DETAIL_HEADER_FORM,
    ]
  );

  const onCancelForm = async () => {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }

    const filteredDocFields = [
      "TEMPLATE_CD",
      "SUBMIT",
      "DOC_NO",
      "ACTIVE",
      "VALID_UPTO",
      "ENTERED_DATE",
      "UNIQUE_ID",
      "payload",
    ];

    const filteredControllingFields = [
      "RELATED_PERSON_TYPE",
      "REF_CUST_ID",
      "REF_CUST_NM",
      "ACTIVE",
    ];

    const filterChildDocData = ["VALID_UPTO", "PAGE_NO"];

    const DATE_FIELDS = ["VALID_UPTO", "ENTERED_DATE"];

    // Format date into DD/MM/YYYY
    const formatDateValue = (value) => {
      if (!value) return "";

      const date = new Date(value);

      return isValid(date) ? format(date, "dd/MM/yyyy") : value;
    };

    const formatDateFields = (obj = {}) => {
      DATE_FIELDS.forEach((field) => {
        if (field in obj) {
          obj[field] = formatDateValue(obj[field]);
        }
      });

      return obj;
    };

    const normalizeDocData = (data: any) =>
      (Array.isArray(data) ? data : []).map((row: any) => {
        const normalizedRow: any = {
          ...formatDateFields(_.pick(row, filteredDocFields)),
        };
        const payload = (row?.payload ?? []).map((item: any) =>
          formatDateFields(_.pick(item, filterChildDocData)),
        );
        return {
          ...normalizedRow,
          payload,
        };
      });

    const normalizeControllingData = (data: any) =>
      (Array.isArray(data) ? data : []).map((row: any) => {
        const normalizedRow: any = {
          ...formatDateFields(_.pick(row, filteredControllingFields)),
        };
        return normalizedRow;
      });

    // document tab logic
    const docRowData = await getGridRowData(state?.docAgGridRef);

    const docRetData = Array.isArray(stateRef?.current?.retrievedDocs)
      ? stateRef?.current?.retrievedDocs
      : [];

    //document data
    const cleanDocRowData = normalizeDocData(
      docRowData?.length > 0
        ? docRowData
        : Array.isArray(stateRef?.current?.documentObj)
        ? stateRef?.current?.documentObj
        : [],
    );
    const cleanDocRetData = normalizeDocData(docRetData);

    const isDocDataChanged =
      cleanDocRowData.length > 0 &&
      !_.isEqual(cleanDocRowData, cleanDocRetData);

    //controlling tab logic
    const controllingRowData: any = await getGridRowData(
      state?.controllingAgGridRef,
    );

    const controllingRetData = Array.isArray(
      stateRef?.current?.retrieveFormDataApiRes?.RELATED_PERSON_DTL,
    )
      ? stateRef?.current?.retrieveFormDataApiRes?.RELATED_PERSON_DTL
      : [];

    //controlling data
    const cleanControllingRowData = normalizeControllingData(
      controllingRowData?.length > 0
        ? controllingRowData
        : stateRef?.current?.multipleRows?.RELATED_PERSON_DTL ?? [],
    );
    const cleanControllingRetData =
      normalizeControllingData(controllingRetData);

    const isControllingDataChanged =
      cleanControllingRowData.length > 0 &&
      !_.isEqual(cleanControllingRowData, cleanControllingRetData);


    if (Boolean(formModalMode) && formModalMode !== "view") {
      if (isFormModified || isDocDataChanged || isControllingDataChanged) {
        let buttonName = await MessageBox({
          messageTitle: "Confirmation",
          message: "YourChangesWillBeLostAreYouSure",
          buttonNames: ["Yes", "No"],
          icon: "CONFIRM",
        });
        if (buttonName === "Yes") {
          closeForm();
        }
      } else {
        closeForm();
      }
    } else {
      closeForm();
    }
  };
  const onEdit = () => {
    validateCustIdMutation?.mutate({
      COMP_CD: authState?.companyID ?? "",
      BRANCH_CD: authState?.user?.branchCode ?? "",
      WORKING_DATE: authState?.workingDate ?? "",
      USERROLE: authState?.role ?? "",
      CUSTOMER_ID: location?.state?.[0]?.data?.CUSTOMER_ID ?? "",
      USERNAME: authState?.user?.id,
    });
  };
  const handleUpdateButtonClick = async (e, btnFlag, fromHeader = false) => {
    if (stateRef?.current?.isButtonDisable || inFlightNavActionRef?.current)
      return;

    inFlightNavActionRef.current = true;
    try {
      const currentTabRef = tabFormRefs.current[state?.colTabValuectx];

      // Then submit current tab form(s)
      if (Array.isArray(currentTabRef)) {
        const results = await Promise.all(
          currentTabRef.map((ref) =>
            ref && typeof ref.handleSubmit === "function"
              ? ref.handleSubmit(e, "UpdateData", false, state)
              : Promise.resolve(true)
          )
        );
        const hasError = results.some((item) => item?.hasError === true);
        if (hasError) return;
      } else if (
        currentTabRef &&
        typeof currentTabRef.handleSubmit === "function"
      ) {
        let result;
        if (btnFlag === "PREVIOUS") {
          result = await currentTabRef.handleSubmit(e, "savePre", false, state);
        } else {
          result = await currentTabRef.handleSubmit(
            e,
            "UpdateData",
            false,
            state
          );
        }
        if (result?.hasError) return;
      }
      if (btnFlag === "PREVIOUS") return;

      // Now update after both header and tab forms are submitted
      await new Promise((resolve) => setTimeout(resolve, 50));
      await onUpdateForm(e, fromHeader);
    } catch (error) {
      handleCurrFormctx({
        currentFormSubmitted: null,
      });
      onFinalUpdatectx(false);
      handleButtonDisable(false);
      handleUpdateLoader(false);
    } finally {
      inFlightNavActionRef.current = false;
    }
  };

  const dialogRegistry: Record<
    string,
    {
      label: string;
      component: React.ComponentType<any>;
    }
  > = {
    "photo-signature": {
      label: "Photo/Signature",
      component: PhotoSignatureCpyDialog,
    },
    "tds-exemption": {
      label: t("TDSExemption"),
      component: TDSSExemptionComp,
    },
  };

  const steps: any = state?.tabsApiResctx.filter((tab) => tab.isVisible);

  return (
    <>
      <Stack
        sx={{
          height: "calc(100vh - 85px)",
          overflowY: "hidden",
        }}
        onKeyDown={(e) => utilFunction.handleEnterToFocus(e, scopeId)}
        {...dataAttr}
      >
        <Box>
          <AppBar
            className="app__bar__header"
            position="sticky"
            color="secondary"
            style={{
              background: "var(--theme-color5)",
              zIndex: "99",
            }}
          >
            <Toolbar
              variant="dense"
              sx={{ display: "flex", alignItems: "center" }}
            >
              {!isModal && (
                <Typography
                  className={classes.title}
                  color="inherit"
                  variant={"h6"}
                  component="div"
                >
                  {state?.entityTypectx === "C"
                    ? t("LegalEntry")
                    : t("IndividualEntry")}
                  <Chip
                    style={{ color: "white", marginLeft: "8px" }}
                    variant="outlined"
                    color="primary"
                    size="small"
                    label={`${formModalMode} mode`}
                  />
                </Typography>
              )}
              <HeaderContent
                isModal={isModal}
                formModalMode={formModalMode}
                state={state}
                locationState={location?.state}
                rowData={rowData}
              />
              <ActionButtons
                formModalMode={formModalMode}
                isModal={isModal}
                state={state}
                openActionDialog={openActionDialog}
                handleUpdateButtonClick={handleUpdateButtonClick}
                onEdit={onEdit}
                onCancelForm={onCancelForm}
                validateCustIdMutation={validateCustIdMutation}
                locationState={location?.state}
                setOpenDialog={setOpenDialog}
                dialogRegistry={dialogRegistry}
                saveFlag={{
                  SAVE_FLAG: selectedRow?.SAVE_FLAG,
                  CONFIRMED: selectedRow?.CONFIRMED,
                }}
              />
            </Toolbar>
          </AppBar>
        </Box>
        <Stack
          className="apna-stack"
          sx={{
            height: "100%",
            position: "relative",
            overflowY: "hidden",
          }}
        >
          <EnfinityLoader
            loading={
              stateRef?.current?.loader ||
              customerValidate?.isLoading ||
              modifyCustMutation?.isLoading
            }
          />
          <Box>
            <HeaderFormNew
              ref={headerFormRef}
              isModal={isModal}
              rowData={rowData}
              handleUpdateButtonClick={handleUpdateButtonClick}
              changeCategDialog={changeCategDialog}
              setChangeCategDialog={setChangeCategDialog}
            />
          </Box>
          {state?.tabsApiResctx && state?.tabsApiResctx?.length > 0 && (
            <Box sx={{ marginTop: "10px" }}>
              <TabStepper isModal={isModal} />
            </Box>
          )}
          <Box
            className="apna-box"
            sx={{
              flex: 1,
              overflowY: "auto",
              margin: "10px 10px auto 10px",
            }}
          >
            {(mutation.isError ||
              modifyCustMutation.isError ||
              customerValidate.isError ||
              CustomerUpdateDetailsValidate.isError ||
              confirmMutation.isError) && (
              <Alert
                severity={
                  mutation.error?.severity ||
                  modifyCustMutation.error?.severity ||
                  confirmMutation.error?.severity ||
                  customerValidate.error?.severity ||
                  CustomerUpdateDetailsValidate.error?.severity ||
                  "error"
                }
                errorMsg={
                  mutation.error?.error_msg ||
                  modifyCustMutation.error?.error_msg ||
                  confirmMutation.error?.error_msg ||
                  customerValidate.error?.error_msg ||
                  CustomerUpdateDetailsValidate.error?.error_msg ||
                  "Something went to wrong.."
                }
                errorDetail={
                  mutation.error?.error_detail ||
                  modifyCustMutation.error?.error_detail ||
                  confirmMutation.error?.error_detail ||
                  CustomerUpdateDetailsValidate.error?.error_detail ||
                  customerValidate.error?.error_detail
                }
                color="error"
              />
            )}
            {steps &&
              steps.length > 0 &&
              steps.map((element, i) => {
                return (
                  <TabPanel key={i} value={state?.colTabValuectx} index={i}>
                    {state?.entityTypectx === "I"
                      ? getIndividualTabComp(element?.TAB_NAME)
                      : getLegalTabComp(element?.TAB_NAME)}
                  </TabPanel>
                );
              })}
          </Box>
        </Stack>
        {openDialog &&
          (() => {
            const dialogConfig = dialogRegistry[openDialog];
            if (!dialogConfig) return null;
            const DialogComponent = dialogConfig.component;

            // Determine view mode based on form mode and dialog type
            let allowForEdit = false;
            if (formModalMode !== "view" && !isModal) {
              if (openDialog === "tds-exemption") {
                allowForEdit =
                  (state?.selectedRow?.CONFIRMED === "P" &&
                    state?.selectedRow?.UPD_TAB_FLAG_NM === "TDS") ||
                  state?.selectedRow?.CONFIRMED === "Y" ||
                  state?.selectedRow?.CONFIRMED === "R";
              } else if (openDialog === "photo-signature") {
                allowForEdit =
                  (state?.selectedRow?.CONFIRMED === "P" &&
                    (state?.selectedRow?.UPD_TAB_FLAG_NM === "P" ||
                      state?.selectedRow?.UPD_TAB_FLAG_NM === "A")) ||
                  state?.selectedRow?.CONFIRMED === "Y" ||
                  state?.selectedRow?.CONFIRMED === "R";
              }
            }

            return (
              <DialogComponent
                open={true}
                onClose={() => setOpenDialog(null)}
                viewMode={formModalMode}
                isModal={isModal}
                allowForEdit={allowForEdit}
              />
            );
          })()}

        {openDependencyDialog && (
          <CustUpdateDetails
            open={openDependencyDialog}
            onClose={() => {
              setOpenDependencyDialog(false);
              CloseMessageBox();
              handleButtonDisable(false);
              handleUpdateLoader(false);
            }}
            formMode={
              CustomerUpdateDetailsValidate?.data?.[0]?.PARA_320 === "N"
                ? "edit"
                : "view"
            }
            custID={state?.selectedRow?.CUSTOMER_ID ?? ""}
            modifyCustMutation={modifyCustMutation}
          />
        )}

        {Boolean(confirmAction) && (
          <RemarksAPIWrapper
            TitleText={
              confirmAction === "Y"
                ? "Confirm"
                : confirmAction === "M"
                ? "RaiseQuery"
                : confirmAction === "R" && "RejectionReason"
            }
            onActionNo={() => {
              setIsOpen(false);
              setConfirmAction(null);
            }}
            defaultValue={`${
              confirmAction === "Y"
                ? t("ApprovedBy")
                : confirmAction === "M"
                ? t("QueryRaisedBy")
                : confirmAction === "R"
                ? t("RejectedBy")
                : ""
            } ${authState?.user?.name?.toUpperCase() ?? ""} ON ${
              authState?.workingDate ?? ""
            }`}
            preventSpecialChars={sessionStorage.getItem("specialChar") || ""}
            onActionYes={(val, rows) => {
              if (confirmAction === "Y") {
                validateCustConfirmation.mutate(
                  {
                    COMP_CD: authState?.companyID ?? "",
                    BRANCH_CD: authState?.user?.branchCode ?? "",
                    REQ_CD: selectedRow?.REQUEST_ID ?? "",
                    REQ_FLAG: selectedRow?.REQ_FLAG ?? "",
                    CUSTOMER_ID: selectedRow?.CUSTOMER_ID ?? "",
                    CATEG_CD: selectedRow?.CATEG_CD ?? "",
                  },
                  {
                    onSuccess: async (data) => {
                      const validateRespose = data?.[0]?.MSG ?? [];
                      if (validateRespose?.length > 0) {
                        const response = await handleDisplayMessages(
                          validateRespose,
                          MessageBox
                        );

                        Object.keys(response).length > 0 &&
                          confirmMutation.mutate({
                            REQUEST_CD: selectedRow?.REQUEST_ID ?? "",
                            REMARKS: val ?? "",
                            CONFIRMED: confirmAction,
                            REQ_FLAG: selectedRow?.REQ_FLAG ?? "",
                            SCREEN_REF: docCD ?? "",
                          });
                      }
                    },
                  }
                );
              } else {
                confirmMutation.mutate({
                  REQUEST_CD: selectedRow?.REQUEST_ID ?? "",
                  REMARKS: val ?? "",
                  CONFIRMED: confirmAction,
                  REQ_FLAG: selectedRow?.REQ_FLAG ?? "",
                  SCREEN_REF: docCD ?? "",
                });
              }
            }}
            isLoading={
              confirmMutation.isLoading ||
              confirmMutation.isFetching ||
              validateCustConfirmation?.isLoading
            }
            isEntertoSubmit={true}
            AcceptbuttonLabelText={`${
              confirmAction === "Y"
                ? t("Confirm")
                : confirmAction === "M"
                ? t("RaiseQuery")
                : confirmAction === "R"
                ? t("Reject")
                : "Ok"
            }`}
            CanceltbuttonLabelText="Cancel"
            open={isOpen}
            rows={{}}
            maxLength={300}
            showMaxLength={true}
            isRequired={confirmAction !== "Y"}
            label={confirmAction === "R" ? "ReasonOfRejection" : "Remarks"}
            placeholder={
              confirmAction === "R" ? "EnterReasonOfRejection" : "EnterRemarks"
            }
          />
        )}
      </Stack>

      {/* <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "calc(100vh - 75px)",
        }}
      >
        <AppBar
          className="app__bar__header"
          position="sticky"
          color="secondary"
          style={{
            background: "var(--theme-color5)",
            zIndex: "99",
          }}
        >
          <Toolbar
            variant="dense"
            sx={{ display: "flex", alignItems: "center" }}
          >
            {!isModal && (
              <Typography
                className={classes.title}
                color="inherit"
                variant={"h6"}
                component="div"
              >
                {state?.entityTypectx === "C"
                  ? t("LegalEntry")
                  : t("IndividualEntry")}
                <Chip
                  style={{ color: "white", marginLeft: "8px" }}
                  variant="outlined"
                  color="primary"
                  size="small"
                  label={`${formModalMode} mode`}
                />
              </Typography>
            )}
            <HeaderContent
              isModal={isModal}
              formModalMode={formModalMode}
              state={state}
              locationState={location?.state}
              rowData={rowData}
            />
            <ActionButtons
              formModalMode={formModalMode}
              isModal={isModal}
              state={state}
              openActionDialog={openActionDialog}
              handleUpdateButtonClick={handleUpdateButtonClick}
              onEdit={onEdit}
              onCancelForm={onCancelForm}
              validateCustIdMutation={validateCustIdMutation}
              locationState={location?.state}
              setOpenDialog={setOpenDialog}
              dialogRegistry={dialogRegistry}
              saveFlag={{
                SAVE_FLAG: selectedRow?.SAVE_FLAG,
                CONFIRMED: selectedRow?.CONFIRMED,
              }}
            />
          </Toolbar>
        </AppBar>
        <HeaderFormNew
          ref={headerFormRef}
          isModal={isModal}
          rowData={rowData}
        />
        <Box
          sx={{
            display: "flex",
            flex: 1,
            overflow: "hidden",
            position: "relative",
            minHeight: "100px",
          }}
        >
          <EnfinityLoader
            loading={
              state?.loader ||
              customerValidate?.isLoading ||
              modifyCustMutation?.isLoading
            }
          />
          <Grid
            container
            sx={{ transition: "all 0.4s ease-in-out" }}
            columnGap={(theme) => theme.spacing(1)}
          >
            {state?.tabsApiResctx && state?.tabsApiResctx?.length > 0 && (
              <Grid
                item
                xs={12}
                sx={{
                  position: "sticky",
                  top: 2,
                  zIndex: 1000,
                  backgroundColor: "var(--theme-color2)",
                  minHeight: "60px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0px 0px 10px 0px",
                  paddingTop: "10px",
                }}
              >
                <TabStepper isModal={isModal} />
              </Grid>
            )}
            <Grid
              sx={{
                "& .MuiGrid-root": {
                  padding: "5px",
                },
                height: "100%",
                display: "flex",
                flexDirection: "column",
              }}
              item
              xs
            >
              <div
                style={{
                  overflowY: "auto",
                  height: "85%",
                }}
              >
                {(mutation.isError ||
                  modifyCustMutation.isError ||
                  customerValidate.isError ||
                  CustomerUpdateDetailsValidate.isError ||
                  confirmMutation.isError) && (
                  <Alert
                    severity={
                      mutation.error?.severity ||
                      modifyCustMutation.error?.severity ||
                      confirmMutation.error?.severity ||
                      customerValidate.error?.severity ||
                      CustomerUpdateDetailsValidate.error?.severity ||
                      "error"
                    }
                    errorMsg={
                      mutation.error?.error_msg ||
                      modifyCustMutation.error?.error_msg ||
                      confirmMutation.error?.error_msg ||
                      customerValidate.error?.error_msg ||
                      CustomerUpdateDetailsValidate.error?.error_msg ||
                      "Something went to wrong.."
                    }
                    errorDetail={
                      mutation.error?.error_detail ||
                      modifyCustMutation.error?.error_detail ||
                      confirmMutation.error?.error_detail ||
                      CustomerUpdateDetailsValidate.error?.error_detail ||
                      customerValidate.error?.error_detail
                    }
                    color="error"
                  />
                )}
                {steps &&
                  steps.length > 0 &&
                  steps.map((element, i) => {
                    return (
                      <TabPanel key={i} value={state?.colTabValuectx} index={i}>
                        {state?.entityTypectx === "I"
                          ? getIndividualTabComp(element?.TAB_NAME)
                          : getLegalTabComp(element?.TAB_NAME)}
                      </TabPanel>
                    );
                  })}
              </div>
            </Grid>
          </Grid>
          {Boolean(confirmAction) && (
            <RemarksAPIWrapper
              TitleText={
                confirmAction === "Y"
                  ? "Confirm"
                  : confirmAction === "M"
                  ? "RaiseQuery"
                  : confirmAction === "R" && "RejectionReason"
              }
              onActionNo={() => {
                setIsOpen(false);
                setConfirmAction(null);
              }}
              defaultValue={`${
                confirmAction === "Y"
                  ? t("ApprovedBy")
                  : confirmAction === "M"
                  ? t("QueryRaisedBy")
                  : confirmAction === "R"
                  ? t("RejectedBy")
                  : ""
              } ${authState?.user?.name?.toUpperCase() ?? ""} ON ${
                authState?.workingDate ?? ""
              }`}
              onActionYes={(val, rows) => {
                if (confirmAction === "Y") {
                  validateCustConfirmation.mutate(
                    {
                      COMP_CD: authState?.companyID ?? "",
                      BRANCH_CD: authState?.user?.branchCode ?? "",
                      REQ_CD: selectedRow?.REQUEST_ID ?? "",
                      REQ_FLAG: selectedRow?.REQ_FLAG ?? "",
                      CUSTOMER_ID: selectedRow?.CUSTOMER_ID ?? "",
                      CATEG_CD: selectedRow?.CATEG_CD ?? "",
                    },
                    {
                      onSuccess: async (data) => {
                        const validateRespose = data?.[0]?.MSG ?? [];
                        if (validateRespose?.length > 0) {
                          const response = await handleDisplayMessages(
                            validateRespose,
                            MessageBox
                          );

                          Object.keys(response).length > 0 &&
                            confirmMutation.mutate({
                              REQUEST_CD: selectedRow?.REQUEST_ID ?? "",
                              REMARKS: val ?? "",
                              CONFIRMED: confirmAction,
                              REQ_FLAG: selectedRow?.REQ_FLAG ?? "",
                              SCREEN_REF: docCD ?? "",
                            });
                        }
                      },
                    }
                  );
                } else {
                  confirmMutation.mutate({
                    REQUEST_CD: selectedRow?.REQUEST_ID ?? "",
                    REMARKS: val ?? "",
                    CONFIRMED: confirmAction,
                    REQ_FLAG: selectedRow?.REQ_FLAG ?? "",
                    SCREEN_REF: docCD ?? "",
                  });
                }
              }}
              isLoading={
                confirmMutation.isLoading ||
                confirmMutation.isFetching ||
                validateCustConfirmation?.isLoading
              }
              isEntertoSubmit={true}
              AcceptbuttonLabelText={`${
                confirmAction === "Y"
                  ? t("Confirm")
                  : confirmAction === "M"
                  ? t("RaiseQuery")
                  : confirmAction === "R"
                  ? t("Reject")
                  : "Ok"
              }`}
              CanceltbuttonLabelText="Cancel"
              open={isOpen}
              rows={{}}
              maxLength={300}
              showMaxLength={true}
              isRequired={confirmAction !== "Y"}
              label={confirmAction === "R" ? "ReasonOfRejection" : "Remarks"}
              placeholder={
                confirmAction === "R"
                  ? "EnterReasonOfRejection"
                  : "EnterRemarks"
              }
            />
          )}
        </Box>
      </Box>

      {openDialog &&
        (() => {
          const dialogConfig = dialogRegistry[openDialog];
          if (!dialogConfig) return null;
          const DialogComponent = dialogConfig.component;

          // Determine view mode based on form mode and dialog type
          let allowForEdit = false;
          if (formModalMode !== "view" && !isModal) {
            if (openDialog === "tds-exemption") {
              allowForEdit =
                (state?.selectedRow?.CONFIRMED === "P" &&
                  state?.selectedRow?.UPD_TAB_FLAG_NM === "TDS") ||
                state?.selectedRow?.CONFIRMED === "Y" ||
                state?.selectedRow?.CONFIRMED === "R";
            } else if (openDialog === "photo-signature") {
              allowForEdit =
                (state?.selectedRow?.CONFIRMED === "P" &&
                  (state?.selectedRow?.UPD_TAB_FLAG_NM === "P" ||
                    state?.selectedRow?.UPD_TAB_FLAG_NM === "A")) ||
                state?.selectedRow?.CONFIRMED === "Y" ||
                state?.selectedRow?.CONFIRMED === "R";
            }
          }

          return (
            <DialogComponent
              open={true}
              onClose={() => setOpenDialog(null)}
              viewMode={formModalMode}
              isModal={isModal}
              allowForEdit={allowForEdit}
            />
          );
        })()}
      {openDependencyDialog && (
        <CustUpdateDetails
          open={openDependencyDialog}
          onClose={() => {
            setOpenDependencyDialog(false);
            CloseMessageBox();
            handleButtonDisable(false);
            handleUpdateLoader(false);
          }}
          formMode={
            CustomerUpdateDetailsValidate?.data?.[0]?.PARA_320 === "N"
              ? "edit"
              : "view"
          }
          custID={state?.selectedRow?.CUSTOMER_ID ?? ""}
          modifyCustMutation={modifyCustMutation}
        />
      )} */}
    </>
  );
}
