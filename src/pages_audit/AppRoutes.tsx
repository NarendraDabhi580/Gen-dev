import { Routes, Route } from "react-router-dom";
import {
  AuthLoginController,
  ForgotPasswordController,
  ProtectedRoutes,
} from "./auth";
import TotpEnbaledDisabled from "./pages/profile/totp/totp-enabled-disable";
import { BranchSelectionGrid } from "./auth/branchSelection/branchSelectionGrid";
import { PagesAudit } from "./pages_audit";

export const AppRoutes = ({
  shouldEnableWebSocket,
  setDialogState,
  dialogState,
}: {
  shouldEnableWebSocket: boolean;
  setDialogState;
  dialogState;
}) => {
  const handleDialogClose = (screenFlag, data) => {
    localStorage.removeItem("commonClass");
    setDialogState((prevState) => {
      const openDialogKey = Object.keys(prevState).find(
        (key) => typeof prevState[key] === "boolean" && prevState[key] === true
      );
      if (screenFlag === "customer_id") {
        prevState?.setValueOnDoubleClick?.(data);
      }

      if (!openDialogKey) return prevState;
      if (openDialogKey === "isSearchAcctOpen" && screenFlag) {
        prevState?.setValueOnDoubleClick?.(screenFlag);
      }
      return { ...prevState, [openDialogKey]: false };
    });
  };

  return (
    <Routes>
      <Route path="login" element={<AuthLoginController />} />
      <Route path="totp-enable" element={<TotpEnbaledDisabled />} />
      <Route
        path="forgotpassword"
        element={<ForgotPasswordController screenFlag="password" />}
      />
      <Route
        path="forgot-totp"
        element={<ForgotPasswordController screenFlag="totp" />}
      />
      <Route
        path="branch-selection/*"
        element={<BranchSelectionGrid selectionMode="S" />}
      />
      <Route
        path="change-branch/*"
        element={<BranchSelectionGrid selectionMode="C" />}
      />
      <Route
        path="*"
        element={
          <ProtectedRoutes>
            <PagesAudit
              dialogsState={dialogState}
              handleDialogClose={handleDialogClose}
              shouldEnableWebSocket={shouldEnableWebSocket}
            />
          </ProtectedRoutes>
        }
      />
    </Routes>
  );
};
