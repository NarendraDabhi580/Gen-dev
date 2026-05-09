import { FC, Fragment, useContext, useEffect, useState } from "react";
import {
  FormWrapper,
  ClearCacheProvider,
  extractMetaData,
  GradientButton,
  usePopupContext,
  queryClient,
  SubmitFnType,
  utilFunction,
  LoaderPaperComponent,
  Alert,
  MetaDataType,
  PDFViewer,
} from "@acuteinfo/common-base";
import { Form60EntryMetaData } from "./metaData";
import { getdocCD } from "components/utilFunction/function";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "pages_audit/auth";
import { useTranslation } from "react-i18next";
import RetrievalGrid from "./form60Grid/retrivalGrid";
import * as API from "./api";
import { useQuery, useMutation } from "react-query";
import { enqueueSnackbar } from "notistack";
import { Dialog } from "@mui/material";
import { DateRetrievalDialog } from "components/common/custom/dateRetrievalParaForm/dateRetrievalPara";
import { format } from "date-fns";

export interface Form60EntryFormProps {
  formMode?: string;
  screenFlag?: string;
  closeDialog?: () => void;
  defaultView?: "view" | "edit" | "new";
}

const Form60EntryForm: FC<Form60EntryFormProps> = ({
  closeDialog,
  defaultView,
}) => {
  const { state: rows }: any = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [formMode, setFormMode] = useState("new");
  const [isRetrival, setIsRetrival] = useState(false);
  const canEditOrDelete = rows?.ALLOW_EDIT_DEL !== "N";
  const [fileBlob, setFileBlob] = useState<any>(null);
  const [openPrint, setOpenPrint] = useState<any>(false);
  const location = useLocation();
  const [isDateDialog, setIsDateDialog] = useState(false);
  const [retrievalParams, setRetrievalParams] = useState<any>(null);
  const retrievalParaValues = (retrievalValues) => {
    const params = {
      DOC_CD: docCD ?? "",
      FROM_DT: format(new Date(retrievalValues?.FROM_DATE), "dd/MMM/yyyy"),
      TO_DT: format(new Date(retrievalValues?.TO_DATE), "dd/MMM/yyyy"),
    };
    setRetrievalParams(params);
    setIsDateDialog(false);
    setIsRetrival(true);
  };

  const { data: screenPara } = useQuery<any, any>(
    [
      "getScreenPara",
      {
        companyID: authState?.companyID,
        branchCode: authState?.user?.branchCode,
      },
    ],
    () =>
      API.getScreenPara({
        companyID: authState?.companyID,
        branchCode: authState?.user?.branchCode,
      })
  );

  useEffect(() => {
    if (location.pathname.endsWith("view-details")) {
      setFormMode("view");
    }
  }, [location.pathname]);

  const printMutation = useMutation((tran_cd: string) =>
    API.printFormDetails({
      COMP_CD: authState?.companyID ?? "",
      BRANCH_CD: authState?.user?.branchCode ?? "",
      TRAN_CD: tran_cd || rows?.TRAN_CD || "",
    })
  );

  const printForm60 = (tran_cd: string = "") => {
    printMutation.mutate(tran_cd, {
      onSuccess: (data) => {
        setOpenPrint(true);
        setFileBlob(utilFunction.blobToFile(data, ""));
        console.log("Form60 print data:", data?.[0]);
      },
      onError: (err) => {
        CloseMessageBox();
      },
    });
  };

  const onFormButtonClickHandel = (id, dependentFields) => {
    if (id === "PRINTFORM") {
      printForm60();
    }
  };

  useEffect(() => {
    return () => {
      queryClient.removeQueries([
        "getScreenPara",
        {
          companyID: authState?.companyID,
          branchCode: authState?.user?.branchCode,
        },
      ]);
    };
  }, []);

  const mutation = useMutation(API.updateForm60Data, {
    onError: (error: any) => {
      CloseMessageBox();
    },
    onSuccess: async (data, variables) => {
      if (variables?._isNewRow) {
        enqueueSnackbar(t("RecordInsertedMsg"), { variant: "success" });
        setFormMode("new");
        const btnName = await MessageBox({
          message: "WantToPrintForm",
          messageTitle: "PrintAlert",
          buttonNames: ["Yes", "No"],
          loadingBtnName: ["Yes"],
        });
        if (btnName === "Yes") {
          printForm60(data?.[0]?.TRAN_CD);
        }
      } else if (variables?._isDeleteRow) {
        enqueueSnackbar(t("RecordRemovedMsg"), { variant: "success" });
        setFormMode("new");
        navigate("");
      } else if (!variables?._isNewRow) {
        enqueueSnackbar(t("RecordUpdatedMsg"), { variant: "success" });
        setFormMode("view");
      }
      CloseMessageBox();
    },
  });

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData: any,
    endSubmit,
    setFieldError
  ) => {
    endSubmit(true);

    let newData = {
      ...data,
    };
    let oldData = {
      ...rows,
    };
    let upd = utilFunction.transformDetailsData(newData, oldData);

    if (upd?._UPDATEDCOLUMNS.length === 0) {
      setFormMode("view");
    } else {
      const btnName = await MessageBox({
        message: "AreYouSaveThisRecord",
        messageTitle: "Confirmation",
        buttonNames: ["Yes", "No"],
        loadingBtnName: ["Yes"],
        icon: "CONFIRM",
      });
      if (btnName === "Yes") {
        mutation.mutate({
          ...newData,
          ...upd,
          COMP_CD: authState?.companyID ?? "",
          ENTERED_COMP_CD: authState?.companyID ?? "",
          ENTERED_BRANCH_CD:
            formMode === "new"
              ? authState?.user?.branchCode
              : rows?.ENTERED_BRANCH_CD,
          TRAN_DT: formMode === "new" ? authState?.workingDate : rows?.TRAN_DT,
          TRAN_CD: formMode === "new" ? "" : rows?.TRAN_CD,
          _isNewRow: formMode === "new",
        });
      }
    }
  };

  const removeEntry = () => {
    let newData = {
      ...rows,
      ENTERED_COMP_CD: authState?.companyID ?? "",
      ENTERED_BRANCH_CD:
        formMode === "new"
          ? authState?.user?.branchCode ?? ""
          : rows?.ENTERED_BRANCH_CD,
      _isDeleteRow: true,
    };

    mutation.mutate(newData);
  };
  return (
    <Fragment>
      {mutation?.isLoading ? (
        <LoaderPaperComponent />
      ) : (
        <>
          {mutation?.isError && (
            <Alert
              severity="error"
              errorMsg={mutation?.error?.error_msg ?? t("Somethingwenttowrong")}
              errorDetail={mutation?.error?.error_detail ?? ""}
              color="error"
            />
          )}

          <FormWrapper
            key={`Form60EntryForm` + formMode + screenPara}
            metaData={
              extractMetaData(Form60EntryMetaData, formMode) as MetaDataType
            }
            displayMode={formMode}
            onSubmitHandler={onSubmitHandler}
            onFormButtonClickHandel={(id, df) => {
              onFormButtonClickHandel(id, df);
            }}
            initialValues={{ ...rows }}
            formState={{
              docCD,
              MessageBox,
              formMode,
              screenPara,
              acctDtlReqPara: {
                ACCT_CD: {
                  ACCT_TYPE: "ACCT_TYPE",
                  BRANCH_CD: "BRANCH_CD",
                  SCREEN_REF: docCD ?? "",
                },
              },
            }}
            formStyle={{
              position: "relative",
              maxHeight: "calc(100vh - 150px) !important",
              background: "white",
              overflowY: "auto",
              overflowX: "hidden",
            }}
          >
            {({ isSubmitting, handleSubmit }) => {
              return (
                <>
                  {formMode === "new" && (
                    <>
                      <GradientButton
                        onClick={(event) => handleSubmit(event, "Save")}
                        disabled={isSubmitting}
                        shortcut="alt"
                        eventKey="s"
                      >
                        {t("Save")}
                      </GradientButton>

                      <GradientButton
                        onClick={() => setIsDateDialog(true)}
                        shortcut="alt"
                        eventKey="r"
                      >
                        {t("Retrieve")}
                      </GradientButton>
                    </>
                  )}

                  {formMode === "view" && (
                    <>
                      {canEditOrDelete && (
                        <GradientButton
                          onClick={async () => {
                            const btnName = await MessageBox({
                              message: "deleteCmfmMsg",
                              messageTitle: "Alert",
                              buttonNames: ["Yes", "No"],
                              loadingBtnName: ["Yes"],
                            });
                            if (btnName === "Yes") {
                              removeEntry();
                            }
                          }}
                        >
                          {t("Remove")}
                        </GradientButton>
                      )}

                      {canEditOrDelete && (
                        <GradientButton onClick={() => setFormMode("edit")}>
                          {t("Edit")}
                        </GradientButton>
                      )}

                      <GradientButton
                        onClick={() => {
                          setFormMode("new");
                          navigate("");
                        }}
                      >
                        {t("Cancel")}
                      </GradientButton>
                    </>
                  )}

                  {formMode === "edit" && (
                    <>
                      <GradientButton
                        onClick={(event) => handleSubmit(event, "Save")}
                        disabled={isSubmitting}
                      >
                        {t("Save")}
                      </GradientButton>

                      <GradientButton onClick={() => setFormMode("view")}>
                        {t("Cancel")}
                      </GradientButton>
                    </>
                  )}
                </>
              );
            }}
          </FormWrapper>
        </>
      )}
      {isDateDialog && (
        <DateRetrievalDialog
          handleClose={() => setIsDateDialog(false)}
          retrievalParaValues={retrievalParaValues}
          defaultData={{
            A_FROM_DT: authState?.workingDate, // default range
            A_TO_DT: authState?.workingDate,
          }}
        />
      )}

      {isRetrival && (
        <RetrievalGrid
          open={isRetrival}
          close={() => setIsRetrival(false)}
          setFormMode={setFormMode}
          params={retrievalParams}
        />
      )}

      {printMutation.isLoading ? (
        <Dialog
          open={true}
          PaperProps={{
            style: {
              overflow: "auto",
              padding: "10px",
              width: "600px",
              height: "100px",
            },
          }}
          maxWidth="md"
        >
          <LoaderPaperComponent />
        </Dialog>
      ) : (
        Boolean(fileBlob && fileBlob?.type?.includes("pdf")) &&
        Boolean(openPrint) && (
          <Dialog
            open={openPrint}
            PaperProps={{
              style: {
                width: "100%",
                overflow: "auto",
                padding: "10px",
                height: "100%",
              },
            }}
            maxWidth="xl"
          >
            <PDFViewer
              blob={fileBlob}
              fileName={`${"Form 60 Entry"}`}
              onClose={() => setOpenPrint(false)}
            />
          </Dialog>
        )
      )}
    </Fragment>
  );
};

export const Form60EntryFormWrapper = (props: Form60EntryFormProps) => {
  return (
    <ClearCacheProvider>
      <Form60EntryForm {...props} />
    </ClearCacheProvider>
  );
};
