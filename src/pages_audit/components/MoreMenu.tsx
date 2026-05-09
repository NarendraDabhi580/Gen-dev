import PersonSearchOutlinedIcon from "@mui/icons-material/PersonSearchOutlined";
import { Drawer, Typography, Tooltip, useMediaQuery } from "@mui/material";
import { t } from "i18next";
import LogoutIcon from "@mui/icons-material/Logout";
import ListIcon from "@mui/icons-material/List";
import CloseScreen, {
  useCloseScreenAction,
} from "pages_audit/appBar/closeScreen";
import { QuickView } from "pages_audit/appBar/quickView";
import { NotificationApp } from "pages_audit/appBar/notification/notification";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  ActionButton,
  DrawerPaperStyle,
  IconWrapper,
  MenuButton,
} from "pages_audit/moreMenu.styles";

type CloseScreenRef = {
  trigger: () => void;
};

const MoreMenu = ({ setIsOpenAcctInq, setLogoutOpen }) => {
  const above1300 = useMediaQuery("(min-width:1300px)");
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const location = useLocation();
  const closeScreenRef = useRef<CloseScreenRef | null>(null);

  const triggerClose = useCloseScreenAction();
  const showCloseScreen =
    !location.pathname.includes("dashboard") &&
    !location.pathname.includes("all-screens");

  const actionState = useRef({ triggerClose, showCloseScreen });
  actionState.current = { triggerClose, showCloseScreen };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement as HTMLElement)?.tagName;

      // Check if any dialogs are open
      const isDialogOpen =
        document.querySelectorAll('.MuiDialog-root:not([aria-hidden="true"])')
          .length > 0;

      // Shift + W shortcut
      if (
        e.shiftKey &&
        e.key.toLowerCase() === "w" &&
        !["INPUT", "TEXTAREA"].includes(activeTag) &&
        !isDialogOpen
      ) {
        if (actionState.current.showCloseScreen) {
          e.preventDefault();
          actionState.current.triggerClose();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
      <MenuButton
        disableRipple
        onClick={() => setMoreMenuOpen(true)}
        size="medium"
      >
        <ListIcon fontSize="large" />
      </MenuButton>

      <Drawer
        anchor="right"
        open={moreMenuOpen}
        onClose={() => setMoreMenuOpen(false)}
        PaperProps={{ sx: DrawerPaperStyle }}
      >
        {/* Close Screen */}
        {showCloseScreen && <CloseScreen ref={closeScreenRef} />}

        {/* Account Inquiry */}
        <Tooltip title={t("AccountInquiry")} placement="bottom" arrow>
          <ActionButton
            onClick={() => {
              setIsOpenAcctInq(true);
              setMoreMenuOpen(false);
            }}
            sx={{ width: above1300 ? "auto" : "100%" }}
          >
            <PersonSearchOutlinedIcon
              fontSize="small"
              sx={{ color: "var(--theme-color3)" }}
            />
            {!above1300 && (
              <Typography
                variant="body2"
                sx={{ fontWeight: 500, color: "var(--theme-color3)" }}
              >
                {t("AccountInquiry")}
              </Typography>
            )}
          </ActionButton>
        </Tooltip>

        <QuickView />
        <NotificationApp />

        {/* Logout */}
        <IconWrapper>
          <Tooltip title={t("Logout")} placement="bottom" arrow>
            <ActionButton
              onClick={() => {
                setMoreMenuOpen(false);
                setLogoutOpen(true);
              }}
              color="error"
              aria-label="logout"
            >
              <LogoutIcon fontSize="small" />
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {t("Logout")}
              </Typography>
            </ActionButton>
          </Tooltip>
        </IconWrapper>
      </Drawer>
    </>
  );
};

export default MoreMenu;
