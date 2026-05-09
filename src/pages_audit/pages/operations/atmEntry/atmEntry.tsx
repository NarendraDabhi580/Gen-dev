import {
  Alert,
  ClearCacheProvider,
  extractMetaData,
  FormWrapper,
  GradientButton,
  LoaderPaperComponent,
  MetaDataType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";

import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import { AppBar, LinearProgress, Box, Dialog, Paper } from "@mui/material";
import { t } from "i18next";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "pages_audit/auth";
import { useContext, useEffect, useRef, useState } from "react";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { getdocCD } from "components/utilFunction/function";
import { useMutation, useQuery } from "react-query";
import { LinearProgressBarSpacer } from "components/common/custom/linerProgressBarSpacer";
import JointDetails from "../DailyTransaction/TRNHeaderTabs/JointDetails";
import PhotoSignWithHistory from "components/common/custom/photoSignWithHistory/photoSignWithHistory";
import { format } from "date-fns";
import { enqueueSnackbar } from "notistack";
import { AtmEntryMetaData } from "./metaData/atmEntryMetadata";
import { atmEntryGridMetadata } from "./metaData/atmGridMetadata";
import { CardPrinting } from "./cardPrinting";
import {
  crudData,
  getATMcardDetails,
  getParameter,
  validateInsertData,
} from "./api";
import { atmentrymetadata } from "./metaData/atmEntryMetadata2";
import {
  getGridRowData,
  setAgGridRowData,
  validateGridAndGetData,
} from "components/agGridTable/utils/helper";
import { RetrieveData } from "./retrieveData/retrieveData";
import Draggable from "react-draggable";
import { RetrieveFromCust } from "./retrieveFromCust/retrieveFromCust";

export const AtmEntryCustom = ({ parameter }) => {
  const [isData, setIsData] = useState<any>({
    cardData: {},
    isVisible: false,
    isOpenCard: false,
    isSignOpen: false,
    closeAlert: true,
    uniqueNo: 0,
    formRefresh: 0,
    disableButton: false,
  });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [formMode, setFormMode] = useState<any>("new");
  const [retrieveData, setRetrieveData] = useState<any>([]);
  const myRef = useRef<any>();
  const gridApiRef = useRef<any>();
  const retrieveFromCust = useRef<any>({});
  const navigate = useNavigate();
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  let finalMetadata =
    parameter?.PARA_602 === "Y"
      ? AtmEntryMetaData
      : parameter?.PARA_602 === "N"
      ? atmentrymetadata
      : {};

  // After Retrieve data API is calling for details data
  const cardDetails: any = useMutation(
    "getATMcardDetails",
    () =>
      getATMcardDetails({
        A_COMP_CD: retrieveData?.[currentIndex]?.ENTERED_COMP_CD,
        A_BRANCH_CD: retrieveData?.[currentIndex]?.ENTERED_BRANCH_CD,
        A_TRAN_CD: retrieveData?.[currentIndex]?.TRAN_CD,
        PARA_604: parameter?.PARA_604,
        PARA_601: parameter?.PARA_601,
      }),
    {
      onSuccess(data) {
        setIsData((old) => ({
          ...old,
          closeAlert: false,
        }));
      },
    }
  );

  useEffect(() => {
    if (retrieveData?.length) {
      setIsData((old) => ({
        ...old,
        cardData: retrieveData?.[currentIndex],
      }));
      cardDetails.mutate();
    }
  }, [retrieveData, currentIndex]);

  const changeIndex = (direction) => {
    setCurrentIndex((prevIndex) => {
      if (direction === "next") {
        return prevIndex === retrieveData?.length - 1 ? 0 : prevIndex + 1;
      } else {
        return prevIndex === 0 ? retrieveData?.length - 1 : prevIndex - 1;
      }
    });
  };

  const onSubmitHandler = async (data: any, displayData, endSubmit) => {
    const rowData = validateGridAndGetData(gridApiRef);
    if (!rowData?.isError) {
      if (parameter?.PARA_602 === "N") {
        if (
          (data?.SB_BRANCH_CD && data?.SB_ACCT_TYPE && data?.SB_ACCT_CD) ||
          (data?.CA_BRANCH_CD && data?.CA_ACCT_TYPE && data?.CA_ACCT_CD) ||
          (data?.CC_BRANCH_CD && data?.CC_ACCT_TYPE && data?.CC_ACCT_CD)
        ) {
          if (!rowData?.rowData?.length) {
            MessageBox({
              messageTitle: "Alert",
              message: "Atleastonerowmustbeindetail",
              icon: "WARNING",
              defFocusBtnName: "Ok",
            });
          } else {
            insertData(data, rowData?.rowData);
          }
        } else {
          MessageBox({
            messageTitle: "ValidationFailed",
            message: "PleaseenteratleastonAccountNumber",
            icon: "ERROR",
            defFocusBtnName: "Ok",
          });
          //@ts-ignore
          endSubmit(true);
        }
      } else {
        if (!rowData?.rowData?.length) {
          MessageBox({
            messageTitle: "Alert",
            message: "Atleastonerowmustbeindetail",
            icon: "WARNING",
            defFocusBtnName: "Ok",
          });
        } else {
          insertData(data, rowData?.rowData);
        }
      }
    }

    // @ts-ignore
    endSubmit(true);
  };

  const handleAddNewRow = () => {
    let resultDate = new Date(authState?.workingDate);
    resultDate.setDate(resultDate.getDate() + Number(parameter?.PARA_200));

    gridApiRef.current?.applyTransaction?.({
      add: [
        {
          CUSTOMER_ID: "",
          CARD_TYPE: "",
          CITIZEN_ID: "",
          REASON: "",
          REMARKS: "",
          // CARD_NO: "",
          // M_CARD_NO: "",
          // CARD_NO_DISABLE: "",
          // CARD_NO_VISIBLE: "",
          // CITIZEN_ID_DISABLE: "",
          // CITIZEN_ID_VISIBLE: "",
          // DEACTIVE_DT_DISABLE: "",
          // DEACTIVE_DT_VISIBLE: "",
          // EDIT_FLAG: "",
          // ISSUE_DT_VISIBLE: "",
          // EXPIRY_DT_DISABLE: "",
          // EXPIRY_DT_VISIBLE: "",
          // M_CARD_NO_DISABLE: "",
          // M_CARD_NO_VISIBLE: "",
          // REMARKS_DISABLE: "",
          // REMARKS_VISIBLE: "",
          // STATUS_EDIT_FLAG: "",
          // TRAN_CD: "",
          // SR_CD: "",
          _isNewRow: true,
          STATUS: "P",
          CARD_ISSUE_TYPE: "A",
          // OLD_STATUS: "P",
          ISSUE_DT: authState?.workingDate,
          EXPIRE_DT: format(
            utilFunction.getParsedDate(resultDate),
            "dd/MMM/yyyy"
          ),
          REQ_DT: authState?.workingDate,
          CONFIRMED:
            formMode === "new"
              ? isData?.cardData?.CONFIRMED
              : retrieveData?.[currentIndex]?.CONFIRMED,
          ENTERED_BRANCH_CD:
            formMode === "new"
              ? authState.user.branchCode
              : retrieveData?.[currentIndex]?.ENTERED_BRANCH_CD,
          ENTERED_COMP_CD:
            formMode === "new"
              ? authState.companyID
              : retrieveData?.[currentIndex]?.ENTERED_COMP_CD,
          LAST_MODIFIED_DATE: retrieveData?.[currentIndex]?.LAST_MODIFIED_DATE
            ? format(
                utilFunction.getParsedDate(
                  retrieveData?.[currentIndex]?.LAST_MODIFIED_DATE
                ),
                "dd/MMM/yyyy"
              )
            : "",
          ENTERED_DATE: retrieveData?.[currentIndex]?.ENTERED_DATE
            ? format(
                utilFunction.getParsedDate(
                  retrieveData?.[currentIndex]?.ENTERED_DATE
                ),
                "dd/MMM/yyyy"
              )
            : "",
        },
      ],
    });
  };

  const validateInsert: any = useMutation(
    "validateInsertData",
    validateInsertData,
    {
      onError() {
        setIsData((old) => ({ ...old, closeAlert: true }));
      },
    }
  );

  const crudAtmData: any = useMutation("crudData", crudData, {
    onSuccess(data, variables) {
      if (variables?._isNewRow) {
        setIsData((old) => ({
          ...old,
          isVisible: false,
          formRefresh: Date.now(),
        }));
        setAgGridRowData(gridApiRef, []);
        myRef?.current?.handleFormReset({ preventDefault: () => {} });
        enqueueSnackbar(t("RecordInsertedMsg"), { variant: "success" });
      } else if (variables?.DETAILS_DATA?.isNewRow?.length) {
        cardDetails.mutate();
        enqueueSnackbar(t("RecordInsertedMsg"), { variant: "success" });
      } else if (
        variables?._isUpdateRow ||
        variables?.DETAILS_DATA?.isUpdatedRow?.length
      ) {
        cardDetails.reset();
        setFormMode("new");
        setRetrieveData([]);
        setCurrentIndex(0);
        setIsData((old) => ({
          ...old,
          isVisible: false,
          formRefresh: Date.now(),
        }));
        setAgGridRowData(gridApiRef, []);
        myRef?.current?.handleFormReset({ preventDefault: () => {} });
        enqueueSnackbar(t("RecordUpdatedMsg"), { variant: "success" });
      }
      CloseMessageBox();
    },
    onError(error) {
      CloseMessageBox();
      setIsData((old) => ({ ...old, closeAlert: true }));
    },
  });

  const deleteData: any = async ({ removeFlag, rowData }) => {
    const formdata = await myRef?.current?.getFieldData();
    const rowsData = getGridRowData(gridApiRef);

    let buttonName = await MessageBox({
      messageTitle: "confirmation",
      message: "AreYouSureToProceed",
      buttonNames: ["Yes", "No"],
      loadingBtnName: ["Yes"],
      icon: "CONFIRM",
    });

    if (buttonName === "Yes") {
      let apiReq = {
        _isNewRow: false,
        _isDeleteRow: removeFlag === "S" ? false : true,
        _isUpdateRow: false,
        ENTERED_BRANCH_CD: formdata?.ENTERED_BRANCH_CD,
        ENTERED_COMP_CD: formdata?.ENTERED_COMP_CD,
        TRAN_CD: formdata?.TRAN_CD,
        CONFIRMED: formdata?.CONFIRMED,
        DETAILS_DATA: {
          isNewRow: [],
          isDeleteRow:
            removeFlag === "S"
              ? [rowData]
              : removeFlag === "A"
              ? rowsData ?? []
              : [],
          isUpdatedRow: [],
        },
      };
      crudAtmData.mutate(apiReq, {
        onSuccess(data, variables) {
          CloseMessageBox();

          if (variables?._isDeleteRow) {
            cardDetails.reset();
            setFormMode("new");
            setRetrieveData([]);
            setCurrentIndex(0);
            setAgGridRowData(gridApiRef, []);
            setIsData((old) => ({ ...old, formRefresh: Date.now() }));
            myRef?.current?.handleFormReset({ preventDefault: () => {} });
            enqueueSnackbar(t("RecordRemovedMsg"), { variant: "success" });
          } else if (variables?.DETAILS_DATA?.isDeleteRow?.length) {
            enqueueSnackbar(t("RecordRemovedMsg"), { variant: "success" });
            cardDetails.mutate();
          }
        },
      });
    }
  };

  const insertData = (data, rowData) => {
    let updatedGridData =
      rowData?.length > 0
        ? rowData.map((item) => {
            const {
              DISPLAY_STATUS_CD,
              DISPLAY_CARD_TYPE,
              DISPLAY_CARD_ISSUE_TYPE,
              validated,
              errors,
              ...rest
            } = item;

            return {
              ...rest,
              CARD_NO: rest?.CARD_NO ? rest.CARD_NO.replace(/\s+/g, "") : "",
              M_CARD_NO: rest?.M_CARD_NO
                ? rest.M_CARD_NO.replace(/\s+/g, "")
                : "",
              REQ_DT: rest?.REQ_DT
                ? format(utilFunction.getParsedDate(rest.REQ_DT), "dd/MMM/yyyy")
                : "",
              ISSUE_DT: rest?.ISSUE_DT
                ? format(
                    utilFunction.getParsedDate(rest.ISSUE_DT),
                    "dd/MMM/yyyy"
                  )
                : "",
              EXPIRE_DT: rest?.EXPIRE_DT
                ? format(
                    utilFunction.getParsedDate(rest.EXPIRE_DT),
                    "dd/MMM/yyyy"
                  )
                : "",
              DEACTIVE_DT: rest?.DEACTIVE_DT
                ? format(
                    utilFunction.getParsedDate(rest.DEACTIVE_DT),
                    "dd/MMM/yyyy"
                  )
                : "",
            };
          })
        : [];

    let retrieveGridData =
      cardDetails?.data?.length > 0
        ? cardDetails?.data.map((item) => {
            return {
              ...item,
              CARD_NO: item?.CARD_NO ? item?.CARD_NO.replace(/\s+/g, "") : "",
              M_CARD_NO: item?.M_CARD_NO
                ? item?.M_CARD_NO.replace(/\s+/g, "")
                : "",
              REQ_DT: item?.REQ_DT
                ? format(
                    utilFunction.getParsedDate(item?.REQ_DT),
                    "dd/MMM/yyyy"
                  )
                : "",
              ISSUE_DT: item?.ISSUE_DT
                ? format(
                    utilFunction.getParsedDate(item?.ISSUE_DT),
                    "dd/MMM/yyyy"
                  )
                : "",
              EXPIRE_DT: item?.EXPIRE_DT
                ? format(
                    utilFunction.getParsedDate(item?.EXPIRE_DT),
                    "dd/MMM/yyyy"
                  )
                : "",
              DEACTIVE_DT: item?.DEACTIVE_DT
                ? format(
                    utilFunction.getParsedDate(item?.DEACTIVE_DT),
                    "dd/MMM/yyyy"
                  )
                : "",
            };
          })
        : [];

    let validateReq = {
      CUSTOMER_ID: data?.CUSTOMER_ID,
      ACCT_NM: data?.ACCT_NM,
      ACCT_CD: data?.ACCT_CD,
      SB_ACCT_CD: data?.SB_ACCT_CD ?? "",
      CA_ACCT_CD: data?.CA_ACCT_CD ?? "",
      CC_ACCT_CD: data?.CC_ACCT_CD ?? "",
      PARA_601: parameter?.PARA_601,
      PARA_602: parameter?.PARA_602,
      PARA_604: parameter?.PARA_604,
      PARA_100: parameter?.PARA_100,
      PARA_336: parameter?.PARA_336,
      ENTRY_FLAG: retrieveData?.length ? "M" : "F",
      SCREEN_REF: docCD,
      DTL_DATA: updatedGridData,
    };

    let upd =
      formMode !== "new"
        ? utilFunction?.transformDetailsData(data, retrieveData?.[currentIndex])
        : {};

    const updPara: any = utilFunction.transformDetailDataForDML(
      retrieveGridData ?? [],
      updatedGridData ?? [],
      ["TRAN_CD", "SR_CD"]
    );

    const { ENTERED_COMP_CD, ENTERED_BRANCH_CD, TRAN_CD, ...restData } = data;
    let updateData = formMode === "new" ? restData : data;

    let insertdata = {
      ...updateData,
      ...upd,
      DETAILS_DATA: updPara,
      _isNewRow: formMode === "new" ? true : false,
      _isDeleteRow: false,
      _isUpdateRow: formMode !== "new" ? true : false,
      LAST_ENT_BRANCH_CD: authState?.user?.branchCode,
      SMS_ALERT: data?.SMS_ALERT === true ? "Y" : "N",
    };
    validateInsert.mutate(validateReq, {
      onSuccess: async (data) => {
        setIsData((old) => ({ ...old, closeAlert: false }));
        if (data?.length) {
          for (let i = 0; i < data?.length; i++) {
            if (data[i]?.O_STATUS !== "0") {
              let btnName = await MessageBox({
                messageTitle: data[i]?.O_MSG_TITLE
                  ? data[i]?.O_MSG_TITLE
                  : data[i]?.O_STATUS === "999"
                  ? "ValidationFailed"
                  : data[i]?.O_STATUS === "99"
                  ? "confirmation"
                  : "ALert",
                message: data[i]?.O_MESSAGE,
                buttonNames:
                  data[i]?.O_STATUS === "99" ? ["Yes", "No"] : ["Ok"],
                icon:
                  data[i]?.O_STATUS === "999"
                    ? "ERROR"
                    : data[i]?.O_STATUS === "99"
                    ? "CONFIRM"
                    : "WARNING",
              });
              if (btnName === "No" || data[i]?.O_STATUS === "999") {
                return;
              }
            } else {
              let btnName = await MessageBox({
                messageTitle: "confirmation",
                message: "AreYouSureToProcced",
                buttonNames: ["Yes", "No"],
                icon: "CONFIRM",
                defFocusBtnName: "Yes",
                loadingBtnName: ["Yes"],
              });

              if (btnName === "Yes") {
                CloseMessageBox();
                crudAtmData.mutate(insertdata);
              }
            }
          }
        }
      },
    });
  };

  const agGridProps = {
    id: "atmEntryGrid",
    columnDefs: atmEntryGridMetadata.columns({
      authState,
      docCD,
      parameter,
      formMode,
      retrieveData: retrieveData?.[currentIndex],
      deleteData,
      retrieveDtlData: cardDetails?.data,
      setIsData,
    }),
    rowData: cardDetails?.data,
  };

  useEffect(() => {
    const handleKeyDown = async (event) => {
      if (
        event.key === "F9" &&
        event?.target?.name?.split("/")[1] !== "ACCT_CD"
      ) {
        const formdata = await myRef?.current?.getFieldData();
        if (formdata?.BRANCH_CD && formdata?.ACCT_TYPE && formdata?.ACCT_CD) {
          navigate("photo-sign");
        }
      }

      if (event.key === "F7" && event.ctrlKey && formMode === "new") {
        navigate("retrieve-from-cust");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [formMode]);

  const shouldShowError =
    (validateInsert?.isError && isData.closeAlert) ||
    (crudAtmData?.isError && isData.closeAlert) ||
    (cardDetails?.isError && isData.closeAlert);

  const renderProgressBar = () => {
    if (validateInsert?.isLoading) {
      return <LinearProgress color="inherit" />;
    }
    if (shouldShowError) {
      return (
        <AppBar position="relative" color="primary">
          <Alert
            severity="error"
            errorMsg={
              validateInsert?.error?.error_msg ??
              crudAtmData?.error?.error_msg ??
              cardDetails?.error?.error_msg ??
              "Unknown Error"
            }
            errorDetail={
              validateInsert?.error?.error_detail ??
              crudAtmData?.error?.error_detail ??
              cardDetails?.error?.error_detail ??
              ""
            }
            color="error"
          />
        </AppBar>
      );
    }
    return <LinearProgressBarSpacer />;
  };

  return (
    <>
      {renderProgressBar()}
      <FormWrapper
        key={"atmEntry" + isData?.formRefresh + formMode + currentIndex}
        metaData={extractMetaData(finalMetadata, formMode) as MetaDataType}
        initialValues={{
          ...retrieveFromCust.current,
          ...retrieveData?.[currentIndex],
          TOTAL:
            retrieveData?.length &&
            `\u00A0 ${currentIndex + 1} of ${retrieveData?.length}`,
        }}
        subHeaderLabel={utilFunction.getDynamicLabel(
          useLocation().pathname,
          authState?.menulistdata,
          true
        )}
        displayMode={formMode}
        onSubmitHandler={onSubmitHandler}
        formState={{
          MessageBox,
          docCD,
          parameter: {
            ...parameter,
            FORM_MODE: formMode,
            USER_ROLE: authState?.role,
          },
          acctDtlReqPara: {
            ACCT_CD: {
              ACCT_TYPE: "ACCT_TYPE",
              BRANCH_CD: "BRANCH_CD",
              SCREEN_REF: docCD ?? "",
            },
            SB_ACCT_CD: {
              ACCT_TYPE: "SB_ACCT_TYPE",
              BRANCH_CD: "SB_BRANCH_CD",
              SCREEN_REF: docCD ?? "",
            },
            CA_ACCT_CD: {
              ACCT_TYPE: "CA_ACCT_TYPE",
              BRANCH_CD: "CA_BRANCH_CD",
              SCREEN_REF: docCD ?? "",
            },
            CC_ACCT_CD: {
              ACCT_TYPE: "CC_ACCT_TYPE",
              BRANCH_CD: "CC_BRANCH_CD",
              SCREEN_REF: docCD ?? "",
            },
          },
        }}
        setDataOnFieldChange={(action, payload) => {
          if (action === "RES_DATA") {
            setIsData((old) => ({
              ...old,
              cardData: payload?.validateData,
              isVisible: payload?.isVisible,
            }));
          }
          if (action === "IS_VISIBLE") {
            setIsData((old) => ({
              ...old,
              isVisible: payload?.isVisible,
            }));
          }
        }}
        onFormButtonClickHandel={() => {
          if (!isData?.isOpenCard) {
            setIsData((old) => ({ ...old, isOpenCard: true }));
          }
        }}
        ref={myRef}
        formStyle={{}}
      >
        {({ isSubmitting, handleSubmit }) => {
          return (
            <>
              <GradientButton
                sx={{
                  display:
                    formMode === "view" && retrieveData?.length > 0
                      ? "inline-flex"
                      : "none",
                }}
                startIcon={<ArrowBackIosNewIcon />}
                disabled={
                  1 === currentIndex + 1 ||
                  cardDetails?.isLoading ||
                  cardDetails?.isFetching ||
                  validateInsert?.isLoading
                }
                onClick={() => changeIndex("previous")}
                color={"primary"}
              >
                {t("Prev")}
              </GradientButton>
              <GradientButton
                sx={{
                  display:
                    formMode === "view" && retrieveData?.length > 0
                      ? "inline-flex"
                      : "none",
                }}
                endIcon={<ArrowForwardIosIcon />}
                disabled={
                  currentIndex + 1 === retrieveData?.length ||
                  cardDetails?.isLoading ||
                  cardDetails?.isFetching ||
                  validateInsert?.isLoading
                }
                onClick={() => changeIndex("next")}
                color={"primary"}
              >
                {t("Next")}
              </GradientButton>
              <GradientButton
                sx={{
                  display: retrieveData.length > 0 ? "inline-flex" : "none",
                }}
                onClick={() =>
                  setFormMode(formMode === "edit" ? "view" : "edit")
                }
                disabled={validateInsert?.isLoading}
                color={"primary"}
              >
                {formMode === "edit" ? t("View") : t("Edit")}
              </GradientButton>
              <GradientButton
                sx={{
                  display: retrieveData.length > 0 ? "inline-flex" : "none",
                }}
                onClick={() => {
                  setFormMode("new");
                  setRetrieveData([]);
                  setCurrentIndex(0);
                  myRef?.current?.handleFormReset({ preventDefault: () => {} });
                  setAgGridRowData(gridApiRef, []);
                  setIsData((old) => ({
                    ...old,
                    closeAlert: false,
                    cardData: {},
                    formRefresh: new Date(),
                  }));
                }}
                disabled={validateInsert?.isLoading}
                color={"primary"}
              >
                {t("New")}
              </GradientButton>
              <GradientButton
                onClick={() => {
                  setRetrieveData([]);
                  setAgGridRowData(gridApiRef, []);
                  myRef?.current?.handleFormReset({ preventDefault: () => {} });
                  setIsData((old) => ({
                    ...old,
                    closeAlert: false,
                    cardData: {},
                    formRefresh: Date.now(),
                  }));
                  setFormMode("new");
                  setCurrentIndex(0);
                  navigate("retrieve-form");
                }}
                color={"primary"}
                shortcut="alt"
                eventKey="r"
              >
                {t("Retrieve")}
              </GradientButton>
              <GradientButton
                sx={{
                  display: retrieveData?.length > 0 ? "inline-flex" : "none",
                }}
                onClick={() => deleteData({ removeFlag: "A" })}
                disabled={validateInsert?.isLoading}
                color={"primary"}
                shortcut="alt"
                eventKey="d"
              >
                {t("Delete")}
              </GradientButton>
              <GradientButton
                sx={{
                  display:
                    (formMode === "new" &&
                      parameter?.PARA_602 == "Y" &&
                      isData?.isVisible) ||
                    retrieveData?.length
                      ? "inline-flex"
                      : "none",
                }}
                onClick={() => navigate("joint-details")}
                disabled={validateInsert?.isLoading}
                color={"primary"}
              >
                {t("JointDetails")}
              </GradientButton>
              <GradientButton
                sx={{
                  display:
                    (formMode === "new" &&
                      parameter?.PARA_602 == "Y" &&
                      isData?.isVisible) ||
                    retrieveData?.length
                      ? "inline-flex"
                      : "none",
                }}
                color="primary"
                disabled={validateInsert?.isLoading}
                onClick={() => navigate("photo-sign")}
              >
                {t("PhotoSign")}
              </GradientButton>
              <GradientButton
                color={"primary"}
                disabled={isData?.disableButton}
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
      <Box sx={{ position: "relative", padding: "10px" }}>
        <AgGridTableWrapper
          agGridProps={agGridProps}
          gridConfig={atmEntryGridMetadata.GridMetaDataType}
          getGridApi={gridApiRef}
          gridContext={{
            gridApiRef,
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
          loading={cardDetails.isLoading || cardDetails.isFetching}
          handleAddNewRow={handleAddNewRow}
          isNewButtonVisible={formMode !== "view"}
          hideHeader={formMode === "view"}
          handleCustomCellKeyDown={() => true}
          footerNote={formMode === "new" ? t("FooterNoteAtm") : ""}
          height={"calc(100vh - 570px)"}
        />
      </Box>
      <Routes>
        <Route
          path="retrieve-form/*"
          element={
            <RetrieveData
              navigate={navigate}
              parameter={parameter}
              setFormMode={setFormMode}
              setRetrieveData={setRetrieveData}
              setIsData={setIsData}
              myRef={myRef}
              docCD={docCD}
            />
          }
        />
        <Route
          path="retrieve-from-cust/*"
          element={
            <RetrieveFromCust
              navigate={navigate}
              parameter={parameter}
              setIsData={setIsData}
              docCD={docCD}
              retrieveFromCustRef={retrieveFromCust}
            />
          }
        />
        <Route
          path="photo-sign/*"
          element={
            <PhotoSignWithHistory
              data={{
                COMP_CD: isData?.cardData?.COMP_CD,
                BRANCH_CD: isData?.cardData?.BRANCH_CD,
                ACCT_TYPE: isData?.cardData?.ACCT_TYPE,
                ACCT_CD: utilFunction.getPadAccountNumber(
                  isData?.cardData?.ACCT_CD,
                  ""
                ),
              }}
              onClose={() => navigate(-1)}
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
                  maxWidth: "1215px",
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
                    COMP_CD: isData?.cardData?.COMP_CD,
                    BRANCH_CD: isData?.cardData?.BRANCH_CD,
                    ACCT_TYPE: isData?.cardData?.ACCT_TYPE,
                    ACCT_CD: utilFunction.getPadAccountNumber(
                      isData?.cardData?.ACCT_CD,
                      ""
                    ),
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
      {isData?.isOpenCard && (
        <CardPrinting cardData={isData.cardData} setIsData={setIsData} />
      )}
    </>
  );
};

export const AtmEntry = () => {
  const { authState } = useContext(AuthContext);
  const { data, isLoading, isSuccess, isError, error } = useQuery<any, any>(
    ["GETATMREGPARA"],
    () =>
      getParameter({
        A_ENT_BRANCH: authState?.user?.branchCode,
        A_ENT_COMP: authState?.companyID,
      })
  );

  return (
    <ClearCacheProvider>
      {isLoading ? (
        <LoaderPaperComponent />
      ) : isError ? (
        <AppBar position="relative" color="primary">
          <Alert
            severity="error"
            errorMsg={error?.error_msg ?? t("UnknownErrorOccured")}
            errorDetail={error?.error_detail ?? ""}
            color="error"
          />
        </AppBar>
      ) : isSuccess ? (
        <AtmEntryCustom parameter={data?.[0]} />
      ) : null}
    </ClearCacheProvider>
  );
};
