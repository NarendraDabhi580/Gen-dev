import { usePopupContext } from "@acuteinfo/common-base";
import DeleteIcon from "@mui/icons-material/Delete";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Badge,
  Checkbox,
  CircularProgress,
  Fab,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from "@mui/material";
import { Box, Stack } from "@mui/system";
import { t } from "i18next";
import React, { memo, useCallback, useMemo, useState } from "react";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { FixedSizeList as List } from "react-window";

type Screen = any;

/* ---------------- SCREEN ITEM ---------------- */
const ScreenItem: React.FC<{
  screen: Screen;
  from: "granted" | "pending";
  onDropScreen: (
    id: string,
    from: "granted" | "pending",
    to: "granted" | "pending"
  ) => void;
  onToggleLogin: (id: string, from: "granted" | "pending") => void;
  onDoubleClick?: () => void;
  isSelected?: boolean;
  toggleSelect?: (id: string) => void;
}> = ({
  screen,
  from,
  onDropScreen,
  onToggleLogin,
  onDoubleClick,
  isSelected,
  toggleSelect,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const bgColor =
    screen.origin === "granted"
      ? isSelected
        ? "#d8f5df"
        : "#f0fdf4"
      : "#e1e8ff";

  const color = screen.origin === "granted" ? "#1B5E20" : "#1e3a8a";

  const handleClick = async () => {
    if (isLoading || !onDoubleClick) return;

    setIsLoading(true);
    try {
      await onDoubleClick();
    } finally {
      setTimeout(() => setIsLoading(false), 500);
    }
  };

  return (
    <Paper
      sx={{
        padding: from === "granted" ? "2px !important" : "8px   !important",
        mb: 0,
        cursor: from === "pending" && !isLoading ? "pointer" : "default",
        bgcolor: bgColor,
        color: color,
        overflow: "hidden",
        "&:hover": {
          bgcolor: from === "pending" && !isLoading ? "#e1e8ff" : bgColor,
        },
        opacity: isLoading ? 0.7 : 1,
        transition: "all 0.2s ease",
      }}
      onClick={handleClick}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap={1}
      >
        <Stack
          direction="row"
          alignItems="center"
          gap={1}
          sx={{ minWidth: 0, flex: 1 }}
        >
          {/* Selection Checkbox */}
          {from === "granted" && (
            <Checkbox
              checked={!!isSelected}
              onChange={() => toggleSelect?.(screen.DOC_CD)}
              sx={{
                "&.Mui-checked": { color: color },
                color: "#525151",
                flexShrink: 0,
              }}
              inputProps={{ "aria-label": `select ${screen.DOC_CD}` }}
            />
          )}

          {isLoading && (
            <CircularProgress
              size={16}
              sx={{ color: "#1B5E20", flexShrink: 0 }}
            />
          )}

          <Tooltip
            title={`${screen?.DOC_CD} — ${screen?.DOC_TITLE || screen?.DOC_NM}`}
            placement="top"
          >
            <Typography
              variant="body2"
              fontWeight={500}
              noWrap
              sx={{
                flex: 1,
                minWidth: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                display: "block",
              }}
            >
              {screen?.DOC_CD} — {screen?.DOC_TITLE || screen?.DOC_NM}
            </Typography>
          </Tooltip>
        </Stack>

        {/* Open At Login */}
        {from === "granted" && (
          <Stack direction="row" alignItems="center" spacing={1}>
            <Checkbox
              checked={screen?.DOC_OPEN === "Y"}
              onChange={() => onToggleLogin(screen.DOC_CD, "granted")}
              sx={{ "&.Mui-checked": { color: "#1B5E20" }, color: "#525151" }}
              inputProps={{ "aria-label": `open at login ${screen.DOC_CD}` }}
            />
          </Stack>
        )}
      </Stack>
    </Paper>
  );
};

const VirtualizedScreenList = memo(
  ({
    items,
    height,
    from,
    onDropScreen,
    onToggleLogin,
    selected,
    toggleSelect,
  }: any) => {
    const Row = useCallback(
      ({ index, style }: any) => {
        const screen = items[index];

        const handleDoubleClick = () => {
          if (from === "pending") {
            onDropScreen([screen.DOC_CD], "pending", "granted");
          }
        };

        return (
          <div
            style={{
              ...style,
              boxSizing: "border-box",
              overflowX: "hidden",
              color: "red",
            }}
          >
            <ScreenItem
              key={screen.DOC_CD}
              screen={screen}
              from={from}
              onDropScreen={onDropScreen}
              onToggleLogin={onToggleLogin}
              onDoubleClick={handleDoubleClick}
              isSelected={selected.includes(screen.DOC_CD)}
              toggleSelect={toggleSelect}
            />
          </div>
        );
      },
      [items, from, onDropScreen, onToggleLogin, toggleSelect, selected]
    );

    return (
      <List
        height={height}
        itemCount={items.length}
        itemSize={44}
        overscanCount={5}
      >
        {Row}
      </List>
    );
  }
);

/* -------------------- SCREEN GROUP -------------------- */
const ScreenGroup: React.FC<{
  group: { key: string; label: string; items: Screen[] };
  from: "granted" | "pending";
  onDropScreen: (
    ids: string[],
    from: "granted" | "pending",
    to: "granted" | "pending"
  ) => void;
  onToggleLogin: (id: string, from: "granted" | "pending") => void;
}> = ({ group, from, onDropScreen, onToggleLogin }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);

  const { MessageBox, CloseMessageBox } = usePopupContext();

  const bgColor =
    from === "granted"
      ? "linear-gradient(71.66deg, #f0fdf4 -2.97%, #ffffff 111.3%) !important"
      : "#e1e8ff";
  const color = from === "granted" ? "#1B5E20" : "#1e3a8a";

  const handleGroupCheck = (checked: boolean) => {
    if (checked) {
      setSelected(group.items.map((s) => s.DOC_CD));
    } else {
      setSelected([]);
    }
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const deleteSelected = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selected.length === 0) return;

    const btn = await MessageBox({
      messageTitle: "confirmation",
      message: "Are you sure want to delete selected screens?",
      buttonNames: ["Yes", "No"],
      defFocusBtnName: "Yes",
      icon: "CONFIRM",
    });

    if (btn === "Yes") {
      onDropScreen([...selected], "granted", "pending");
      setSelected([]);
    } else {
      CloseMessageBox();
    }
  };

  return (
    <Accordion
      expanded={isExpanded}
      onChange={(_, expanded) => setIsExpanded(expanded)}
      sx={{ mb: 1, borderRadius: "6px", overflow: "hidden", boxShadow: "none" }}
    >
      <AccordionSummary
        sx={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          minHeight: "50px !important",
          px: 2,
          "& .MuiAccordionSummary-content": {
            margin: "0px !important",
            padding: 0,
            alignItems: "center",
          },
          background: bgColor,
          color: color,
        }}
      >
        {/* Parent Checkbox */}
        {from === "granted" && (
          <Checkbox
            checked={
              selected.length === group.items.length && group.items.length > 0
            }
            indeterminate={
              selected.length > 0 && selected.length < group.items.length
            }
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => handleGroupCheck(e.target.checked)}
            sx={{
              p: 0,
              mr: 1,
              "&.Mui-checked": { color: "#1B5E20 !important" },
              color: "#525151 !important",
            }}
          />
        )}

        {/* Expand Icon */}
        <IconButton
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
          size="small"
          sx={{
            p: 0,
            mr: 1,
            transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
            transition: "0.2s",
          }}
        >
          <ExpandMoreIcon />
        </IconButton>

        {/* Group Title */}
        <Typography
          variant="body2"
          fontWeight={600}
          sx={{
            flexGrow: 1,
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          {group.label}
          <Box
            sx={{
              px: "6px",
              py: "2px",
              borderRadius: "10px",
              fontSize: "0.75rem",
              bgcolor: from === "granted" ? "#d1efd9" : "#ccd5f5",
              color: color,
              fontWeight: 600,
            }}
          >
            {group.items.length}
          </Box>
        </Typography>

        {/* Right controls */}
        {from === "granted" && (
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="body2" fontWeight={600}>
              Open At Login
            </Typography>
            {/* Badge Delete Button */}
            {/* <Badge
              badgeContent={selected.length}
              color="success"
              invisible={selected.length === 0}
            >
              <IconButton
                aria-label="delete"
                onClick={deleteSelected}
                sx={{
                  border: "1px solid #027a2f",
                  borderRadius: "8px !important",
                  "&:hover": { bgcolor: "#f0fdf4" },
                  padding: "3px !important",
                }}
              >
                <DeleteOutlinedIcon
                  sx={{
                    color: "#027a2f",
                    fontSize: "23px",
                  }}
                />
              </IconButton>
            </Badge> */}
          </Stack>
        )}
      </AccordionSummary>

      {/* ---------- FLOATING DELETE BAR (NEW) ---------- */}
      {from === "granted" && selected.length > 0 && (
        <Box
          sx={{
            position: "sticky",
            top: 0,
            zIndex: 5,
            bgcolor: "#e8f5e9",
            borderBottom: "1px solid #cde8cf",
            padding: "6px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography fontWeight={600} color="#1B5E20">
            {selected.length} selected
          </Typography>

          <IconButton
            onClick={deleteSelected}
            sx={{
              border: "1px solid #1B5E20",
              borderRadius: "8px",
              "&:hover": { backgroundColor: "#d8f5df" },
            }}
          >
            <DeleteOutlinedIcon sx={{ color: "#1B5E20" }} />
          </IconButton>
        </Box>
      )}

      <AccordionDetails
        sx={{
          padding: "4px 6px",
        }}
      >
        {group.items.length === 0 ? (
          <Typography variant="body2">{t("NoDataFound")}</Typography>
        ) : (
          <VirtualizedScreenList
            items={group.items}
            height={Math.min(
              group.items.length * (from === "granted" ? 50 : 45),
              320
            )}
            from={from}
            onDropScreen={onDropScreen}
            onToggleLogin={onToggleLogin}
            selected={selected}
            toggleSelect={toggleSelect}
          />
        )}
      </AccordionDetails>
    </Accordion>
  );
};

/* ------------------- SCREEN LIST SECTION ------------------- */
const ScreenListSection: React.FC<{
  type: "granted" | "pending";
  groups: any[];
  onDropScreen: (
    ids: string[],
    from: "granted" | "pending",
    to: "granted" | "pending"
  ) => void;
  onToggleLogin: (id: string, from: "granted" | "pending") => void;
  loading?: boolean;
}> = ({ type, groups, onDropScreen, onToggleLogin, loading }) => {
  return groups.length === 0 && !loading ? (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontStyle: "italic",
        fontWeight: "bold",
      }}
    >
      {t("NoDataFound")}
    </Box>
  ) : (
    <Box>
      {groups.map((group) => (
        <ScreenGroup
          key={group.key}
          group={group}
          from={type}
          onDropScreen={onDropScreen}
          onToggleLogin={onToggleLogin}
        />
      ))}
    </Box>
  );
};

export default ScreenListSection;
