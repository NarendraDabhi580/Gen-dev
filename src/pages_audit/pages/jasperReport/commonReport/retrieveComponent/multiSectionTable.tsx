import * as React from "react";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { Box, Typography, AppBar } from "@mui/material";
import { GradientButton } from "@acuteinfo/common-base";
import { t } from "i18next";

type StickyHeadTableProps = {
  rowData: any;
  columnData: any;
  actions?: any;
  tableStyle?: any;
  buttonStyle?: any;
  controlsAtBottom?: boolean;
  isVisibleSelectAllBtn?: boolean;
  onChangeValue?: any;
  titleName?: any;
  isHideHeader?: any;
  defaultData?: any;
  isHideColumnHeader?: any;
  isHideSelectedCount?: any;
  isHideTotalRecords?: any;
  onRowDoubleClick?: (row: any) => void;
};

export default function StickyHeadTable({
  rowData,
  columnData,
  actions,
  tableStyle,
  buttonStyle,
  controlsAtBottom = true,
  isVisibleSelectAllBtn = true,
  onChangeValue,
  titleName,
  isHideHeader = false,
  defaultData,
  isHideColumnHeader,
  isHideSelectedCount = false,
  isHideTotalRecords = false,
  onRowDoubleClick,
}: Readonly<StickyHeadTableProps>) {
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const [rowsData, setRowsData] = React.useState<any[]>([]);
  const [filterText, setFilterText] = React.useState("");
  const tableRef = React.useRef<HTMLDivElement | null>(null);
  const [anchorIndex, setAnchorIndex] = React.useState<number | null>(null);
  const [currentIndex, setCurrentIndex] = React.useState<number>(0);
  const rowRefs = React.useRef<Map<string, HTMLTableRowElement>>(new Map());

  const filteredRows = React.useMemo(() => {
    if (!filterText.trim()) return rowsData;
    const lowerFilter = filterText.toLowerCase();
    return rowsData.filter((row) =>
      columnData.some((column) =>
        String(row[column.id]).toLowerCase().includes(lowerFilter)
      )
    );
  }, [filterText, rowsData, columnData]);

  const applyDefaultSelections = React.useCallback(
    (rows: any[], defaults: any[]) => {
      const newSet = new Set<string>();
      if (!Array.isArray(defaults) || !defaults.length) return newSet;

      const criteriaMap = new Map(
        defaults.map((item) => [
          item.id,
          item.value?.value
            ?.split(",")
            .map((v: string) => v.trim())
            .filter(Boolean),
        ])
      );

      for (const row of rows) {
        for (let [key, allowedValues] of criteriaMap.entries()) {
          const cellValue = row[key]?.trim();
          if (allowedValues.includes(cellValue)) {
            newSet.add(row.UNIQUE_NO);
          }
        }
      }

      return newSet;
    },
    []
  );

  React.useEffect(() => {
    if (Array.isArray(rowData)) {
      const updateData = rowData.map((item) => ({
        ...item,
        UNIQUE_NO:
          item?.UNIQUE_NO ||
          `id-${item?.id || Date.now()}-${Math.random()
            .toString(36)
            .substring(2, 11)}`,
      }));

      if (Array.isArray(defaultData) && defaultData.length > 0) {
        const defaultsSet = applyDefaultSelections(updateData, defaultData);
        setSelectedIds(defaultsSet);
      }

      setRowsData(updateData);
    }
  }, [rowData, defaultData, applyDefaultSelections]);

  React.useEffect(() => {
    onChangeValue?.(
      rowsData,
      filteredRows,
      filteredRows.filter((row) => selectedIds.has(row.UNIQUE_NO))
    );
  }, [selectedIds, filteredRows]);

  React.useEffect(() => {
    if (!selectedIds.size || !filteredRows.length) return;

    const firstSelected = filteredRows.find((row) =>
      selectedIds.has(row.UNIQUE_NO)
    );

    if (!firstSelected) return;

    const scrollToRow = () => {
      const rowEl = rowRefs.current.get(firstSelected.UNIQUE_NO);

      if (rowEl && tableRef.current) {
        rowEl.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }
    };

    // 🔥 wait for render
    requestAnimationFrame(() => {
      requestAnimationFrame(scrollToRow);
    });
  }, [selectedIds, filteredRows]);

  // ✅ CLICK HANDLER
  const handleRowClick = (
    id: string,
    event: React.MouseEvent<HTMLTableRowElement, MouseEvent>,
    index: number
  ) => {
    setSelectedIds((prev) => {
      const newSet = new Set(prev);
      const isCtrlPressed = event.ctrlKey || event.metaKey;

      if (isCtrlPressed) {
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setAnchorIndex(index);
      } else {
        newSet.clear();
        newSet.add(id);
        setAnchorIndex(index);
      }

      return newSet;
    });

    // 🔥 IMPORTANT
    setCurrentIndex(index);
  };

  // ✅ DOUBLE CLICK
  const handleRowDoubleClick = (
    row: any,
    event: React.MouseEvent<HTMLTableRowElement, MouseEvent>
  ) => {
    event.stopPropagation();
    if (selectedIds.size === 1 && selectedIds.has(row.UNIQUE_NO)) {
      onRowDoubleClick?.(row);
    }
  };

  // 🔥 KEYBOARD SUPPORT
  React.useEffect(() => {
    const container = tableRef.current;
    if (!container) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!filteredRows.length) return;
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;

      e.preventDefault();

      let newIndex = currentIndex;

      if (e.key === "ArrowDown") {
        newIndex = Math.min(currentIndex + 1, filteredRows.length - 1);
      } else {
        newIndex = Math.max(currentIndex - 1, 0);
      }

      const currentRow = filteredRows[newIndex];

      if (e.shiftKey && anchorIndex !== null) {
        const start = Math.min(anchorIndex, newIndex);
        const end = Math.max(anchorIndex, newIndex);

        const rangeIds = new Set(
          filteredRows.slice(start, end + 1).map((r) => r.UNIQUE_NO)
        );

        setSelectedIds(rangeIds);
      } else {
        setSelectedIds(new Set([currentRow.UNIQUE_NO]));
        setAnchorIndex(newIndex);
      }

      // 🔥 UPDATE INDEX
      setCurrentIndex(newIndex);
      setTimeout(() => {
        const rowEl = rowRefs.current.get(currentRow.UNIQUE_NO);
        rowEl?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }, 0);
    };

    container.addEventListener("keydown", handleKeyDown);
    return () => container.removeEventListener("keydown", handleKeyDown);
  }, [filteredRows, anchorIndex, currentIndex]);

  const buttonCompo = (
    <Box display={actions ? "inherit" : "none"} sx={{ ...buttonStyle }}>
      {isVisibleSelectAllBtn && (
        <GradientButton
          onClick={() => {
            const allIds = new Set(filteredRows.map((r) => r.UNIQUE_NO));
            const allSelected = filteredRows.every((r) =>
              selectedIds.has(r.UNIQUE_NO)
            );
            setSelectedIds(allSelected ? new Set() : allIds);
          }}
        >
          {filteredRows.every((r) => selectedIds.has(r.UNIQUE_NO))
            ? t("DeselectAll")
            : t("SelectAll")}
        </GradientButton>
      )}

      {actions?.map((action, i) => (
        <GradientButton
          key={i}
          onClick={(e) =>
            action.callback?.(
              e,
              rowsData,
              rowsData.filter((r) => selectedIds.has(r.UNIQUE_NO))
            )
          }
        >
          {t(action.buttonName)}
        </GradientButton>
      ))}
    </Box>
  );

  return (
    <>
      {!isHideHeader && (
        <AppBar
          position="sticky"
          color="secondary"
          style={{
            background: "var(--theme-color5)",
            top: 0,
          }}
        >
          <Box
            p={1}
            sx={{
              display: "flex",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <Typography
              sx={{ whiteSpace: "nowrap", mr: 3 }}
              color="inherit"
              variant="h6"
              component="div"
            >
              {t(`${titleName || ""}`)}
            </Typography>

            <Box
              textAlign="center"
              // p={1}
              display={"flex"}
              justifyContent={"flex-end"}
            >
              <Box display="flex" justifyContent="flex-end">
                <input
                  type="text"
                  placeholder="Search..."
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  style={{
                    padding: "6px 10px",
                    width: "250px",
                    fontSize: "14px",
                    borderRadius: "4px",
                    border: "1px solid #ccc",
                  }}
                />
              </Box>
              {!controlsAtBottom && buttonCompo}
            </Box>
          </Box>
        </AppBar>
      )}

      <Paper sx={{ width: "100%", ...tableStyle }}>
        <TableContainer
          ref={tableRef}
          tabIndex={0}
          onClick={() => tableRef.current?.focus()}
          sx={{
            borderBottom: "2px solid var(--theme-color4)",
            ...tableStyle?.tableContainer,
            overflowY: "auto",
          }}
        >
          <Table stickyHeader>
            <TableHead sx={{ display: isHideColumnHeader ? "none" : "" }}>
              <TableRow>
                {columnData?.map((column) => (
                  <TableCell
                    key={column.id}
                    align={column.align}
                    style={{ minWidth: column.minWidth }}
                    sx={{
                      padding: "5px !important",
                      background: "var(--theme-color4)",
                      fontWeight: 600,
                      fontSize: "1rem",
                    }}
                  >
                    {t(`${column.label ? column.label : ""}`)}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredRows?.map((row, index) => {
                const isSelected = selectedIds.has(row?.UNIQUE_NO);
                return (
                  <TableRow
                    key={row.UNIQUE_NO}
                    ref={(el) => {
                      if (el) rowRefs.current.set(row.UNIQUE_NO, el);
                    }}
                    hover
                    selected={isSelected}
                    onClick={(e) => handleRowClick(row.UNIQUE_NO, e, index)}
                    onDoubleClick={(e) => handleRowDoubleClick(row, e)}
                    sx={{
                      scrollMargin: "60px",
                      cursor: "pointer",
                      backgroundColor: isSelected
                        ? "var(--theme-color3) !important"
                        : "inherit",
                      "& .MuiTableCell-root": {
                        padding: "5px",
                        color: isSelected
                          ? "var(--theme-color2) !important"
                          : "inherit",
                      },
                    }}
                  >
                    {columnData?.map((column) => {
                      const value = row[column.id];
                      return (
                        <TableCell key={column.id} align={column.align}>
                          {column.format && typeof value === "number"
                            ? column.format(value)
                            : value}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      {controlsAtBottom && (
        <Box
          p={1}
          alignItems={"center"}
          display={"flex"}
          justifyContent={"space-between"}
          position="sticky"
          bottom={0}
          border={"2px solid #e4e2e2ff"}
          boxSizing={"border-box"}
          borderRadius={2}
          sx={{
            backgroundColor: "white",
          }}
        >
          {(!isHideSelectedCount || !isHideTotalRecords) && (
            <Box>
              {!isHideSelectedCount && (
                <Typography
                  variant="subtitle2"
                  fontSize={"12px"}
                  component="div"
                >
                  {`${t("Totalnumberofselectedrows")}${t(
                    `${selectedIds?.size}`
                  )}`}
                </Typography>
              )}
              {!isHideTotalRecords && (
                <Typography
                  variant="subtitle2"
                  fontSize={"12px"}
                  component="div"
                >
                  {`${t("TotalNoofrecords")}${t(String(filteredRows?.length))}`}
                </Typography>
              )}
            </Box>
          )}
          {buttonCompo}
        </Box>
      )}
      {!controlsAtBottom && (!isHideSelectedCount || !isHideTotalRecords) && (
        <Box
          p={1}
          alignItems={"center"}
          display={"flex"}
          justifyContent={"space-between"}
          position="sticky"
          bottom={0}
          sx={{
            backgroundColor: "white",
          }}
        >
          {!isHideSelectedCount && (
            <Typography variant="subtitle2" fontSize={"12px"} component="div">
              {`${t("Totalnumberofselectedrows")}${t(
                String(selectedIds?.size)
              )}`}
            </Typography>
          )}
          {!isHideTotalRecords && (
            <Typography variant="subtitle2" fontSize={"12px"} component="div">
              {`${t("TotalNoofrecords")}${t(String(filteredRows?.length))}`}
            </Typography>
          )}
        </Box>
      )}
    </>
  );
}
