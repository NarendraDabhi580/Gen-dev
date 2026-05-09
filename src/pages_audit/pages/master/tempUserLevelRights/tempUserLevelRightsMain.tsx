import {
  Alert,
  ClearCacheProvider,
  extractMetaData,
  FormWrapper,
  LoaderPaperComponent,
  MetaDataType,
  queryClient,
  SubmitFnType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { AuthContext } from "pages_audit/auth";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  getdocCD,
  handleDisplayMessages,
} from "components/utilFunction/function";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { TempUserlevelGridrowRender } from "./tempUserlevelGridrowRender";
import { TempUserLevelRightsFormMetadata } from "./tempUsrLvlRightsFormMetadata";
import { t } from "i18next";
import { FormActionButtons } from "components/common/CommonButton";
import { retrievalTypeMetadata } from "./retrievalTypeMetadata";
import {
  getRetrievedData,
  saveTempUserRights,
  validateUserRights,
} from "./api";
import { useMutation, useQuery } from "react-query";
import { GridApi } from "ag-grid-community";
import { getGridRowData } from "components/agGridTable/utils/helper";
import {
  getagGridData,
  getRowHeight,
  InvalidMessages,
  normalizeColumns,
  selectGridRow,
  tempUserLevelRightsJsonKeys,
  validateLastRowAGGrid,
} from "./helper";
import { enqueueSnackbar } from "notistack";
import i18n from "components/multiLanguage/languagesConfiguration";
import { Box } from "@mui/material";

const TempUserLevelRightsv = () => {
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const gridApiRef = useRef<GridApi<any> | null>(null);
  let currentPath = useLocation().pathname;
  const [userLevelState, setUserLevelState] = useState({
    userOrgData: {} as Record<string, any>,
    gridData: [] as any[],
    apiData: [] as any[],
    refreshCount: 0 as number,
  });

  const processedColumns = useMemo(() => {
    const title = utilFunction.getDynamicLabel(
      currentPath,
      authState?.menulistdata,
      true
    );
    TempUserLevelRightsFormMetadata.GridMetaDataType.gridLabel = title;
    const rawCols = TempUserLevelRightsFormMetadata.columns({
      authState,
      formState: {
        MessageBox,
        docCD,
        workingDate: authState?.workingDate ?? "",
      },
    });
    const finalCols = rawCols.map((col: any) => ({
      ...col,
    }));
    return normalizeColumns(finalCols);
  }, [authState]);
  const saveRecord = useMutation(saveTempUserRights, {
    onError: async (error: { error_msg?: string }) => {
      await MessageBox({
        messageTitle: "ERROR",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
    onSuccess: async (data) => {
      CloseMessageBox();
      setUserLevelState((prev) => ({
        ...prev,
        refreshCount: prev?.refreshCount + 1,
      }));
      enqueueSnackbar("success", {
        variant: "success",
      });
      setUserLevelState((prev) => ({
        ...prev,
        gridData: [],
        apiData: [],
      }));
    },
  });
  const mutation = useMutation(validateUserRights, {
    onError: async (error: { error_msg?: string }) => {
      await MessageBox({
        messageTitle: "ERROR",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
    onSuccess: async (data, variables) => {
      CloseMessageBox();
      const msg: any = await handleDisplayMessages(data?.[0]?.MSG, MessageBox);
      if (msg?.O_STATUS === "0") {
        const btn = await MessageBox({
          messageTitle: "Confirmation",
          message: t("Proceed"),
          icon: "CONFIRM",
          buttonNames: ["Yes", "No"],
          loadingBtnName: ["Yes"],
        });

        if (btn === "Yes") {
          saveRecord?.mutate({
            DETAILS_DATA: variables?.DETAILS_DATA,
            COMP_CD: authState?.companyID,
            BRANCH_CD: authState?.user?.branchCode,
          });
        }
      } else return;
    },
  });

  useEffect(() => {
    if (!gridApiRef?.current) return;
    gridApiRef.current.setGridOption("rowData", userLevelState?.gridData || []);
  }, [userLevelState?.gridData, gridApiRef]);
  const label = userLevelState?.userOrgData?.USER_NAME ?? "";

  const buttons = [
    {
      label: t("save"),
      onClick: async () => {
        const isLastRowValid = validateLastRowAGGrid(
          gridApiRef.current,
          InvalidMessages,
          MessageBox
        );

        if (!isLastRowValid) return;

        if (!gridApiRef.current) return;

        const gridData = getagGridData(gridApiRef.current);

        const pick = (data: any[] = []) =>
          data.map((row) => {
            const tempPicked = Object.fromEntries(
              tempUserLevelRightsJsonKeys.map((key) => [key, row?.[key]])
            );

            const { DEF_BRANCH_CD, isNewRow, ...rest } = tempPicked;

            const finalRow = { ...rest };

            if (row?.isNewRow) {
              delete finalRow.TRAN_CD;
            }

            return finalRow;
          });

        const oldData = pick(userLevelState?.apiData);
        const newData = pick(gridData);

        let filteredRows = gridData.filter((r) => r?.isNewRow === true);

        if (filteredRows.length === 0) {
          filteredRows = gridData.filter((r) => r?.ALLOW_EDIT === "Y");
        }

        const cleanedData: any[] = filteredRows.map((r) => ({
          ...Object.fromEntries(
            tempUserLevelRightsJsonKeys.map((k) => [k, r?.[k]])
          ),
          ACTIVE_FLAG: r?.ORG_ACTIVE_FLAG,
        }));

        const updPara1 = utilFunction.transformDetailDataForDML(
          oldData ?? [],
          newData ?? [],
          ["TRAN_CD"]
        );

        const hasUnsavedNewRow = (updPara1?.isNewRow?.length ?? 0) > 0;
        const hasUpdatedRow = (updPara1?.isUpdatedRow?.length ?? 0) > 0;

        if (cleanedData?.[0]?.isNewRow === true) {
          mutation.mutate({
            TEMPDATA: cleanedData?.[0],
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: authState?.user?.branchCode ?? "",
            WORKING_DATE: authState?.workingDate ?? "",
            USERNAME: authState?.user?.id,
            USERROLE: authState?.role,
            DISPLAY_LANGUAGE: i18n.resolvedLanguage,
            SCREEN_REF: docCD,
            DETAILS_DATA: updPara1,
          });
        } else {
          if (hasUnsavedNewRow || hasUpdatedRow) {
            const btn = await MessageBox({
              messageTitle: "Confirmation",
              message: t("Proceed"),
              icon: "CONFIRM",
              buttonNames: ["Yes", "No"],
              loadingBtnName: ["Yes"],
            });

            if (btn === "Yes") {
              saveRecord?.mutate({
                DETAILS_DATA: updPara1,
                COMP_CD: authState?.companyID,
                BRANCH_CD: authState?.user?.branchCode,
              });
            }
          }
        }
      },
    },
    {
      label: t("new"),
      onClick: async () => {
        const api = gridApiRef.current;
        if (!api) return;

        const existingData = userLevelState?.gridData ?? [];
        const currentLength = existingData.length;

        const formData = getGridRowData(gridApiRef) ?? [];

        const cleanedData = formData.map(
          ({
            errors,
            GROUP_NAME_OPT,
            TEMP_BRANCH_CD_OPT,
            USER_LEVEL_OPT,
            REPORT_PERSONALIZATION_ID,
            ...rest
          }) => rest
        );

        const updPara1 = utilFunction.transformDetailDataForDML(
          existingData,
          cleanedData,
          ["TRAN_CD"]
        );

        const hasUnsavedNewRow = (updPara1?.isNewRow?.length ?? 0) > 0;

        const hasUpdatedRow = (updPara1?.isUpdatedRow?.length ?? 0) > 0;

        if (hasUpdatedRow) {
          MessageBox({
            messageTitle: "validationFailed",
            message: "unsavedRow",
            icon: "ERROR",
          });
          return;
        }

        if (hasUnsavedNewRow && currentLength > 0) {
          const isValid = validateLastRowAGGrid(
            api,
            InvalidMessages,
            MessageBox
          );
          if (isValid && (hasUnsavedNewRow || hasUpdatedRow)) {
            MessageBox({
              messageTitle: "validationFailed",
              message: "unsavedRow",
              icon: "ERROR",
            });
            return;
          }
          if (!isValid) return;
        }

        const nextSrNo = currentLength + 1;

        const newRow = {
          SR_NO: String(nextSrNo),
          isNewRow: true,
          ...userLevelState?.userOrgData,
          ENTRY_TYPE: "I",
        };

        if (currentLength > 0) {
          api.applyTransaction({
            add: [newRow],
          });
          setTimeout(() => {
            const lastIndex = api.getDisplayedRowCount() - 1;

            api.setFocusedCell(lastIndex + 1, "TEMP_BRANCH_CD");
            api.startEditingCell({
              rowIndex: lastIndex,
              colKey: "TEMP_BRANCH_CD",
            });
          }, 50);
        } else {
          setUserLevelState((prev) => ({
            ...prev,
            gridData: [newRow],
          }));
        }
      },
      disabled: userLevelState.apiData?.length === 0 || !label,
    },
  ];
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

  const { isLoading, isFetching, isError, error } = useQuery<any, any>(
    ["getRetrievedData", label],
    () =>
      getRetrievedData({
        USER_NAME: label,
      }),
    {
      enabled: !!label,
      onSuccess: (data) => {
        setUserLevelState((prev) => ({
          ...prev,
          gridData: [],
          apiData: [],
        }));

        if (data?.length > 0) {
          setUserLevelState((prev) => ({
            ...prev,
            gridData: data ?? [],
            apiData: data ?? [],
          }));
        } else {
          setUserLevelState((prev) => ({
            ...prev,
            gridData: [{ ...prev?.userOrgData, SR_NO: "1" }],
          }));
        }
      },
    }
  );
  useEffect(() => {
    setTimeout(() => {
      selectGridRow(gridApiRef?.current);
    }, 0);
  }, [userLevelState.gridData?.length]);
  const scopeProps = { "data-scope-id": "ag-grid-scope" };
  useEffect(() => {
    if (!label) {
      setUserLevelState((prev) => ({
        ...prev,
        gridData: [],
      }));
    }
  }, [label]);
  return (
    <>
      {isError && (
        <Alert
          severity="error"
          errorMsg={error?.error_msg ?? t("Somethingwenttowrong")}
          errorDetail={error?.error_detail}
          color="error"
        />
      )}
      {saveRecord?.isLoading ? (
        <LoaderPaperComponent />
      ) : (
        <FormWrapper
          key={"retrievalTypeMetadata" + userLevelState?.refreshCount}
          hideDisplayModeInTitle={true}
          metaData={
            extractMetaData(retrievalTypeMetadata, "new") as MetaDataType
          }
          focusScopeId="ag-grid-scope"
          onSubmitHandler={() => {}}
          initialValues={{
            DESCRIPTION: "",
          }}
          formStyle={{
            background: "white",
          }}
          setDataOnFieldChange={(action, payload) => {
            if (action === "GRID_DATA") {
              setUserLevelState((prev) => ({
                ...prev,
                userOrgData: payload,
              }));
            }
          }}
        />
      )}
      <Box
        onKeyDown={(e) => utilFunction.handleEnterToFocus(e, "ag-grid-scope")}
        {...scopeProps}
      >
        <AgGridTableWrapper
          key={userLevelState.gridData?.length + label}
          agGridProps={
            {
              id: "shareAppGrid",
              columnDefs: processedColumns,
              rowSelection: "single",
              rowData: [...userLevelState.gridData],
              isFullWidthRow: () => true,
              fullWidthCellRenderer: TempUserlevelGridrowRender,
              getRowHeight: getRowHeight,
              onCellValueChanged: (params) => {
                params.node.setRowHeight(undefined);
                params.api.onRowHeightChanged();
                gridApiRef.current?.resetRowHeights();
              },
              onViewportChanged: (params: any) => params.api.resetRowHeights(),
              domLayout: "normal",
              headerHeight: 10,
              suppressCellFocus: true,
              pagination: true,
              suppressKeyboardEvent: () => true,
              getRowStyle: () => ({ overflow: "visible" }),
              suppressRowClickSelection: false,
              context: {
                authState,
                formState: {
                  MessageBox,
                  workingDate: authState?.workingDate ?? "",
                },
                gridMetadata: TempUserLevelRightsFormMetadata,
              },
            } as any
          }
          gridConfig={TempUserLevelRightsFormMetadata.GridMetaDataType}
          getGridApi={gridApiRef}
          footerNote={false}
          height="calc(100vh - 300px)"
          buttons={buttons}
          isNewButtonVisible={false}
          enablePagination={true}
          loading={isLoading || isFetching}
        />
      </Box>
    </>
  );
};

export const TempUserLevelRightsMain = () => {
  return (
    <ClearCacheProvider>
      <TempUserLevelRightsv />
    </ClearCacheProvider>
  );
};
