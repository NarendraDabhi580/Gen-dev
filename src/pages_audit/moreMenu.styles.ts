// moreMenu.styles.js
import { styled } from "@mui/material/styles";
import { IconButton, Box, Button } from "@mui/material";

export const MenuButton = styled(Button)(({ theme }) => ({
  color: "var(--theme-color3)",
  position: "static",
  background: "transparent",
  "&:hover": {
    background: "var(--theme-color4)",
  },
  border: `none !important`,
  borderRadius: "10px",
  padding: "0 8px",
  cursor: "pointer",
}));

export const DrawerPaperStyle = {
  width: 250,
  padding: 2,
  gap: "10px",
};

export const ActionButton = styled(IconButton)(({ theme }) => ({
  backgroundColor: "rgba(235, 237, 238, 0.45)",
  borderRadius: "10px",
  height: "36px",
  width: "100%",
  padding: "0 8px",
  "&:hover": {
    background: "var(--theme-color2)",
    boxShadow:
      "rgba(0, 0, 0, 0.16) 0px 3px 6px, rgba(0, 0, 0, 0.23) 0px 3px 6px",
    transition: "all 0.2s ease",
  },
  display: "flex",
  alignItems: "center",
  gap: "6px",
}));

export const IconWrapper = styled(Box)({
  display: "flex",
  alignItems: "center",
  cursor: "pointer",
});
