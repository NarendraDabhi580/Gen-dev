import {
  Alert,
  FormWrapper,
  GradientButton,
  LoaderPaperComponent,
  MetaDataType,
  PDFViewer,
  SubmitFnType,
  usePropertiesConfigContext,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { t } from "i18next";
import { useMutation, useQuery } from "react-query";
import { useContext, useEffect, useState } from "react";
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
import { AcCloseCertificateMetadata114 } from "./Metadata/ACCloseCertificateMetadata114";
import { format, isValid } from "date-fns";
import { noDueCertificateMetadata104 } from "./Metadata/noDueCertificateMetadata104";
import { BalanceCertificateMetaData } from "./Metadata/balanceCertificate102";
import { retrieveMetaData1442 } from "./Metadata/retrieveMetadata1442";

const DOC_CONFIG: Record<
  string,
  { source: "STATIC" | "DYNAMIC"; staticMeta?: any; initialValues?: any }
> = {
  "RPT/114": {
    source: "STATIC",
    staticMeta: AcCloseCertificateMetadata114,
  },
  "RPT/104": {
    source: "STATIC",
    staticMeta: noDueCertificateMetadata104,
  },
  "RPT/920": {
    source: "DYNAMIC",
  },
  "RPT/102": {
    source: "STATIC",
    staticMeta: BalanceCertificateMetaData,
  },
  "RPT/1442": {
    source: "STATIC",
    staticMeta: retrieveMetaData1442,
  },
};

const OnlyReportViewer = () => {
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const reportID = docCD.trim();
  const [fileBlob, setFileBlob] = useState<any>(null);
  const [disableButton, setDisableButton] = useState(false);
  const [openRetrieve, setOpenRetrieve] = useState<boolean>(true);
  let currentPath = useLocation()?.pathname;
  const customParameter = usePropertiesConfigContext();
  const { dynamicAmountSymbol } = customParameter;

  const { data, isLoading, isFetching, isError, error } = useQuery<any, any>(
    ["getportMetaData", reportID],
    () => getDynMetadata(reportID),
    {
      retry: false,
      enabled: DOC_CONFIG[docCD]?.source === "DYNAMIC",
    }
  );

  const reportBlobData: any = useMutation(getReportBlobdata, {
    onSuccess: (data, variable) => {
      let blobData = utilFunction.blobToFile(data, "");
      if (blobData) {
        setFileBlob(blobData);
        setOpenRetrieve(false);
      }
    },
  });

  const docConfig = DOC_CONFIG[docCD];

  const retrieveFormMetaData = (() => {
    if (!docConfig) return null;

    if (docConfig.source === "STATIC") {
      return docConfig.staticMeta?.formConfig?.formMetadata ?? null;
    }

    if (docConfig.source === "DYNAMIC") {
      const meta = data?.[0]?.RETRIEVAL_METADATA?.formConfig?.formMetadata;
      return {
        ...meta,
        fields: meta?.fields?.map((field) =>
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

    return null;
  })();

  const getUpdatedReqPara = (data) => {
    switch (docCD) {
      case "RPT/920":
        return {
          FLAG: Boolean(data?.FLAG) ? "Y" : "N",
          A_FROM_DT: data?.FROM_DT
            ? format(new Date(data?.FROM_DT), "dd/MMM/yyyy")
            : "",
          IS_ALL_KEYS_EMPTY: false,
        };
      case "RPT/114":
        return {
          TRAN_DT: format(new Date(data?.TRAN_DT ?? new Date()), "dd/MMM/yyyy"),
          ACCT_TYPE: data?.ACCT_TYPE ?? "",
          ACCT_CD: data?.ACCT_CD ?? "",
        };

      case "RPT/104":
        return {
          TRAN_DT: format(new Date(data?.TRAN_DT ?? new Date()), "dd/MMM/yyyy"),
          ACCT_TYPE: data?.ACCT_TYPE ?? "",
          ACCT_CD: data?.ACCT_CD ?? "",
          PARA_CD: data?.PARA_CD ?? "",
        };
      case "RPT/102":
        return {
          BRANCH_CD: data?.BRANCH_CD ?? "",
          TRAN_DATE: format(
            new Date(data?.TRAN_DATE ?? new Date()),
            "dd/MMM/yyyy"
          ),
          ACCT_TYPE: data?.ACCT_TYPE ?? "",
          FR_ACCT_CD: data?.FR_ACCT_CD ?? "",
          TO_ACCT_CD: data?.TO_ACCT_CD ?? "",
          PARA_VALUE: data?.PARA_VALUE ?? "",
          FLAG: data?.FLAG ?? "",
        };
      case "RPT/1442":
        return {
          BRANCH_CD: data?.BRANCH_CD ?? "",
          ACCT_TYPE: data?.ACCT_TYPE ?? "",
          FROM_ACCT: data?.ACCT_CD ?? "",
          TO_ACCT: data?.ACCT_CD ?? "",
          FROM_DATE: data?.FROM_DATE
            ? format(new Date(data?.FROM_DATE), "dd/MMM/yyyy")
            : "",
          TO_DATE: data?.TO_DATE
            ? format(new Date(data?.TO_DATE), "dd/MMM/yyyy")
            : "",
          BASE_BRANCH_CD: data?.BASE_BRANCH_CD ?? "",
          PARA_CD: data?.PARA_CD ?? "",
        };
      default:
        return {};
    }
  };

  const getAcctDtlReqPara = () => {
    switch (docCD) {
      case "RPT/102":
        return {
          FR_ACCT_CD: {
            ACCT_TYPE: "ACCT_TYPE",
            BRANCH_CD: "BRANCH_CD",
            SCREEN_REF: docCD ?? "",
          },
          TO_ACCT_CD: {
            ACCT_TYPE: "ACCT_TYPE",
            BRANCH_CD: "BRANCH_CD",
            SCREEN_REF: docCD ?? "",
          },
        };
      case "RPT/104":
      case "RPT/1442":
        return {
          ACCT_CD: {
            ACCT_TYPE: "ACCT_TYPE",
            BRANCH_CD: "BRANCH_CD",
            SCREEN_REF: docCD ?? "",
          },
        };
      default:
        return {};
    }
  };
  const onSubmitHandler: SubmitFnType = (
    data: any,
    displayData: any,
    endSubmit,
    setFieldError,
    actionFlag,
    hasError
  ) => {
    reportBlobData?.reset();
    let reqPara: any = {
      COMP_CD: authState?.companyID,
      BRANCH_CD: authState?.user?.branchCode,
      SCREEN_REF: docCD,
      DYNAMIC_AMT_SYMBOL: dynamicAmountSymbol,
      ...getUpdatedReqPara(data),
    };
    reportBlobData.mutate(reqPara);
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
          <GradientButton
            elevate
            onClick={() => setOpenRetrieve(true)}
            shortcut="alt"
            eventKey="r"
          >
            {t("Retrieve")}
          </GradientButton>
        </>
      </div>
    </div>
  );
  const handleButtonDisable = (disable) => {
    setDisableButton(disable);
  };

  useEffect(() => {
    return () => {
      setFileBlob(null);
      setOpenRetrieve(true);
      reportBlobData?.reset();
    };
  }, [currentPath]);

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
      {reportBlobData?.isSuccess && (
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
      )}
      {openRetrieve && (
        <Dialog
          open={openRetrieve}
          PaperProps={{
            style: { width: "100%", overflow: "auto" },
          }}
          maxWidth={retrieveFormMetaData?.form?.dialogSize ?? "sm"}
          onKeyDown={(event) => {
            if (event?.key === "Escape") {
              setOpenRetrieve(false);
            }
          }}
        >
          {isLoading || isFetching ? (
            <LoaderPaperComponent />
          ) : (
            retrieveFormMetaData && (
              <Box
                sx={{
                  ...(retrieveFormMetaData?.form?.showButtonCenter && {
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
                {(isError || reportBlobData?.isError) && (
                  <Alert
                    severity="error"
                    errorMsg={
                      (error?.error_msg || reportBlobData?.error?.error_msg) ??
                      t("Somethingwenttowrong")
                    }
                    errorDetail={
                      (error?.error_detail ||
                        reportBlobData?.error?.error_detail) ??
                      ""
                    }
                    color="error"
                  />
                )}
                {reportBlobData?.isLoading && <LoaderPaperComponent />}
                <FormWrapper
                  key={`JasperReportForm-${docCD}`}
                  metaData={retrieveFormMetaData as MetaDataType}
                  formState={{
                    docCD: docCD === "RPT/106" ? "RPT/104" : docCD,
                    MessageBox,
                    CloseMessageBox,
                    handleButtonDisable,
                    authState,
                    acctDtlReqPara: getAcctDtlReqPara(),
                  }}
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
                        disabled={reportBlobData?.isLoading || disableButton}
                        endIcon={
                          reportBlobData?.isLoading ? (
                            <CircularProgress size={20} />
                          ) : null
                        }
                        color="primary"
                        shortcut="alt"
                        eventKey="o"
                      >
                        {t("Ok")}
                      </GradientButton>

                      <GradientButton
                        onClick={() => setOpenRetrieve(false)}
                        color="primary"
                        shortcut="alt"
                        eventKey="c"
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

export default OnlyReportViewer;
