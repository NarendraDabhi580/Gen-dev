import {
  ActionTypes,
  ClearCacheProvider,
  FileUploadControl,
  GradientButton,
  LoaderPaperComponent,
  MasterDetailsForm,
  PDFViewer,
  queryClient,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { masterDtlFormMetadata } from "./inwardClearingAutoGridMetadata";
import { useContext, useRef, useState } from "react";
import { AuthContext } from "pages_audit/auth";
import {
  getdocCD,
  handleDisplayMessages,
} from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import { t } from "i18next";
import { Dialog } from "@mui/material";
import {
  buildMultipleFileUploadFormData,
  convertToCustomFormat,
} from "./helper";
import { useMutation, useQuery } from "react-query";
import * as API from "./api";
import { enqueueSnackbar } from "notistack";
import { getReportBlobdata } from "pages_audit/pages/jasperReport/commonReport/api";
import { CtsFolderUpload } from "./ctsFolderUpload";
import { format } from "date-fns";
import { getClearingCentreDDW } from "../chequeReturnAuto/api";

const InwardClearingAuto = () => {
  const [formMode, setFormMode] = useState<"new" | "edit" | "view">("new");

  const formRef = useRef<any>();
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const canProcess = useRef(false);
  const [inwardAppState, setInwardAppAppState] = useState({
    isImportWindow: false,
    gridData: [] as any[],
    uploadedFiles: [] as any[],
    formData: {} as Record<string, any>,
    isAllSelected: false as boolean,
    fileBlob: "" as any,
    isReportOpen: false as boolean,
    btnVisibility: "" as string,
    isFolderSelection: false as boolean,
    responseBatchId: "" as string,
    allowRevertBack: "" as string,
    compressRatio: "25" as string,
  });
  const { data } = useQuery<any, any>(["getModeMasterData"], () =>
    getClearingCentreDDW({
      COMP_CD: authState?.companyID,
      BRANCH_CD: authState?.user?.branchCode,
    })
  );

  const actions: ActionTypes[] = [
    {
      actionName: "SelectAll",
      actionLabel: inwardAppState.isAllSelected
        ? t("DeselectAll")
        : t("SelectAll"),
      alwaysAvailable: true,
      multiple: undefined,
      shortcut: "alt",
      eventKey: "s",
    },
    {
      actionName: "Report",
      actionLabel: "Report",
      alwaysAvailable: true,
      multiple: undefined,
      shortcut: "alt",
      eventKey: "r",
    },
    {
      actionName: "sendMail",
      actionLabel: "sendMail",
      alwaysAvailable: true,
      multiple: undefined,
    },
  ];

  const fetchData = useMutation(API.fetchRecords, {
    onError: (error: any) => {
      CloseMessageBox();
    },
    onSuccess: async (data) => {
      if (!data?.length) {
        await MessageBox({
          message: t("noCtsInwardClearingFound", {
            workingDate:
              format(new Date(authState?.workingDate), "dd-MMM-yyyy") ?? "",
          }),
          messageTitle: "NoRecordFound",
          icon: "INFO",
        });
      } else {
        setInwardAppAppState((prev) => ({
          ...prev,
          gridData: data,
        }));
        masterDtlFormMetadata.detailsGrid.columns =
          masterDtlFormMetadata.detailsGrid.columns.filter(
            (col) => col.accessor !== "FILE_ID"
          );

        enqueueSnackbar(t("success"), {
          variant: "success",
        });
      }
      CloseMessageBox();
    },
  });
  const revertBackFile = useMutation(API.revertBack, {
    onError: (error: any) => {
      CloseMessageBox();
    },
    onSuccess: async (data) => {
      if (!data?.length) {
        await MessageBox({
          messageTitle: "ValidationFailed",
          message: "clearingNotImportedmsg",
          defFocusBtnName: "Ok",
          icon: "INFO",
        });
      } else {
        setInwardAppAppState((prev) => ({
          ...prev,
          gridData: data,
        }));
        canProcess.current = true;
        const columnExists = masterDtlFormMetadata.detailsGrid.columns.some(
          (col) => col.accessor === "FILE_ID"
        );

        if (!columnExists) {
          masterDtlFormMetadata.detailsGrid.columns.push({
            accessor: "FILE_ID",
            columnName: "fileId",
            sequence: 6,
            alignment: "right",
            componentType: "default",
            width: 150,
            minWidth: 150,
            maxWidth: 150,
          });
        }
        enqueueSnackbar(t("success"), {
          variant: "success",
        });
      }
      CloseMessageBox();
    },
  });
  const insertData = useMutation(API.insertRecords, {
    onError: (error: any) => {
      CloseMessageBox();
    },
    onSuccess: async (data) => {
      setInwardAppAppState((prev) => ({
        ...prev,
        gridData: [],
        formData: {},
        responseBatchId: data?.[0]?.BATCH_ID ?? "",
      }));
      const result: any = await handleDisplayMessages(data, MessageBox, {
        onYes: () => {
          setInwardAppAppState((prev) => ({
            ...prev,
            isFolderSelection: true,
          }));
        },
      });
      if (result?.O_STATUS === "0") {
        enqueueSnackbar(t("success"), {
          variant: "success",
        });
      }
    },
  });
  const viewreport = useMutation(getReportBlobdata, {
    onError: (error: any) => {
      CloseMessageBox();
    },
    onSuccess: (data) => {
      let blobData = utilFunction.blobToFile(data, "");
      if (blobData) {
        setInwardAppAppState((prev) => ({
          ...prev,
          fileBlob: data,
          isReportOpen: true,
        }));
      }

      CloseMessageBox();
    },
  });
  const report = useMutation(API.getReport, {
    onError: (error: any) => {
      CloseMessageBox();
    },
    onSuccess: (data) => {
      viewreport?.mutate({
        REQ_PARA: { RESPONSE: data, A_FROM_DT: authState?.workingDate ?? "" },
        OTHER_REQ_PARA: {
          SCREEN_REF: docCD,
          A_FROM_DT: authState?.workingDate ?? "",
        },
      });

      CloseMessageBox();
    },
  });
  const processFile = useMutation(API.processRevertBack, {
    onError: (error: any) => {
      CloseMessageBox();
    },
    onSuccess: (data) => {
      enqueueSnackbar(t("success"), {
        variant: "success",
      });
      CloseMessageBox();
      setInwardAppAppState((prev) => ({
        ...prev,
        gridData: [],
        formData: {},
        isAllSelected: false,
        isReportOpen: false,
      }));
      canProcess.current = false;
      queryClient?.clear();
    },
  });

  const handleFormButtonClick = async (id, dependent) => {
    const FormRefData = await formRef.current?.getFieldData();
    setInwardAppAppState((prev) => ({
      ...prev,
      formData: FormRefData,
    }));
    if (id === "IMPORT") {
      let result = await formRef?.current?.GetGirdData?.();

      const selectedRecords = (result || []).filter(
        (item) => item.ACT_FLAG === "Y"
      );
      if (
        inwardAppState?.gridData?.length === 0 ||
        selectedRecords?.length === 0
      ) {
        await MessageBox({
          messageTitle: "InvalidData",
          message: "invalidFileMsg",
          icon: "ERROR",
        });
      } else {
        const extracted =
          inwardAppState?.gridData?.map((item) => ({
            BLOB: item.BLOB,
            TRAN_CD: item.TRAN_CD,
            BATCH_ID: "",
            ...item,
          })) || [];
        const selectedRecords = (result || [])
          .filter((item) => item.ACT_FLAG === "Y")
          .map(
            ({
              FILE_NM,
              FILE_ID,
              TRAN_CD,
              TOTAL_RECORD,
              PATH,
              ENTERED_COMP_CD,
              ENTERED_BRANCH_CD,
              TRN_AMT,
              BLOB,
            }) => ({
              FILE_NM,
              TOTAL_RECORD,
              PATH,
              BLOB,
              ...(inwardAppState?.btnVisibility === "Y" && {
                TRAN_CD,
                BATCH_ID: "",
                FILE_ID,
                TRN_AMT,
                ENTERED_BRANCH_CD,
                ENTERED_COMP_CD,
              }),
            })
          );

        const finalFormData = buildMultipleFileUploadFormData({
          blobArray: selectedRecords,
          customRequestFields: {
            CTS_APP: inwardAppState?.btnVisibility,
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: authState?.user?.baseBranchCode ?? "",
            ...inwardAppState?.formData,
            CLG_TRAN_CD: inwardAppState?.formData?.TRAN_CD,
            CTS_AUTO_FLG: inwardAppState?.btnVisibility,
            FILE_DATA: selectedRecords ?? [],
            SCREEN_REF: docCD,
            ...(inwardAppState?.btnVisibility === "Y" && {
              // BATCH_ID: data?.[0]?.BATCH_ID ?? "",
              ENTERED_BRANCH_CD: authState?.user?.branchCode ?? "",
              ENTERED_COMP_CD: authState?.companyID ?? "",
              BW_FLAG: "Y",
              BACK_FLAG: "Y",
            }),
          },
        });
        const btnName = await MessageBox({
          message: t("AreYouSureToInsertFileData"),
          messageTitle: "Confirmation",
          buttonNames: ["Yes", "No"],
          loadingBtnName: ["Yes"],
          icon: "CONFIRM",
        });
        if (btnName === "Yes") {
          insertData.mutate(finalFormData);
        }
      }
    } else if (id === "FETCH") {
      fetchData.mutate({
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: authState?.user?.branchCode ?? "",
        TRAN_DT: authState?.workingDate ?? "",
      });
    } else if (id === "OPEN") {
      if (FormRefData?.TRAN_CD) {
        setInwardAppAppState((prev) => ({
          ...prev,
          isImportWindow: true,
        }));
      } else {
        await MessageBox({
          messageTitle: "Alert",
          message: "selectClearingCenter",
          icon: "ERROR",
        });
      }
    } else if (id === "REVERTBACK") {
      if (data?.[0]?.ALLOW_REVERT === "R") {
        await MessageBox({
          message: t("revertBackRestrictMsg"),
          messageTitle: "ValidationFailed",
          icon: "ERROR",
        });
      } else {
        revertBackFile.mutate({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          CLG_TRAN_CD: inwardAppState?.formData?.TRAN_CD,
        });
      }
    } else if (id === "PROCESS") {
      let result = await formRef?.current?.GetGirdData?.();
      const selectedRecords = (result || [])
        .filter((item) => item.ACT_FLAG === "Y")
        .map(({ FILE_NM, BATCH_ID, FILE_ID, CLG_TRAN_CD }) => ({
          FILE_NM,
          BATCH_ID,
          FILE_ID,
          CLG_TRAN_CD: CLG_TRAN_CD ?? inwardAppState?.formData?.TRAN_CD,
        }));
      if (
        inwardAppState?.gridData?.length === 0 ||
        selectedRecords?.length === 0
      ) {
        await MessageBox({
          messageTitle: "ValidationFailed",
          message: "revertBackFileMsg",
          icon: "ERROR",
        });
      } else {
        const buttonName = await MessageBox({
          messageTitle: "Confirmation",
          message: "sureTorevertBack",
          buttonNames: ["Yes", "No"],
          defFocusBtnName: "Yes",
          loadingBtnName: ["Yes"],
          icon: "CONFIRM",
        });
        if (buttonName === "Yes") {
          processFile.mutate({
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: authState?.user?.branchCode ?? "",
            CLG_TRAN_CD: inwardAppState?.formData?.TRAN_CD,
            // BATCH_ID: data?.[0]?.BATCH_ID ?? "",
            ...selectedRecords?.[0],
            DETAILS_DATA: {
              isNewRow: [],
              isUpdatedRow: [],
              isDeleteRow: [...selectedRecords],
            },
          });
        }
      }
    }
  };

  const uploadFile = (base64) => {
    setInwardAppAppState((prev) => ({
      ...prev,
      gridData: [],
    }));
    const processedResults = convertToCustomFormat(base64);
    masterDtlFormMetadata.detailsGrid.columns =
      masterDtlFormMetadata.detailsGrid.columns.filter(
        (col) => col.accessor !== "FILE_ID"
      );
    setInwardAppAppState((prev) => ({
      ...prev,
      uploadedFiles: base64,
      gridData: processedResults ?? [],
      isImportWindow: false,
    }));
  };

  const handleActionClick = async (data) => {
    if (data?.name === "SelectAll") {
      setInwardAppAppState((prev) => {
        const newSelectState = !prev.isAllSelected;
        const nextFlag = newSelectState ? "Y" : "N";

        return {
          ...prev,
          isAllSelected: newSelectState,
          gridData: (prev?.gridData || []).map((item) => ({
            ...item,
            ACT_FLAG: nextFlag,
          })),
        };
      });
    } else if (data?.name === "Report") {
      report.mutate({
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user?.branchCode,
        DETAILS_DATA: inwardAppState?.gridData,
        SCREEN_REF: docCD,
        WORKING_DT: authState?.workingDate,
      });
    }
  };

  return (
    <>
      <MasterDetailsForm
        key={
          "inwardClearingAuto" +
          formMode +
          JSON.stringify(inwardAppState?.gridData)
        }
        formNameMaster={"inwardClearingAuto" + formMode}
        formName={formMode}
        metaData={masterDtlFormMetadata}
        ref={formRef}
        initialData={{
          _isNewRow: formMode === "new",
          ...inwardAppState.formData,
          DETAILS_DATA: inwardAppState.gridData,
        }}
        displayMode={formMode}
        isError={
          fetchData.isError ||
          insertData.isError ||
          report?.isError ||
          processFile?.isError ||
          revertBackFile?.isError
        }
        errorObj={
          fetchData.error ||
          insertData.error ||
          report?.error ||
          processFile?.error ||
          revertBackFile?.error
        }
        isLoading={
          fetchData?.isLoading ||
          insertData?.isLoading ||
          report?.isLoading ||
          processFile?.isLoading ||
          revertBackFile?.isLoading
        }
        onSubmitData={() => {}}
        onFormButtonClickHandel={handleFormButtonClick}
        actions={actions}
        onFormDataChange={(_, field) => {
          field?.value &&
            setInwardAppAppState((prev) => ({
              ...prev,
              btnVisibility: field?.optionData?.[0]?.CTS_APP ?? "",
              allowRevertBack: field?.optionData?.[0]?.ALLOW_REVERT ?? "",
            }));
        }}
        isNewRow={formMode === "new"}
        containerstyle={{
          paddingRight: "10px",
          paddingLeft: "10px",
          paddingTop: "5px",
        }}
        setDataOnFieldChange={async (action, payload) => {
          if (action === "RATIO" && Boolean(payload?.COMPRESSION_RATIO)) {
            setInwardAppAppState((prev) => ({
              ...prev,
              compressRatio: payload?.COMPRESSION_RATIO || "25",
            }));
          }
        }}
        formState={{
          docCD: docCD,
          MessageBox,
          refId: canProcess,
        }}
        formStyle={{
          background: "white",
          padding: "10px",
        }}
        isDetailRowRequire={true}
        hideHeader={false}
        handelActionEvent={handleActionClick}
      />

      <Dialog
        fullWidth
        maxWidth="md"
        open={
          fetchData.isLoading || report?.isLoading || revertBackFile?.isLoading
        }
        PaperProps={{
          style: {
            borderRadius: 12,
            padding: "24px",
          },
        }}
      >
        <LoaderPaperComponent />
      </Dialog>
      <Dialog fullWidth maxWidth="md" open={inwardAppState?.isImportWindow}>
        <FileUploadControl
          editableFileName={false}
          allowedExtensions={["xlsx", "pdf", "csv", "txt", "xls", "TXT"]}
          allowMultipleFilesSelection={true}
          maxAllowedSize={1024 * 1024 * 10}
          onClose={() => {
            setInwardAppAppState((prev) => ({
              ...prev,
              isImportWindow: false,
            }));
          }}
          onUpload={(_, __, ___, base64) => uploadFile(base64)}
          gridProps={{}}
          defaultFileData={[]}
        />
      </Dialog>

      <Dialog
        open={inwardAppState?.isReportOpen}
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
          blob={inwardAppState?.fileBlob}
          fileName={`${"Fd Interest Calculator"}`}
          onClose={() => {
            setInwardAppAppState((prev) => ({
              ...prev,
              isReportOpen: false,
            }));
          }}
        />
      </Dialog>
      {inwardAppState?.isFolderSelection && (
        <>
          <CtsFolderUpload
            open={inwardAppState?.isFolderSelection}
            batchId={inwardAppState?.responseBatchId ?? ""}
            setInwardAppAppState={setInwardAppAppState}
            compressRatio={inwardAppState?.compressRatio}
          />
        </>
      )}
    </>
  );
};
export const InwardClearingAutoNewMain = () => (
  <ClearCacheProvider>
    <InwardClearingAuto />
  </ClearCacheProvider>
);
