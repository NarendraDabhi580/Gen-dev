import { Tooltip, Typography, useMediaQuery } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import CloseIcon from "@mui/icons-material/Close";
import { useMutation } from "react-query";
import { saveRecentScreenData } from "pages_audit/auth/api";
import { forwardRef, useContext, useImperativeHandle } from "react";
import { AuthContext } from "pages_audit/auth";
import { format } from "date-fns";
import { getdocCD } from "components/utilFunction/function";
import { t } from "i18next";
import { GradientButton, queryClient } from "@acuteinfo/common-base";

export const useCloseScreenAction = () => {
  const { authState } = useContext(AuthContext);
  const navigate = useNavigate();
  let currentPath = useLocation().pathname;

  const saveCurrScrDt = useMutation(saveRecentScreenData, {
    onError: (error: any) => {},
    onSuccess: (response: any) => {
      queryClient.removeQueries(["QuickAccessTableGridData"]);
    },
  });
  const docCD = getdocCD(currentPath, authState?.menulistdata);

  const handleClick = () => {
    saveCurrScrDt.mutate({
      branchCode: authState?.user?.branchCode,
      flag: "U",
      docCd: docCD,
      uniqueAppId: authState?.uniqueAppId,
      tranDt: authState?.workingDate,
      closeTime: format(new Date(), "yyyy-MM-dd hh:mm:ss.S"),
      openTime: "",
    });
    navigate("dashboard");
  };

  return handleClick;
};

type CloseScreenRef = {
  trigger: () => void;
};

const CloseScreen = forwardRef<CloseScreenRef, {}>((props, ref) => {
  const above1300 = useMediaQuery("(min-width:1300px)");
  const handleClick = useCloseScreenAction();

  useImperativeHandle(
    ref,
    (): CloseScreenRef => ({
      trigger: handleClick,
    })
  );

  return (
    <Tooltip title={t("Close")} placement="bottom" arrow>
      <GradientButton
        onClick={handleClick}
        shortcut="alt"
        eventKey="w"
        sx={{
          background: "rgba(235, 237, 238, 0.45) !important",
          borderRadius: "10px",
          height: "36px",
          width: !above1300 ? "100%" : "auto",
          "&:hover": {
            background: "var(--theme-color2)",
            boxShadow:
              "rgba(0, 0, 0, 0.16) 0px 3px 6px, rgba(0, 0, 0, 0.23) 0px 3px 6px",
            transition: "all 0.2s ease",
          },
          display: "flex",
          alignItems: "center",
          minWidth: "40px",
        }}
      >
        <CloseIcon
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
            {t("Close")}
          </Typography>
        )}
      </GradientButton>
    </Tooltip>
  );
});
export default CloseScreen;
