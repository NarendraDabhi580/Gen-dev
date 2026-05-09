import {
  MessageBoxWrapper,
  queryClient,
  utilFunction,
} from "@acuteinfo/common-base";
import { Fragment, cloneElement, useContext, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router";
import { AuthContext } from "./authContext";
import { useIdleTimer } from "react-idle-timer";
import { format } from "date-fns";
import { useMutation } from "react-query";
import { saveRecentScreenData } from "./api";
import { useTranslation } from "react-i18next";

const BASE_PATH = "/EnfinityCore";

export const ProtectedRoutes = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  const {
    isLoggedIn,
    logout,
    authState,
    isBranchSelected,
    message,
    closeMessageBox,
  } = useContext(AuthContext);

  /* ---------------- Idle Timeout ---------------- */

  const idleTimeout = useMemo(() => {
    const configuredTimeout = Number(authState?.idealTimer);
    if (!configuredTimeout || isNaN(configuredTimeout)) {
      return Number(process?.env?.REACT_APP_IDLE_TIMEOUT ?? 0);
    }
    return configuredTimeout * 1000;
  }, [authState?.idealTimer]);

  const onIdle = () => {
    alert(t("LogoutDueToIdleTimeout"));
    logout("I");
  };
  const onAction = (event) => {
    if (idleTimer.isPrompted()) {
      idleTimer.start();
    }
  };
  const idleTimer = useIdleTimer({
    timeout: idleTimeout,
    //promptTimeout: 10_000,//Number(authState?.idealTimer),
    onIdle,
    onAction,
    onActive: () => {
      // Optional: hide warning modal
    },
    crossTab: true,
    leaderElection: true,
    debounce: 500,
  });

  /* ---------------- Auth & Branch Guard ---------------- */

  useEffect(() => {
    if (!isLoggedIn()) {
      navigate(`${BASE_PATH}/login`);
      return;
    }

    if (!isBranchSelected()) {
      navigate(`${BASE_PATH}/branch-selection`);
    }
  }, [isLoggedIn, isBranchSelected, navigate]);

  /* ---------------- Menu & URL Validation ---------------- */

  const allActiveURL = useMemo(
    () => utilFunction.GetAllChieldMenuData(authState?.menulistdata, false),
    [authState?.menulistdata]
  );

  const isValidateURL = (menuList, pathname) => {
    if (!pathname || pathname.length < BASE_PATH.length + 1) {
      return true;
    }

    const currentPath = pathname.substring(BASE_PATH.length + 1);
    const matchedItem = menuList?.find((item) =>
      currentPath.startsWith(item?.href)
    );

    if (!matchedItem) return false;

    if (matchedItem.allow_open === "N") {
      navigate(`${BASE_PATH}/no-access`, {
        state: { DOC_CD: matchedItem?.system_code ?? "" },
      });
      return false;
    }

    return matchedItem.allow_open === "Y";
  };

  const isValidURL = useMemo(() => {
    const allowedPaths = [
      BASE_PATH,
      `${BASE_PATH}/dashboard`,
      `${BASE_PATH}/profile`,
      `${BASE_PATH}/view-statement`,
      `${BASE_PATH}/branch-selection`,
      `${BASE_PATH}/change-branch`,
      `${BASE_PATH}/forgot-totp`,
      `${BASE_PATH}/no-access`,
    ];

    return (
      allowedPaths.includes(window.location.pathname) ||
      isValidateURL(allActiveURL, window.location.pathname)
    );
  }, [allActiveURL, location.pathname]);

  /* ---------------- Screen Tracking ---------------- */

  const saveCurrScrDt = useMutation(saveRecentScreenData, {
    onSuccess: () => {
      queryClient.removeQueries(["QuickAccessTableGridData"]);
    },
  });

  const allScreenData = useMemo(
    () => utilFunction.GetAllChieldMenuData(authState?.menulistdata, true),
    [authState?.menulistdata]
  );

  const extractPath = useMemo(() => {
    const splitPath = location.pathname.split("/");
    return splitPath.length >= 4
      ? `${splitPath[2]}/${splitPath[3]}`
      : splitPath[2];
  }, [location.pathname]);

  useEffect(() => {
    const screen =
      allScreenData.find((i) => i.href === extractPath) ||
      authState?.menulistdata?.find((i) => i.href === extractPath);

    if (!screen?.system_code) return;

    const payload = {
      branchCode: authState.user.branchCode,
      docCd: screen.system_code,
      uniqueAppId: authState.uniqueAppId,
      tranDt: authState.workingDate,
    };

    saveCurrScrDt.mutate({
      ...payload,
      flag: "I",
      openTime: format(new Date(), "yyyy-MM-dd HH:mm:ss.S"),
      closeTime: "",
    });

    return () => {
      saveCurrScrDt.mutate({
        ...payload,
        flag: "U",
        closeTime: format(new Date(), "yyyy-MM-dd HH:mm:ss.S"),
        openTime: "",
      });
    };
  }, [extractPath, location.search]);

  /* ---------------- Render ---------------- */

  if (!isLoggedIn()) return null;

  const enhancedChildren = cloneElement(children, {
    isValidURL,
    idleTimer,
  });

  return (
    <Fragment>
      {enhancedChildren}

      {message?.isOpen && (
        <MessageBoxWrapper
          validMessage={message?.messageTitle ?? "Information"}
          onActionYes={closeMessageBox}
          onActionNo={() => {}}
          rows={[]}
          isOpen={true}
        />
      )}
    </Fragment>
  );
};
