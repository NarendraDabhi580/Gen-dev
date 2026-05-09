import {
  ActionTypes,
  Alert,
  ClearCacheProvider,
  GradientButton,
  ImageViewer,
  LoaderPaperComponent,
  MasterDetailsForm,
  NoPreview,
  PDFViewer,
  queryClient,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import {
  CircularProgress,
  Dialog,
  Grid,
  Paper,
  Typography,
} from "@mui/material";
import { useContext, useEffect, useRef, useState } from "react";
import { masterDtlFormMetadata } from "./masterDtlFormMetadata";
import { t } from "i18next";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import { AuthContext } from "pages_audit/auth";
import { useMutation, useQuery } from "react-query";
import * as API from "./api";
import { enqueueSnackbar } from "notistack";
import { removeKeysFromUpdateRows } from "pages_audit/pages/master/equitableMortgageMain/api";
import { format } from "date-fns";

const actions: ActionTypes[] = [
  {
    actionName: "addNewRow",
    actionLabel: "Add",
    multiple: undefined,
    alwaysAvailable: true,
  },
];

const DmsReqEntry = ({ isDataChangedRef, closeDialog, defaultView }) => {
  const [formMode, setFormMode] = useState(defaultView);
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const gridRef = useRef<any>(null);
  const isErrorFuncRef = useRef<any>(null);
  const { state: rows }: any = useLocation();
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const hasRunRef = useRef(false);
  const [docData, setDocData] = useState<any>({
    open: false,
    mimeType: "",
    data: null,
  });
  const AddNewRow = async () => {
    gridRef.current?.addNewRow(true, {
      COMP_CD: authState?.companyID,
      BRANCH_CD: authState?.user?.branchCode,
    });
  };

  const formData =
    rows?.retrieveData && Object.keys(rows?.retrieveData).length > 0
      ? rows?.retrieveData
      : rows?.[0]?.data || { COMP_CD: authState?.companyID };

  const {
    data: detailData,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery<any, any>(
    ["getBranchreqdocdtl", formData?.req_cd],
    () =>
      API.getBranchreqdocdtl({
        COMP_CD: formData?.COMP_CD ?? "",
        BRANCH_CD: formData?.BRANCH_CD ?? "",
        REQUEST_CD: formData?.REQUEST_CD ?? "",
      }),
    {
      enabled: false,
    }
  );
  const mutation = useMutation(API.saveBranchbankreq, {
    onError: async (error: any) => {
      CloseMessageBox();
    },
    onSuccess: (data, variables) => {
      if (variables._isDeleteRow === true) {
        enqueueSnackbar(t("RecordRemovedMsg"), {
          variant: "success",
        });
        queryClient.invalidateQueries(["getBranchreqData"]);
        closeDialog();
      } else {
        const message =
          defaultView === "new"
            ? t("RecordInsertedMsg")
            : t("RecordUpdatedMsg");
        enqueueSnackbar(message, {
          variant: "success",
        });
      }
      isDataChangedRef.current = true;
      isErrorFuncRef.current.endSubmit(true);
      CloseMessageBox();
      closeDialog();
    },
  });

  useEffect(() => {
    if (formData?.REQUEST_CD && formMode !== "new") {
      refetch();
    }
  }, [formData?.REQUEST_CD, formMode]);

  useEffect(() => {
    if (defaultView === "new" && !hasRunRef.current) {
      hasRunRef.current = true;
      setTimeout(() => {
        AddNewRow();
      }, 50);
    }
  }, [defaultView]);

  const inferMimeType = (base64) => {
    const binary = atob(base64.slice(0, 50)); // Read only the first 50 characters
    const charCode = binary.charCodeAt(0);

    if (charCode === 0x25 && binary.charCodeAt(1) === 0x50) {
      return "application/pdf"; // PDF
    }
    if (charCode === 0xff && binary.charCodeAt(1) === 0xd8) {
      return "image/jpeg"; // JPEG
    }
    if (charCode === 0x89 && binary.charCodeAt(1) === 0x50) {
      return "image/png"; // PNG
    }
    return "unknown";
  };

  const onSubmitHandler = async ({
    data,
    resultValueObj,
    resultDisplayValueObj,
    endSubmit,
    setFieldErrors,
    actionFlag,
  }) => {
    if (
      formMode !== "new" &&
      data?._UPDATEDCOLUMNS?.length === 0 &&
      data?.DETAILS_DATA?.isDeleteRow?.length === 0 &&
      data?.DETAILS_DATA?.isNewRow?.length === 0 &&
      data?.DETAILS_DATA?.isUpdatedRow?.length === 0
    ) {
      setFormMode("view");
    } else {
      const filteredData = removeKeysFromUpdateRows(
        data?.DETAILS_DATA,
        ["_displaySequence", "NEW_SR_CD"],
        {}
      );
      const { DETAILS_DATA, ...rest } = data;
      const requestData = {
        ...rest,
        DETAILS_DATA: filteredData,
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user?.branchCode,
        CONF_STATUS: "N",
        STATUS: "P",
        C_DOC_CODE: data?.C_DOC_CD,
        THROUGH_CHANNEL: "DMS",
        TRAN_DT: format(new Date(data?.TRAN_DT), "dd/MM/yyyy") ?? "",
      };
      // console.log(">>requestData", requestData);
      isErrorFuncRef.current = {
        data: requestData,
        endSubmit,
      };
      const btnName = await MessageBox({
        message: "SaveData",
        messageTitle: "Confirmation",
        buttonNames: ["Yes", "No"],
        icon: "CONFIRM",
        loadingBtnName: ["Yes"],
      });

      if (btnName === "Yes") {
        mutation.mutate({
          ...requestData,
        });
      }
    }
    endSubmit(true);
  };

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getBranchreqdocdtl"]);
    };
  }, []);

  return (
    <Dialog
      open={true}
      PaperProps={{
        style: {
          overflow: "auto",
          width: "100%",
          height: "auto",
        },
      }}
      maxWidth="lg"
    >
      <Grid item xs={8} sm={6} md={8}>
        {(isError || mutation?.isError) && (
          <Alert
            severity="error"
            errorMsg={mutation?.error?.error_msg ?? error?.error_msg}
            errorDetail={mutation?.error?.error_detail ?? error?.error_detail}
            color="error"
          />
        )}
        {!isLoading ? (
          <MasterDetailsForm
            key={"branchBankingreq" + formMode + detailData}
            formNameMaster={"masterDtlFormMetadata" + formMode}
            formName={formMode}
            metaData={masterDtlFormMetadata}
            ref={gridRef}
            initialData={{
              _isNewRow: formMode === "new",
              ...formData,
              DETAILS_DATA: detailData ?? [],
            }}
            displayMode={formMode}
            isLoading={isLoading || isFetching}
            onSubmitData={onSubmitHandler}
            actions={formMode === "view" ? [] : actions}
            isNewRow={formMode === "new"}
            containerstyle={{
              paddingRight: "10px",
              paddingLeft: "10px",
              paddingTop: "5px",
            }}
            onClickActionEvent={(...arg) => {
              const mimeType = inferMimeType(arg?.[2]?.DOC_IMG);
              const docData = arg?.[2]?.DOC_IMG;
              // console.log(">>mimeType", mimeType, arg?.[2]?.DOC_IMG);

              // if (mimeType === "application/pdf") {
              //   let fileData = {
              //     FILE_DATA: utilFunction.blobToFile(
              //       utilFunction.base64toBlob(arg?.[2]?.DOC_IMG, mimeType),
              //       rows?.FILE_NAME
              //     ),
              //     FILE_TYPE: rows?.FILE_TYPE,
              //     FILE_NAME: rows?.FILE_NAME,
              //   };
              //   setDocData({
              //     open: true,
              //     mimeType: mimeType,
              //     data: fileData,
              //   });
              // } else {
              setDocData({
                open: true,
                mimeType: mimeType,
                data: arg?.[2]?.DOC_IMG,
              });
              // }
              // try {
              //   let blob = new Blob(
              //     [
              //       new Uint8Array(
              //         atob(docData)
              //           .split("")
              //           .map((c) => c.charCodeAt(0))
              //       ),
              //     ],
              //     { type: "application/pdf" }
              //   );

              //   const fileObject: any = {
              //     name: docData.name ?? "",
              //     size: docData.size ?? blob.size,
              //     blob,
              //     fileExt: docData.fileExt?.toUpperCase() ?? "PDF",
              //     _mimeType: docData.mimeType ?? "application/pdf",
              //     ...docData,
              //   };
              //   setDocData({
              //     open: true,
              //     mimeType: mimeType,
              //     data: fileObject,
              //   });
              // } catch (error) {
              //   enqueueSnackbar("Failed to load the document.", {
              //     variant: "error",
              //   });
              // }
            }}
            formState={{
              docCD: docCD,
              MessageBox,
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
              padding: "10px",
            }}
            isDetailRowRequire={true}
            handelActionEvent={(data) => {
              if (data?.name === "addNewRow") {
                AddNewRow();
              }
            }}
            hideHeader={false}
          >
            {({ isSubmitting, handleSubmit }) => (
              <>
                {formMode === "new" && (
                  <>
                    <GradientButton
                      onClick={(event) => handleSubmit(event, "Save")}
                      color="primary"
                    >
                      {t("Save")}
                    </GradientButton>

                    <GradientButton onClick={closeDialog} color="primary">
                      {t("Close")}
                    </GradientButton>
                  </>
                )}

                {formMode === "edit" && (
                  <>
                    <GradientButton
                      onClick={async () => {
                        const btnName = await MessageBox({
                          message: "DeleteData",
                          messageTitle: "Confirmation",
                          buttonNames: ["Yes", "No"],
                          icon: "CONFIRM",
                          loadingBtnName: ["Yes"],
                        });

                        if (btnName === "Yes") {
                          mutation?.mutate({
                            ...formData,
                            _isDeleteRow: true,
                          });
                        }
                      }}
                      color="primary"
                    >
                      {t("Delete")}
                    </GradientButton>
                    <GradientButton
                      onClick={(event) => handleSubmit(event, "Save")}
                      endIcon={
                        isSubmitting ? <CircularProgress size={20} /> : null
                      }
                      color="primary"
                    >
                      {t("Save")}
                    </GradientButton>

                    <GradientButton
                      onClick={() => setFormMode("view")}
                      color="primary"
                    >
                      {t("Cancel")}
                    </GradientButton>
                  </>
                )}

                {formMode === "view" && (
                  <>
                    <GradientButton
                      onClick={async () => {
                        const btnName = await MessageBox({
                          message: "DeleteData",
                          messageTitle: "Confirmation",
                          buttonNames: ["Yes", "No"],
                          icon: "CONFIRM",
                          loadingBtnName: ["Yes"],
                        });

                        if (btnName === "Yes") {
                          mutation?.mutate({
                            ...formData,
                            _isDeleteRow: true,
                          });
                        }
                      }}
                      color="primary"
                    >
                      {t("Delete")}
                    </GradientButton>

                    <GradientButton
                      onClick={() => setFormMode("edit")}
                      color="primary"
                    >
                      {t("Edit")}
                    </GradientButton>

                    <GradientButton onClick={closeDialog} color="primary">
                      {t("Close")}
                    </GradientButton>
                  </>
                )}
              </>
            )}
          </MasterDetailsForm>
        ) : (
          <Paper sx={{ display: "flex", justifyContent: "center" }}>
            <LoaderPaperComponent />
          </Paper>
        )}
        {docData.open && (
          <Dialog
            open={true}
            PaperProps={{
              style: {
                width: "100%",
                overflow: "auto",
                padding: "10px",
                height: "100%",
              },
            }}
            maxWidth="md"
            onClose={() =>
              setDocData({ open: false, mimeType: "", data: null })
            }
          >
            {/* <Box sx={{ p: 1 }}>
              <UploadTarget
                existingFiles={files}
                onDrop={validateFilesAndAddToListCB}
                disabled={false}
                accept={"pdf"}
              />
            </Box> */}
            {docData.mimeType === "application/pdf" ? (
              <PDFViewer
                blob={
                  utilFunction.base64toBlob(
                    docData.data,
                    docData.mimeType
                  ) as any
                }
                fileName={""}
              />
            ) : docData.mimeType.startsWith("image") ? (
              <ImageViewer
                blob={
                  utilFunction?.base64toBlob(
                    docData.data,
                    docData.mimeType
                  ) as any
                }
                fileName={""}
              />
            ) : docData.data && docData.data.length > 0 ? (
              <NoPreview
                fileName={""}
                message={"No preview available for the file"}
              />
            ) : (
              <div style={{ padding: "9px" }}>
                <Typography>{t("Nofilefoundtopreview")}</Typography>
              </div>
            )}
          </Dialog>
        )}
      </Grid>
    </Dialog>
  );
};

export const DmsReqEntryForm = ({
  isDataChangedRef,
  closeDialog,
  defaultView,
}) => {
  return (
    <ClearCacheProvider>
      <DmsReqEntry
        defaultView={defaultView}
        isDataChangedRef={isDataChangedRef}
        closeDialog={closeDialog}
      />
    </ClearCacheProvider>
  );
};
