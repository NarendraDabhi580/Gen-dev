import { useRef, useCallback, useContext, useEffect, useState } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "react-query";
import * as API from "../api";
import { AuthContext } from "pages_audit/auth";
import { useTranslation } from "react-i18next";
import {
  usePopupContext,
  Alert,
  GridWrapper,
  ActionTypes,
  queryClient,
  ClearCacheProvider,
} from "@acuteinfo/common-base";
import { useSnackbar } from "notistack";
import { DynamicReportCreationGridMetaData } from "./dynamicReportDataGridMetadata";
import { DynamicReportCreationFormWrapper } from "../masterDetailForm/masterDetailEntryForm";
const actions: ActionTypes[] = [
  {
    actionName: "add",
    actionLabel: "Add",
    multiple: undefined,
    alwaysAvailable: true,
    shortcut: "alt",
    eventKey: "n",
  },
  {
    actionName: "view-details",
    actionLabel: "View Detail",
    multiple: false,
    rowDoubleClick: true,
  },
  {
    actionName: "Delete",
    actionLabel: "Delete",
    multiple: false,
  },
];

export const DynamicReportCreationGrid1 = () => {
  const navigate = useNavigate();
  const isDataChangedRef = useRef(false);
  const { authState } = useContext(AuthContext);
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const { MessageBox, CloseMessageBox } = usePopupContext();

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(
    ["getDynamicReportData", authState?.companyID, authState?.user?.branchCode],
    () =>
      API.getDynamicReportData({
        companyID: authState?.companyID ?? "",
        branchCode: authState?.user?.branchCode ?? "",
      })
  );
  const deleteMutation = useMutation(API.DynamicReportCreationDML, {
    onError: async (error: any) => {
      CloseMessageBox();
    },
    onSuccess: () => {
      CloseMessageBox();
      refetch();
      enqueueSnackbar(t("RecordRemovedMsg"), {
        variant: "success",
      });
    },
  });
  const setCurrentAction = useCallback(
    async (data) => {
      if (data?.name === "Delete") {
        const btnName = await MessageBox({
          message: "DeleteData",
          messageTitle: "Confirmation",
          buttonNames: ["Yes", "No"],
          loadingBtnName: ["Yes"],
          icon: "CONFIRM",
        });
        if (btnName === "Yes") {
          deleteMutation.mutate({
            ...data?.rows?.[0]?.data,
            ALL_DEL: "Y",
            ENTERED_COMP_CD: data?.rows?.[0]?.data?.COMP_CD,
            ENTERED_BRANCH_CD: data?.rows?.[0]?.data?.BRANCH_CD,
            _isDeleteRow: true,
          });
        }
      }
      navigate(data?.name, {
        state: data?.rows,
      });
    },
    [navigate]
  );

  const handleDialogClose = useCallback(() => {
    navigate(".");
    if (isDataChangedRef.current === true) {
      refetch();
      isDataChangedRef.current = false;
    }
  }, []);
  useEffect(() => {
    return () => {
      queryClient.removeQueries([
        "getDynamicReportData",
        authState?.companyID,
        authState?.user?.branchCode,
      ]);
    };
  }, []);

  return (
    <>
      {(isError || deleteMutation.isError) && (
        <Alert
          severity="error"
          errorMsg={
            error?.error_msg ||
            deleteMutation?.error?.error_msg ||
            t("Somethingwenttowrong")
          }
          errorDetail={
            error?.error_detail || deleteMutation?.error?.error_detail || ""
          }
          color="error"
        />
      )}

      <GridWrapper
        key={"DynamicReportCreationrGrid"}
        finalMetaData={DynamicReportCreationGridMetaData}
        data={data ?? []}
        setData={() => null}
        loading={isLoading || isFetching}
        actions={actions}
        setAction={setCurrentAction}
        refetchData={refetch}
        enableExport={true}
      />
      <Routes>
        <Route
          path="add/*"
          element={
            <DynamicReportCreationFormWrapper
              isDataChangedRef={isDataChangedRef}
              closeDialog={handleDialogClose}
              defaultView={"new"}
            />
          }
        />
        <Route
          path="view-details/*"
          element={
            <DynamicReportCreationFormWrapper
              isDataChangedRef={isDataChangedRef}
              closeDialog={handleDialogClose}
              defaultView={"view"}
            />
          }
        />
      </Routes>
    </>
  );
};

export const DynamicReportCreationGrid = () => {
  return (
    <ClearCacheProvider>
      <DynamicReportCreationGrid1 />
    </ClearCacheProvider>
  );
};
