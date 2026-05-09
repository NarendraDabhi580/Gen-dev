import { IconButton, Tooltip } from "@mui/material";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import { t } from "i18next";
export const FullscreenIcon = ({ onClick }) => {
  return (
    <IconButton
      size="small"
      onClick={onClick}
      sx={{
        position: "absolute",
        right: "1.5rem",
        bottom: "1.5rem",
        background: "white",
        boxShadow:
          "rgba(50, 50, 93, 0.25) 0px 50px 100px -20px, rgba(0, 0, 0, 0.3) 0px 30px 60px -30px, rgba(10, 37, 64, 0.35) 0px -2px 6px 0px inset",
        "&:hover": {
          background: "#f5f5f5",
        },
      }}
    >
      <Tooltip title={t("Maximize")}>
        <OpenInFullIcon fontSize="small" />
      </Tooltip>
    </IconButton>
  );
};
