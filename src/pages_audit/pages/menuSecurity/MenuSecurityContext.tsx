import React, { createContext, useContext, useReducer, ReactNode } from "react";

// Types
export interface Screen {
  DOC_CD: string;
  DESCRIPTION: string;
  APP_TRAN_CD?: string;
  origin?: "granted" | "pending";
  [key: string]: any;
}

export interface Branch {
  BRANCH_CD: string;
  DISP_NM: string;
  checked: boolean;
  CURRENT_ACCESS?: Screen[];
  PENDING_ACCESS?: Screen[];
  granted: Screen[];
  pending: Screen[];
}

export interface AppType {
  APP_TRAN_CD: string;
  DESCRIPTION: string;
  screens: Screen[];
}

interface MenuSecurityState {
  branchQuery: string;
  appTypes: AppType[];
  selectedAppType: AppType | null;
  loading: boolean;
  error: string | null;
  allScreenQuery: string;
  grantedQuery: string;
  appTypeData: any;
  currentAppType: any;
  retrievedData: any;
}

// Action Types
type ActionType =
  | { type: "SET_BRANCHES"; payload: { appType: string; branch: any } }
  | { type: "SET_VIEWING_BRANCH"; payload: { appType: string; branch: any } }
  | { type: "SET_BRANCH_QUERY"; payload: string }
  | {
      type: "UPDATE_BRANCH_ACCESS";
      payload: {
        branchId: string;
        grantedScreens: Screen[];
        pendingScreens: Screen[];
      };
    }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | {
      type: "TOGGLE_BRANCH_SELECTION";
      payload: { branchId: string; checked: boolean };
    }
  | { type: "SET_ALL_SCREEN_QUERY"; payload: string }
  | { type: "SET_GRANTED_QUERY"; payload: string }
  | { type: "SET_CURRENT_APP_TYPE"; payload: string }
  | { type: "SET_APP_TYPE_DATA"; payload: { appType: string; data: any } }
  | {
      type: "UPDATE_APP_TYPE_BRANCHES";
      payload: { appType: string; branches: Branch[] };
    }
  | { type: "SET_RETRIEVE_DATA"; payload: { appType: string; data: any } }
  | {
      type: "UPDATE_ALL_SCREENS";
      payload: { appType: string; allScreenList: Branch[] };
    };

// Initial State
const initialState: MenuSecurityState = {
  branchQuery: "",
  appTypes: [],
  selectedAppType: null,
  loading: false,
  error: null,
  allScreenQuery: "",
  grantedQuery: "",

  appTypeData: {},
  currentAppType: "",
  retrievedData: {},
};

// Reducer
function menuSecurityReducer(
  state: MenuSecurityState,
  action: ActionType
): MenuSecurityState {
  switch (action.type) {
    case "SET_VIEWING_BRANCH": {
      const { appType, branch } = action.payload;
      return {
        ...state,
        appTypeData: {
          ...state.appTypeData,
          [appType]: {
            ...state.appTypeData[appType],
            viewingBranch: branch,
          },
        },
      };
    }

    case "SET_BRANCHES": {
      const { appType, branch } = action.payload;
      return {
        ...state,
        appTypeData: {
          ...state.appTypeData,
          [appType]: {
            ...state.appTypeData[appType],
            branches: branch,
          },
        },
      };
    }
    case "SET_BRANCH_QUERY":
      return { ...state, branchQuery: action.payload };
    case "SET_ALL_SCREEN_QUERY":
      return { ...state, allScreenQuery: action.payload };
    case "SET_GRANTED_QUERY":
      return { ...state, grantedQuery: action.payload };

    case "SET_LOADING":
      return { ...state, loading: action.payload };

    case "SET_ERROR":
      return { ...state, error: action.payload };

    case "SET_CURRENT_APP_TYPE":
      return { ...state, currentAppType: action.payload };

    case "SET_APP_TYPE_DATA": {
      const { appType, data } = action.payload;
      return {
        ...state,
        appTypeData: {
          ...state.appTypeData,
          [appType]: data,
        },
      };
    }

    case "SET_RETRIEVE_DATA": {
      const { appType, data } = action.payload;
      return {
        ...state,
        retrievedData: {
          ...state.retrievedData,
          [appType]: data,
        },
      };
    }
    case "UPDATE_APP_TYPE_BRANCHES": {
      const { appType, branches } = action.payload;
      return {
        ...state,
        appTypeData: {
          ...state.appTypeData,
          [appType]: {
            ...state.appTypeData[appType],
            branches,
          },
        },
      };
    }

    case "UPDATE_ALL_SCREENS": {
      const { appType, allScreenList } = action.payload;

      return {
        ...state,
        appTypeData: {
          ...state.appTypeData,
          [appType]: {
            ...state.appTypeData[appType],
            allScreenList,
          },
        },
      };
    }

    default:
      return state;
  }
}

// Context
const MenuSecurityContext = createContext<
  | {
      state: MenuSecurityState;
      dispatch: React.Dispatch<ActionType>;
    }
  | undefined
>(undefined);

// Provider Component
export function MenuSecurityProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(menuSecurityReducer, initialState);

  return (
    <MenuSecurityContext.Provider value={{ state, dispatch }}>
      {children}
    </MenuSecurityContext.Provider>
  );
}

// Custom Hook
export function useMenuSecurity() {
  const context = useContext(MenuSecurityContext);
  if (context === undefined) {
    throw new Error(
      "useMenuSecurity must be used within a MenuSecurityProvider"
    );
  }
  return context;
}

// Action Creators
export const menuSecurityActions = {
  setViewingBranch: (appType: string, branch: Branch | null) => ({
    type: "SET_VIEWING_BRANCH" as const,
    payload: { appType, branch },
  }),
  setBranches: (appType: string, branch: Branch | null) => ({
    type: "SET_BRANCHES" as const,
    payload: { appType, branch },
  }),

  setBranchQuery: (query: string) => ({
    type: "SET_BRANCH_QUERY" as const,
    payload: query,
  }),

  setAllScreenQuery: (query: string) => ({
    type: "SET_ALL_SCREEN_QUERY" as const,
    payload: query,
  }),

  setGrantedQuery: (query: string) => ({
    type: "SET_GRANTED_QUERY" as const,
    payload: query,
  }),

  setSelectedAppType: (appType: AppType) => ({
    type: "SET_SELECTED_APP_TYPE" as const,
    payload: appType,
  }),

  setLoading: (loading: boolean) => ({
    type: "SET_LOADING" as const,
    payload: loading,
  }),

  setError: (error: string | null) => ({
    type: "SET_ERROR" as const,
    payload: error,
  }),

  setCurrentAppType: (appType: string) => ({
    type: "SET_CURRENT_APP_TYPE" as const,
    payload: appType,
  }),
  setAppTypeData: (appType: string, data: any) => ({
    type: "SET_APP_TYPE_DATA" as const,
    payload: { appType, data },
  }),
  updateAppTypeBranches: (appType: string, branches: Branch[]) => ({
    type: "UPDATE_APP_TYPE_BRANCHES" as const,
    payload: { appType, branches },
  }),
  setRetrievedData: (appType: string, data: any) => ({
    type: "SET_RETRIEVE_DATA" as const,
    payload: { appType, data },
  }),
  updateAllScreens: (appType: string, allScreenList: any) => ({
    type: "UPDATE_ALL_SCREENS" as const,
    payload: { appType, allScreenList },
  }),
};
