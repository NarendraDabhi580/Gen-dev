import { Dialog } from "@mui/material";
import { useContext, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import { useMutation, useQuery } from "react-query";
import { useTranslation } from "react-i18next";
import * as API from "../api";

import {
  usePopupContext,
  InitialValuesType,
  SubmitFnType,
  FormWrapper,
  MetaDataType,
  extractMetaData,
  queryClient,
  ClearCacheProvider,
  LoaderPaperComponent,
  utilFunction,
} from "@acuteinfo/common-base";
import { Alert } from "@acuteinfo/common-base";
import { FormActionButtons } from "components/common/CommonButton";
import { DynamicReportCreationFormMetaData } from "./mstDtlEntryFormMetadata";
import DetailsDataGrid from "../lqDtldataGrid/lqDtldataGrid";
import { DynamicReportCreationFormProps, FormMode } from "../types";
import { GridApi } from "ag-grid-community";
import { ALLOWED_LQ_KEYS } from "../allowedkeys";
import { AuthContext } from "pages_audit/auth";
import { format } from "date-fns";
import { CUSTOM_DATE_FORMAT } from "components/utilFunction/constant";
export const getGridData = (gridApi: GridApi | undefined) => {
  const rowData: any[] = [];

  gridApi?.forEachNode((node) => {
    const filteredData: any = {};

    ALLOWED_LQ_KEYS.forEach((key) => {
      const value = node.data?.[key];
      filteredData[key] = value ?? "";
    });

    rowData.push(filteredData);
  });

  return rowData;
};
const DynamicReportCreationForm = ({
  isDataChangedRef,
  closeDialog,
  defaultView,
}: DynamicReportCreationFormProps) => {
  const [formMode, setFormMode] = useState<FormMode>(defaultView as FormMode);
  const { state: rows }: Record<string, any> = useLocation();
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { t } = useTranslation();
  const gridApi = useRef<any>();
  const xhbrReqDataRef = useRef<any[]>([]);
  const subGridApi = useRef<any>();
  const [data, setData] = useState<Record<string, any>[]>([{ FORMULA: "T__" }]);
  const { authState } = useContext(AuthContext);
  const isErrorFuncRef = useRef<any>(null);

  const mutation: any = useMutation(API.DynamicReportCreationDML, {
    onError: () => CloseMessageBox(),
    onSuccess: (_, submitData) => {
      if (submitData?.FLAG === "D") {
        enqueueSnackbar(t("RecordRemovedMsg"), { variant: "success" });
      } else {
        enqueueSnackbar(
          submitData?._isNewRow
            ? t("RecordInsertedMsg")
            : t("RecordUpdatedMsg"),
          { variant: "success" }
        );

        isDataChangedRef.current = true;
        CloseMessageBox();
        closeDialog();
      }
    },
  });

  const {
    data: retrievedData,
    isLoading,
    isError,
    error,
  } = useQuery(
    ["getLqDtlData"],
    () =>
      API.getLqDtlData({
        COMP_CD: rows?.[0]?.data?.COMP_CD ?? "",
        BRANCH_CD: rows?.[0]?.data?.BRANCH_CD ?? "",
        TRAN_CD: rows?.[0]?.data?.TRAN_CD ?? "",
      }),
    {
      enabled: formMode !== "new",
    }
  );

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData: any,
    endSubmit,
    setFieldError
  ) => {
    endSubmit(true);
    data.STORE_DATA = data?.STORE_DATA ? "Y" : "N";
    data.EFF_DATE = data.EFF_DATE
      ? format(new Date(data.EFF_DATE), CUSTOM_DATE_FORMAT?.APP_DATE_FORMAT)
      : "";

    let newData = {
      ...data,
    };
    let oldData = {
      ...rows?.[0]?.data,
    };
    let upd = utilFunction.transformDetailsData(newData, oldData);

    const XHRB_DTL = xhbrReqDataRef?.current;

    const lqData = getGridData(gridApi.current);

    const result = lqData
      .filter((obj) => obj.SR_CD)
      .map((obj) => {
        const { SDT, REQ, ...rest } = obj;

        return {
          ...rest,
        };
      });

    const mergedREQ = lqData.reduce(
      (acc, obj) => {
        if (obj.REQ) {
          acc.isNewRow.push(...(obj.REQ.isNewRow || []));
          acc.isUpdatedRow.push(...(obj.REQ.isUpdatedRow || []));
          acc.isDeleteRow.push(...(obj.REQ.isDeleteRow || []));
        }
        return acc;
      },
      { isNewRow: [], isUpdatedRow: [], isDeleteRow: [] }
    );

    const updPara1 = utilFunction.transformDetailDataForDML(
      formMode !== "new" ? retrievedData : [],
      result ?? [],
      ["LINE_NO"]
    );
    isErrorFuncRef.current = {
      data: {
        ...newData,
        ...upd,
        TRAN_CD:
          formMode === "new"
            ? maxTransCd?.[0]?.TRAN_CD
            : rows?.[0]?.data?.TRAN_CD,
        DETAILS_DATA: updPara1,
        SDT: mergedREQ,
        XHRB_DTL,
        FLAG: "A",
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user?.branchCode,
        _isNewRow: defaultView === "new" ? true : false,
      },
      displayData,
      endSubmit,
      setFieldError,
    };

    const btnName = await MessageBox({
      message: "SaveData",
      messageTitle: "Confirmation",
      buttonNames: ["Yes", "No"],
      loadingBtnName: ["Yes"],
      icon: "CONFIRM",
    });
    if (btnName === "Yes") {
      mutation.mutate({
        ...isErrorFuncRef.current?.data,
      });
    }
  };

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getLqDtlData"]);
    };
  }, []);

  const {
    data: maxTransCd,
    isLoading: isMaxTransLoading,
    isError: isMaxTransError,
    error: maxTransError,
  } = useQuery<any, any>(
    ["gemaxTransCd"],
    () =>
      API.getMaxTranCd({
        COMP_CD: rows?.[0]?.data?.COMP_CD ?? "",
        BRANCH_CD: rows?.[0]?.data?.BRANCH_CD ?? "",
      }),
    {
      enabled: formMode === "new",
    }
  );
  const hasError = mutation.isError || isError || isMaxTransError;

  const errorSource = mutation.isError
    ? mutation.error
    : isError
    ? error
    : maxTransError;

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["gemaxTransCd"]);
    };
  }, []);

  return (
    <Dialog
      fullWidth
      maxWidth="xl"
      open={true}
      onKeyUp={(e) => e.key === "Escape" && closeDialog()}
    >
      {hasError && (
        <Alert
          severity="error"
          color="error"
          errorMsg={errorSource?.error_msg || t("Somethingwenttowrong")}
          errorDetail={errorSource?.error_detail || t("Somethingwenttowrong")}
        />
      )}
      {isMaxTransLoading ? (
        <LoaderPaperComponent />
      ) : (
        <>
          <FormWrapper
            key={`DynamicRptForm-${formMode}`}
            metaData={
              extractMetaData(
                DynamicReportCreationFormMetaData,
                formMode
              ) as MetaDataType
            }
            displayMode={formMode}
            onSubmitHandler={onSubmitHandler}
            initialValues={
              {
                TRAN_CD:
                  formMode === "new"
                    ? maxTransCd?.[0]?.TRAN_CD ?? ""
                    : rows?.[0]?.data?.TRAN_CD,
                EFF_DATE:
                  formMode === "new"
                    ? authState?.workingDate
                    : rows?.[0]?.data?.EFF_DATE,
                DESCRIPTION_WIDTH:
                  formMode === "new"
                    ? "2793"
                    : rows?.[0]?.data?.DESCRIPTION_WIDTH,
                ...(rows?.[0]?.data || {}),
              } as InitialValuesType
            }
            formState={{
              MessageBox,
              TRAN_CD: maxTransCd?.[0]?.TRAN_CD,
              formMode,
            }}
            setDataOnFieldChange={(action, payload) => {
              if (action === "DATA") setData(payload);
            }}
            formStyle={{ background: "white" }}
          >
            {({ isSubmitting, handleSubmit }) => (
              <FormActionButtons
                formMode={formMode}
                disable={isSubmitting}
                endIcon
                handleOnSave={(e) => handleSubmit(e, "save")}
                handleOnCancel={() => setFormMode("view")}
                handleOnEdit={() => setFormMode("edit")}
                handleOnClose={closeDialog}
              />
            )}
          </FormWrapper>
          <DetailsDataGrid
            isLoading={isLoading}
            rowData={formMode === "new" ? data : retrievedData}
            gridApi={gridApi}
            formMode={formMode}
            subGridApi={subGridApi}
            row={{
              ...rows,
              TRAN_CD: maxTransCd?.[0]?.TRAN_CD || "",
            }}
            xhbrReqDataRef={xhbrReqDataRef}
            mutation={mutation}
          />
        </>
      )}
    </Dialog>
  );
};

export const DynamicReportCreationFormWrapper = ({
  isDataChangedRef,
  closeDialog,
  defaultView,
}: DynamicReportCreationFormProps) => (
  <ClearCacheProvider>
    <DynamicReportCreationForm
      isDataChangedRef={isDataChangedRef}
      closeDialog={closeDialog}
      defaultView={defaultView}
    />
  </ClearCacheProvider>
);
