import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  ClearCacheProvider,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { AuthContext } from "pages_audit/auth";
import { shareAppGridMetadata } from "./shareAppGridMetadata";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { useTranslation } from "react-i18next";
import { Paper, Typography } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { CustomRetrieval } from "pages_audit/pages/reports/reportsRetrieval/customRetrieval";
import {
  retrievalTypeMetadata,
  shareAppRetrievalMetadata,
} from "./retrievalMetadata";
import { useMutation } from "react-query";
import * as API from "./api";
import { ShareAppRowRenderer } from "./shareAppRowRenderer";
import { getGridRowData } from "components/agGridTable/utils/helper";
import { Box } from "@mui/system";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import { FormMode } from "pages_audit/pages/master/dynamicReportCreation/types";
import { GridApi } from "ag-grid-community";
import { enqueueSnackbar } from "notistack";

const CONFIRM_FIELDS: Record<string, string> = {
  MEETING_NO: "confirmMeetingNoMsg",
  MEETING_DT: "confirmMeetingDateMsg",
};
export const getGridData = (gridApi: GridApi | undefined) => {
  const rowData: any[] = [];

  gridApi?.forEachNode((node) => {
    const cleanedData = Object.fromEntries(
      Object.entries(node.data || {})
        .filter(([key]) => !(key === "errors" || key.includes("_OPT")))
        .map(([key, value]) => [key, value ?? ""])
    );

    rowData.push(cleanedData);
  });

  return rowData;
};

function normalizeColumns(cols: any[]): any[] {
  return cols
    .filter((c) => c.shouldExclude !== true)
    .map((col) => {
      const fieldName = col.field || col.accessor;
      const isViewMode = col.formMode === "view";

      const readonlyFn =
        typeof col.isReadOnly === "function" ? col.isReadOnly : undefined;
      const editable = (params: any) => {
        if (isViewMode) return false;

        if (readonlyFn !== undefined) {
          return !readonlyFn({
            data: params.data!,
            fieldName: fieldName,
          });
        }
        return col.isReadOnly !== true;
      };

      return {
        ...col,
        field: fieldName,
        editable,
        hide: false,
        validate: col.validate,
        options: col.options,
        validationRunOn: col.validationRunOn,
        displayComponentType: col.displayComponentType || col.cellRenderer,
        postValidationSetCrossFieldValues:
          col.postValidationSetCrossFieldValues,
      };
    });
}

const ShareAppProcessGrid = () => {
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  let currentPath = useLocation().pathname;
  const { t } = useTranslation();
  const gridApiRef = useRef<any>(null);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const [formMode, setFormMode] = useState<FormMode>("view" as FormMode);

  const [shareAppState, setShareAppState] = useState({
    isSanctioned: true,
    retrievalMode: "MAIN" as "MAIN" | "TYPE" | null,
    statusType: {} as Record<string, any>,
    gridData: [] as any[],
    summary: {
      s: 0,
      r: 0,
      p: 0,
      total: 0,
    },
  });

  useEffect(() => {
    if (typeof document !== "undefined") {
      const style = document.createElement("style");
      style.id = "permanent-grid-layout-fix";
      style.innerHTML = `
          .ag-header { display: none !important; height: 0 !important; }
          .ag-body-horizontal-scroll { display: none !important; height: 0 !important; }
          .ag-body-viewport { overflow-x: hidden !important; }
          .ag-root-wrapper { border: none !important; }
        `;
      document.head.appendChild(style);

      return () => {
        const existingStyle = document.getElementById(
          "permanent-grid-layout-fix"
        );
        if (existingStyle) {
          existingStyle.remove();
        }
      };
    }
  }, []);

  const confirmAction = async (msg: string) =>
    (await MessageBox({
      message: msg,
      messageTitle: "Confirmation",
      buttonNames: ["Yes", "No"],
      icon: "CONFIRM",
    })) === "Yes";

  const handleCellConfirm = async ({ api, colDef, node }: any) => {
    const field = colDef.field;
    if (!field || !CONFIRM_FIELDS[field]) return;

    api.stopEditing?.();
    if (await confirmAction(CONFIRM_FIELDS[field])) {
      const val = node?.data?.[field];
      api.forEachNode((row: any) => row.setDataValue(field, val));
    }
  };
  const mutation = useMutation(API.getProceed, {
    onError: (error: any) => {
      CloseMessageBox();
    },
    onSuccess: (data) => {
      enqueueSnackbar(t("RecordInsertedMsg"), {
        variant: "success",
      });
      setShareAppState((prev) => ({
        ...prev,
        gridData: [],
        retrievalMode: "MAIN",
      }));
      CloseMessageBox();
    },
  });

  const retrievalParaData = useMutation(API.getRetrievalGridData, {
    onSuccess: (data) => {
      setShareAppState((prev) => ({
        ...prev,
        gridData: data ?? [],
        retrievalMode: null,
      }));
      setShareAppState((prev) => ({
        ...prev,
        isSanctioned: !prev.isSanctioned,
      }));
      setFormMode("view");
    },
    onError: () => CloseMessageBox(),
  });

  const handleRetrievalSubmit = (data: any[]) => {
    const result = data.reduce((acc, item) => {
      const rawValue = item.value?.displayValue || "";
      const cleanValue = rawValue.trim().replace(/,\s+/g, ",");
      return { ...acc, [item.id]: cleanValue };
    }, {});

    if (shareAppState.retrievalMode === "MAIN") {
      setShareAppState((prev) => ({
        ...prev,
        retrievalMode: "TYPE",
        statusType: result,
      }));
    } else {
      const finalParams = {
        ...shareAppState.statusType,
        ...result,
        COMP_CD: authState?.companyID ?? "",
      };
      setShareAppState((prev) => ({ ...prev, retrievalMode: null }));
      retrievalParaData.mutate(finalParams);
    }
  };
  const processedColumns = useMemo(() => {
    const title = utilFunction.getDynamicLabel(
      currentPath,
      authState?.menulistdata,
      true
    );
    shareAppGridMetadata.GridMetaDataType.gridLabel = title;
    const rawCols = shareAppGridMetadata.columns({
      authState,
      formState: {
        MessageBox,
        docCD,
        workingDate: authState?.workingDate ?? "",
      },
    });
    const finalCols = rawCols.map((col: any) => ({
      ...col,
      formMode: formMode,
    }));
    return normalizeColumns(finalCols);
  }, [authState, formMode]);

  const buttons = [
    {
      label: t(
        shareAppState.isSanctioned
          ? "selectAllForPending"
          : "selectAllForSanction"
      ),
      onClick: () => {
        const isCurrentlySanctioned = shareAppState.isSanctioned;
        gridApiRef.current?.forEachNode((node: any) => {
          const rowData = node?.data;
          if (!rowData) return;
          if (!isCurrentlySanctioned) {
            if (rowData.PROCESS_FLAG === "P") {
              node.setDataValue("PROCESS_FLAG", "S");
            }
          } else {
            if (rowData.PROCESS_FLAG === "S" && rowData.ORG_FLAG === "P") {
              node.setDataValue("PROCESS_FLAG", "P");
            }
          }
        });

        gridApiRef.current?.resetRowHeights();

        setShareAppState((prev) => ({
          ...prev,
          isSanctioned: !prev.isSanctioned,
        }));
        updateSummary();
      },
      disabled: formMode === "view",
    },
    {
      label: formMode === "edit" ? t("Proceed") : t("Edit"),
      onClick: async () => {
        const formData = getGridData(gridApiRef.current);

        const updPara1 = utilFunction.transformDetailDataForDML(
          formMode === "edit" ? shareAppState.gridData : [],
          formData ?? [],
          ["TRAN_CD"]
        );
        if (formMode === "view") {
          setFormMode("edit");
          return;
        }
        if (updPara1?.isUpdatedRow?.length !== 0) {
          const buttonName = await MessageBox({
            messageTitle: "Confirmation",
            message: "proceedShareAppProcessMsg",
            buttonNames: ["Yes", "No"],
            defFocusBtnName: "Yes",
            loadingBtnName: ["Yes"],
            icon: "CONFIRM",
          });
          if (buttonName === "Yes") {
            mutation?.mutate({
              DETAILS_DATA: updPara1,
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: authState?.user?.branchCode ?? "",
            });
          }
        }
      },
    },
    {
      label: t("Retrieve"),
      disabled: retrievalParaData.isLoading,
      onClick: async () => {
        const formData = getGridData(gridApiRef.current);
        const updPara1 = utilFunction.transformDetailDataForDML(
          formMode === "edit" ? shareAppState.gridData : [],
          formData ?? [],
          ["TRAN_CD"]
        );
        if (updPara1?.isUpdatedRow?.length !== 0) {
          const buttonName = await MessageBox({
            messageTitle: "Confirmation",
            message: "doYouWantToSaveChanges",
            buttonNames: ["Yes", "No"],
            defFocusBtnName: "Yes",
            loadingBtnName: ["Yes"],
            icon: "CONFIRM",
          });
          if (buttonName === "Yes") {
            mutation?.mutate({
              DETAILS_DATA: updPara1,
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: authState?.user?.branchCode ?? "",
            });
          } else
            setShareAppState((prev) => ({ ...prev, retrievalMode: "MAIN" }));
        } else setShareAppState((prev) => ({ ...prev, retrievalMode: "MAIN" }));
      },
    },
  ];
  const updateSummary = () => {
    if (!gridApiRef?.current) return;
    const data = getGridRowData(gridApiRef);

    const counts = data.reduce(
      (a, c) => {
        a.total++;

        if (c?.PROCESS_FLAG === "S") a.s++;
        else if (c?.PROCESS_FLAG === "R") a.r++;
        else a.p++;
        return a;
      },
      { s: 0, r: 0, p: 0, total: 0 }
    );

    setShareAppState((prev) => ({ ...prev, summary: counts }));
  };

  useEffect(() => {
    if (gridApiRef.current) {
      updateSummary();
    }
  }, [gridApiRef]);
  const hasError = mutation?.isError || retrievalParaData?.isError;
  const errorObj = mutation?.error || retrievalParaData?.error;
  const scopeProps = { "data-scope-id": "ag-grid-scope" };
  return (
    <Box
      onKeyDown={(e) => utilFunction.handleEnterToFocus(e, "ag-grid-scope")}
      {...scopeProps}
    >
      {hasError && (
        <Alert
          severity="error"
          errorMsg={errorObj?.error_msg ?? t("Somethingwenttowrong")}
          errorDetail={errorObj?.error_detail}
          color="error"
        />
      )}
      <AgGridTableWrapper
        key={formMode + shareAppState.gridData?.length}
        agGridProps={
          {
            id: "shareAppGrid",
            columnDefs: processedColumns,
            pagination: true,
            rowSelection: "single",
            rowData: shareAppState.gridData,
            isFullWidthRow: () => true,
            fullWidthCellRenderer: ShareAppRowRenderer,
            getRowHeight: (params) => {
              const { data, api, node } = params;
              if (!data) return 90;

              const eGridDiv = document.querySelector(".ag-root-wrapper");
              const availableWidth = eGridDiv
                ? eGridDiv.clientWidth - 50
                : window.innerWidth - 220;

              const allCols = api.getColumnDefs() || [];

              const visibleCols = allCols.filter((c) => {
                const meta = c.userProvidedColDef || c;
                if ((meta.sequence ?? 0) < 0 || meta.hide === true)
                  return false;

                if (typeof meta.shouldExclude === "function") {
                  if (meta.shouldExclude({ data, fieldName: meta.field }))
                    return false;
                }
                return true;
              });

              let currentRowWidth = 0;
              let rowCount = 1;
              const colGap = 12;

              visibleCols.forEach((col) => {
                const meta = col.userProvidedColDef || col;
                const colWidth = (Number(meta.width) || 160) + colGap;

                if (
                  currentRowWidth + colWidth > availableWidth &&
                  currentRowWidth > 0
                ) {
                  rowCount++;
                  currentRowWidth = colWidth;
                } else {
                  currentRowWidth += colWidth;
                }
              });

              const hasError = node.data?.hasError || false;

              const baseFieldHeight = 54;
              const errorSpace = hasError ? 30 : 0;

              const verticalGap = 8.5;
              const containerPadding = 36;

              const finalHeight =
                rowCount * (baseFieldHeight + errorSpace) +
                (rowCount - 1) * verticalGap +
                containerPadding;
              return Math.ceil(finalHeight < 90 ? 90 : finalHeight);
            },
            onCellValueChanged: (params) => {
              params.node.setRowHeight(undefined);
              params.api.onRowHeightChanged();
              gridApiRef.current?.resetRowHeights();
              updateSummary();
            },
            onViewportChanged: (params: any) => params.api.resetRowHeights(),
            domLayout: "normal",
            headerHeight: 10,
            suppressCellFocus: true,
            suppressKeyboardEvent: () => true,
            suppressRowClickSelection: false,
            context: {
              authState,
              formState: {
                MessageBox,
                workingDate: authState?.workingDate ?? "",
              },
              gridMetadata: shareAppGridMetadata,
            },
            onCellDoubleClicked: handleCellConfirm,
          } as any
        }
        gridConfig={shareAppGridMetadata.GridMetaDataType}
        getGridApi={gridApiRef}
        footerNote={false}
        updatePinnedBottomRow={updateSummary}
        height="calc(100vh - 175px)"
        buttons={buttons}
        loading={retrievalParaData?.isLoading}
        isNewButtonVisible={false}
        enablePagination={true}
      />
      <Box sx={{ p: 0, mb: 0 }}>
        {shareAppState.gridData.length > 0 && (
          <Paper
            elevation={0}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-around",
              px: 1,
              m: 0,
            }}
          >
            <Typography
              sx={{ color: "#8B0000", fontWeight: "bold", fontSize: "14px" }}
            >
              Sanction App:- {shareAppState.summary.s}
            </Typography>
            <Typography
              sx={{ color: "#8B0000", fontWeight: "bold", fontSize: "14px" }}
            >
              Rejected App:- {shareAppState.summary.r}
            </Typography>
            <Typography
              sx={{ color: "#8B0000", fontWeight: "bold", fontSize: "14px" }}
            >
              Pending App:- {shareAppState.summary.p}
            </Typography>
            <Typography
              sx={{ color: "#8B0000", fontWeight: "bold", fontSize: "14px" }}
            >
              Total No. of App:- {shareAppState.summary.total}
            </Typography>
            <Paper
              elevation={0}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                px: 2,
                py: 1.2,
                bgcolor: "#E3F2FD",
                border: "1px solid #90CAF9",
                borderRadius: 1,
              }}
            >
              <InfoOutlinedIcon sx={{ color: "#1976D2", fontSize: "20px" }} />
              <Typography
                variant="body2"
                sx={{ color: "#0D47A1", fontWeight: 500 }}
              >
                {t("shareAppDblClickNote")}
              </Typography>
            </Paper>
          </Paper>
        )}
      </Box>
      {shareAppState.retrievalMode && (
        <CustomRetrieval
          key={shareAppState.retrievalMode}
          metaData={
            shareAppState.retrievalMode === "MAIN"
              ? shareAppRetrievalMetadata
              : retrievalTypeMetadata
          }
          handleClose={() =>
            setShareAppState((prev) => ({ ...prev, retrievalMode: null }))
          }
          retrievalParaValues={handleRetrievalSubmit}
          defaultData={{
            FROM_DT:
              shareAppState?.statusType?.FROM_DT || authState?.workingDate,
            TO_DT: shareAppState?.statusType?.TO_DT || authState?.workingDate,
          }}
        />
      )}
    </Box>
  );
};

export const ShareAppProcess = () => (
  <ClearCacheProvider>
    <ShareAppProcessGrid />
  </ClearCacheProvider>
);
