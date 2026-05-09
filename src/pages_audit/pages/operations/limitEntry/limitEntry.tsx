import { useContext, useEffect, useRef, useState } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  limitEntryDynamicMetaData,
  limitEntryMetaData,
} from "./limitEntryMetadata";
import { AuthContext } from "pages_audit/auth";
import { enqueueSnackbar } from "notistack";
import { useMutation } from "react-query";
import * as API from "./api";
import { useTranslation } from "react-i18next";

import {
  usePopupContext,
  ClearCacheProvider,
  MetaDataType,
  FormWrapper,
  utilFunction,
  GradientButton,
  Alert,
} from "@acuteinfo/common-base";
import { getdocCD } from "components/utilFunction/function";
import { LimitDetails } from "./limitDetails/limitDetails";
import { FdDetails } from "./fdDetail/fdDetails";
import { NscDetails } from "./nscDetail/nscDetails";
import { format } from "date-fns";
import EnfinityLoader from "components/common/loader/EnfinityLoader";
import { AppBar, Box } from "@mui/material";
import { SecurityDetailForm } from "./securityDetail/securityDetail";
import { DialogProvider } from "components/common/custom/DialogContext";

const LimitEntryCustom = () => {
  const [isData, setIsData] = useState<any>({
    isVisible: false,
    closeAlert: true,
    isDetailsOpen: false,
    firstFormhasError: true,
    secondFormhasError: true,
    formRefresh: 0,
  });

  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const myMasterRef = useRef<any>(null);
  const myDynRef = useRef<any>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const reqDataRef = useRef<any>({ updateMetadata: limitEntryDynamicMetaData });
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

  const dynFieldData: any = useMutation("dynFieldData", API.fieldData, {
    onSuccess: (data: any) => {
      if (data?.length > 0) {
        reqDataRef.current.updateMetadata = {
          ...limitEntryDynamicMetaData,
          fields: data,
        };
      }
    },
    onError() {
      setIsData((old) => ({ ...old, closeAlert: true }));
    },
  });

  const validateInsertData: any = useMutation(
    "validateInsert",
    API.validateInsert,
    {
      onSuccess: (data, variables) => {
        insertData(data, variables);
        setIsData((old) => ({
          ...old,
          firstFormhasError: true,
          secondFormhasError: true,
        }));
      },
      onError() {
        setIsData((old) => ({
          ...old,
          closeAlert: true,
          firstFormhasError: true,
          secondFormhasError: true,
        }));
      },
    }
  );

  const crudLimitData: any = useMutation(
    "crudLimitEntryData",
    API.crudLimitEntryData,
    {
      onSuccess: (data, variables) => {
        if (variables?._isNewRow) {
          setIsData((old) => ({
            ...old,
            isVisible: false,
          }));
          myMasterRef?.current?.handleFormReset({ preventDefault: () => {} });
          CloseMessageBox();
          enqueueSnackbar(t("insertSuccessfully"), { variant: "success" });
          reqDataRef.current.initialValues = {};
          reqDataRef.current.updateMetadata = limitEntryDynamicMetaData;
        }
      },
      onError() {
        CloseMessageBox();
        setIsData((old) => ({ ...old, closeAlert: true }));
      },
    }
  );

  const insertData = async (data, variables) => {
    let apiReq = {
      ...variables,
      SHORT_LMT_FLAG: variables?.SHORT_LMT_FLAG ? "Y" : "N",
      _isNewRow: true,
    };
    const messagebox = async (
      msgTitle,
      msg,
      buttonNames,
      icon,
      defFocusBtnName,
      loadingBtnName
    ) => {
      let buttonName = await MessageBox({
        messageTitle: msgTitle,
        message: msg,
        buttonNames: buttonNames,
        icon: icon,
        defFocusBtnName: defFocusBtnName,
        loadingBtnName: loadingBtnName,
      });
      return buttonName;
    };
    if (data?.length) {
      for (let i = 0; i < data?.length; i++) {
        if (data[i]?.O_STATUS === "0") {
          let btnName = await messagebox(
            "confirmation",
            "AreYouSureToProceed",
            ["Yes", "No"],
            "CONFIRM",
            "Yes",
            ["Yes"]
          );
          if (btnName === "Yes") {
            crudLimitData.mutate({
              ...apiReq,
              FD_EXISTS: data[i]?.FD_EXISTS ?? "Y",
            });
          }
        } else {
          let btnName = await messagebox(
            data[i]?.O_MSG_TITLE
              ? data[i]?.O_MSG_TITLE
              : data[i]?.O_STATUS === "999"
              ? "ValidationFailed"
              : data[i]?.O_STATUS === "99"
              ? "confirmation"
              : "ALert",

            data[i]?.O_MESSAGE,
            data[i]?.O_STATUS === "99" ? ["Yes", "No"] : ["Ok"],
            data[i]?.O_STATUS === "999"
              ? "ERROR"
              : data[i]?.O_STATUS === "99"
              ? "CONFIRM"
              : "WARNING",
            data[i]?.O_STATUS === "99" ? "Yes" : "Ok",
            []
          );
          if (btnName === "No" && data[i]?.O_STATUS === "99") {
            break;
          }
        }
      }
    }
  };

  useEffect(() => {
    if (!isData?.secondFormhasError && !isData?.firstFormhasError) {
      async function onSub() {
        const formData = await myMasterRef?.current?.getFieldData();
        const dynFormData = await myDynRef?.current?.getFieldData();
        let apiReq = {
          ...formData,
          ...dynFormData,
          LIMIT_AMOUNT: dynFormData?.LIMIT_AMOUNT
            ? Number(dynFormData.LIMIT_AMOUNT).toFixed(2)
            : "",
          SHORT_LMT_FLAG: dynFormData?.SHORT_LMT_FLAG ? "Y" : "N",
          ...reqDataRef.current.securityDetails,
        };
        validateInsertData.mutate({
          ...apiReq,
          COMP_CD: authState?.companyID ?? "",
          TRAN_DT: apiReq?.TRAN_DT
            ? format(new Date(apiReq?.TRAN_DT), "dd/MMM/yyyy")
            : "",
          EXPIRY_DT: apiReq.EXPIRY_DT
            ? format(new Date(apiReq.EXPIRY_DT), "dd/MMM/yyyy")
            : "",
          RESOLUTION_DATE: apiReq.RESOLUTION_DATE
            ? format(new Date(apiReq.RESOLUTION_DATE), "dd/MMM/yyyy")
            : "",
          ENTRY_DT: apiReq.ENTRY_DT
            ? format(new Date(apiReq.ENTRY_DT), "dd/MMM/yyyy")
            : "",
          FORCE_EXP_DT: apiReq?.FORCE_EXP_DT
            ? format(new Date(apiReq?.FORCE_EXP_DT), "dd/MMM/yyyy")
            : "",
          WORKING_DATE: authState?.workingDate ?? "",
          SANC_LIMIT: apiReq?.SANCTIONED_AMT ?? "",
          FD_BRANCH: apiReq.FD_BRANCH_CD ?? "",
          FD_AC_TYP: apiReq.FD_TYPE ?? "",
          FD_AC_NO: apiReq.FD_ACCT_CD ?? "",
        });
      }
      onSub();
    }
  }, [isData, authState?.companyID, authState?.workingDate]);

  return (
    <>
      {(dynFieldData?.isError && isData.closeAlert) ||
      (validateInsertData?.isError && isData.closeAlert) ||
      (crudLimitData?.isError && isData.closeAlert) ? (
        <AppBar position="relative" color="primary">
          <Alert
            severity="error"
            errorMsg={
              dynFieldData?.error?.error_msg ??
              validateInsertData?.error?.error_msg ??
              crudLimitData?.error?.error_msg ??
              "Unknow Error"
            }
            errorDetail={
              dynFieldData?.error?.error_detail ??
              validateInsertData?.error?.error_detail ??
              crudLimitData?.error?.error_detail ??
              ""
            }
            color="error"
          />
        </AppBar>
      ) : null}

      <Box sx={{ position: "relative" }}>
        <EnfinityLoader loading={validateInsertData.isLoading} />
        <FormWrapper
          key={"limitEntryForm"}
          metaData={limitEntryMetaData as MetaDataType}
          initialValues={{}}
          subHeaderLabel={utilFunction.getDynamicLabel(
            useLocation().pathname,
            authState?.menulistdata,
            true
          )}
          subHeaderLabelStyle={{ paddingLeft: "0px !important" }}
          onSubmitHandler={(data, ___, endSubmit, _, __, hasError) => {
            //@ts-ignore
            endSubmit(true);
            setIsData((old) => ({
              ...old,
              firstFormhasError: hasError,
            }));
          }}
          ref={myMasterRef}
          formState={{
            MessageBox: MessageBox,
            CloseMessageBox: CloseMessageBox,
            docCD: docCD,
            acctDtlReqPara: {
              ACCT_CD: {
                ACCT_TYPE: "ACCT_TYPE",
                BRANCH_CD: "BRANCH_CD",
                SCREEN_REF: docCD ?? "",
              },
            },
          }}
          onFormButtonClickHandel={async () => {
            let data1 = await myMasterRef?.current?.getFieldData();
            let data2 = await myDynRef?.current?.getFieldData();
            navigate("security-detail/", { state: { ...data1, ...data2 } });
          }}
          setDataOnFieldChange={(action, payload) => {
            if (action === "SECURITY_CODE") {
              reqDataRef.current.securityDetails = {};
              reqDataRef.current.initialValues = {};
              myDynRef?.current?.handleFormReset({ preventDefault: () => {} });
              setIsData((old) => ({
                ...old,
                closeAlert: false,
                formRefresh: Date.now(),
              }));
              reqDataRef.current.updateMetadata = limitEntryDynamicMetaData;
              if (payload?.SECURITY_CD) {
                dynFieldData.mutate({
                  ...payload,
                  ...reqDataRef.current.acctValidData,
                  COMP_CD: authState?.companyID,
                  WORKING_DATE: authState?.workingDate,
                });
              }
            }
            if (action === "VALID_DATA") {
              setIsData((old) => ({
                ...old,
                isVisible: payload?.VALID_DATA,
              }));
              reqDataRef.current.acctValidData = payload;
              reqDataRef.current.updateMetadata = limitEntryDynamicMetaData;
            }
            if (action === "IS_VISIBLE") {
              setIsData((old) => ({
                ...old,
                isVisible: payload?.IS_VISIBLE,
              }));
            }
          }}
          formStyle={{}}
        >
          {({ isSubmitting, handleSubmit }) => {
            return (
              <>
                {isData.isVisible ? (
                  <>
                    <GradientButton
                      color="primary"
                      onClick={async () => {
                        setIsData((old) => ({ ...old, isDetailsOpen: true }));
                      }}
                    >
                      {t("LimitDetail")}
                    </GradientButton>
                    <GradientButton
                      color="primary"
                      onClick={() => {
                        navigate("fd-detail/");
                      }}
                    >
                      {t("FDDetail")}
                    </GradientButton>
                    <GradientButton
                      color="primary"
                      onClick={() => {
                        navigate("nsc-detail");
                      }}
                    >
                      {t("NSCDetail")}
                    </GradientButton>
                  </>
                ) : null}

                <GradientButton
                  onClick={(event) => {
                    handleSubmit(event, "Save", false);
                    myDynRef.current?.handleSubmit(event, "Save", false);
                  }}
                  disabled={isSubmitting || !isData?.isVisible}
                  color={"primary"}
                  shortcut="alt"
                  eventKey="s"
                >
                  {t("Save")}
                </GradientButton>
              </>
            );
          }}
        </FormWrapper>
        <Box sx={{ position: "relative" }}>
          <EnfinityLoader loading={dynFieldData.isLoading} />
          <FormWrapper
            key={"dynlimitEntryForm" + isData?.formRefresh}
            metaData={reqDataRef.current?.updateMetadata as MetaDataType}
            initialValues={reqDataRef.current.initialValues ?? {}}
            formStyle={{
              paddingTop: "0px",
              background: "white",
              height: "calc(100vh - 332px)",
              overflowY: "auto",
              overflowX: "hidden",
            }}
            onSubmitHandler={async (data, ___, endSubmit, _, __, hasError) => {
              //@ts-ignore
              endSubmit(true);
              setIsData((old) => ({
                ...old,
                secondFormhasError: hasError,
              }));
            }}
            hideHeader={true}
            ref={myDynRef}
            formState={{
              MessageBox: MessageBox,
              CloseMessageBox: CloseMessageBox,
              docCD: docCD,
            }}
          />
        </Box>
      </Box>
      {isData?.isDetailsOpen && (
        <LimitDetails
          setIsData={setIsData}
          reqData={reqDataRef.current.acctValidData}
        />
      )}
      <Routes>
        <Route
          path="fd-detail/"
          element={
            <FdDetails
              navigate={navigate}
              reqData={reqDataRef.current.acctValidData}
            />
          }
        />
        <Route
          path="nsc-detail/*"
          element={
            <NscDetails
              navigate={navigate}
              reqData={reqDataRef.current.acctValidData}
            />
          }
        />
        <Route
          path="security-detail/*"
          element={
            <SecurityDetailForm
              navigate={navigate}
              reqDataRef={reqDataRef}
              myDynRef={myDynRef}
              setIsData={setIsData}
            />
          }
        />
      </Routes>
    </>
  );
};

export const LimitEntry = () => {
  return (
    <ClearCacheProvider>
      <DialogProvider>
        <LimitEntryCustom />
      </DialogProvider>
    </ClearCacheProvider>
  );
};
