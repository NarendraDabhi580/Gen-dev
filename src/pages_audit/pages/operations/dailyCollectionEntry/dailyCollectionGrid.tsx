import { useRef, useMemo, useCallback, useEffect } from "react";
import { DailyCollectionAgGridMetadata } from "./dailyCollectionGridMetadata";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { displayNumber } from "@acuteinfo/common-base";

interface DailyCollectionGridProps {
  gridData: any[];
  setGridData: (data: any[]) => void;
  gridApiRef?: any;
  selectedRowSrNo?: any;
  onRowClick?: (rowData: any) => void;
  isConfirmationMode?: boolean;
  showDeleteColumn?: boolean;
  onDeleteRow?: (rowData: any) => void;
}

export const DailyCollectionGrid = ({
  gridData,
  setGridData,
  gridApiRef: externalGridApiRef,
  selectedRowSrNo,
  onRowClick,
  isConfirmationMode = false,
  showDeleteColumn = false,
  onDeleteRow,
}: DailyCollectionGridProps) => {
  const internalGridApiRef = useRef<any>(null);
  const gridApiRef = externalGridApiRef ?? internalGridApiRef;

  // Use refs to avoid triggering useMemo recalculation
  const selectedRowSrNoRef = useRef<any>(selectedRowSrNo);
  const onRowClickRef = useRef<any>(onRowClick);

  // Keep refs in sync with props
  useEffect(() => {
    selectedRowSrNoRef.current = selectedRowSrNo;
  }, [selectedRowSrNo]);

  useEffect(() => {
    onRowClickRef.current = onRowClick;
  }, [onRowClick]);

  const toNumber = useCallback((value: any) => {
    if (value == null) return 0;
    if (typeof value === "number") return value;
    const normalized = String(value ?? "")?.replace(/,/g, "");
    const parsed = parseFloat(normalized);
    return Number.isNaN(parsed) ? 0 : parsed;
  }, []);

  const getTotals = useCallback(
    (data: any[]) => {
      const totalRows = data.length;
      const totalInstAmount = data?.reduce(
        (sum, row) => sum + toNumber(row?.INST_RS),
        0
      );
      const totalAmount = data?.reduce(
        (sum, row) => sum + toNumber(row?.AMOUNT_1),
        0
      );

      return { totalRows, totalInstAmount, totalAmount };
    },
    [toNumber]
  );

  const buildProcessedRows = useCallback(
    (rows: any[]) => {
      const processed: any[] = [];
      let currentPageNumber = 1;
      let currentPageTotal = 0;
      let cumulativeSum = 0;

      rows?.forEach((row, index) => {
        const amount = toNumber(row?.AMOUNT_1);

        currentPageTotal += amount;
        cumulativeSum += amount;

        // Check if this is the last row - automatically set page break
        const isLastRow = index === rows.length - 1;

        processed.push({
          ...row,
          CUM_SUM: cumulativeSum,
          _rowId: `data_${index}`,
        });

        if (row.PAGE_BREAK === true || isLastRow) {
          processed.push({
            isPageBreakRow: true,
            pageNumber: currentPageNumber,
            pageTotal: currentPageTotal,
            _rowId: `page_${currentPageNumber}`,
            ACCT_BRANCH_CD: "",
            ACCT_TYPE: "",
            ACCT_CD: "",
            ACCT_NM: `Page: ${currentPageNumber}`,
            INST_RS: "",
            AMOUNT_1: "",
            CUM_SUM: "",
            PAGE_BREAK: "",
          });

          currentPageNumber++;
          currentPageTotal = 0;
          cumulativeSum = 0;
        }
      });

      return processed;
    },
    [toNumber]
  );

  const updatePinnedBottomRow = useCallback(
    (data: any[] = gridData) => {
      const rows: any[] = [];
      if (gridApiRef.current) {
        gridApiRef.current?.forEachNode((node: any) => {
          if (!node.data?.isPageBreakRow) {
            rows.push({ ...node.data });
          }
        });
      }

      const sourceData = rows.length ? rows : data;
      if (!gridApiRef.current) return;

      const { totalRows, totalInstAmount, totalAmount } = getTotals(sourceData);

      gridApiRef.current.setGridOption("pinnedBottomRowData", [
        {
          ACCT_NM: `Total Rows: ${totalRows}`,
          INST_RS: displayNumber(totalInstAmount),
          AMOUNT_1: displayNumber(totalAmount),
          CUM_SUM: "",
        },
      ]);
    },
    [gridData, getTotals, gridApiRef]
  );

  const handlePageBreak = useCallback(
    async (params: any) => {
      const rowData = params.data;

      // Commit any in-progress edits so we read latest values
      gridApiRef.current?.stopEditing();

      // Skip if it's a page break row
      if (rowData?.isPageBreakRow) {
        return;
      }

      // Rebuild latest rows from grid (ensures we keep edited values)
      const latestRows: any[] = [];
      if (gridApiRef.current) {
        gridApiRef.current?.forEachNode((node: any) => {
          if (!node.data?.isPageBreakRow) {
            latestRows.push({ ...node?.data });
          }
        });
      } else {
        latestRows.push(...gridData);
      }

      const dataRowIndex = latestRows.findIndex(
        (item) => item.SR_NO === rowData?.SR_NO
      );

      if (dataRowIndex >= 0) {
        latestRows[dataRowIndex] = {
          ...latestRows[dataRowIndex],
          PAGE_BREAK: !latestRows[dataRowIndex]?.PAGE_BREAK,
        };
        setGridData(latestRows);
        updatePinnedBottomRow(latestRows);
      }
    },
    [gridApiRef, gridData, setGridData, updatePinnedBottomRow]
  );

  const handleCustomCellKeyDown = useCallback((params: any) => {
    const event = params?.event;
    const api = params?.api;
    const column = params?.column;
    const node = params?.node;

    if (!event || !api || !column || !node) return false;
    if (event?.shiftKey) return false;
    if (event?.key !== "Tab" && event?.key !== "Enter") return false;

    const currentColId = column?.getColId?.();
    if (currentColId !== "AMOUNT_1") return false;

    const pageBreakColumn = (api?.getAllDisplayedColumns?.() ?? []).find(
      (col: any) => col?.getColId?.() === "PAGE_BREAK"
    );
    if (!pageBreakColumn) return false;

    const pageBreakColDef = pageBreakColumn?.getColDef?.() ?? {};
    const disabledResolver = pageBreakColDef?.cellRendererParams?.disabled;
    const isDisabled =
      typeof disabledResolver === "function"
        ? !!disabledResolver({
            api,
            node,
            data: node?.data,
            colDef: pageBreakColDef,
            column: pageBreakColumn,
            rowIndex: node?.rowIndex,
          })
        : !!disabledResolver;

    if (isDisabled) return false;

    event.preventDefault();
    event.stopPropagation();

    // Commit current edit first, then move focus directly to button cell.
    api?.stopEditing?.();
    api?.setFocusedCell?.(node?.rowIndex, "PAGE_BREAK");
    return true;
  }, []);

  const isCellNavigable = useCallback(
    (api: any, rowIndex: number, column: any) => {
      const rowNode = api?.getDisplayedRowAtIndex?.(rowIndex);
      if (!rowNode || rowNode?.rowPinned || rowNode?.data?.isPageBreakRow) {
        return false;
      }

      const colDef = column?.getColDef?.() ?? {};
      const params = {
        api,
        node: rowNode,
        data: rowNode.data,
        colDef,
        column,
        rowIndex,
      };

      const editable =
        typeof colDef?.editable === "function"
          ? !!colDef?.editable(params)
          : !!colDef?.editable;
      if (editable) return true;

      // Allow keyboard focus on enabled page-break button cell.
      if (colDef?.field === "PAGE_BREAK") {
        const disabled = colDef?.cellRendererParams?.disabled;
        const isDisabled =
          typeof disabled === "function" ? !!disabled(params) : !!disabled;
        return !isDisabled;
      }

      return false;
    },
    []
  );

  const getNextNavigableCell = useCallback(
    (params: any) => {
      const api = params?.api;
      const next = params?.nextCellPosition;
      if (!api || !next) return false;

      const displayedColumns = api?.getAllDisplayedColumns?.() ?? [];
      if (!displayedColumns.length) return false;

      const previous = params?.previousCellPosition;
      const direction = params?.backwards ? -1 : 1;
      const displayedRowCount = api?.getDisplayedRowCount?.() ?? 0;

      // Keep amount -> page break in the same row when button is enabled.
      if (!params?.backwards && previous?.rowIndex >= 0) {
        const previousColId = previous?.column?.getColId?.();
        if (previousColId === "AMOUNT_1") {
          const pageBreakColumn = displayedColumns.find(
            (col: any) => col?.getColId?.() === "PAGE_BREAK"
          );
          if (
            pageBreakColumn &&
            isCellNavigable(api, previous.rowIndex, pageBreakColumn)
          ) {
            return {
              rowIndex: previous.rowIndex,
              column: pageBreakColumn,
              rowPinned: null,
            };
          }
        }
      }

      let rowIndex = next?.rowIndex;
      let colIndex = displayedColumns.findIndex(
        (col: any) => col?.getColId?.() === next?.column?.getColId?.()
      );

      if (colIndex < 0) {
        colIndex = direction > 0 ? 0 : displayedColumns.length - 1;
      }

      while (rowIndex >= 0 && rowIndex < displayedRowCount) {
        while (colIndex >= 0 && colIndex < displayedColumns.length) {
          const column = displayedColumns[colIndex];
          if (isCellNavigable(api, rowIndex, column)) {
            return {
              rowIndex,
              column,
              rowPinned: null,
            };
          }
          colIndex += direction;
        }

        rowIndex += direction;
        colIndex = direction > 0 ? 0 : displayedColumns.length - 1;
      }

      return false;
    },
    [isCellNavigable]
  );

  const agGridProps = useMemo(() => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const columns = DailyCollectionAgGridMetadata?.columns({
      handlePageBreak,
      showDeleteColumn,
      onDeleteRow,
      isConfirmationMode,
    });
    const { totalRows, totalInstAmount, totalAmount } = getTotals(gridData);

    const processedGridData =
      gridData && gridData.length > 0 ? buildProcessedRows(gridData) : [];

    return {
      id: "DailyCollectionGrid",
      columnDefs: columns,
      rowData: processedGridData,
      isRowSelectable: (node: any) => !node?.data?.isPageBreakRow,
      defaultColDef: {
        editable: isConfirmationMode
          ? false
          : (params: any) => !params.data?.isPageBreakRow,
        suppressNavigable: (params: any) => !!params?.data?.isPageBreakRow,
      },
      suppressClickEdit: isConfirmationMode,
      pinnedBottomRowData: [
        {
          ACCT_BRANCH_CD: "",
          ACCT_TYPE: "",
          ACCT_CD: "",
          ACCT_NM: `Total Rows: ${totalRows}`,
          INST_RS: displayNumber(totalInstAmount),
          AMOUNT_1: displayNumber(totalAmount),
          CUM_SUM: "",
          PAGE_BREAK: "",
          _rowId: "total_row",
          isPinnedRow: true,
        },
      ],
      suppressColumnVirtualisation: true,
      suppressSizeToFit: true,
      skipHeaderOnAutoSize: true,
      stopEditingWhenCellsLoseFocus: true,
      enterNavigatesVertically: false,
      enterNavigatesVerticallyAfterEdit: false,
      onCellValueChanged: (params: any) => {
        if (isConfirmationMode) return;

        const fieldName = params?.colDef?.field;

        if (fieldName === "INST_RS" || fieldName === "AMOUNT_1") {
          // Rebuild latest rows from grid to capture edited values
          const latestRows: any[] = [];
          if (gridApiRef.current) {
            gridApiRef.current?.forEachNode((node: any) => {
              if (!node.data?.isPageBreakRow) {
                latestRows?.push({ ...node?.data });
              }
            });
          } else {
            latestRows?.push(...gridData);
          }

          // Apply the new value to the matching row
          const dataRowIndex = latestRows?.findIndex(
            (row) => row.SR_NO === params.data.SR_NO
          );
          if (dataRowIndex >= 0) {
            latestRows[dataRowIndex] = {
              ...latestRows[dataRowIndex],
              [fieldName]: params.newValue,
            };
          }

          // Update the underlying gridData without triggering grid refresh
          setGridData(latestRows);
          updatePinnedBottomRow(latestRows);
        }
      },
      onCellEditingStopped: (params: any) => {
        if (isConfirmationMode) return;

        const fieldName = params?.colDef?.field;

        if (fieldName === "INST_RS" || fieldName === "AMOUNT_1") {
          // Defer processing to next tick to allow AG Grid to complete navigation first
          setTimeout(() => {
            if (!gridApiRef.current) return;

            // Single pass: calculate cumulative sums and page break totals
            let cumulativeSum = 0;
            let pageTotal = 0;
            const updatedNodes: any[] = [];
            const latestRows: any[] = [];

            gridApiRef.current.forEachNode((node: any) => {
              if (node.data?.isPageBreakRow) {
                // Page break row - update with accumulated total
                if (pageTotal > 0) {
                  node.setDataValue("AMOUNT_1", "");
                  node.data.pageTotal = pageTotal;
                }
                updatedNodes.push(node);
                pageTotal = 0;
              } else {
                // Data row - update cumulative sum and accumulate page total
                const rawVal = toNumber(node.data?.AMOUNT_1);
                const amount = isNaN(rawVal) ? 0 : rawVal;

                cumulativeSum += amount;
                pageTotal += amount;

                node.setDataValue("CUM_SUM", cumulativeSum);
                latestRows.push({ ...node.data, CUM_SUM: cumulativeSum });

                // Reset cumulative sum at page breaks
                if (node.data?.PAGE_BREAK === true) {
                  cumulativeSum = 0;
                }
              }
            });

            // Update state and refresh grid
            if (latestRows.length > 0) {
              setGridData(latestRows);
            }

            gridApiRef.current.refreshCells({
              columns: ["CUM_SUM", "AMOUNT_1"],
              force: true,
            });

            if (updatedNodes.length > 0) {
              gridApiRef.current.redrawRows({ rowNodes: updatedNodes });
            }

            updatePinnedBottomRow(latestRows);
          }, 0);
        }
      },
      onRowClicked: (params: any) => {
        if (params.data?.isPageBreakRow) {
          params.api?.clearFocusedCell?.();
          params.event?.preventDefault?.();
          params.event?.stopPropagation?.();
        } else {
          onRowClickRef.current?.(params.data);
        }
      },
      tabToNextCell: (params: any) => {
        return getNextNavigableCell(params);
      },
      getRowStyle: (params: any) => {
        if (params.data?.isPageBreakRow) {
          return {
            backgroundColor: "#faf8dfff",
            fontWeight: "bold",
            fontSize: "13px",
            pointerEvents: "none",
          };
        }
        return undefined;
      },
      getRowId: (params: any) => {
        return params?.data?._rowId ?? params?.data?.SR_NO;
      },
      animateRows: false,
      suppressAnimationFrame: true,
    };
  }, [
    handlePageBreak,
    gridData,
    gridApiRef,
    setGridData,
    updatePinnedBottomRow,
    buildProcessedRows,
    getTotals,
    getNextNavigableCell,
    isConfirmationMode,
    toNumber,
    showDeleteColumn,
    onDeleteRow,
  ]);

  // Keep pinned totals in sync when data changes
  useEffect(() => {
    if (gridApiRef.current) {
      updatePinnedBottomRow();
    }
  }, [gridApiRef, gridData, updatePinnedBottomRow]);

  // Sync Grid selection with selectedRowSrNo prop
  useEffect(() => {
    if (gridApiRef.current && selectedRowSrNo != null) {
      gridApiRef.current.forEachNode((node: any) => {
        if (node.data && node.data.SR_NO === selectedRowSrNo) {
          node.setSelected(true);
        }
      });
    }
  }, [gridApiRef, selectedRowSrNo]);

  const handleGridFocus = useCallback(
    (event: React.FocusEvent<HTMLDivElement>) => {
      if (gridApiRef.current) {
        const focusedCell = gridApiRef.current.getFocusedCell();
        if (focusedCell) {
          const rowNode = gridApiRef.current.getDisplayedRowAtIndex(
            focusedCell.rowIndex
          );
          if (rowNode && rowNode.data && !rowNode.data.isPageBreakRow) {
            if (!rowNode.isSelected()) {
              rowNode.setSelected(true);
              onRowClickRef.current?.(rowNode.data);
            }
          }
        }
      }
    },
    [gridApiRef]
  );

  return (
    <div onFocus={handleGridFocus} style={{ width: "100%" }}>
      <AgGridTableWrapper
        getGridApi={gridApiRef}
        gridConfig={DailyCollectionAgGridMetadata.GridMetaDataType}
        handleCustomCellKeyDown={handleCustomCellKeyDown}
        agGridProps={{
          ...agGridProps,
          singleClickEdit: !isConfirmationMode,
          rowSelection: "single",
        }}
        loading={false}
        height={"calc(75vh - 300px)"}
        hideHeader={false}
        hideNewButton={true}
        handleAddNewRow={() => {}}
        updatePinnedBottomRow={updatePinnedBottomRow}
      />
    </div>
  );
};
