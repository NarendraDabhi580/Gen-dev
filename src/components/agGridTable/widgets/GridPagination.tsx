import React from "react";
import { TablePagination, IconButton, Box } from "@mui/material";
import FirstPageIcon from "@mui/icons-material/FirstPage";
import LastPageIcon from "@mui/icons-material/LastPage";
import KeyboardArrowLeft from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRight from "@mui/icons-material/KeyboardArrowRight";
import { GridPaginationProps } from "../types";

const PaginationActions = ({
  count,
  page,
  rowsPerPage,
  onPageChange,
  disabled,
}: any) => {
  const lastPage = Math.max(0, Math.ceil(count / rowsPerPage) - 1);

  return (
    <Box sx={{ display: "flex", alignItems: "center" }}>
      <IconButton
        size="small"
        onClick={(e) => onPageChange(e, 0)}
        disabled={page === 0 || disabled}
      >
        <FirstPageIcon />
      </IconButton>
      <IconButton
        size="small"
        onClick={(e) => onPageChange(e, page - 1)}
        disabled={page === 0 || disabled}
      >
        <KeyboardArrowLeft />
      </IconButton>
      <IconButton
        size="small"
        onClick={(e) => onPageChange(e, page + 1)}
        disabled={page >= lastPage || disabled}
      >
        <KeyboardArrowRight />
      </IconButton>
      <IconButton
        size="small"
        onClick={(e) => onPageChange(e, lastPage)}
        disabled={page >= lastPage || disabled}
      >
        <LastPageIcon />
      </IconButton>
    </Box>
  );
};

const GridPagination: React.FC<GridPaginationProps> = ({
  count,

  rowsPerPageOptions = [20, 30, 50],

  disabled = false,
  paginationParams,
  setPaginationParams,
}) => {
  // if (disabled) return null;
  const onPageChange = (event: unknown, newPage: number) => {
    setPaginationParams((prev) => ({
      ...prev,
      pageNumber: newPage,
      fromRow: newPage * prev.pageSize + 1,
      toRow: (newPage + 1) * prev.pageSize,
    }));
  };

  const onRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newSize = parseInt(event.target.value, 10);

    setPaginationParams({
      pageNumber: 0,
      pageSize: newSize,
      fromRow: 1,
      toRow: newSize,
    });
  };
  return (
    /* ✅ OUTER BOX (matches screenshot) */
    <TablePagination
      component="div"
      count={count}
      page={paginationParams.pageNumber}
      rowsPerPage={paginationParams.pageSize}
      onPageChange={onPageChange}
      onRowsPerPageChange={onRowsPerPageChange}
      rowsPerPageOptions={rowsPerPageOptions}
      ActionsComponent={PaginationActions}
      labelDisplayedRows={({ from, to, count, page }) =>
        `${from}–${to} of ${count}\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0Page\u00A0${
          page + 1
        }\u00A0of\u00A0${Math.ceil(count / paginationParams.pageSize)}`
      }
      sx={{
        width: "100%",

        /* ✅ LEFT ALIGN CONTENT */
        "& .MuiTablePagination-toolbar": {
          justifyContent: "flex-start",
          minHeight: 44,
          padding: "0 24px",
          gap: "12px",
        },

        /* 🔥 CRITICAL FIX */
        "& .MuiTablePagination-spacer": {
          display: "none",
        },

        "& .MuiTablePagination-actions": {
          marginLeft: 0,
        },
      }}
      disabled={disabled}
    />
  );
};

export default GridPagination;
