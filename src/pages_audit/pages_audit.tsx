import {
  memo,
  useState,
  Fragment,
  useEffect,
  useContext,
  useMemo,
} from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { Content } from "./content";
import { useStyles } from "./style";
import { Profile } from "./pages/profile";
import Dashboard from "./pages/dashboard/dashboard";
import { OperationsMenu } from "./pages/operations";
import { ETFOperationsMenu } from "./pages/EasyTradeFinance/operations";
import AccountDetails from "./pages/STATEMENT/accountDetails";
import { Configuration } from "./pages/configuration";
import DynamicGrids from "./pages/configuration/dynamicGrids";
import Master from "./pages/master/master";
import { AuthContext } from "./auth";
import { AuthContextProvider, usePopupContext } from "@acuteinfo/common-base";
import { MultiLanguages } from "./auth/multiLanguages";
import SearchScreen from "./appBar/searchScreen";
import useLogoPics from "components/logoPics/logoPics";
import { LogoutModal } from "./appBar/logoutModal";
import { IconButton, Tooltip } from "@mui/material";
import AllScreensGridWrapper from "./pages/allScreens/index";
import Reports from "./pages/reports";
import ReqDecryptFormMain from "./pages/decryptRequest";
import HelpIcon from "@mui/icons-material/Help";
import { Chat } from "./pages/profile/chat/chat";
import demoTour from "./demoTour.json";
import DynamicReports from "./pages/reports/dynamicReports";
import JasperReports from "./pages/jasperReport";
import NotHaveAccess from "../app/error/notHavAccess";
import AcctEnqwrapper from "./components/AccEnqWrapper";
import RedirectComponent from "./components/RedirectComponent";
import { useDriverTour } from "./hooks/useDriverTour";
import { useMenuShortcuts } from "./hooks/useKeyboardShortcuts";
import { useIdleTimeoutHandler } from "./hooks/useIdleTimeoutHandler";
import { useDashboardLogo } from "./hooks/useDashboardLogo";
import { useAccountDetailsData } from "./hooks/useAccountDetailsData";
import { useAppbarOptionalComponents } from "./hooks/useAppbarOptionalComponents";
import { AllScreensDialog } from "./components/AllScreensDialog";
import { IdleTimeoutSnackbar } from "./components/IdleTimeoutSnackbar";
import DialogsShortcutAccField from "./components/DialogsShortcutAccField";
import { SidebarWrapper } from "components/sidebar";
import { AppbarWrapper } from "components/appbar";

const AuditRoutes = memo(({ isValidURL }: { isValidURL: boolean }) => {
  return (
    <Routes>
      {isValidURL ? (
        <>
          <Route path="profile" element={<Profile />} />
          <Route path="dashboard/*" element={<Dashboard />} />
          <Route path="master/*" element={<Master />} />
          <Route path="report/*" element={<Reports />} />
          <Route path="jasperreport/*" element={<JasperReports />} />
          <Route path="operation/*" element={<OperationsMenu />} />
          <Route path="ETF/operation/*" element={<ETFOperationsMenu />} />
          <Route path="view-statement/*" element={<AccountDetails />} />
          <Route path="all-screens/*" element={<AllScreensGridWrapper />} />
          <Route path="configuration/*" element={<Configuration />} />
          <Route path="dynamicgrid/:id/*" element={<DynamicGrids />} />
          <Route path="lowcode-reports/*" element={<DynamicReports />} />
          <Route path="no-access/*" element={<NotHaveAccess />} />
        </>
      ) : null}

      <Route path="*" element={<RedirectComponent isValidURL={isValidURL} />} />
    </Routes>
  );
});

export const PagesAudit = (props, { columns }) => {
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [isOpenAcctInq, setIsOpenAcctInq] = useState(false);
  const [allScreensSection, setAllScreensSection] = useState("");
  const { authState } = useContext(AuthContext);
  const location = useLocation();
  const authController = useContext(AuthContext);
  const navigate = useNavigate();
  const logos = useLogoPics();
  const classes = useStyles();
  const isValidURL = props?.isValidURL ?? true;
  const { acctData } = props?.dialogsState || {};
  const { MessageBox, CloseMessageBox, isMessageBoxOpen } = usePopupContext();

  const optionalComponents = useAppbarOptionalComponents({
    location,
    setIsOpenAcctInq,
    setLogoutOpen,
  });

  const { startTour, driverSteps } = useDriverTour({
    steps: demoTour?.DEMO_TOUR,
    currentPath: location.pathname,
    config: {
      showProgress: true,
      animate: true,
      disableActiveInteraction: true,
    },
  });

  const allMenuChildren = useMemo(() => {
    return (
      authController?.authState?.menulistdata?.flatMap(
        (item) => item.children || []
      ) || []
    );
  }, [authController?.authState?.menulistdata]);

  // Register shortcut keys dynamically
  useMenuShortcuts(allMenuChildren, isMessageBoxOpen);

  // Idle timeout management hook
  const { countdownMessage, blinker, openTimeoutDlg } = useIdleTimeoutHandler(
    props?.idleTimer
  );

  // Dynamic dashboard logo hook
  const dashboardLogoURL = useDashboardLogo();

  // Account detail & tab data fetching hooks
  const { getAccountDetails, getTabDetails } = useAccountDetailsData(
    props?.dialogsState,
    props?.dialogsState?.acctData,
    authState,
    MessageBox,
    CloseMessageBox
  );

  // Set localStorage flag for specific dialog type
  if (props?.dialogsState?.isAcctDtlOpen) {
    localStorage.setItem("commonClass", "AcctTab");
  }

  useEffect(() => {
    const isDashboard = location.pathname === "/EnfinityCore/dashboard";
    isDashboard ? handleDrawerOpen() : handleDrawerClose();
  }, [location.pathname]);

  const handleDrawerOpen = () => setDrawerOpen(true);
  const handleDrawerClose = () => setDrawerOpen(false);

  // -------------------- ctrl + k handler --------------------
  useEffect(() => {
    const handleKeyDown = (e: any) => {
      if (e.ctrlKey && e.key.toLowerCase() === "k") {
        e.preventDefault();

        const input = document.querySelector(
          ".route-search-bar input"
        ) as HTMLInputElement | null;
        const btn = document
          .querySelector(
            'button.MuiIconButton-root svg[data-testid="SearchIcon"]'
          )
          ?.closest("button");
        // setTimeout(() => {
        input ? input.focus() : btn?.click();
        // }, 0);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
  // useEffect(() => {
  //   const isDashboard = location.pathname === "/EnfinityCore/dashboard";
  //   if (!isDashboard) return;

  //   const simulateCtrlK = new KeyboardEvent("keydown", {
  //     key: "k",
  //     ctrlKey: true,
  //     bubbles: true,
  //     cancelable: true,
  //   });
  //   window.dispatchEvent(simulateCtrlK);
  // }, [location.pathname]);
  // -------------------- ctrl + click handler for sidebar --------------------
  const handleClickAction = (e, data) => {
    let path = data?.href;
    if (path) {
      if (e?.ctrlKey || e?.metaKey) {
        const currentPath = window.location.pathname;
        const enfinityCoreIndex = currentPath.indexOf("/EnfinityCore");
        const basePath =
          enfinityCoreIndex !== -1
            ? currentPath.substring(
                0,
                enfinityCoreIndex + "/EnfinityCore".length
              )
            : "/EnfinityCore";
        const fullPath = window.location.origin + basePath + "/" + path;
        setTimeout(() => {
          window.open(fullPath, "_blank");
        }, 100);
      }
    }
  };

  return (
    <Fragment>
      <AuthContextProvider authState={authState}>
        <div className={classes.root}>
          <div className="appbar-class">
            <AppbarWrapper
              authState={authController?.authState}
              handleDrawerClose={handleDrawerClose}
              handleDrawerOpen={handleDrawerOpen}
              navigate={navigate}
              open={drawerOpen}
              dashboardUrl="./dashboard"
              LanguageComponent={MultiLanguages}
              SearchComponent={SearchScreen}
              bankLogo={dashboardLogoURL}
              handleLogout={() => setLogoutOpen(true)}
              handleProfile={() => navigate("./profile")}
              logos={logos}
              profilePic={
                authController?.getProfileImage
                  ? authController?.getProfileImage
                  : ""
              }
              optionalComponents={optionalComponents}
              hideGreetings={false}
              idleTimer={props?.idleTimer}
            />
          </div>

          {/* Sidebar Navigation */}
          <SidebarWrapper
            authState={authController?.authState ?? {}}
            handleDrawerOpen={handleDrawerOpen}
            handleDrawerClose={handleDrawerClose}
            open={drawerOpen}
            navigate={navigate}
            rootUrl="EnfinityCore"
            dashboardUrl="dashboard"
            handleListItemClick={(flag) => setAllScreensSection(flag)}
            handleClickAction={handleClickAction} // Ctrl + Click handler
          />

          {/* Main Content Section */}
          <Content>
            <AuditRoutes isValidURL={isValidURL} />

            {/* Logout Modal */}
            {logoutOpen && (
              <LogoutModal
                logoutOpen={logoutOpen}
                setLogoutOpen={setLogoutOpen}
              />
            )}

            {/* Guided Tour Floating Button */}
            {driverSteps?.[location.pathname] && (
              <div
                style={{
                  position: "fixed",
                  bottom: 55,
                  left: 10,
                  zIndex: 10000,
                }}
              >
                <Tooltip title="Start tour">
                  <IconButton onClick={startTour} color="secondary">
                    <HelpIcon fontSize="large" />
                  </IconButton>
                </Tooltip>
              </div>
            )}

            {/* Account Inquiry Wrapper (Modal) */}
            {isOpenAcctInq && (
              <AcctEnqwrapper
                open={isOpenAcctInq}
                setAcctInq={setIsOpenAcctInq}
                isHideIcon={true}
              />
            )}

            {/* All Screens Section Dialog */}
            <AllScreensDialog
              allScreensSection={allScreensSection}
              setAllScreensSection={setAllScreensSection}
            />

            {/* Idle Timeout Snackbar */}
            <IdleTimeoutSnackbar
              open={openTimeoutDlg}
              blinker={blinker}
              countdownMessage={countdownMessage}
            />
          </Content>
        </div>
      </AuthContextProvider>

      {/* Request Decrypt Form */}
      {sessionStorage.getItem("encReqDecFlag") === "Y" && (
        <ReqDecryptFormMain />
      )}

      {/* Chat component (WebSocket-enabled) */}
      {props?.shouldEnableWebSocket &&
        authState?.user?.id &&
        authState?.user?.allowChat === "Y" && <Chat />}

      {/*Acct Dialogs Shortcut */}
      <DialogsShortcutAccField
        dialogsState={props?.dialogsState}
        handleDialogClose={props?.handleDialogClose}
        acctData={acctData}
        getTabDetails={getTabDetails}
        getAccountDetails={getAccountDetails}
      />
    </Fragment>
  );
};
