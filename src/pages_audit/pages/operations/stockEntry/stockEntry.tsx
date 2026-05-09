import { AppBar, Box, Container, Grid, Tab, Tabs } from "@mui/material";
import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { StockEditViewWrapper } from "./documents/documentViewUpload";
import {
  stockEntryDynamicMetaData,
  StockEntryMetaData,
} from "./stockEntryMetadata";
import { StockGridMetaData } from "./stockGridMetadata";
import { ForceExpireStock } from "./forceExpire/forceExpire";
import { AuthContext } from "pages_audit/auth";
import { enqueueSnackbar } from "notistack";
import { useMutation } from "react-query";
import {
  ClearCacheProvider,
  FormWrapper,
  MetaDataType,
  queryClient,
  RemarksAPIWrapper,
  utilFunction,
} from "@acuteinfo/common-base";
import {
  crudStockData,
  insertValidate,
  securityFieldDTL,
  stockGridData,
} from "./api";
import { format } from "date-fns";
import { useTranslation } from "react-i18next";
import {
  usePopupContext,
  Alert,
  GridWrapper,
  GridMetaDataType,
  ActionTypes,
  GradientButton,
} from "@acuteinfo/common-base";
import { getdocCD } from "components/utilFunction/function";
import { useStyles } from "../style";
import {
  DialogProvider,
  useDialogContext,
} from "components/common/custom/DialogContext";
import { useEnter } from "components/custom/useEnter";
import EnfinityLoader from "components/common/loader/EnfinityLoader";

const StockEntryCustom = () => {
  const [isData, setIsData] = useState<any>({
    isDelete: false,
    isVisible: false,
    value: "tab1",
    closeAlert: true,
    formRefresh: 0,
    secondFormhasError: true,
    firstFormhasError: true,
  });
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const myMasterRef = useRef<any>(null);
  const reqDataRef = useRef<any>({ updateMetadata: stockEntryDynamicMetaData });
  const myDynRef = useRef<any>({});
  const refMyData = useRef<any>({
    mainForm: {},
    dynamicForm: {},
    endSubmit: undefined,
  });
  const { deleteReq } = reqDataRef.current;
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const label =
    utilFunction.getDynamicLabel(
      useLocation().pathname,
      authState?.menulistdata,
      true
    ) ?? "";
  let defaultRemarkValue = t("WrongEntry", {
    label: label?.toUpperCase(),
    interpolation: { escapeValue: false },
  });
  const style = useStyles();
  const { commonClass, trackDialogClass, dialogClassNames } =
    useDialogContext();
  const detailActions: ActionTypes[] = [
    {
      actionName: "force-view-details",
      actionLabel: "ForceExpViewDetail",
      multiple: false,
      rowDoubleClick: true,
    },
    {
      actionName: "view-upload",
      actionLabel: "UploadViewDocument",
      multiple: false,
      rowDoubleClick: false,
    },
  ];

  const dynFieldData: any = useMutation("securityFieldDTL", securityFieldDTL, {
    onSuccess: (data: any) => {
      if (data?.length > 0) {
        reqDataRef.current.updateMetadata = {
          ...stockEntryDynamicMetaData,
          fields: data,
        };
      }
    },
    onError() {
      setIsData((old) => ({ ...old, closeAlert: true }));
    },
  });

  const stockEntryGridData: any = useMutation("stockGridData", stockGridData, {
    onError: () => {
      setIsData((old) => ({ ...old, closeAlert: true }));
    },
  });

  const insertValidateData: any = useMutation(
    "insertValidate",
    insertValidate,
    {
      onSuccess: (data) => {
        async function insertData() {
          if (data?.[0]?.O_STATUS === "0") {
            let res = await MessageBox({
              messageTitle: "confirmation",
              message: "AreYouSureToProcced",
              buttonNames: ["Yes", "No"],
              defFocusBtnName: "Yes",
              loadingBtnName: ["Yes"],
              icon: "CONFIRM",
            });

            if (res === "Yes") {
              stockDataCRUD.mutate({
                ...reqDataRef.current?.insertReq,
              });
            } else {
              setTimeout(() => {
                if (refMyData.current?.endSubmit) {
                  refMyData.current?.endSubmit(true);
                  refMyData.current.endSubmit = undefined;
                }
              }, 500);
            }
          } else if (data?.[0]?.O_STATUS === "999" && data?.[0]?.O_MESSAGE) {
            MessageBox({
              messageTitle: "ValidationFailed",
              message: data?.[0]?.O_MESSAGE,
              icon: "ERROR",
            });
            setTimeout(() => {
              if (refMyData.current?.endSubmit) {
                refMyData.current?.endSubmit(true);
                refMyData.current.endSubmit = undefined;
              }
            }, 500);
          }
        }
        insertData();
        setIsData((old) => ({
          ...old,
          firstFormhasError: true,
          secondFormhasError: true,
        }));
      },
      onError: () => {
        setIsData((old) => ({
          ...old,
          closeAlert: true,
          firstFormhasError: true,
          secondFormhasError: true,
        }));
        if (refMyData.current?.endSubmit) {
          refMyData.current?.endSubmit(true);
          refMyData.current.endSubmit = undefined;
        }
      },
    }
  );

  const stockDataCRUD: any = useMutation("crudStockData", crudStockData, {
    onSuccess: (data, variables) => {
      if (variables?._isDeleteRow) {
        if (data?.[0]?.STATUS === "999") {
          MessageBox({
            messageTitle: "Alert",
            message: data?.[0]?.MESSAGE,
            icon: "WARNING",
            defFocusBtnName: "Ok",
          });
        } else {
          enqueueSnackbar(t("deleteSuccessfully"), { variant: "success" });
        }
        setIsData((old) => ({ ...old, isDelete: false }));
        stockEntryGridData.mutate({
          COMP_CD: authState?.companyID,
          ACCT_CD: variables?.ACCT_CD,
          ACCT_TYPE: variables?.ACCT_TYPE,
          BRANCH_CD: variables?.BRANCH_CD,
          A_USER_LEVEL: authState?.role,
          A_GD_DATE: authState?.workingDate,
        });
      } else if (variables?._isNewRow) {
        CloseMessageBox();
        if (data?.[0]?.STATUS === "9") {
          MessageBox({
            messageTitle: "Alert",
            message: data?.[0]?.MESSAGE,
            icon: "WARNING",
            defFocusBtnName: "Ok",
          });
        }
        myMasterRef?.current?.handleFormReset({ preventDefault: () => {} });
        reqDataRef.current.updateMetadata = stockEntryDynamicMetaData;
        enqueueSnackbar(t("insertSuccessfully"), { variant: "success" });
        setIsData((old) => ({
          ...old,
          isVisible: false,
          formRefresh: Date.now(),
        }));
      }
    },
    onError: () => {
      setIsData((old) => ({ ...old, closeAlert: true, isDelete: false }));
      CloseMessageBox();
    },
  });

  useEffect(() => {
    if (!isData?.secondFormhasError && !isData?.firstFormhasError) {
      const formData = refMyData?.current?.mainForm;
      const dynFormData = refMyData?.current?.dynamicForm;
      let apiReq = {
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: formData?.BRANCH_CD ?? "",
        WORKING_DATE: authState?.workingDate ?? "",
        SECURITY_CD: formData?.SECURITY_CD ?? "",
        STOCK_MONTH: formData?.STOCK_MONTH ?? "",
        STOCK_VALUE: dynFormData?.STOCK_VALUE ?? "",
        MARGIN: dynFormData?.MARGIN ?? "",
        CREDITOR: dynFormData?.CREDITOR ? dynFormData?.CREDITOR : "",
        TRN_DATE: dynFormData?.TRAN_DT
          ? format(new Date(dynFormData?.TRAN_DT), "dd-MMM-yyyy")
          : "",
        ASON_DATE: dynFormData?.ASON_DT
          ? format(new Date(dynFormData?.ASON_DT), "dd-MMM-yyyy")
          : "",
        RECEIVE_DT: dynFormData?.RECEIVED_DT
          ? format(new Date(dynFormData?.RECEIVED_DT), "dd-MMM-yyyy")
          : "",
      };
      insertValidateData.mutate({
        ...apiReq,
      });
      reqDataRef.current.insertReq = {
        ...formData,
        ...dynFormData,
        ...apiReq,
        _isNewRow: true,
      };
    }
  }, [
    isData?.firstFormhasError,
    isData?.secondFormhasError,
    authState?.companyID,
    authState?.workingDate,
  ]);

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["securityFieldDTL"]);
      queryClient.removeQueries(["insertValidate"]);
      queryClient.removeQueries(["stockGridData"]);
      queryClient.removeQueries(["crudStockData"]);
    };
  }, []);

  const setCurrentAction = useCallback(
    async (data) => {
      if (data.name === "view-upload") {
        navigate(data?.name, {
          state: data?.rows,
        });
      } else if (data.name === "force-view-details") {
        trackDialogClass("force-view-details");
        let rowData = data?.rows?.[0]?.data;
        if (rowData?.ALLOW_FORCE_EXPIRE_FLAG === "Y") {
          let res = await MessageBox({
            messageTitle:
              rowData?.PARENT_TYPE.trim() === "SOD" ? "Alert" : "confirmation",
            message:
              rowData?.PARENT_TYPE.trim() === "SOD"
                ? "AreYouSureToWithdrawShare"
                : "forceExpDrawingPowerMSG",
            buttonNames: ["Yes", "No"],
            icon: "CONFIRM",
          });

          if (res === "Yes") {
            navigate(data?.name, {
              state: { ...rowData, formMode: "edit" },
            });
          }
        } else {
          navigate(data?.name, {
            state: { ...rowData, formMode: "view" },
          });
        }
      }
    },
    [navigate]
  );

  const [dataClass, setDataClass] = useState("");
  useEffect(() => {
    const newData =
      commonClass !== null
        ? commonClass
        : dialogClassNames
        ? `${dialogClassNames}`
        : "main";

    setDataClass(newData);
  }, [commonClass, dialogClassNames]);

  useEnter(`${dataClass}`);
  return (
    <>
      <Container
        className="main"
        maxWidth={false}
        sx={{ px: "8px !important" }}
      >
        <Tabs
          className={style.tabStyle}
          value={isData.value}
          onChange={(event, newValue) => {
            setIsData((old) => ({
              ...old,
              value: newValue,
              closeAlert: false,
            }));

            stockEntryGridData.data = [];
            if (newValue === "tab2") {
              //API calling for Grid-Details on tab-change, and account number and name set to inside the header of Grid-details
              myMasterRef?.current?.getFieldData().then((res) => {
                if (res?.ACCT_CD && res?.ACCT_TYPE && res?.BRANCH_CD) {
                  StockGridMetaData.gridConfig.subGridLabel = `\u00A0\u00A0 ${(
                    authState?.companyID +
                    "-" +
                    res?.BRANCH_CD +
                    "-" +
                    res?.ACCT_TYPE +
                    "-" +
                    res?.ACCT_CD
                  ).replace(/\s/g, "")} — ${res?.ACCT_NM}`;
                  const RequestPara = {
                    COMP_CD: authState?.companyID,
                    ACCT_CD: res?.ACCT_CD,
                    ACCT_TYPE: res?.ACCT_TYPE,
                    BRANCH_CD: res?.BRANCH_CD,
                    A_USER_LEVEL: authState?.role,
                    A_GD_DATE: authState?.workingDate,
                  };
                  stockEntryGridData.mutate(RequestPara);
                }
              });
            }
          }}
          aria-label="secondary tabs example"
        >
          <Tab value="tab1" tabIndex={0} label={t("stockEntry")} />
          {isData.isVisible && (
            <Tab value="tab2" tabIndex={0} label={t("stockDetail")} />
          )}
        </Tabs>
      </Container>

      <Container maxWidth={false} sx={{ px: "8px !important" }}>
        <Grid
          sx={{
            backgroundColor: "var(--theme-color2)",
            padding: "0px",
            borderRadius: "10px",
            boxShadow:
              "rgba(136, 165, 191, 0.48) 6px 2px 16px 0px, rgba(255, 255, 255, 0.8) -6px -2px 16px 0px;",
          }}
        >
          {(dynFieldData?.isError && isData.closeAlert) ||
          (stockEntryGridData?.isError && isData.closeAlert) ||
          (insertValidateData?.isError && isData.closeAlert) ||
          (stockDataCRUD?.isError && isData.closeAlert) ? (
            <div style={{ paddingRight: "10px", paddingLeft: "10px" }}>
              <AppBar position="relative" color="primary">
                <Alert
                  severity="error"
                  errorMsg={
                    dynFieldData?.error?.error_msg ??
                    stockEntryGridData?.error?.error_msg ??
                    insertValidateData?.error?.error_msg ??
                    stockDataCRUD?.error?.error_msg ??
                    "Unknow Error"
                  }
                  errorDetail={
                    dynFieldData?.error?.error_detail ??
                    stockEntryGridData?.error?.error_detail ??
                    insertValidateData?.error?.error_detail ??
                    stockDataCRUD?.error?.error_detail ??
                    ""
                  }
                  color="error"
                />
              </AppBar>
            </div>
          ) : null}
          <div
            className={`${isData?.value === "tab1" ? "main" : ""}`}
            style={{
              display: isData.value === "tab1" ? "inherit" : "none",
            }}
          >
            <Box sx={{ position: "relative" }}>
              <EnfinityLoader loading={insertValidateData.isLoading} />
              <FormWrapper
                key={"stockEntry"}
                metaData={(StockEntryMetaData as MetaDataType) ?? {}}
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
                  refMyData.current.mainForm = data;
                  setIsData((old) => ({
                    ...old,
                    firstFormhasError: hasError,
                  }));
                }}
                ref={myMasterRef}
                formState={{
                  MessageBox: MessageBox,
                  docCD: docCD,
                  isVisible: isData?.isVisible,
                  acctDtlReqPara: {
                    ACCT_CD: {
                      ACCT_TYPE: "ACCT_TYPE",
                      BRANCH_CD: "BRANCH_CD",
                      SCREEN_REF: docCD ?? "",
                    },
                  },
                }}
                setDataOnFieldChange={(action, payload) => {
                  if (action === "IS_VISIBLE") {
                    setIsData((old) => ({
                      ...old,
                      isVisible: payload.IS_VISIBLE,
                    }));

                    reqDataRef.current.updateMetadata =
                      stockEntryDynamicMetaData;
                  }
                  if (action === "isVisible") {
                    setIsData((old) => ({
                      ...old,
                      isVisible: payload.isVisible,
                    }));
                  }
                  if (action === "SECURITY_CD") {
                    myDynRef?.current?.handleFormReset({
                      preventDefault: () => {},
                    });
                    setIsData((old) => ({
                      ...old,
                      closeAlert: false,
                      formRefresh: Date.now(),
                    }));
                    reqDataRef.current.updateMetadata =
                      stockEntryDynamicMetaData;
                    if (payload?.SECURITY_CD) {
                      dynFieldData.mutate(payload);
                    }
                  }
                }}
                formStyle={{}}
              >
                {({ isSubmitting, handleSubmit }) => (
                  <>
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
                )}
              </FormWrapper>
              <Box sx={{ position: "relative" }}>
                <EnfinityLoader loading={dynFieldData.isLoading} />
                <FormWrapper
                  key={"dynlimitStockForm" + isData?.formRefresh}
                  metaData={reqDataRef.current?.updateMetadata as MetaDataType}
                  initialValues={{}}
                  formStyle={{
                    paddingTop: "0px",
                    background: "white",
                    height: "calc(100vh - 365px)",
                    overflowY: "auto",
                    overflowX: "hidden",
                  }}
                  onSubmitHandler={async (
                    data,
                    ___,
                    endSubmit,
                    _,
                    __,
                    hasError
                  ) => {
                    //console.log("data", data);
                    if (hasError) {
                      // @ts-ignore
                      endSubmit(true);
                    }
                    refMyData.current.dynamicForm = data;
                    refMyData.current.endSubmit = endSubmit;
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
          </div>
          <div
            className={`${isData?.value === "tab2" ? "main" : ""}`}
            style={{
              display: isData.value === "tab2" ? "inherit" : "none",
            }}
          >
            <GridWrapper
              key={`stockGridData` + stockEntryGridData.isSuccess}
              finalMetaData={StockGridMetaData as GridMetaDataType}
              data={stockEntryGridData?.data ?? []}
              setData={() => {}}
              loading={stockEntryGridData.isLoading}
              actions={detailActions}
              setAction={setCurrentAction}
              onClickActionEvent={(index, id, data) => {
                if (id === "DOC_FLAG") {
                  trackDialogClass("view-upload");
                  setCurrentAction({
                    rows: [{ data }],
                    name: "view-upload",
                  });
                }
                if (id === "ALLOW_DELETE_FLAG") {
                  trackDialogClass("remarks__wrapper__base");
                  reqDataRef.current.deleteReq = data;
                  setIsData((old) => ({ ...old, isDelete: true }));
                }
                if (id === "VIEW_DETAIL") {
                  trackDialogClass("force-view-details");
                  navigate("force-view-details", {
                    state: { ...data, formMode: "view" },
                  });
                }
              }}
            />

            <Routes>
              <Route
                path="view-upload/*"
                element={
                  <StockEditViewWrapper
                    navigate={navigate}
                    stockEntryGridData={stockEntryGridData}
                  />
                }
              />
              <Route
                path="force-view-details/*"
                element={
                  <ForceExpireStock
                    stockEntryGridData={stockEntryGridData}
                    navigate={navigate}
                  />
                }
              />
            </Routes>
          </div>
        </Grid>
      </Container>

      {isData.isDelete && (
        <RemarksAPIWrapper
          TitleText={t("EnterRemovalRemarks", {
            label: label,
            interpolation: { escapeValue: false },
          })}
          onActionNo={() => {
            trackDialogClass("main");
            setIsData((old) => ({ ...old, isDelete: false }));
          }}
          onActionYes={(val, rows) => {
            trackDialogClass("main");

            let SpecialChar = sessionStorage.getItem("specialChar");
            const containsAnyCharacter = (value, chars) => {
              for (let i = 0; i < value.length; i++) {
                if (chars.includes(value[i])) {
                  return true;
                }
              }
              return false;
            };

            const result = containsAnyCharacter(val, SpecialChar);
            if (result) {
              MessageBox({
                messageTitle: "ValidationFailed",
                icon: "WARNING",
                message: "SpecialCharacterNotAllowedRemove",
                defFocusBtnName: "Ok",
              });
            } else {
              let deleteReqPara = {
                _isNewRow: false,
                _isDeleteRow: true,
                BRANCH_CD: rows.BRANCH_CD,
                TRAN_CD: rows.TRAN_CD,
                ACCT_TYPE: rows.ACCT_TYPE,
                ACCT_CD: rows.ACCT_CD,
                TRAN_DT: rows.TRAN_DT,
                ENTERED_DATE: rows.ENTERED_DATE,
                CONFIRMED: rows.CONFIRMED,
                USER_DEF_REMARKS: val ? val : defaultRemarkValue,

                ACTIVITY_TYPE: "STOCK ENTRY SCREEN",
                ENTERED_BY: rows.ENTERED_BY,
                STOCK_VALUE: rows?.STOCK_VALUE,
                ASON_DT: rows.ASON_DT,
              };
              stockDataCRUD.mutate(deleteReqPara);
            }
          }}
          isLoading={stockDataCRUD?.isLoading}
          isEntertoSubmit={true}
          AcceptbuttonLabelText={t("Ok")}
          CanceltbuttonLabelText={t("Cancel")}
          open={isData.isDelete}
          rows={deleteReq}
          defaultValue={defaultRemarkValue}
        />
      )}
    </>
  );
};

export const StockEntry = () => {
  return (
    <ClearCacheProvider>
      <DialogProvider>
        <StockEntryCustom />
      </DialogProvider>
    </ClearCacheProvider>
  );
};
