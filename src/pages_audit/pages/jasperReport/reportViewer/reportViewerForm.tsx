import {
  Alert,
  FormWrapper,
  GradientButton,
  LoaderPaperComponent,
  MetaDataType,
  PDFViewer,
  SubmitFnType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { t } from "i18next";
import { useMutation, useQuery } from "react-query";
import { useContext, useEffect, useMemo, useState } from "react";
import { AuthContext } from "pages_audit/auth";
import {
  Box,
  CircularProgress,
  Dialog,
  Toolbar,
  Typography,
} from "@mui/material";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import { getDynMetadata } from "../commonReport/api";
import { getReportBlobdata } from "./api";
import { format, isValid } from "date-fns";

const RetrieveParaForm = () => {
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const reportID = docCD.trim();
  const [fileBlob, setFileBlob] = useState<any>(null);
  const [openRetrieve, setOpenRetrieve] = useState<any>(true);
  let currentPath = useLocation()?.pathname;

  const { data, isLoading, isFetching, isError, error } = useQuery<any, any>(
    ["getportMetaData", reportID],
    () => getDynMetadata(reportID),
    {
      retry: false,
    }
  );
  const resolvedFormMetaData =
    data?.[0]?.RETRIEVAL_METADATA?.formConfig?.formMetadata;
  const memoizedMetadata = useMemo(() => {
    if (!resolvedFormMetaData?.fields) return resolvedFormMetaData;

    if (docCD === "RPT/920") {
      return {
        ...resolvedFormMetaData,
        fields: resolvedFormMetaData?.fields?.map((field) =>
          field?.render?.componentType === "datePicker"
            ? {
                ...field,
                validate: (columnValue) =>
                  !columnValue?.value || !isValid(columnValue?.value)
                    ? "Mustbeavaliddate"
                    : "",
              }
            : field
        ),
      };
    }
    return resolvedFormMetaData;
  }, [resolvedFormMetaData, docCD]);

  const reportBlobdata: any = useMutation(getReportBlobdata, {
    onSuccess: (data, varieble) => {
      let blobData = utilFunction.blobToFile(data, "");
      if (blobData) {
        setFileBlob(blobData);
        setOpenRetrieve(false);
      }
      setOpenRetrieve(varieble?.IS_ALL_KEYS_EMPTY);
    },
  });
  useEffect(() => {
    let reqPara: any = {};
    if (docCD === "RPT/920") {
      reqPara = {
        COMP_CD: "",
        SCREEN_REF: docCD ?? "",
        FLAG: "",
        A_FROM_DT: "",
        IS_ALL_KEYS_EMPTY: true,
      };
    }
    reportBlobdata.mutate(reqPara);
  }, []);

  const onSubmitHandler: SubmitFnType = (
    data: any,
    displayData: any,
    endSubmit,
    setFieldError,
    actionFlag,
    hasError
  ) => {
    reportBlobdata?.reset();
    let reqPara: any = {};
    if (docCD === "RPT/920") {
      reqPara = {
        COMP_CD: authState?.companyID ?? "",
        SCREEN_REF: docCD ?? "",
        FLAG: Boolean(data?.FLAG) ? "Y" : "N",
        A_FROM_DT: data?.FROM_DT
          ? format(new Date(data?.FROM_DT), "dd/MMM/yyyy")
          : "",
        IS_ALL_KEYS_EMPTY: false,
      };
    }
    reportBlobdata.mutate(reqPara);
    // @ts-ignore
    endSubmit(true);
  };
  let maxHeight: string;
  if (window.innerHeight >= 900) {
    maxHeight = "92vh";
  } else if (window.innerHeight >= 700) {
    maxHeight = "90vh";
  } else {
    maxHeight = "88vh";
  }

  const headingWithButton = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 10,
        position: "sticky",
        top: 0,
        background: "var(--theme-color5)",
        margin: "2px",
        width: "auto",
        marginBottom: "10px",
        height: "3vh",
      }}
    >
      <Toolbar
        sx={{
          paddingLeft: "24px",
          paddingRight: "24px",
          minHeight: "48px !important",
        }}
      >
        <Typography
          style={{ flexGrow: 1 }}
          sx={{
            color: "var(--theme-color2)",
            fontSize: "1.25rem",
            fontFamily: "Roboto, Helvetica, Arial, sans-serif",
            fontWeight: 500,
            lineHeight: "1.6px",
            letterSpacing: "0.0075em",
          }}
        >
          {utilFunction.getDynamicLabel(
            currentPath,
            authState?.menulistdata,
            true
          )}
        </Typography>
      </Toolbar>

      <div style={{ display: "flex", gap: "8px", marginLeft: "auto" }}>
        <>
          <GradientButton elevate onClick={() => setOpenRetrieve(true)}>
            {t("Retrieve")}
          </GradientButton>
        </>
      </div>
    </div>
  );

  return (
    <>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          maxHeight: maxHeight,
          overflow: "auto",
          marginTop: "-5px",
        }}
      >
        <div
          style={{
            position: "sticky",
            top: 0,
            zIndex: 10,
            background: "var(--theme-color5)",
            padding: "7px 3px 0 3px",
            margin: "4px",
            boxShadow:
              "rgba(0, 0, 0, 0.2) 0px 2px 4px -1px, rgba(0, 0, 0, 0.14) 0px 4px 5px 0px, rgba(0, 0, 0, 0.12) 0px 1px 10px 0px",
          }}
        >
          {headingWithButton}
        </div>
      </div>
      {(isError || reportBlobdata?.isError) && (
        <Alert
          severity="error"
          errorMsg={
            (error?.error_msg || reportBlobdata?.error?.error_msg) ??
            t("Somethingwenttowrong")
          }
          errorDetail={
            (error?.error_detail || reportBlobdata?.error?.error_detail) ?? ""
          }
          color="error"
        />
      )}
      {reportBlobdata?.isLoading ? (
        <LoaderPaperComponent />
      ) : (
        reportBlobdata?.isSuccess && (
          <PDFViewer
            blob={fileBlob}
            fileName={""}
            hideDownloadBtn={false}
            hideFilename={true}
            contentStyle={{
              padding: "0px 10px",
              height: "82vh",
              scrollbarWidth: "none",
            }}
          />
        )
      )}
      {openRetrieve && (
        <Dialog
          open={openRetrieve}
          PaperProps={{
            style: { width: "100%", overflow: "auto" },
          }}
          maxWidth="sm"
          onKeyDown={(event) => {
            if (event?.key === "Escape") {
              setOpenRetrieve(false);
            }
          }}
        >
          {isLoading || isFetching ? (
            <LoaderPaperComponent />
          ) : (
            memoizedMetadata && (
              <Box
                sx={{
                  ...(memoizedMetadata?.form?.showButtonCenter && {
                    "& .MuiToolbar-root.form-bottom-controls": {
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      gap: 2,
                    },

                    "& .MuiToolbar-root.form-bottom-controls [class^='makeStyles-formControlLabelSpacer']":
                      {
                        display: "none",
                      },
                  }),
                }}
              >
                <FormWrapper
                  key={"glplSummaryReportForm"}
                  metaData={memoizedMetadata as MetaDataType}
                  displayMode={""}
                  onSubmitHandler={onSubmitHandler}
                  initialValues={{}}
                  controlsAtBottom={true}
                  formStyle={{
                    background: "white",
                    margin: "10px 0",
                  }}
                >
                  {({ isSubmitting, handleSubmit }) => (
                    <>
                      <GradientButton
                        onClick={(event) => {
                          handleSubmit(event, "save");
                        }}
                        disabled={reportBlobdata?.isLoading}
                        endIcon={
                          reportBlobdata?.isLoading ? (
                            <CircularProgress size={20} />
                          ) : null
                        }
                        color="primary"
                      >
                        {t("Ok")}
                      </GradientButton>

                      <GradientButton
                        onClick={() => setOpenRetrieve(false)}
                        color="primary"
                      >
                        {t("Cancel")}
                      </GradientButton>
                    </>
                  )}
                </FormWrapper>
              </Box>
            )
          )}
        </Dialog>
      )}
    </>
  );
};

export default RetrieveParaForm;
