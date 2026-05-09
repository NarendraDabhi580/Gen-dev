import { memo } from "react";
import PersonSearchOutlinedIcon from "@mui/icons-material/PersonSearchOutlined";
import {
  Dialog,
  IconButton,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { t } from "i18next";
import "driver.js/dist/driver.css";
import { Accountinquiry } from "pages_audit/acct_Inquiry/acct_inquiry";

interface AcctEnqwrapperProps {
  open: boolean;
  setAcctInq: React.Dispatch<React.SetStateAction<boolean>>;
  isHideIcon?: boolean;
}

const AcctEnqwrapper: React.FC<AcctEnqwrapperProps> = memo<any>(
  ({ open, setAcctInq, isHideIcon = false }) => {
    const above1300 = useMediaQuery("(min-width:1300px)");

    return (
      <>
        {!isHideIcon && (
          <Tooltip title={t("AccountInquiry")} placement="bottom" arrow>
            <IconButton
              onClick={() => setAcctInq(true)}
              sx={{
                backgroundColor: "rgba(235, 237, 238, 0.45)",
                borderRadius: "10px",
                height: "36px",
                width: above1300 ? "auto" : "100%",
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
              <PersonSearchOutlinedIcon
                fontSize="small"
                sx={{
                  color: "var(--theme-color3)",
                }}
              />
              {!above1300 && (
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 500,
                    color: "var(--theme-color3)",
                  }}
                >
                  {t("AccountInquiry")}
                </Typography>
              )}
            </IconButton>
          </Tooltip>
        )}
        {open && (
          <Dialog
            open={open}
            fullWidth={true}
            PaperProps={{
              style: {
                maxWidth: "90%",
                maxHeight: "100%",
              },
            }}
            maxWidth="xl"
            onKeyUp={(event) => {
              if (event.key === "Escape") {
                setAcctInq(false);
              }
            }}
          >
            <Accountinquiry open={open} onClose={() => setAcctInq(false)} />
          </Dialog>
        )}
      </>
    );
  }
);

export default AcctEnqwrapper;
