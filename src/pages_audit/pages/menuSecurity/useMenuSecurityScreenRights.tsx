import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { menuSecurityActions, useMenuSecurity } from "./MenuSecurityContext";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "pages_audit/auth";
import * as API from "./api";
import { useMutation, useQuery } from "react-query";
import {
  queryClient,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { t } from "i18next";
import { isEmpty } from "lodash";

function uniqueById(screens: any[]): any[] {
  const map = new Map<string, any>();
  for (const s of screens) {
    if (!map.has(s.id)) map.set(s.id, s);
  }

  return Array.from(map.values());
}

const useMenuSecurityScreenRights = () => {
  const { state, dispatch } = useMenuSecurity();
  const { MessageBox, CloseMessageBox } = usePopupContext();

  const {
    branchQuery,
    allScreenQuery,
    grantedQuery,
    currentAppType,
    appTypeData,
  } = state;

  const navigate = useNavigate();
  const location = useLocation();
  const locationState: any = location.state;
  const { authState } = useContext(AuthContext);
  const { data: allScreens = [], isLoading: allScreenListLoader } = useQuery({
    queryKey: [
      "getAllScreensList",
      locationState?.USER_NAME,
      locationState?.GROUP_NAME,
      "ALL_SCREENS",
      authState?.companyID,
      currentAppType?.value,
    ],
    queryFn: () =>
      API.getAllScreensList({
        USERNAME: locationState?.USER_NAME || "",
        GROUP_NAME: locationState?.GROUP_NAME ?? "",
        FLAG: "ALL_SCREENS",
        COMP_CD: authState?.companyID,
        APP_TRAN_CD: currentAppType?.value,
      }),
    enabled: Boolean(currentAppType?.value),
    staleTime: 5 * 60 * 1000, // valid for 5 minutes
    cacheTime: 30 * 60 * 1000, // stays in cache for 30 minutes
  });

  useEffect(() => {
    if (allScreens?.length > 0 && currentAppType?.value) {
      const allFormattedScreens =
        allScreens?.map((s: any) => ({
          ...s,
          id: s?.DOC_CD,
          origin: "pending",
          DOC_OPEN: "N",
        })) || [];

      dispatch(
        menuSecurityActions.updateAllScreens(
          currentAppType?.value,
          allFormattedScreens
        )
      );
    }
  }, [allScreens, currentAppType?.value]);

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getAllScreensList", currentAppType?.value]);
    };
  }, [currentAppType?.value]);

  const ScreensList = useMutation<any, any>(
    ["getGrantedScreensList"],
    (data) =>
      API.getGrantedScreensList({
        USERNAME: locationState?.USER_NAME || "",
        APP_TRAN_CD: data !== undefined ? data : "",
        COMP_CD: authState?.companyID,
        GROUP_NAME: locationState?.GROUP_NAME ?? "",
      }),
    {
      onSuccess: (response, appType: any) => {
        // Create efficient lookup for ALL_SCREEN data

        const branchData =
          response?.[0]?.BRANCHES?.map((b: any) => ({
            ...b,
            id: b?.BRANCH_CD,
            checked: b?.FOR_BRANCH === "Y",
            granted:
              b?.CURRENT_ACCESS?.map((s: any) => {
                return {
                  ...s,
                  id: s?.DOC_CD?.trim(),
                  origin: "granted",
                  DOC_OPEN: isEmpty(s?.DOC_OPEN) ? "N" : s?.DOC_OPEN,
                };
              }) || [],
          })) || [];

        const payload = {
          appType,
          data: {
            branches: branchData,
            viewingBranch: branchData?.[0] ?? null,
            allScreenList:
              appTypeData?.[currentAppType?.value]?.allScreenList || [],
          },
        };
        dispatch(menuSecurityActions.setBranches(appType, branchData));
        dispatch(
          menuSecurityActions.setViewingBranch(appType, branchData?.[0])
        );
        dispatch(menuSecurityActions.setRetrievedData(appType, payload.data));
      },
    }
  );

  useEffect(() => {
    const allList = appTypeData?.[currentAppType?.value]?.allScreenList || [];
    const branches = appTypeData?.[currentAppType?.value]?.branches || [];

    if (!allList?.length || !branches?.length) return;

    // create lookup from allScreens list
    const lookup = new Map(allList.map((s: any) => [s?.DOC_CD?.trim(), s]));

    let hasChange = false;

    const updatedBranches = branches.map((b: any) => ({
      ...b,
      granted: b.granted?.map((g: any) => {
        const match: any = lookup.get(g.DOC_CD?.trim());
        const newDocNm = match?.DOC_NM || match?.DOC_TITLE || g.DOC_NM;

        if (newDocNm !== g.DOC_NM) {
          hasChange = true;
        }

        return {
          ...g,
          DOC_NM: newDocNm,
        };
      }),
    }));

    if (hasChange) {
      dispatch(
        menuSecurityActions.setBranches(currentAppType?.value, updatedBranches)
      );
    }
  }, [
    appTypeData?.[currentAppType?.value]?.allScreenList,
    appTypeData?.[currentAppType?.value]?.branches,
    currentAppType?.value,
  ]);

  const saveScreenRightsApi = useMutation<any, any>(
    ["saveScreenRights"],
    (data) =>
      API.saveScreenRights({
        USERNAME: locationState?.USER_NAME || "",
        COMP_CD: authState?.companyID ?? "",
        APPLICATION_LIST: data,
      }),
    {
      onSuccess: (response) => {
        navigate("/EnfinityCore/operation/menu-security", {
          replace: true,
        });
      },
    }
  );

  const filteredBranches = useMemo(() => {
    const q = branchQuery?.trim()?.toLowerCase();
    const branches = appTypeData?.[currentAppType?.value]?.branches || [];
    if (!q) return branches;

    return branches?.filter((b: any) => b?.DISP_NM?.toLowerCase()?.includes(q));
  }, [appTypeData, currentAppType?.value, branchQuery]);

  const selectedBranches = useMemo(() => {
    const branches = appTypeData?.[currentAppType?.value]?.branches || [];

    const viewingBranch = appTypeData?.[currentAppType?.value]?.viewingBranch;

    return branches?.filter((b) => viewingBranch?.BRANCH_CD === b.BRANCH_CD);
  }, [appTypeData, currentAppType?.value]);

  // Granted screen List for selected branches with filtering
  const unionGranted = useMemo(() => {
    const baseScreens = uniqueById(
      selectedBranches?.flatMap((b) => b?.granted)
    );
    const query = (grantedQuery || "")?.trim().toLowerCase();

    if (!query) return baseScreens;
    return baseScreens.filter(
      (screen: any) =>
        screen.DOC_CD?.toLowerCase()?.includes(query) ||
        screen.DESCRIPTION?.toLowerCase()?.includes(query) ||
        screen.DOC_NM?.toLowerCase()?.includes(query)
    );
  }, [selectedBranches, grantedQuery]);

  // Pending screen List for selected branches with filtering
  const unionPending = useMemo(() => {
    const baseScreens = uniqueById(
      appTypeData?.[currentAppType?.value]?.allScreenList || []
    );

    const query = (allScreenQuery || "")?.trim()?.toLowerCase();

    if (!query) return baseScreens;
    return baseScreens.filter(
      (screen: any) =>
        screen.DOC_CD?.toLowerCase()?.includes(query) ||
        screen.DESCRIPTION?.toLowerCase()?.includes(query) ||
        screen.DOC_NM?.toLowerCase()?.includes(query)
    );
  }, [appTypeData, currentAppType?.value, allScreenQuery]);

  //* Handle Move Screen between lists and Remove screen from lists *//
  const handleDropScreen = useCallback(
    async (
      ids: string[],
      from: "granted" | "pending",
      to: "granted" | "pending"
    ) => {
      try {
        if (!ids?.length) return;

        const viewingBranch =
          appTypeData?.[currentAppType?.value]?.viewingBranch;

        const allScreenList =
          appTypeData?.[currentAppType?.value]?.allScreenList || [];

        const branches = appTypeData?.[currentAppType?.value]?.branches || [];

        const idSet = new Set(ids.map((id) => id.trim()));

        // 🔍 collect branches where access already exists
        const alreadyGrantedBranchCds = branches
          .filter((b) => b.granted?.some((s) => idSet.has(s?.DOC_CD?.trim())))
          .map((b) => b?.DISP_NM)
          .join("\n");

        const updatedBranches = branches.map((b) => {
          // skip branch based on original rules
          if (
            (from === "pending" && !b?.checked) ||
            (from === "granted" && viewingBranch?.BRANCH_CD !== b.BRANCH_CD)
          ) {
            return b;
          }

          // source list resolution (unchanged logic)
          const sourceList =
            from === "pending"
              ? b?.pending?.length
                ? b.pending
                : allScreenList
              : b[from] || [];

          //  collect screens to move
          const screensToMove = ids
            .map((id) => {
              const found =
                sourceList.find((s) => s?.DOC_CD?.trim() === id.trim()) ||
                [...unionGranted, ...unionPending].find(
                  (s: any) => s?.DOC_CD?.trim() === id.trim()
                );

              return found ? { ...found, origin: found.origin ?? from } : null;
            })
            .filter(Boolean);

          //  already granted case (only for to=granted)
          if (
            to === "granted" &&
            screensToMove.some((s) =>
              b.granted?.some((g) => g?.DOC_CD?.trim() === s.DOC_CD?.trim())
            )
          ) {
            MessageBox({
              messageTitle: "Alert",
              message: `${t(`AccessAlreadyGrantedMessage`, {
                id: ids?.[0]?.replace("/", "-"),
                alreadyGrantedBranchCds: alreadyGrantedBranchCds,
              })}`,
              icon: "WARNING",
            });
            return b;
          }

          //  Pending → Granted
          if (from === "pending") {
            return {
              ...b,
              [to]: uniqueById([...screensToMove, ...(b[to] || [])]),
            };
          }

          //  Granted → Pending (delete case)
          if (from === "granted") {
            return {
              ...b,
              [from]: uniqueById(
                (b[from] || []).filter((s) => !idSet.has(s?.DOC_CD?.trim()))
              ),
            };
          }

          return b;
        });

        dispatch(
          menuSecurityActions.setBranches(
            currentAppType?.value,
            updatedBranches
          )
        );
      } catch (error) {
        console.error("handleDropScreen error", error);
      }
    },
    [appTypeData, currentAppType?.value, unionGranted, unionPending]
  );

  const handleToggleLogin = useCallback(
    (id: string, list: "granted" | "pending") => {
      try {
        const viewingBranch =
          appTypeData?.[currentAppType?.value]?.viewingBranch;
        const branches = appTypeData?.[currentAppType?.value]?.branches || [];
        const updatedBranches = branches?.map((b) =>
          viewingBranch?.BRANCH_CD === b?.BRANCH_CD
            ? {
                ...b,
                [list]: b[list]?.map((s) =>
                  s?.DOC_CD === id
                    ? { ...s, DOC_OPEN: s?.DOC_OPEN === "N" ? "Y" : "N" }
                    : s
                ),
              }
            : b
        );

        dispatch(
          menuSecurityActions.setBranches(
            currentAppType?.value,
            updatedBranches
          )
        );
      } catch (error) {}
    },
    [appTypeData, currentAppType?.value, dispatch]
  );

  const callScreenList = useCallback(
    (action, payload) => {
      if (action === "APP_TYPE") {
        ScreensList.mutate(payload);
      }
    },
    [ScreensList]
  );

  const handleSaveScreenRights = async () => {
    try {
      const buttonName = await MessageBox({
        messageTitle: "confirmation",
        message: "ConfirmationOnSave",
        buttonNames: ["Yes", "No"],
        defFocusBtnName: "Yes",
        icon: "CONFIRM",
      });
      if (buttonName !== "Yes") {
        CloseMessageBox();
        return;
      }
      let APPLICATION_LIST: any = [];
      for (let key in state?.appTypeData) {
        const obj = {
          APP_TRAN_CD: key,
          BRANCHES: state?.appTypeData?.[key]?.branches.map((b: any) => ({
            BRANCH_CD: b.BRANCH_CD,
            ...utilFunction.transformDetailDataForDML(
              state?.retrievedData?.[key]?.branches
                ?.find((br) => br.id === b.id)
                ?.granted?.map((screen) => ({
                  DOC_CD: screen?.DOC_CD?.trim(),
                  DOC_OPEN: screen?.DOC_OPEN,
                  LINE_ID: screen?.LINE_ID,
                })) ?? [],
              b?.granted?.map((screen) => ({
                DOC_CD: screen?.DOC_CD?.trim(),
                DOC_OPEN: screen?.DOC_OPEN,
                LINE_ID: screen?.LINE_ID,
              })) ?? [],
              ["DOC_CD"]
            ),
          })),
        };
        APPLICATION_LIST.push(obj);
      }
      saveScreenRightsApi.mutate(APPLICATION_LIST);
    } catch (error) {}
  };

  const isError = ScreensList.isError || saveScreenRightsApi.isError;
  const error = ScreensList.error || saveScreenRightsApi.error;
  const isLoading = ScreensList.isLoading || saveScreenRightsApi.isLoading;
  return {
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
    allScreenListLoader,
  };
};

export default useMenuSecurityScreenRights;
