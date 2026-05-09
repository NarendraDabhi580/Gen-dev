import { useState, useContext, useCallback } from "react";
import quickview from "assets/images/Quick_view.png";
import IconButton from "@mui/material/IconButton";
import SensorsOutlinedIcon from "@mui/icons-material/SensorsOutlined";
import {
  Box,
  Grid,
  ListItem,
  ListItemButton,
  Popover,
  Tooltip,
  CircularProgress,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { useQuery } from "react-query";
import * as API from "./api";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "pages_audit/auth";
import { Alert, queryClient } from "@acuteinfo/common-base";
import { t } from "i18next";
import { ShortcutKeysGrid } from "pages_audit/pages/shortcutKeysGrid/shortcutKeysGrid";

export const QuickView = () => {
  const authController = useContext(AuthContext);
  const [anchorEl, setAnchorEl] = useState(null);
  const [isShortcutKeysOpen, setIsShortcutKeysOpen] = useState<boolean>(false);
  const navigate = useNavigate();
  const above1300 = useMediaQuery("(min-width:1300px)");

  const { data, isLoading, isFetching, isError, error } = useQuery<any, any>(
    [
      "GETQUICKACCESSVIEW",
      authController?.authState?.companyID,
      authController?.authState?.user?.branchCode,
      authController?.authState?.user?.id,
    ],
    () =>
      API.getQuickView({
        userID: authController?.authState?.user?.id,
        branchCode: authController?.authState?.user?.branchCode,
        companyID: authController?.authState?.companyID,
      })
  );
  const handleClickd = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClosePopover = useCallback(() => setAnchorEl(null), []);

  const handleNavigate = useCallback(
    (url?: string) => {
      if (url) {
        navigate(url);
        handleClosePopover();
      }
    },
    [navigate]
  );

  const renderQuickViewList = () => {
    if (isError)
      return (
        <Box width="100%" pt={1}>
          <Alert
            severity={error?.severity ?? "error"}
            errorMsg={error?.error_msg ?? "Error"}
            errorDetail={error?.error_detail ?? ""}
          />
        </Box>
      );

    if (isLoading || isFetching)
      return (
        <Box display="flex" justifyContent="center" mt={2}>
          <CircularProgress color="secondary" size={18} />
        </Box>
      );

    return (
      <>
        {data?.map((item: any) => (
          <ListItem key={item?.DOC_NM} disablePadding sx={{ width: "auto" }}>
            <ListItemButton
              sx={{ display: "list-item" }}
              onClick={() => handleNavigate(item?.DOCUMENT_URL)}
            >
              {item?.DOC_NM}
            </ListItemButton>
          </ListItem>
        ))}
      </>
    );
  };

  return (
    <>
      <Tooltip title={t("QuickView")} placement="bottom" arrow>
        <IconButton
          onClick={handleClickd}
          sx={{
            backgroundColor: "rgba(235, 237, 238, 0.45)",
            borderRadius: "10px",
            height: "36px",
            width: !above1300 ? "100%" : "auto",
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
          }}
        >
          <SensorsOutlinedIcon
            fontSize="small"
            sx={{ color: "var(--theme-color3)" }}
          />
          {!above1300 && (
            <Typography
              variant="body2"
              fontWeight={500}
              color="var(--theme-color3)"
            >
              {t("QuickView")}
            </Typography>
          )}
        </IconButton>
      </Tooltip>
      <Popover
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClosePopover}
        elevation={8}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        PaperProps={{
          style: {
            maxWidth: "495px",
            width: "495px",
          },
        }}
      >
        <Box m={2}>
          <Grid container>
            <Grid item xs={5}>
              <img
                src={quickview}
                style={{
                  background: "#ECEFF9",
                  borderRadius: "12.7947px",
                  height: "200px",
                  cursor: "pointer",
                }}
                alt="Quick View"
              />
            </Grid>
            <Grid
              item
              xs={7}
              sx={{
                pl: "25px",
                height: "200px",
                "& .MuiListItemButton-root": {
                  pl: "0px",
                },
              }}
            >
              <ListItem disablePadding>
                <ListItemButton
                  sx={{ py: 1, display: "list-item" }}
                  onClick={() => {
                    queryClient.clear();
                    navigate("/EnfinityCore/change-branch");
                  }}
                >
                  {t("SwitchBranch")}
                </ListItemButton>
              </ListItem>
              <ListItem disablePadding>
                <ListItemButton
                  sx={{ py: 1, display: "list-item" }}
                  onClick={() => {
                    setIsShortcutKeysOpen(true);
                    handleClosePopover();
                  }}
                >
                  {t("ShortcutKeys")}
                </ListItemButton>
              </ListItem>
              {renderQuickViewList()}
            </Grid>
          </Grid>
        </Box>
      </Popover>
      {isShortcutKeysOpen && (
        <ShortcutKeysGrid
          handleDialogClose={() => setIsShortcutKeysOpen(false)}
        />
      )}
    </>
  );
};
