import {
  memo,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
import { AuthContext } from "pages_audit/auth";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { getGridRowData } from "components/agGridTable/utils/helper";
import { detailsDataGridMetadata } from "./lqDtldataGridMetadata";
import { VerifyQuery } from "../queryRecodsGrid/verifyQuery";
import SubDetailsDataGrid from "../subDtldataGrid/subDtldataGrid";
import { DetailsDataGridProps } from "../types";
import { usePopupContext } from "@acuteinfo/common-base";
import { Alert, Paper, Snackbar, Typography } from "@mui/material";

const DetailsDataGrid = memo(
  ({
    isLoading,
    rowData,
    gridApi,
    formMode,
    subGridApi,
    row,
    xhbrReqDataRef,
    mutation,
  }: DetailsDataGridProps) => {
    const { authState } = useContext(AuthContext);
    const { MessageBox, CloseMessageBox } = usePopupContext();
    const [subDtlRow, setSubDtlRow] = useState(rowData?.[0]);
    const [selectedRowId, setSelectedRowId] = useState<string | number | any>(
      null
    );
    const [isOpenDtl, setIsOpenDtl] = useState(false);
    const selectedRowRef = useRef<any>(rowData?.[0] ?? null);

    const onRowClicked = useCallback(
      (event: any) => {
        if (formMode === "view") return;
        const rowId = event?.rowIndex;
        setSubDtlRow(event.node.data);
        if (rowId === selectedRowId) return;
        setSelectedRowId(rowId);
      },
      [formMode, selectedRowId]
    );
    useEffect(() => {
      setSubDtlRow(rowData?.[0]);
    }, [rowData?.length]);

    const handleDeleteRecord = async (params) => {
      let res = await MessageBox({
        messageTitle: "confirmation",
        message: "DeleteData",
        buttonNames: ["Yes", "No"],
        defFocusBtnName: "Yes",
        loadingBtnName: ["Yes"],
        icon: "CONFIRM",
      });
      if (res === "Yes") {
        mutation.mutate(
          {
            DETAILS_DATA: {
              isNewRow: [],
              isUpdatedRow: [],
              isDeleteRow: [
                {
                  TRAN_CD: params?.node?.data?.TRAN_CD,
                  SR_CD: params?.node?.data?.SR_CD,
                  LINE_NO: params?.node?.data?.LINE_NO,
                  BRANCH_CD: authState?.user?.branchCode ?? "",
                  COMP_CD: authState?.companyID ?? "",
                },
              ],
            },
            SR_CD: params?.node?.data?.SR_CD,
            LINE_NO: params?.node?.data?.LINE_NO,
            TRAN_CD: params?.node?.data?.TRAN_CD,
            BRANCH_CD: authState?.user?.branchCode ?? "",
            ENTERED_COMP_CD: row?.[0]?.data?.COMP_CD ?? "",
            ENTERED_BRANCH_CD: row?.[0]?.data?.BRANCH_CD ?? "",
            COMP_CD: authState?.companyID ?? "",
            FLAG: "D",
          },
          {
            onSuccess: () => {
              params?.api?.applyTransaction({
                remove: [params?.node.data],
              });
              CloseMessageBox();
            },
          }
        );
      }
    };

    const agGridProps = useMemo(
      () => ({
        id: "lq-dtl-table",
        columnDefs: detailsDataGridMetadata.columns({
          formMode,
          selectedRowRef,
          setIsOpenDtl,
          authState,
          handleDeleteRecord,
        }),
        suppressReactUi: true,
        immutableData: true,
        stopEditingWhenCellsLoseFocus: true,
        suppressCellFocus: false,
        onRowClicked,
        getRowStyle: (params: any) => {
          if (selectedRowId !== null && selectedRowId !== undefined) {
            return params.data?.id === selectedRowId ||
              params.node.rowIndex === selectedRowId
              ? { backgroundColor: "#e6f0ff", color: "black" }
              : {};
          }

          return params.node.rowIndex === 0
            ? { backgroundColor: "#e6f0ff", color: "black" }
            : {};
        },
        rowData,
        getRowId: (params: any) =>
          `${params.data.TRAN_CD}_${params.data.SR_CD}_${params.data.LINE_NO}`,
      }),
      [formMode, selectedRowId, onRowClicked, rowData?.length]
    );

    useEffect(() => {
      if (!gridApi?.current) return;
      gridApi.current.setGridOption("rowData", rowData);
    }, [rowData, gridApi]);

    const handleAddNewRow = useCallback(() => {
      const rowsData = getGridRowData(gridApi);
      gridApi.current?.applyTransaction?.({
        add: [
          {
            SR_CD: Number(rowsData?.length) + 1,
            LINE_NO: Number(rowsData?.length) + 1,
            TRAN_CD: Number(rowsData?.[0]?.TRAN_CD),
          },
        ],
      });
    }, [gridApi]);

    useEffect(() => {
      if (!gridApi?.current) return;
      if (!rowData || rowData.length === 0) return;

      const api = gridApi.current.api || gridApi.current;
      const rowNode = api.getDisplayedRowAtIndex(0);
      if (!rowNode) return;

      api.ensureIndexVisible(0);

      requestAnimationFrame(() => {
        const rowEl = document.querySelector(
          `.ag-center-cols-container [row-index="0"]`
        );

        if (rowEl instanceof HTMLElement) {
          rowEl.click();
        }
      });
    }, [gridApi, rowData]);

    return (
      <>
        <AgGridTableWrapper
          agGridProps={agGridProps}
          gridConfig={detailsDataGridMetadata.gridConfig}
          getGridApi={gridApi}
          gridContext={{ authState }}
          loading={isLoading}
          height="200px"
          autoSelectFirst
          isNewButtonVisible={formMode !== "view"}
          hideHeader={formMode === "view"}
          handleAddNewRow={handleAddNewRow}
        />

        <SubDetailsDataGrid
          rowData={row}
          gridApi={subGridApi}
          formMode={formMode}
          selectedRow={subDtlRow ?? rowData?.[0]}
          xhbrReqDataRef={xhbrReqDataRef}
        />

        {isOpenDtl && (
          <VerifyQuery
            key={`${selectedRowId?.TRAN_CD}`}
            isOpenDialogue={isOpenDtl}
            closeDialogue={() => setIsOpenDtl(false)}
            selectedRow={selectedRowRef.current}
            formMode={formMode}
            gridApi={gridApi}
          />
        )}
        <Paper
          elevation={0}
          sx={{
            backgroundColor: "#E3F2FD",
            padding: 2,
            borderRadius: 1,
            width: "100%",
          }}
        >
          <Typography variant="body1" color="text.primary">
            Formula:
          </Typography>
        </Paper>
      </>
    );
  }
);

export default DetailsDataGrid;
