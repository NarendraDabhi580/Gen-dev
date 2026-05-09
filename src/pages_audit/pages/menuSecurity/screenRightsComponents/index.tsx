"use client";

import { AppBar, Box, CssBaseline, Toolbar, Typography } from "@mui/material";
import { Alert, GradientButton } from "@acuteinfo/common-base";
import EnfinityLoader from "components/common/loader/EnfinityLoader";
import {
  menuSecurityActions,
  MenuSecurityProvider,
} from "../MenuSecurityContext";
import useMenuSecurityScreenRights from "../useMenuSecurityScreenRights";
import ScreenList from "./ScreenList";
import { t } from "i18next";

interface Screen {
  DOC_CD: string;
  DESCRIPTION: string;
  APP_TRAN_CD?: string;
  origin?: "granted" | "pending";
  openAtLogin?: boolean;
  [key: string]: any;
}

// Helper to group screens by module for multi-collapsible UI
function groupByModule(
  screens: Screen[]
): { key: string; label: string; items: Screen[] }[] {
  const map = new Map<string, Screen[]>();
  for (const s of screens) {
    const key = s?.DESCRIPTION || "Other";
    const list = map.get(key) ?? [];
    list.push(s);
    map.set(key, list);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, items]) => ({ key, label: key, items }));
}

function ScreenRightsComponent() {
  const {
    locationState,
    navigate,
    ScreensList,
    unionPending,
    handleDropScreen,
    handleToggleLogin,
    unionGranted,
    state,
    callScreenList,
    branchQuery,
    filteredBranches,
    appTypeData,
    currentAppType,
    dispatch,
    allScreenQuery,
    grantedQuery,
    handleSaveScreenRights,
    isError,
    error,
    isLoading,
  } = useMenuSecurityScreenRights();
  return (
    <Box>
      {isError && (
        <Alert
          severity="error"
          errorMsg={error?.error_msg ?? t("Somethingwenttowrong")}
          errorDetail={error?.error_detail}
          color="error"
        />
      )}
      <CssBaseline />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "calc(100vh - 100px)",
        }}
      >
        <AppBar
          position="sticky"
          elevation={0}
          color="secondary"
          sx={{
            background: "var(--theme-color5)",
            zIndex: "99",
            minHeight: "40px",
          }}
        >
          <Toolbar sx={{ gap: 2, minHeight: "48px !important" }}>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              {t("ScreenRightsFor")} {locationState?.DESCRIPTION || "-"} (
              {locationState?.GROUP_NAME || "-"})
            </Typography>

            <GradientButton
              onClick={handleSaveScreenRights}
              disabled={isLoading}
              shortcut="alt"
              eventKey="s"
            >
              {t("Save")}
            </GradientButton>
            <GradientButton
              onClick={() => {
                navigate("/EnfinityCore/operation/menu-security", {
                  replace: true,
                });
              }}
              shortcut="alt"
              eventKey="b"
            >
              {t("Back")}
            </GradientButton>
          </Toolbar>
        </AppBar>

        <Box sx={{ display: "flex", height: "inherit", position: "relative" }}>
          <EnfinityLoader loading={isLoading} />
          <Box
            sx={{
              flex: 1,
              p: 0.5,
              overflow: "auto",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <ScreenList
              ScreensList={ScreensList}
              groupByModule={groupByModule}
              unionPending={unionPending}
              handleDropScreen={handleDropScreen}
              handleToggleLogin={handleToggleLogin}
              unionGranted={unionGranted}
              state={state}
              callScreenList={callScreenList}
              branchQuery={branchQuery}
              filteredBranches={filteredBranches}
              viewingBranch={
                appTypeData?.[currentAppType?.value]?.viewingBranch
              }
              setViewingBranch={(branch) =>
                dispatch(
                  menuSecurityActions.setViewingBranch(
                    currentAppType?.value,
                    branch
                  )
                )
              }
              setBranches={(branch) =>
                dispatch(
                  menuSecurityActions.setBranches(currentAppType?.value, branch)
                )
              }
              setBranchQuery={(query) =>
                dispatch(menuSecurityActions.setBranchQuery(query))
              }
              allScreenQuery={allScreenQuery}
              setAllScreenQuery={(query) =>
                dispatch(menuSecurityActions.setAllScreenQuery(query))
              }
              grantedQuery={grantedQuery}
              setGrantedQuery={(query) =>
                dispatch(menuSecurityActions.setGrantedQuery(query))
              }
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default function ScreenRights() {
  return (
    <MenuSecurityProvider>
      <ScreenRightsComponent />
    </MenuSecurityProvider>
  );
}
