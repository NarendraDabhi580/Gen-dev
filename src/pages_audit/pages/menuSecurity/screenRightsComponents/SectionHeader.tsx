import { TextField, Typography } from "@mui/material";
import { Box } from "@mui/system";
import React from "react";
import SearchIcon from "@mui/icons-material/Search";

const SectionHeader: React.FC<{
  title: string;
  color?: string;
  placeholder?: string;
  state: string;
  setState: (value: string) => void;
  count?: number;
}> = ({
  title,
  color = "var(--theme-color5)",
  placeholder,
  state,
  setState,
  count = 0,
}) => {
  return (
    <Box
      sx={{
        background: color,
        px: 1.5,
        py: 1,
        borderTopLeftRadius: 6,
        borderTopRightRadius: 6,
        fontWeight: "bold",
        fontSize: 20,
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Typography
        variant="subtitle2"
        fontWeight={700}
        sx={{ color: "inherit", fontSize: "1rem" }}
      >
        {`${title} (${count})`}
      </Typography>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          background: "var(--theme-color2)",
          px: 1,
          py: "1px",
          borderRadius: 1.5,
          border: "1px solid var(--color-border)",
          minWidth: "10px",
        }}
      >
        <SearchIcon color="action" fontSize="small" />
        <TextField
          size="small"
          placeholder={placeholder}
          variant="standard"
          value={state}
          onChange={(e) => setState(e.target.value)}
          InputProps={{ disableUnderline: true }}
          sx={{ flex: 1 }}
        />
      </Box>
    </Box>
  );
};

export default SectionHeader;
