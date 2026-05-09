import {
  extractMetaData,
  FormWrapper,
  GradientButton,
  LoaderPaperComponent,
  MetaDataType,
  queryClient,
  SubmitFnType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { Box, Paper } from "@mui/material";
import { getdocCD } from "components/utilFunction/function";
import { t } from "i18next";
import { AuthContext } from "pages_audit/auth";
import React, { useContext, useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "react-query";
import { useLocation } from "react-router-dom";
import * as API from "./api";
import GenSchd from "./GenSchd";
import { CommonMetaData } from "./metaData";
import RetrieveForm from "./RetrieveData/RetrieveForm";
import UploadImages from "./UploadImages";
import { enqueueSnackbar } from "notistack";
import { format, parseISO } from "date-fns";

interface CommonFormProps {
  commonParams: { formMode: string };
  onSubmitHandler: SubmitFnType;
  importImageRef: any;
  genSchedDataRef: any;
  formRef: any;
  setCommonParams: any;
  setOldSchedualData: (data: any) => void;
  initialValues: any;
  setInitialValues: any;
  screenFlag: string;
}

const CommonForm: React.FC<CommonFormProps> = ({
  commonParams,
  onSubmitHandler,
  importImageRef,
  genSchedDataRef,
  formRef,
  setCommonParams,
  setOldSchedualData,
  initialValues,
  setInitialValues,
  screenFlag,
}) => {
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const [openGenSchd, setOpenGenSchd] = useState(false);
  const [mndtImages, setMndtImages] = useState(false);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const [retrieveFlag, setRetrieveFlag] = useState(
    screenFlag === "CONFIRMATION"
  );
  const [counter, setCounter] = useState(0);
  let currentPath = useLocation().pathname;

  const mutation = useMutation(API.getSchedDataEdit, {
    onError: (error: any) => {
      let errorMsg = "Unknown Error occured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      MessageBox({
        messageTitle: "ValidationFailed",
        message: errorMsg ?? "Something went wrong!",
        icon: "ERROR",
      });
    },
    onSuccess: (data: any) => {
      genSchedDataRef.current = data; // reset grid data ref on new generate
      setOldSchedualData(data);
    },
  });

  const confirmMutation = useMutation(API.confirmAchEntry, {
    onError: (error: any) => {
      let errorMsg = "Unknown Error occured";
      console.log("error", error);
      if (typeof error === "object") {
        errorMsg = error?.error_detail ?? errorMsg;
      }
      MessageBox({
        messageTitle: "ValidationFailed",
        message: errorMsg ?? "Something went wrong!",
        icon: "ERROR",
      });
    },
    onSuccess: (data: any) => {
      enqueueSnackbar(data, {
        variant: "success",
      });
      importImageRef.current = null;
      genSchedDataRef.current = null;
      setCounter((prev) => prev + 1);
      setInitialValues({});
      CloseMessageBox();
    },
  });
  const amountRef = useRef<any>(null);
  const {
    data,
    isLoading: loading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery<any, any>(["getAchParams"], () => API.getAchParams());
  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getAchParams"]);
    };
  }, []);
  CommonMetaData.form.label = utilFunction.getDynamicLabel(
    currentPath,
    authState?.menulistdata,
    true
  );
  const handleConfirmation = async (confirmedStatus: string) => {
    const btnName = await MessageBox({
      message:
        confirmedStatus === "R" ? "AreYouSureToReject" : "AreYouSureToConfirm",
      messageTitle: "Confirmation",
      buttonNames: ["Yes", "No"],
      icon: "CONFIRM",
      loadingBtnName: ["Yes"],
    });
    // Api call on confirmation
    if (btnName === "Yes") {
      try {
        await confirmMutation.mutateAsync({
          CONFIRMED: confirmedStatus,
          TRAN_CD: initialValues?.TRAN_CD ?? "",
          ENTERED_BRANCH_CD: initialValues?.ENTERED_BRANCH_CD ?? "",
          ENTERED_COMP_CD: initialValues?.ENTERED_COMP_CD ?? "",
        });
      } catch (error) {
        console.log("Error in saving data:", error);
      }
    }
  };
  return loading ? (
    <Paper sx={{ display: "flex", justifyContent: "center" }}>
      <LoaderPaperComponent />
    </Paper>
  ) : (
    <>
      <FormWrapper
        key={
          "ach-debit" +
          commonParams?.formMode +
          initialValues?.TRAN_CD +
          counter
        }
        metaData={
          extractMetaData(
            CommonMetaData,
            commonParams?.formMode
          ) as MetaDataType
        }
        initialValues={initialValues}
        onSubmitHandler={(
          data: any,
          displayData,
          endSubmit,
          setFieldError,
          actionFlag,
          _,
          deletedRowsWithMsg
        ) =>
          onSubmitHandler(
            data,
            displayData,
            endSubmit,
            setFieldError,
            actionFlag,
            _,
            deletedRowsWithMsg,
            () => {
              setCounter((prev) => prev + 1);
              setInitialValues({});
            }
          )
        }
        displayMode={commonParams?.formMode}
        ref={formRef}
        formState={{
          amountRef: amountRef,
          apiPrams: data,
          MessageBox: MessageBox,
          formMode: commonParams?.formMode,
          docCD: docCD,
          workingDate: authState?.workingDate,
          acctDtlReqPara: {
            ACCT_CD: {
              ACCT_TYPE: "ACCT_TYPE",
              BRANCH_CD: "BRANCH_CD",
              SCREEN_REF: docCD ?? "",
            },
          },
        }}
        formStyle={{
          background: "white",
        }}
        // formHeaderStyle={{
        //   position: "sticky",
        // }}
        onFormButtonClickHandel={async (id, dependentFieldValues) => {
          if (id === "GENERATE_SCHEDULE") {
            if (
              commonParams?.formMode !== "new" &&
              genSchedDataRef?.current === null
            ) {
              await mutation?.mutateAsync({
                TRAN_CD: initialValues?.TRAN_CD ?? "",
                ENTERED_BRANCH_CD: initialValues?.ENTERED_BRANCH_CD ?? "",
                ENTERED_COMP_CD: initialValues?.ENTERED_COMP_CD ?? "",
              });
            }
            setOpenGenSchd(true);
          }
          if (id === "MANDATE_IMAGE") {
            setMndtImages(true);
          }
        }}
      >
        {({ isSubmitting, handleSubmit }) => (
          <>
            {commonParams?.formMode !== "new" &&
              Object.keys(initialValues).length > 0 && (
                <Box sx={{ display: "flex", gap: "1rem", marginRight: "1rem" }}>
                  <Box sx={{ color: "white" }}>
                    {t("UploadBy")} : {initialValues?.ENTERED_BY}
                  </Box>
                  <Box sx={{ color: "white" }}>
                    {t("AsonDt")} :
                    {initialValues?.TRAN_DT
                      ? format(parseISO(initialValues.TRAN_DT), "dd/MM/yyyy")
                      : ""}
                  </Box>
                </Box>
              )}
            {screenFlag !== "CONFIRMATION" ? (
              <>
                {(commonParams?.formMode === "new" ||
                  commonParams?.formMode === "edit") && (
                  <GradientButton
                    color="primary"
                    onClick={(e) => {
                      if (commonParams?.formMode === "new")
                        handleSubmit(e, "Save", true);
                      if (commonParams?.formMode === "edit")
                        handleSubmit(e, "Update", true);
                    }}
                    shortcut="alt"
                    eventKey="s"
                  >
                    {t(commonParams?.formMode === "edit" ? "Update" : "Save")}
                  </GradientButton>
                )}
                <GradientButton
                  onClick={() => setRetrieveFlag(true)}
                  shortcut="alt"
                  eventKey="r"
                >
                  {t("Retrieve")}
                </GradientButton>
                {commonParams?.formMode === "view" && (
                  <GradientButton
                    onClick={() => setCommonParams("edit")}
                    shortcut="alt"
                    eventKey="m"
                  >
                    {t("Edit")}
                  </GradientButton>
                )}
                {(commonParams?.formMode === "view" ||
                  commonParams?.formMode === "edit") && (
                  <GradientButton
                    onClick={() => {
                      if (commonParams?.formMode === "edit") {
                        setCommonParams("view");
                      } else {
                        setCommonParams("new");
                        importImageRef.current = null;
                        genSchedDataRef.current = null;
                        setInitialValues({});
                      }
                      // setInitialValues({});
                      // formRef?.current?.handleFormReset({
                      //   preventDefault: () => {},
                      // });
                    }}
                    shortcut="alt"
                    eventKey="x"
                  >
                    {t(commonParams?.formMode === "edit" ? "Cancel" : "Close")}
                  </GradientButton>
                )}
              </>
            ) : (
              <>
                <GradientButton
                  onClick={() => setRetrieveFlag(true)}
                  shortcut="alt"
                  eventKey="r"
                >
                  {t("Retrieve")}
                </GradientButton>
                <GradientButton
                  disabled={Object.keys(initialValues).length === 0}
                  onClick={() => handleConfirmation("R")}
                  // shortcut="alt"
                  // eventKey="rj~"
                >
                  {t("Reject")}
                </GradientButton>
                <GradientButton
                  onClick={() => handleConfirmation("Y")}
                  disabled={Object.keys(initialValues).length === 0}
                  shortcut="alt"
                  eventKey="c"
                >
                  {t("Confirm")}
                </GradientButton>
              </>
            )}
          </>
        )}
      </FormWrapper>
      {openGenSchd && (
        <GenSchd
          handleDialogClose={() => setOpenGenSchd(false)}
          handleDialogOpen={openGenSchd}
          formMode={commonParams?.formMode}
          loading={mutation?.isLoading}
          amount={amountRef?.current}
          genSchedDataRef={genSchedDataRef}
          editTimeData={initialValues}
          newModeData={formRef?.current?.getFieldData()}
          setOldSchedualData={setOldSchedualData}
        />
      )}
      {mndtImages && (
        <UploadImages
          handleDialogClose={() => setMndtImages(false)}
          handleDialogOpen={mndtImages}
          formMode={commonParams?.formMode}
          importImageRef={importImageRef}
        />
      )}
      {retrieveFlag && (
        <RetrieveForm
          retrieveFlag={retrieveFlag}
          handleDialogClose={() => {
            setRetrieveFlag(false);
          }}
          MessageBox={MessageBox}
          docCD={docCD}
          setDefaultData={(data: any) => {
            console.log("data in common form", data);
            setCommonParams("view");
            setInitialValues(data);
          }}
          importImageRef={importImageRef}
          genSchedDataRef={genSchedDataRef}
          screenFlag={screenFlag}
        />
      )}
    </>
  );
};

export default CommonForm;
