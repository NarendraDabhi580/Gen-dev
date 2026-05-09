import React, { useContext, useEffect, useRef, useState } from "react";
import {
  Alert,
  ClearCacheProvider,
  GradientButton,
  LoaderPaperComponent,
  MasterDetailsForm,
  MasterDetailsMetaData,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { confirmData, getATMcardDetails, getParameter } from "../api";
import { AuthContext } from "pages_audit/auth";
import { useMutation, useQuery } from "react-query";
import { AppBar, Dialog, Paper } from "@mui/material";
import { t } from "i18next";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { atmCfmMetadata } from "./metaData/atmCfmMetadata";
import JointDetails from "../../DailyTransaction/TRNHeaderTabs/JointDetails";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import { enqueueSnackbar } from "notistack";
import { getdocCD } from "components/utilFunction/function";
import { RetrieveCfmData } from "./retrieveCfmData/retrieveCfmData";
import { ViewChanges } from "../../impsEntry/confirm/viewChanges/viewChanges";
import { CardPrinting } from "../cardPrinting";
import PhotoSignWithHistory from "components/common/custom/photoSignWithHistory/photoSignWithHistory";
import Draggable from "react-draggable";
import { atmCfmMetadata2 } from "./metaData/atmCfmMetadata2";

const AtmConfirmationCustom = ({ parameter }) => {
  let finalMetadata =
    parameter?.PARA_602 === "Y"
      ? atmCfmMetadata
      : parameter?.PARA_602 === "N"
      ? atmCfmMetadata2
      : {};

  const [isData, setIsData] = useState<any>({
    cardData: {},
    isOpenCard: false,
    formRefresh: 0,
  });
  const [retrieveData, setRetrieveData] = useState<any>();
  const [filteredData, setFilteredData] = useState<any>();
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [currentIndex, setCurrentIndex] = useState(0);
  const myRef = useRef<any>(null);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const navigate = useNavigate();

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
        let newData: any = [];
        if (Array.isArray(data) && data?.length > 0) {
          newData = data.map((item) => {
            return {
              ...item,
              EDIT_STATUS: retrieveData?.[currentIndex]?.EDIT_STATUS,
            };
          });
        }
        myRef.current?.setGridData(newData);
      },
    }
  );

  const atmConfirmation: any = useMutation("confirmData", confirmData, {
    onSuccess(data, variables) {
      CloseMessageBox();

      if (data?.[0]?.STATUS === "999") {
        MessageBox({
          messageTitle: "InvalidConfirmation",
          message: data?.message || data?.[0]?.MESSAGE,
          icon: "ERROR",
        });
      } else {
        //  after successfull update confirmed flag
        const updateConfirmation = (data) => {
          const updatedData = data.map((old) => {
            if (old?.TRAN_CD === variables?.TRAN_CD) {
              return { ...old, CONFIRMED: variables?._isConfrimed ? "Y" : "R" };
            }
            return old;
          });
          let isExitData = updatedData?.find((item) => item?.CONFIRMED === "N");

          if (isExitData) {
            return updatedData;
          } else {
            setIsData((old) => ({ ...old, formRefresh: Date?.now() }));
            return [];
          }
        };
        setFilteredData(updateConfirmation(filteredData));
        setRetrieveData(updateConfirmation(retrieveData));

        enqueueSnackbar(
          t(
            variables?._isConfrimed ? "DataConfirmMessage" : "DataRejectMessage"
          ),
          { variant: "success" }
        );
      }
    },
  });

  const confirmedData = async ({ flag }) => {
    if (retrieveData?.[currentIndex]?.LAST_ENTERED_BY === authState?.user?.id) {
      MessageBox({
        messageTitle: "ValidationFailed",
        message:
          flag === "cfm"
            ? "YoucantConfirmyourownenteredReg"
            : flag === "rj"
            ? "YoucantRejectyourownenteredReg"
            : "",
        icon: "ERROR",
      });
    } else {
      let buttonName = await MessageBox({
        messageTitle: "confirmation",
        message: "AreYouSureToProceed",
        buttonNames: ["Yes", "No"],
        loadingBtnName: ["Yes"],
        icon: "CONFIRM",
      });
      if (buttonName === "Yes") {
        atmConfirmation.mutate({
          _isConfrimed: flag === "cfm" ? true : flag === "rj" ? false : "",
          ENTERED_BRANCH_CD: retrieveData?.[currentIndex]?.ENTERED_BRANCH_CD,
          ENTERED_COMP_CD: retrieveData?.[currentIndex]?.ENTERED_COMP_CD,
          TRAN_CD: retrieveData?.[currentIndex]?.TRAN_CD,
        });
      }
    }
  };

  useEffect(() => {
    if (retrieveData?.length) {
      setIsData((old) => ({ ...old, cardData: retrieveData?.[currentIndex] }));
      cardDetails.mutate();
    }
  }, [retrieveData, currentIndex]);

  useEffect(() => {
    navigate("retrieve-cfm-form");
  }, []);

  const changeIndex = (direction) => {
    setCurrentIndex((prevIndex) => {
      if (direction === "next") {
        return prevIndex === retrieveData?.length - 1 ? 0 : prevIndex + 1;
      } else {
        return prevIndex === 0 ? retrieveData?.length - 1 : prevIndex - 1;
      }
    });
  };
  const filterData = (flag) => {
    if (flag === "REFRESH") {
      let refreshData = retrieveData?.filter(
        (item) => item.CONFIRMED !== "Y" && item.CONFIRMED !== "R"
      );
      setCurrentIndex(0);
      setRetrieveData(refreshData);
    } else if (flag === "VIEW_ALL") {
      setRetrieveData(filteredData);
    }
  };
  return (
    <>
      {(atmConfirmation?.isError && isData.closeAlert) ||
      (cardDetails?.isError && isData.closeAlert) ? (
        <AppBar position="relative" color="primary">
          <Alert
            severity="error"
            errorMsg={
              atmConfirmation?.error?.error_msg ??
              cardDetails?.error?.error_msg ??
              "Unknow Error"
            }
            errorDetail={
              atmConfirmation?.error?.error_detail ??
              cardDetails?.error?.error_detail ??
              ""
            }
            color="error"
          />
        </AppBar>
      ) : null}
      <MasterDetailsForm
        key={"atm-cmf-form" + currentIndex + retrieveData + isData?.formRefresh}
        subHeaderLabel={utilFunction.getDynamicLabel(
          useLocation().pathname,
          authState?.menulistdata,
          true
        )}
        subHeaderLabelStyle={{ paddingLeft: "0px" }}
        metaData={finalMetadata as MasterDetailsMetaData}
        initialData={{
          ...retrieveData?.[currentIndex],
          TOTAL:
            retrieveData?.length &&
            `\u00A0 ${currentIndex + 1} of ${retrieveData?.length}`,
          DETAILS_DATA: [],
        }}
        displayMode={"view"}
        hideDisplayModeInTitle={true}
        isDetailRowRequire={false}
        onSubmitData={() => {}}
        onFormButtonClickHandel={() => {
          if (!isData?.isOpenCard) {
            setIsData((old) => ({ ...old, isOpenCard: true }));
          }
        }}
        isLoading={cardDetails?.isLoading || cardDetails?.isFetching}
        formStyle={{}}
        headerToolbarStyle={{
          minHeight: "40px !important",
        }}
        ref={myRef}
      >
        {({ isSubmitting, handleSubmit }) => {
          return (
            <>
              <GradientButton
                startIcon={<ArrowBackIosNewIcon />}
                sx={{
                  display: retrieveData?.length > 0 ? "inline-flex" : "none",
                }}
                disabled={
                  1 === currentIndex + 1 ||
                  cardDetails?.isLoading ||
                  cardDetails?.isFetching
                }
                onClick={() => changeIndex("previous")}
                color={"primary"}
              >
                {t("Prev")}
              </GradientButton>
              <GradientButton
                sx={{
                  display: retrieveData?.length > 0 ? "inline-flex" : "none",
                }}
                endIcon={<ArrowForwardIosIcon />}
                disabled={
                  currentIndex + 1 === retrieveData?.length ||
                  cardDetails?.isLoading ||
                  cardDetails?.isFetching
                }
                onClick={() => changeIndex("next")}
                color={"primary"}
              >
                {t("Next")}
              </GradientButton>

              <GradientButton
                sx={{
                  display: retrieveData?.length > 0 ? "inline-flex" : "none",
                }}
                disabled={retrieveData?.[currentIndex]?.CONFIRMED !== "N"}
                color="primary"
                onClick={() => confirmedData({ flag: "cfm" })}
              >
                {t("Confirm")}
              </GradientButton>
              <GradientButton
                sx={{
                  display: retrieveData?.length > 0 ? "inline-flex" : "none",
                }}
                disabled={retrieveData?.[currentIndex]?.CONFIRMED !== "N"}
                color="primary"
                onClick={() => confirmedData({ flag: "rj" })}
              >
                {t("Reject")}
              </GradientButton>

              <GradientButton
                sx={{
                  display: retrieveData?.length > 0 ? "inline-flex" : "none",
                }}
                onClick={() =>
                  navigate("view-changes", {
                    state: {
                      COMP_CD: retrieveData?.[currentIndex]?.ENTERED_COMP_CD,
                      BRANCH_CD:
                        retrieveData?.[currentIndex]?.ENTERED_BRANCH_CD,
                      TRAN_CD: retrieveData?.[currentIndex]?.TRAN_CD,
                      DOC_CD: docCD,
                    },
                  })
                }
                color={"primary"}
              >
                {t("ViewChanges")}
              </GradientButton>
              <GradientButton
                sx={{
                  display: retrieveData?.length > 0 ? "inline-flex" : "none",
                }}
                onClick={() => filterData("VIEW_ALL")}
                color="primary"
              >
                {t("View All")}
              </GradientButton>
              <GradientButton
                sx={{
                  display: retrieveData?.length > 0 ? "inline-flex" : "none",
                }}
                onClick={() => filterData("REFRESH")}
                color="primary"
              >
                {t("Refresh")}
              </GradientButton>

              <GradientButton
                sx={{
                  display: retrieveData?.length ? "inline-flex" : "none",
                }}
                onClick={() => navigate("joint-details")}
                color={"primary"}
              >
                {t("JointDetails")}
              </GradientButton>
              <GradientButton
                sx={{
                  display: retrieveData?.length ? "inline-flex" : "none",
                }}
                color="primary"
                onClick={() => navigate("photo-sign")}
              >
                {t("PhotoSign")}
              </GradientButton>

              <GradientButton
                onClick={() => {
                  setRetrieveData([]);
                  setFilteredData([]);
                  myRef?.current?.handleFormReset({
                    preventDefault: () => {},
                  });
                  setIsData((old) => ({ ...old, formRefresh: Date?.now() }));
                  navigate("retrieve-cfm-form");
                }}
                color={"primary"}
                shortcut="alt"
                eventKey="r"
              >
                {t("Retrieve")}
              </GradientButton>
            </>
          );
        }}
      </MasterDetailsForm>
      <Routes>
        <Route
          path="retrieve-cfm-form/*"
          element={
            <RetrieveCfmData
              onClose={() => navigate(".")}
              navigate={navigate}
              setRetrieveData={setRetrieveData}
              setFilteredData={setFilteredData}
            />
          }
        />
        <Route
          path="view-changes/*"
          element={<ViewChanges navigate={navigate} />}
        />
        <Route
          path="photo-sign/*"
          element={
            <PhotoSignWithHistory
              data={isData?.cardData ?? {}}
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

export const AtmConfirmation = () => {
  const { authState } = useContext(AuthContext);
  const { data, isLoading, isSuccess, isError, error } = useQuery<any, any>(
    ["GETATMREGPARA"],
    () =>
      getParameter({
        A_ENT_BRANCH: authState?.user?.branchCode,
        A_ENT_COMP: authState?.companyID,
      })
  );

  let content;
  if (isLoading) {
    content = <LoaderPaperComponent />;
  } else if (isError) {
    content = (
      <AppBar position="relative" color="primary">
        <Alert
          severity="error"
          errorMsg={error?.error_msg ?? t("UnknownErrorOccurred")}
          errorDetail={error?.error_detail ?? ""}
          color="error"
        />
      </AppBar>
    );
  } else if (isSuccess) {
    content = (
      <ClearCacheProvider>
        <AtmConfirmationCustom parameter={{ ...data?.[0] }} />
      </ClearCacheProvider>
    );
  }

  return <>{content}</>;
};
export default AtmConfirmation;
