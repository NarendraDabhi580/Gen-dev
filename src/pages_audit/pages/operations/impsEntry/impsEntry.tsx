import {
  Alert,
  ClearCacheProvider,
  extractMetaData,
  FormWrapper,
  GradientButton,
  MetaDataType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { impsEntryMetadata } from "./impsEntryMetadata";
import { t } from "i18next";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "pages_audit/auth";
import { useContext, useEffect, useRef, useState } from "react";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { impsGridMetadata } from "./impsGridMetadata";
import { getdocCD } from "components/utilFunction/function";
import { useMutation, useQuery } from "react-query";
import * as API from "./api";
import {
  getGridRowData,
  setAgGridRowData,
} from "components/agGridTable/utils/helper";
import i18n from "components/multiLanguage/languagesConfiguration";
import {
  AppBar,
  Dialog,
  LinearProgress,
  Paper,
  Typography,
  Box,
} from "@mui/material";
import { LinearProgressBarSpacer } from "components/common/custom/linerProgressBarSpacer";
import JointDetails from "../DailyTransaction/TRNHeaderTabs/JointDetails";
import PhotoSignWithHistory from "components/common/custom/photoSignWithHistory/photoSignWithHistory";
import Draggable from "react-draggable";
import { format } from "date-fns";
import { enqueueSnackbar } from "notistack";
import { RetrieveData } from "./retrieveData/retrieveData";
import { DayLimit } from "./dayLimit/dayLimit";

export const ImpsEntryCustom = () => {
  const [isData, setIsData] = useState<any>({
    closeAlert: true,
    photoSignJointDtlReq: {},
    uniqNo: 0,
  });
  const [formMode, setFormMode] = useState<any>("new");
  const [retrieveData, setRetrieveData] = useState<any>([]);
  const navigate = useNavigate();
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const gridApiRef = useRef<any>();
  const myRef = useRef<any>();
  const myDataRef = useRef<any>();
  const reqDataRef = useRef<any>();
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

  // After Retrieve data API is calling for details data
  const impsDetails = useQuery<any, any, any>(
    ["getImpsDetails", retrieveData?.[0]?.TRAN_CD],
    () =>
      API.getImpsDetails({
        ENT_COMP_CD: retrieveData?.[0]?.ENTERED_COMP_CD,
        ENT_BRANCH_CD: retrieveData?.[0]?.ENTERED_BRANCH_CD,
        TRAN_CD: retrieveData?.[0]?.TRAN_CD,
      }),
    {
      enabled: !!retrieveData?.[0]?.TRAN_CD,
      onSuccess(data) {
        setIsData((old) => ({
          ...old,
          closeAlert: false,
        }));
        if (Array.isArray(data) && data?.length > 0) {
          let newData = data.map((item) => {
            let {
              OLD_PERDAY_BBPS_LIMIT,
              OLD_PERDAY_IFT_LIMIT,
              OLD_PERDAY_NEFT_LIMIT,
              OLD_PERDAY_OWN_LIMIT,
              OLD_PERDAY_P2A_LIMIT,
              OLD_PERDAY_P2P_LIMIT,
              OLD_PERDAY_PG_AMT,
              OLD_PERDAY_RTGS_LIMIT,
              ...restdata
            } = item;
            return restdata;
          });
          setAgGridRowData(gridApiRef, newData);
          myDataRef.current = newData;
        } else {
          setAgGridRowData(gridApiRef, []);
        }
      },
      onError(err) {
        setAgGridRowData(gridApiRef, []);
        setIsData((old) => ({
          ...old,
          closeAlert: true,
        }));
      },
    }
  );

  let onClickActionEvent = ({ node, colDef }) => {
    if (colDef?.field === "JOINT_DETAILS") {
      formMode !== "view" && navigate("joint-details");
    } else if (colDef?.field === "PHOTO_SIGN") {
      formMode !== "view" && navigate("photo-sign");
    } else if (colDef?.field === "ALLOW_DELETE") {
      setTimeout(() => {
        deleteData({
          flag: "S",
          rowData: [node?.data],
          index: 0,
        });
      }, 3000);
    }
  };

  // API calling on populate button and then set in rowdata
  const populatedata: any = useMutation(
    "getRtgsRetrieveData",
    API.populateData,
    {
      onSuccess: (data) => {
        const rowData = getGridRowData(gridApiRef);

        const populateData = data?.map((item) => ({
          ...item,
          PERDAY_IFT_LIMIT: item.PERDAY_IFT_LIMIT ?? "", // set default
          PERDAY_RTGS_LIMIT: item.PERDAY_RTGS_LIMIT ?? "", // set default
          PERDAY_NEFT_LIMIT: item.PERDAY_NEFT_LIMIT ?? "", // set default
          PERDAY_P2P_LIMIT: item.PERDAY_P2P_LIMIT ?? "", // set default
          PERDAY_P2A_LIMIT: item.PERDAY_P2A_LIMIT ?? "", // set default
          PERDAY_OWN_LIMIT: item.PERDAY_OWN_LIMIT ?? "", // set default
          PERDAY_BBPS_LIMIT: item.PERDAY_BBPS_LIMIT ?? "", // set default
          PERDAY_PG_AMT: item.PERDAY_PG_AMT ?? "", // set default
          IFT: item.IFT ?? false, // set default
          RTGS: item.RTGS ?? false, // set default
          NEFT: item.NEFT ?? false, // set default
          IMPS: item.IMPS ?? false, // set default
          OWN_ACT: item.OWN_ACT ?? false, // set default
          BBPS: item.BBPS ?? false, // set default
          PG_TRN: item.PG_TRN ?? false, // set default
        }));

        if (rowData?.length > 0) {
          function isMatch(item1, item2) {
            return (
              item1.COMP_CD.trim() === item2.COMP_CD.trim() &&
              item1.BRANCH_CD.trim() === item2.BRANCH_CD.trim() &&
              item1.ACCT_TYPE.trim() === item2.ACCT_TYPE.trim() &&
              item1.ACCT_CD.trim() === item2.ACCT_CD.trim()
            );
          }
          let filteredData = populateData.filter((d2Item) => {
            return !rowData.some((d1Item) => isMatch(d1Item, d2Item));
          });
          if (filteredData?.length > 0) {
            messagebox(filteredData);
          }
        } else {
          setAgGridRowData(gridApiRef, populateData);
        }
      },
      onError(err) {
        setIsData((old) => ({
          ...old,
          closeAlert: true,
        }));
      },
    }
  );

  const onSelectionChanged = (params) => {
    const selectedRow = params.api.getSelectedRows()[0];
    if (selectedRow) {
      setIsData((old) => ({
        ...old,
        photoSignJointDtlReq: {
          COMP_CD: selectedRow?.["COMP_CD"],
          BRANCH_CD: selectedRow?.["BRANCH_CD"],
          ACCT_TYPE: selectedRow?.["ACCT_TYPE"],
          ACCT_CD: selectedRow?.["ACCT_CD"],
          SCREEN_REF: docCD,
        },
      }));
    } else {
      setIsData((old) => ({
        ...old,
        photoSignJointDtlReq: {
          COMP_CD: "",
          BRANCH_CD: "",
          ACCT_TYPE: "",
          ACCT_CD: "",
          SCREEN_REF: "",
        },
      }));
    }
  };

  const onRowDataUpdated = (params) => {
    if (params.api.getDisplayedRowCount() > 0) {
      const firstRow = params.api.getDisplayedRowAtIndex(0);

      if (firstRow && !firstRow.isSelected()) {
        firstRow.setSelected(true);
      }
    }
  };

  const agGridProps = {
    id: "impsEntryGrid",
    columnDefs: impsGridMetadata.columns({
      authState,
      docCD,
      onClickActionEvent,
    }),
    onRowDoubleClicked: (params) => {
      if (formMode === "edit") {
        navigate("daylimit-form", { state: params?.node?.data });
      }
    },
    pagination: false,
    paginationAutoPageSize: true,
    rowSelection: "single",
    suppressRowClickSelection: false,
    onRowDataUpdated,
    onSelectionChanged,
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "F9") {
        e.preventDefault();

        if (formMode === "view") return;

        if (
          !isData?.photoSignJointDtlReq?.COMP_CD ||
          !isData?.photoSignJointDtlReq?.BRANCH_CD ||
          !isData?.photoSignJointDtlReq?.ACCT_TYPE ||
          !isData?.photoSignJointDtlReq?.ACCT_CD
        ) {
          MessageBox({
            messageTitle: "ValidationFailed",
            message: "Valid Account Number not found",
          });
        } else {
          navigate("photo-sign");
        }
      }

      if (e.key === "j" && e.ctrlKey) {
        e.preventDefault();

        if (formMode === "view") return;

        if (
          !isData?.photoSignJointDtlReq?.COMP_CD ||
          !isData?.photoSignJointDtlReq?.BRANCH_CD ||
          !isData?.photoSignJointDtlReq?.ACCT_TYPE ||
          !isData?.photoSignJointDtlReq?.ACCT_CD
        ) {
          MessageBox({
            messageTitle: "ValidationFailed",
            message: "Valid Account Number not found",
          });
        } else {
          navigate("joint-details");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isData, formMode]);

  // after retrieve data so API calling for populatedata is automatically, then click on populate button so API is called , then compare both APIs response data and same data is removed using this function.and inside the response any message found so message is appear in messagebox.
  const messagebox = async (filterData) => {
    let insertData: any = [];
    if (filterData?.length) {
      for (let i = 0; i < filterData?.length; i++) {
        if (filterData[i]?.STATUS !== "0") {
          await MessageBox({
            messageTitle: "Alert",
            message: filterData[i]?.MESSAGE,
            defFocusBtnName: "Ok",
            icon: "WARNING",
          });
        } else {
          insertData.push(filterData[i]);
        }
      }
      const rowData = getGridRowData(gridApiRef);
      setAgGridRowData(gridApiRef, [...rowData, ...insertData]);
    }
  };

  // API calling for data insert and update
  const crudIMPS: any = useMutation("crudDataIMPS", API.crudDataIMPS, {
    onSuccess: (data, variables) => {
      setIsData((old) => ({ ...old, closeAlert: false }));
      if (variables?._isNewRow) {
        myRef?.current?.handleFormReset({ preventDefault: () => {} });
        setIsData((old) => ({ ...old, uniqNo: new Date() }));
        setFormMode("new");
        enqueueSnackbar(t("RecordInsertedMsg"), { variant: "success" });
      } else if (
        variables?._isUpdateRow ||
        variables?.DETAILS_DATA?.isUpdatedRow?.length > 0
      ) {
        if (variables?.DETAILS_DATA?.isUpdatedRow?.length > 0) {
          reqDataRef.current?.mutation?.mutate({
            ...reqDataRef.current?.req,
          });
          impsDetails.refetch();
        }
        enqueueSnackbar(t("RecordUpdatedMsg"), { variant: "success" });
      } else if (variables?.FLAG === "A" || variables?.FLAG === "S") {
        if (
          variables?.FLAG === "S" &&
          variables?.DETAILS_DATA?.isDeleteRow?.length > 0
        ) {
          impsDetails.refetch();
        } else if (variables?.FLAG === "A") {
          myRef?.current?.handleFormReset({
            preventDefault: () => {},
          });
          setRetrieveData([]);
          myDataRef.current = "";
          setIsData((old) => ({ ...old, uniqNo: new Date() }));
          setFormMode("new");
        }
        enqueueSnackbar(t("RecordRemovedMsg"), {
          variant: "success",
        });
      }
      CloseMessageBox();
      setAgGridRowData(gridApiRef, []);
    },
    onError() {
      setIsData((old) => ({
        ...old,
        closeAlert: true,
      }));
      CloseMessageBox();
    },
  });

  const onSubmitHandler = async (data: any, displayData, endSubmit) => {
    let messagebox = async (apiReq) => {
      let buttonName = await MessageBox({
        messageTitle: rowData?.length ? "confirmation" : "Alert",
        message: rowData?.length
          ? "AreYouSureToProcced"
          : "Atleastonerowmustbeindetail",
        defFocusBtnName: rowData?.length ? "Yes" : "Ok",
        buttonNames: rowData?.length ? ["Yes", "No"] : ["Ok"],
        loadingBtnName: ["Yes"],
        icon: rowData?.length ? "CONFIRM" : "WARNING",
      });
      if (buttonName === "Yes") {
        crudIMPS.mutate(apiReq);
      }
    };
    const rowData = getGridRowData(gridApiRef);
    if (rowData?.length) {
      let retrieveFormData = retrieveData?.[0] ?? {};
      let retrieveRowData;

      const formatRowData = (item) => {
        Object.keys(item).forEach((key) => {
          if (typeof item[key] === "boolean") {
            item[key] = item[key] ? "Y" : "N";
          } else if (typeof item[key] === "object" && item[key] !== null) {
            Object.keys(item[key]).forEach((nestedKey) => {
              if (typeof item[key][nestedKey] === "boolean") {
                item[key][nestedKey] = item[key][nestedKey] ? "Y" : "N";
              }
            });
            return item;
          }
        });
        return item;
      };

      if (Array.isArray(rowData) && rowData?.length > 0) {
        rowData?.map(formatRowData);
        formatRowData(data);
      }
      if (Array.isArray(myDataRef.current) && myDataRef.current?.length > 0) {
        retrieveRowData = myDataRef.current?.map(formatRowData);
        retrieveFormData = formatRowData(retrieveFormData);
      }

      let upd =
        formMode !== "new" &&
        utilFunction?.transformDetailsData(data, retrieveFormData);

      let oldData = formMode === "new" ? [] : retrieveRowData;
      let newdata = rowData?.map(({ errors, ...rest }) => rest) ?? [];
      let detailsData = utilFunction.transformDetailDataForDML(
        oldData ?? [],
        newdata ?? [],
        ["SR_CD"]
      );

      let apiReq = {
        ...data,
        DEACTIVE_DT: data?.DEACTIVE_DT
          ? format(new Date(data?.DEACTIVE_DT), "dd/MMM/yyyy")
          : "",
        ...upd,
        DETAILS_DATA: detailsData,
        _isNewRow: formMode === "new" ? true : false,
        _isUpdateRow: formMode === "edit" ? true : false,
      };

      messagebox(apiReq);
    } else {
      messagebox(null);
    }
    // @ts-ignore
    endSubmit(true);
  };

  const updateFnWrapper =
    (update) =>
    async ({ validateReqdata }) => {
      return update({
        ...validateReqdata,
      });
    };

  const validateDelete: any = useMutation(
    "validateDeleteData",
    updateFnWrapper(API.validateDeleteData),
    {
      onSuccess: (data, variables: any) => {
        setIsData((old) => ({ ...old, closeAlert: false }));
        if (data?.[0]?.O_STATUS !== "0") {
          MessageBox({
            messageTitle: data?.[0]?.O_MSG_TITLE
              ? data?.[0]?.O_MSG_TITLE
              : data?.[0]?.O_STATUS === "999"
              ? "ValidationFailed"
              : data?.[0]?.O_STATUS === "99"
              ? "confirmation"
              : "ALert",
            message: data?.[0]?.O_MESSAGE,
            icon:
              data?.[0]?.O_STATUS === "999"
                ? "ERROR"
                : data?.[0]?.O_STATUS === "99"
                ? "CONFIRM"
                : "WARNING",
            defFocusBtnName: "Ok",
          });
        } else {
          const apiCall = async () => {
            let apiReq = {
              _isNewRow: false,
              _isDeleteRow:
                variables?.validateReqdata?.FLAG === "S" ? false : true,
              _isUpdateRow: false,
              FLAG: variables?.validateReqdata?.FLAG,
              ENTERED_COMP_CD: retrieveData?.[0]?.ENTERED_COMP_CD,
              ENTERED_BRANCH_CD: retrieveData?.[0]?.ENTERED_BRANCH_CD,
              TRAN_CD: retrieveData?.[0]?.TRAN_CD,
              DETAILS_DATA: {
                isNewRow: [],
                isDeleteRow: variables?.deleteReqdata,
                isUpdatedRow: [],
              },
            };
            let buttonName = await MessageBox({
              messageTitle: "confirmation",
              message: "AreYouSureToProcced",
              defFocusBtnName: "Yes",
              buttonNames: ["Yes", "No"],
              loadingBtnName: ["Yes"],
              icon: "CONFIRM",
            });

            if (buttonName === "Yes") {
              crudIMPS.mutate(apiReq);
            }
          };
          if (variables?.validateReqdata?.FLAG === "S") {
            apiCall();
          } else {
            const rowData = getGridRowData(gridApiRef);
            // prefer index passed via mutate variables to avoid relying on async state update
            const idx =
              typeof variables?.index !== "undefined" ? variables.index : 0;
            if (rowData?.length !== idx + 1) {
              deleteData({ flag: "A", rowData, index: idx + 1 });
            } else {
              apiCall();
            }
          }
        }
      },
      onError(err) {
        setIsData((old) => ({
          ...old,
          closeAlert: true,
        }));
      },
    }
  );

  //common API request for validate data before delete data
  const deleteData: any = async ({ flag, rowData, index }: any) => {
    let apiReq = {
      A_LOGIN_COMP: authState?.companyID,
      A_LOGIN_BRANCH: authState?.user?.branchCode,
      WORKING_DATE: authState?.workingDate,
      USERNAME: authState?.user?.id,
      USERROLE: authState?.role,
      A_ENTERED_BY: rowData?.ENTERED_BY ?? "",
      A_CONFIRMED: rowData?.CONFIRMED ?? "",
      A_BRANCH_CD: rowData?.[index]?.BRANCH_CD ?? "",
      A_ACCT_TYPE: rowData?.[index]?.ACCT_TYPE ?? "",
      A_ACCT_CD: rowData?.[index]?.ACCT_CD ?? "",
      A_REG_DT: rowData?.[index]?.REG_DT
        ? format(new Date(rowData?.[index]?.REG_DT), "dd/MMM/yyyy")
        : "",
      FLAG: flag,
    };
    validateDelete.mutate({
      validateReqdata: apiReq,
      deleteReqdata:
        flag === "S"
          ? [
              {
                ENTERED_COMP_CD: rowData?.[index]?.ENTERED_COMP_CD,
                ENTERED_BRANCH_CD: rowData?.[index]?.ENTERED_BRANCH_CD,
                TRAN_CD: rowData?.[index]?.TRAN_CD,
                SR_CD: rowData?.[index]?.SR_CD,
              },
            ]
          : rowData,
      index,
    });
  };
  const scopeId = "impsEntryScope";
  const scopeProps = scopeId ? { "data-scope-id": scopeId } : {};

  return (
    <>
      {validateDelete?.isLoading ? (
        <LinearProgress color="inherit" />
      ) : (populatedata?.isError && isData.closeAlert) ||
        (validateDelete?.isError && isData.closeAlert) ||
        (impsDetails?.isError && isData.closeAlert) ||
        (crudIMPS?.isError && isData.closeAlert) ? (
        <AppBar position="relative" color="primary">
          <Alert
            severity="error"
            errorMsg={
              populatedata?.error?.error_msg ??
              validateDelete?.error?.error_msg ??
              crudIMPS?.error?.error_msg ??
              impsDetails?.error?.error_msg ??
              "Unknown Error"
            }
            errorDetail={
              populatedata?.error?.error_detail ??
              validateDelete?.error?.error_detail ??
              crudIMPS?.error?.error_detail ??
              impsDetails?.error?.error_detail ??
              ""
            }
            color="error"
          />
        </AppBar>
      ) : (
        <LinearProgressBarSpacer />
      )}
      <div
        onKeyDown={(e) => utilFunction.handleEnterToFocus(e, scopeId)}
        {...scopeProps}
      >
        <FormWrapper
          key={"impsDetails" + isData?.uniqNo + formMode}
          metaData={
            extractMetaData(impsEntryMetadata, formMode) as MetaDataType
          }
          initialValues={formMode === "new" ? {} : retrieveData?.[0] ?? {}}
          subHeaderLabel={utilFunction.getDynamicLabel(
            useLocation().pathname,
            authState?.menulistdata,
            true
          )}
          displayMode={formMode}
          onSubmitHandler={onSubmitHandler}
          focusScopeId="impsEntryScope"
          formState={{
            docCD,
            MessageBox,
            gridApiRef,
            formMode,
            setIsData,
            myRef,
          }}
          onFormButtonClickHandel={(id, dependent) => {
            if (
              (dependent?.CUSTOMER_ID?.value &&
                formMode !== "view" &&
                dependent?.CUSTOMER_ID?.value ===
                  dependent?.COPY_CUSTOMER_ID?.value) ||
              (dependent?.RETRIEVE_DATA?.value === "Y" && formMode !== "view")
            ) {
              populatedata.mutate({
                COMP_CD: authState?.companyID,
                CUSTOMER_ID: dependent?.CUSTOMER_ID?.value,
                A_LANG: i18n.resolvedLanguage,
                WORKING_DATE: authState?.workingDate,
              });
            }
          }}
          ref={myRef}
          formStyle={{}}
        >
          {({ isSubmitting, handleSubmit }) => {
            return (
              <>
                {retrieveData?.length > 0 && (
                  <>
                    <Box
                      fontWeight={450}
                      color={"var(--theme-color2)"}
                      paddingRight={"25px"}
                      display={"flex"}
                      gap={"2rem"}
                    >
                      <Typography fontWeight={450}>
                        {`${t("LastEnteredBy")} : ${
                          retrieveData?.[0]?.LAST_ENTERED_BY ?? ""
                        }`}
                      </Typography>
                      <Typography fontWeight={450}>
                        {retrieveData?.[0]?.CONFIRMED_DISP ?? ""}
                      </Typography>
                    </Box>
                    <GradientButton
                      onClick={() =>
                        setFormMode(formMode === "edit" ? "view" : "edit")
                      }
                      color={"primary"}
                      disabled={
                        populatedata?.isLoading || validateDelete?.isLoading
                      }
                    >
                      {formMode === "edit" ? t("View") : t("Edit")}
                    </GradientButton>
                    <GradientButton
                      onClick={() => {
                        setFormMode("new");
                        setRetrieveData([]);
                        setAgGridRowData(gridApiRef, []);
                      }}
                      disabled={
                        populatedata?.isLoading || validateDelete?.isLoading
                      }
                      color={"primary"}
                    >
                      {t("New")}
                    </GradientButton>
                    <GradientButton
                      onClick={() => {
                        const rowData = getGridRowData(gridApiRef);
                        deleteData({
                          flag: "A",
                          rowData: rowData,
                          index: 0,
                        });
                      }}
                      disabled={
                        populatedata?.isLoading || validateDelete?.isLoading
                      }
                      color={"primary"}
                    >
                      {t("Delete")}
                    </GradientButton>
                  </>
                )}
                <GradientButton
                  onClick={() => navigate("retrieve-form")}
                  color={"primary"}
                  disabled={
                    populatedata?.isLoading
                    //  || validateDelete?.isLoading
                  }
                  shortcut="alt"
                  eventKey="r"
                >
                  {t("Retrieve")}
                </GradientButton>
                <GradientButton
                  color={"primary"}
                  disabled={
                    populatedata?.isLoading ||
                    // validateDelete?.isLoading ||
                    formMode === "view"
                  }
                  onClick={(event) => handleSubmit(event, "BUTTON_CLICK")}
                  shortcut="alt"
                  eventKey="s"
                >
                  {t("Save")}
                </GradientButton>
              </>
            );
          }}
        </FormWrapper>
      </div>
      <Box sx={{ position: "relative", padding: "10px" }}>
        <AgGridTableWrapper
          agGridProps={agGridProps}
          gridConfig={impsGridMetadata.GridMetaDataType}
          getGridApi={gridApiRef}
          gridContext={{
            mode: formMode,
            authState,
            docCD,
            acctDtlReqPara: {
              FROM_ACCT_CD: {
                ACCT_TYPE: "FROM_ACCT_TYPE",
                BRANCH_CD: authState?.user?.branchCode ?? "",
                SCREEN_REF: docCD ?? "",
              },
            },
          }}
          defaultView={formMode}
          footerNote={
            getGridRowData(gridApiRef)?.length > 0 && formMode !== "view"
              ? t("impsFooterNote", {
                  Note: formMode === "edit" ? t("impsFooterNote2") : "",
                })
              : ""
          }
          paginationText={t("TotalNoOfRegisterAccount")}
          hideHeader
          loading={
            populatedata?.isLoading ||
            impsDetails?.isLoading ||
            impsDetails?.isFetching
          }
          hiddenColumns={formMode === "new" ? ["ALLOW_DELETE"] : []}
          height={"calc(100vh - 360px)"}
          isNewButtonVisible={formMode !== "view"}
        />
      </Box>
      <Routes>
        <Route
          path="retrieve-form/*"
          element={
            <RetrieveData
              navigate={navigate}
              setFormMode={setFormMode}
              setRetrieveData={setRetrieveData}
              setIsData={setIsData}
              reqDataRef={reqDataRef}
            />
          }
        />
        <Route
          path="daylimit-form/*"
          element={<DayLimit navigate={navigate} />}
        />
        <Route
          path="photo-sign/*"
          element={
            <PhotoSignWithHistory
              data={isData?.photoSignJointDtlReq ?? {}}
              onClose={() => navigate(".")}
              screenRef={docCD}
            />
          }
        />
        <Route
          path="joint-details/*"
          element={
            <Dialog
              open={true}
              fullWidth={true}
              PaperProps={{
                style: {
                  maxWidth: "1230px",
                  padding: "5px",
                },
              }}
              PaperComponent={(props) => (
                <Draggable
                  handle="#draggable-dialog-title"
                  cancel={'[class*="MuiDialogContent-root"]'}
                >
                  <Paper {...props} />
                </Draggable>
              )}
            >
              <div id="draggable-dialog-title">
                <JointDetails
                  reqData={{
                    ...isData?.photoSignJointDtlReq,
                    BTN_FLAG: "Y",
                    custHeader: true,
                  }}
                  closeDialog={() => navigate(-1)}
                />
              </div>
            </Dialog>
          }
        />
      </Routes>
    </>
  );
};

export const ImpsEntry = () => {
  return (
    <ClearCacheProvider>
      <ImpsEntryCustom />
    </ClearCacheProvider>
  );
};
