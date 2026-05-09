import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Grid, Typography, IconButton, Collapse } from "@mui/material";
import { usePopupContext, utilFunction } from "@acuteinfo/common-base";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { useTranslation } from "react-i18next";
import { CkycContext } from "../../../../CkycContext";
import { AuthContext } from "pages_audit/auth";
import _ from "lodash";
import TabNavigate from "../TabNavigate";
import ControllingPersonDTAgGrid from "./ControllingPersonDTAgGrid";
import { ClonedCkycContext } from "./ClonedCkycContext";

const ControllingPersonDTL = ({ isModal }) => {
  const { t } = useTranslation();
  const { MessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const {
    state,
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
    checkArrFieldLength,
    addArrCommonData,
    handleSaveMultipleRowctx,
    handleAbortSubmit,
  } = useContext(isModal ? ClonedCkycContext : CkycContext);
  const formRef = useRef<any>("");
  const gridRef = useRef<any>(null);
  const stateRef = useRef<any>(state);
  stateRef.current = state;

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    let refs = [gridRef, handleSave];
    handleCurrFormctx({
      currentFormRefctx: refs,
      colTabValuectx: state?.colTabValuectx,
      currentFormSubmitted: null,
    });
  }, []);

  useEffect(() => {
    const tabIndex = state?.tabNameList?.findIndex(
      (tab) => tab.tabNameFlag === "Details of Controlling Persons"
    );
    if (tabFormRefs && tabIndex !== -1) {
      tabFormRefs.current[tabIndex] = formRef.current;
    }
  }, [tabFormRefs, state?.tabNameList]);

  const initialVal = useMemo(() => {
    const initialData = state?.multipleRows?.RELATED_PERSON_DTL ?? [];
    return initialData ?? [];
  }, [state?.retrieveFormDataApiRes, state?.multipleRows]);

  const handleSave = async (e, flag) => {
    handleUpdateLoader(true);
    const datas = await gridRef.current?.handleSubmit();
    const data = datas?.updatedData;
    for (let index = 0; index < data?.length; index++) {
      const row = data[index];
      if (
        !row.hasOwnProperty("RELATED_PERSON_TYPE") ||
        !row.RELATED_PERSON_TYPE?.trim()
      ) {
        await MessageBox({
          messageTitle: "ValidationFailed",
          message: t("PleaseSelectRelatedPersonTypeRow", { row: index + 1 }),
          icon: "ERROR",
        });
        handleUpdateLoader(false);
        handleAbortSubmit(true);
        return;
      }
      if (!row.hasOwnProperty("REF_CUST_ID") || !row.REF_CUST_ID?.trim()) {
        await MessageBox({
          messageTitle: "ValidationFailed",
          message: t("PleaseEnterRelatedPersonCustomerIDRow", {
            row: index + 1,
          }),
          icon: "ERROR",
        });
        handleUpdateLoader(false);
        handleAbortSubmit(true);
        return;
      }
    }
    if (data) {
      handleAbortSubmit(false);
      handleUpdateLoader(true);
      let newData = state?.formDatactx;
      const commonData = {
        IsNewRow: true,
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: authState?.user?.branchCode ?? "",
        REQ_FLAG: "F",
        ENT_COMP_CD: authState?.companyID ?? "",
        ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
      };
      if (Array.isArray(data) && data?.length > 0) {
        let filteredCols: any[] = [];
        filteredCols = Object.keys(data[0]);
        if (state?.isFreshEntryctx || state?.isDraftSavedctx) {
          filteredCols = filteredCols.filter(
            (field) => !field.includes("SR_CD")
          );
        }

        let newFormatRelPerDtl = data.map((formRow, i) => {
          let formFields = Object.keys(formRow);

          const formData = _.pick(data[i], formFields);
          return { ...formData, ...commonData };
        });

        newData["RELATED_PERSON_DTL"] = [...newFormatRelPerDtl];

        handleFormDataonSavectx(newData);

        if (!state?.isFreshEntryctx && state?.fromctx !== "new-draft") {
          let tabModifiedCols: any = state?.modifiedFormCols;
          tabModifiedCols = {
            ...tabModifiedCols,
            RELATED_PERSON_DTL: [...filteredCols],
          };
          handleModifiedColsctx(tabModifiedCols);
        }
      } else {
        newData["RELATED_PERSON_DTL"] = [];
        handleFormDataonSavectx(newData);
        if (!state?.isFreshEntryctx && state?.fromctx !== "new-draft") {
          let tabModifiedCols: any = state?.modifiedFormCols;
          tabModifiedCols = {
            ...tabModifiedCols,
            RELATED_PERSON_DTL: [],
          };
          handleModifiedColsctx(tabModifiedCols);
        }
      }

      let req = {
        ...utilFunction.transformDetailDataForDML(
          stateRef?.current?.retrieveFormDataApiRes?.["RELATED_PERSON_DTL"] ??
            [],
          data ?? [],
          ["SR_CD"]
        ),
      };

      let controllingPersonDtl;
      const reqCd = stateRef?.current?.req_cd_ctx;
      const customerId = stateRef?.current?.customerIDctx;
      if (!reqCd && !customerId) {
        controllingPersonDtl =
          data?.map((row) => {
            return {
              ...row,
              IsNewRow: true,
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: authState?.user?.branchCode ?? "",
              REQ_FLAG: Boolean(stateRef?.current?.customerIDctx) ? "E" : "F",
              REQ_CD: reqCd ?? "",
              CUSTOMER_ID: customerId ?? "",
            };
          }) ?? [];
      } else if (reqCd && !customerId) {
        controllingPersonDtl = [
          {
            ...req,
            IsNewRow: false,
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: authState?.user?.branchCode ?? "",
            REQ_FLAG: Boolean(stateRef?.current?.customerIDctx) ? "E" : "F",
            REQ_CD: reqCd ?? "",
            CUSTOMER_ID: customerId ?? "",
          },
        ];
      } else {
        controllingPersonDtl = {
          DETAILS_DATA: {
            ...req,
          },
          IsNewRow: false,
          COMP_CD:
            stateRef?.current?.retrieveFormDataApiRes?.PERSONAL_DETAIL
              ?.COMP_CD ?? "",
          BRANCH_CD:
            stateRef?.current?.retrieveFormDataApiRes?.PERSONAL_DETAIL
              ?.BRANCH_CD ?? "",
          REQ_FLAG: Boolean(stateRef?.current?.customerIDctx) ? "E" : "F",
          REQ_CD: reqCd ?? "",
          CUSTOMER_ID: customerId ?? "",
          IS_FROM_OTH_REF: reqCd ? "N" : "Y",
        };
      }

      const commonDataAdd = await addArrCommonData(
        controllingPersonDtl,
        stateRef?.current,
        reqCd,
        customerId
      );
      const checkLength = await checkArrFieldLength(
        commonDataAdd,
        reqCd,
        customerId
      );

      if (checkLength) {
        handleSaveMultipleRowctx({ RELATED_PERSON_DTL: data ?? [] });
        handleFinalUpdateReq({
          RELATED_PERSON_DTL: commonDataAdd,
        });
      } else {
        if (stateRef?.current?.finalUpdatedReq?.RELATED_PERSON_DTL) {
          delete stateRef?.current?.finalUpdatedReq?.RELATED_PERSON_DTL;
        }
        handleSaveMultipleRowctx({ RELATED_PERSON_DTL: data ?? [] });
      }
    } else {
      handleUpdateLoader(false);
      handleStepStatusctx({
        status: "error",
        coltabvalue: state?.colTabValuectx,
      });
    }
    if (flag && flag?.startsWith("TabChange")) {
      const tabIndex = parseInt(flag?.split(" ")[1], 10);
      handleStepStatusctx({
        status: "completed",
        coltabvalue: stateRef?.current?.colTabValuectx,
      });
      handleColTabChangectx(tabIndex);
    } else if (
      !stateRef?.current?.customerIDctx?.trim() &&
      !flag?.startsWith("UpdateData")
    ) {
      handleStepStatusctx({
        status: "completed",
        coltabvalue: stateRef?.current?.colTabValuectx,
      });
      flag?.startsWith("PREVIOUS") ? toPrevTab() : toNextTab();
    }
    handleUpdateLoader(false);
    handleCurrFormctx({
      currentFormSubmitted: true,
    });
  };

  useEffect(() => {
    const tabIndex = state?.tabNameList?.findIndex(
      (tab) => tab.tabNameFlag === "Details of Controlling Persons"
    );
    if (tabFormRefs && tabIndex !== -1) {
      tabFormRefs.current[tabIndex] = { handleSubmit: handleSave };
    }
  }, [tabFormRefs, state?.tabNameList, handleSave]);

  return (
    <>
      <ControllingPersonDTAgGrid
        ref={gridRef}
        data={initialVal}
        isModal={isModal}
      />
      <TabNavigate
        handleSave={handleSave}
        displayMode={state?.formmodectx ?? "new"}
        isModal={isModal}
      />
    </>
  );
};
export default ControllingPersonDTL;
