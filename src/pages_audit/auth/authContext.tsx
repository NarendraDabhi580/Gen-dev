import {
  createContext,
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import { useNavigate, useLocation } from "react-router";
import {
  AuthContextType,
  AuthStateType,
  ActionType,
  BranchSelectData,
} from "./type";
import * as API from "./api";
import { AuthSDK } from "registry/fns/auth";
import { RefreshTokenData } from "./api";
import {
  utilFunction,
  queryClient,
  usePopupContext,
  useWorkerContext,
} from "@acuteinfo/common-base";
import CRC32C from "crc-32";
import { LinearProgress } from "@mui/material";
import { useTabLeader } from "pages_audit/hooks/useTabLeader";
const inititalState: AuthStateType = {
  access_token: {},
  isLoggedIn: false,
  isBranchSelect: false,
  role: "",
  roleName: "",
  companyID: "",
  baseCompanyID: "",
  companyName: "",
  workingDate: "",
  minDate: "",
  groupName: "",
  access: {},
  menulistdata: [],
  uniqueAppId: "",
  user: {
    branch: "",
    branchCode: "",
    defaultSelectBranch: "",
    baseBranchCode: "",
    isUpdDefBranch: "",
    name: "",
    lastLogin: "",
    id: "",
    employeeID: "",
    allowChat: "",
  },
  hoLogin: "",
  idealTimer: "",
  uniqueRefID: "",
};

const authReducer = (
  state: AuthStateType,
  action: ActionType
): AuthStateType => {
  switch (action.type) {
    case "login": {
      return action.payload;
    }
    case "logout": {
      return inititalState;
    }
    case "branchselect": {
      return {
        ...state,
        isBranchSelect: true,
        menulistdata: action.payload?.menulistdata,
      };
    }
    case "branchchange": {
      return {
        ...state,
      };
    }
    default: {
      return state;
    }
  }
};
let timeoutLogout: any = null;
export const AuthContext = createContext<AuthContextType>({
  login: () => true,
  logout: () => true,
  isLoggedIn: () => false,
  authState: inititalState,
  isBranchSelected: () => false,
  branchSelect: () => true,
  getProfileImage: "",
  setProfileImage: () => false,
  MessageBox: () => false,
  closeMessageBox: () => false,
  message: {
    isOpen: false,
    messageTitle: "",
    message: "",
    icon: "",
    buttonNames: "",
  },
  isAnotherTabActive: () => false,
});

export const AccDetailContext = createContext<any>({
  setTempStore: () => false,
  setCardStore: () => false,
});

export const AuthProvider = ({ children }) => {
  const { MessageBox: MessageBoxPop, CloseMessageBox } = usePopupContext();
  const { setWorkerQueue } = useWorkerContext();
  const [state, dispatch] = useReducer(authReducer, inititalState);
  const [tempStore, setTempStore]: any = useState({});
  const [cardStore, setCardStore]: any = useState({});
  const [message, setMessageBox]: any = useState({});
  const [authenticating, setAuthenticating] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const [comingFromRoute, setComingFromRoute] = useState(location.pathname);
  const [profileImage, setProfileImagestate] = useState("");
  const tabLeader = useTabLeader();
  const timeoutRef = useRef<any>(null);

  const setProfileImage = (imgData) => {
    if (Boolean(imgData)) {
      setProfileImagestate(imgData);
    } else {
      setProfileImagestate("");
    }
  };

  /*eslint-disable react-hooks/exhaustive-deps*/
  const login = useCallback(
    (payload: AuthStateType, stopNavigation?: boolean) => {
      let { uniqueRefID }: any = payload;
      if (!uniqueRefID) {
        uniqueRefID = AuthSDK.getUNIQUE_REF_ID();
      } else {
        AuthSDK.setUNIQUE_REF_ID(uniqueRefID);
      }
      dispatch({
        type: "login",
        payload: {
          uniqueRefID: uniqueRefID,
          ...payload,
          isLoggedIn: true,
        },
      });
      AuthSDK.setToken(payload.access_token);
      AuthSDK.loginUserDetails(payload);
      RefreshTokenAtExpired(
        payload.access_token?.expires_in,
        payload.access_token?.generateTime,
        payload.access_token?.refresh_token
      );
      setLoginDatainLocalStorage({
        uniqueRefID: uniqueRefID,
        ...payload,
        isLoggedIn: true,
      });
      if (stopNavigation) {
        return;
      }
      if (payload?.totpReg === "Y") {
        navigate("/EnfinityCore/totp-enable", {
          state: {
            secretTocken: payload?.secretTocken,
            secretTockenQR: payload?.secretTockenQR,
          },
          replace: true,
        });
      } else if (comingFromRoute === "/EnfinityCore/login") {
        navigate("/EnfinityCore/branch-selection", {
          replace: true,
        });
      } else {
        navigate(comingFromRoute, {
          replace: true,
        });
      }
    },
    [dispatch, navigate, comingFromRoute]
  );
  const branchSelect = useCallback(
    async (
      payload: BranchSelectData,
      stopNavigation?: boolean,
      brodcardnotrequired?: boolean
    ) => {
      dispatch({
        type: "branchselect",
        payload: { menulistdata: payload.menulistdata },
      });
      const nextAuthState = {
        ...state,
        isBranchSelect: true,
        hoLogin:
          payload.branchCode === payload.baseBranchCode &&
          state?.companyID === state?.baseCompanyID
            ? "Y"
            : "N",
        user: {
          ...state.user,
          branchCode: payload.branchCode,
          branch: payload.branch,
          baseBranchCode: payload.baseBranchCode,
          isClosedBranch: payload?.isClosedBranch,
        },
        menulistdata: payload.menulistdata,
      };
      // Persist branch selection before any navigation/reload side effects.
      await setLoginDatainLocalStorage(nextAuthState);
      if (!brodcardnotrequired) {
        tabLeader.broadcast({
          type: "BRANCH_SELECT",
          branchData: payload,
          userID: state.user.id,
          sourceTabId: tabLeader.myTabId,
        });
      }

      if (stopNavigation) {
        return;
      }
      if (
        comingFromRoute === "/EnfinityCore/branch-selection" ||
        comingFromRoute === "/EnfinityCore/change-branch" ||
        location.pathname === "/EnfinityCore/change-branch"
      ) {
        navigate("/EnfinityCore/dashboard", {
          replace: true,
        });
      } else {
        navigate(comingFromRoute, {
          replace: true,
        });
      }
    },
    [dispatch, navigate, comingFromRoute]
  );
  const logout = useCallback(
    (reqFlag = "N") => {
      let result = sessionStorage.getItem("authDetails");
      if (result !== null && Boolean(result)) {
        let localStorageAuthState: any = JSON.parse(result);
        if (
          Boolean(localStorageAuthState?.isLoggedIn) &&
          Boolean(localStorageAuthState?.user?.id)
        ) {
          API.LogoutAPI({
            USER_ID: localStorageAuthState?.user?.id,
            APP_TRAN_CD: "51",
            REQ_FLAG: reqFlag === "LOGOUT" ? "N" : reqFlag,
          });
        }
        tabLeader.broadcast({
          type: "LOGOUT_EVENT",
          userID: localStorageAuthState?.user?.id,
        });
      }
      sessionStorage.removeItem("authDetails");
      sessionStorage.removeItem("tokenchecksum");
      localStorage.removeItem("token_status");
      sessionStorage.removeItem("charchecksum");
      sessionStorage.removeItem("specialChar");
      sessionStorage.removeItem("encReqDecFlag");
      CloseMessageBox();
      setWorkerQueue([]);
      dispatch({
        type: "logout",
        payload: {},
      });
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      queryClient.clear();
      if (window.location.pathname === "/EnfinityCore/forgotpassword") {
      } else if (window.location.pathname === "/EnfinityCore/forgot-totp") {
      } else if (reqFlag === "LOGOUT") {
        window.location.href = "/EnfinityCore/login";
      } else {
        setComingFromRoute("/EnfinityCore");
        navigate("/EnfinityCore/login");
      }
    },
    [dispatch, navigate]
  );

  const isLoggedIn = () => {
    return state.isLoggedIn;
  };

  const isBranchSelected = () => {
    return state.isBranchSelect;
  };

  const setLoginDatainLocalStorage = async (payload) => {
    let payloadStr = JSON.stringify(payload);
    sessionStorage.setItem("tokenchecksum", await GenerateCRC32(payloadStr));
    sessionStorage.setItem("authDetails", payloadStr);
  };
  window.addEventListener("storage", async (e) => {
    if (e.key === null) {
      console.warn("Storage cleared → force logout");
      logout();
      return;
    }
    const watchedKeys = ["authDetails", "specialChar"];

    if (!watchedKeys.includes(e.key)) return;

    watchedKeys.forEach(async (keyNm) => {
      let result = sessionStorage.getItem(keyNm);
      if (result === null) {
        logout();
      } else {
        let checksumdata: any;
        if (keyNm === "specialChar" || keyNm === "specialChar") {
          checksumdata = sessionStorage.getItem("charchecksum");
        } else if (keyNm === "authDetails") {
          // localStorage.getItem("tokenchecksum");
          checksumdata = sessionStorage.getItem("tokenchecksum");
        }
        let genChecksum = await GenerateCRC32(
          sessionStorage.getItem(keyNm) || ""
        );
        if (checksumdata !== genChecksum) {
          if (Boolean(timeoutLogout)) {
            clearTimeout(timeoutLogout);
          }
          timeoutLogout = setTimeout(() => {
            console.log("logout-due-to localStorage change");
            logout();
          }, 1500);
        }
      }
    });
  });

  useEffect(() => {
    //@ts-ignore
    window.__logout = logout;
    return () => {
      //@ts-ignore
      window.__logout = null;
    };
  }, [logout]);
  // useEffect(() => {
  //   GeneralAPI.putOpenWindowName(window.location.pathname);
  // }, [window.location.pathname]);
  useEffect(() => {
    let result = sessionStorage.getItem("authDetails");
    if (result !== null) {
      let localStorageAuthState: AuthStateType = JSON.parse(result);
      // if (Boolean(localStorageAuthState?.token ?? "")) {
      //   API.verifyToken(localStorageAuthState.token).then((result) => {
      //     if (result.status === "success") {
      login(localStorageAuthState, true);
      //     } else if (result.status === "failure") {
      //       if (result.data instanceof Error) {
      //         navigate("/error/Internet");
      //       } else {
      //         logout();
      //       }
      //     }
      setAuthenticating(false);
      //   });
      // } else {
      //   logout();
      //   setAuthenticating(false);
      // }
    } else {
      console.log("logout-due-to localStorage-authDetails not found");
      logout();
      setAuthenticating(false);
    }
  }, [login, logout, setAuthenticating]);

  useEffect(() => {
    console.log("tabLeader.myTabId", tabLeader.myTabId, state.isLoggedIn);

    if (!state.isLoggedIn) {
      const data = localStorage.getItem("ACTIVE_LOGIN_TAB");
      if (!data) return;

      const active = JSON.parse(data);

      if (active.tabId === tabLeader.myTabId) {
        localStorage.removeItem("ACTIVE_LOGIN_TAB");
      }
      return;
    }

    localStorage.setItem(
      "ACTIVE_LOGIN_TAB",
      JSON.stringify({
        tabId: tabLeader.myTabId,
        time: Date.now(),
      })
    );
    const intervalId = setInterval(() => {
      const data = localStorage.getItem("ACTIVE_LOGIN_TAB");
      if (!data) return;

      const active = JSON.parse(data);

      if (active.tabId === tabLeader.myTabId) {
        localStorage.setItem(
          "ACTIVE_LOGIN_TAB",
          JSON.stringify({
            tabId: tabLeader.myTabId,
            time: Date.now(),
          })
        );
      }
    }, 5000);
    return () => clearInterval(intervalId);
  }, [state.isLoggedIn, tabLeader.myTabId]);

  const isAnotherTabActive = useCallback(() => {
    const tabId = tabLeader.myTabId;
    const data = localStorage.getItem("ACTIVE_LOGIN_TAB");
    console.log("ACTIVE_LOGIN_TAB data", data);
    console.log("tabId", tabId);
    if (!data) return false;

    const active = JSON.parse(data);

    // If same tab → OK
    if (active.tabId === tabId) return false;

    // If other tab but expired → allow
    if (Date.now() - active.time > 15000) return false;

    return true; // another active tab exists
  }, [tabLeader.myTabId]);

  const tokenRefreshHandler = useCallback(
    async (expireToken, delay) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(async () => {
        console.log("tabLeader", tabLeader);
        if (tabLeader.isLeader || delay <= 5000) {
          console.log("Refreshing token in leader tab");
          let accessToken = await RefreshTokenData(expireToken);
          tabLeader.broadcast({
            type: "TOKEN_REFRESH",
            token: accessToken,
            userID: state.user.id,
          });
          setnewToken(accessToken);
        } else {
          console.log("Skipping token refresh in non-leader tab");
          setTimeout(() => {
            let result = sessionStorage.getItem("authDetails");
            if (result !== null) {
              let localStorageAuthState: AuthStateType = JSON.parse(result);
              RefreshTokenAtExpired(
                localStorageAuthState.access_token?.expires_in,
                localStorageAuthState.access_token?.generateTime,
                localStorageAuthState.access_token?.refresh_token
              );
            }
          }, 5000);
        }
      }, Math.max(delay, 0));
    },
    [tabLeader.isLeader]
  );

  const branchChangeHandler = (payload) => {
    if (!payload) return;
    let result = sessionStorage.getItem("authDetails");
    if (result !== null) {
      let localStorageAuthState: AuthStateType = JSON.parse(result);
      const isClosedBranch =
        typeof payload?.isClosedBranch === "boolean"
          ? payload.isClosedBranch
          : false;

      localStorageAuthState = {
        ...localStorageAuthState,
        isBranchSelect: true,
        hoLogin:
          payload.branchCode === payload.baseBranchCode &&
          localStorageAuthState?.companyID ===
            localStorageAuthState?.baseCompanyID
            ? "Y"
            : "N",
        user: {
          ...localStorageAuthState.user,
          branchCode: payload.branchCode,
          branch: payload.branch,
          baseBranchCode: payload.baseBranchCode,
          isClosedBranch,
        },
        menulistdata: payload.menulistdata,
      };

      setLoginDatainLocalStorage(localStorageAuthState);
      dispatch({ type: "branchchange", payload: localStorageAuthState });
    }
  };

  tabLeader.onMessage(({ payload }) => {
    if (isLoggedIn() === false || payload?.userID !== state.user.id) return;
    if (payload.type === "TOKEN_REFRESH") {
      if (!payload.token) return;
      console.log("Received token refresh message in tab");
      setnewToken(payload.token);
    } else if (payload.type === "BRANCH_SELECT") {
      if (payload?.sourceTabId === tabLeader.myTabId) return;
      if (!payload.branchData) return;
      branchChangeHandler(payload.branchData);
      console.log("Branch changed in another tab:", sessionStorage);
      showBranchChangeNotification();
      sessionStorage.setItem("BRANCH_CHANGED", "true");
    } else if (payload.type === "LOGOUT_EVENT") {
      console.log("Logout event received in tab");
      notifyInactiveTab("Logged Out");
      sessionStorage.clear();
      MessageBoxPop({
        messageTitle: "Warning",
        message:
          "Your session ended because you logged out in another tab. Please log in again to continue.",
        icon: "WARNING",
        buttonNames: ["Logout Here"],
      }).then(() => {
        logout("LOGOUT");
      });
    } else {
      console.log("Received message in tab:", payload);
    }
  });

  const notifyInactiveTab = (title = "Branch Changed") => {
    //if (!document.hidden) return;

    const originalTitle = document.title;
    let blinkCount = 0;

    const interval = setInterval(() => {
      document.title =
        document.title === originalTitle
          ? `⚠ ${title} – Refreshing`
          : originalTitle;

      if (++blinkCount === 30) {
        clearInterval(interval);
        document.title = originalTitle;
      }
    }, 1000);
  };

  async function showBranchChangeNotification() {
    notifyInactiveTab();
    window.scrollTo(0, 0);
    window.focus();

    await MessageBoxPop({
      messageTitle: "Warning",
      message: "Branch was changed in another tab. Please refresh the page.",
      icon: "WARNING",
      buttonNames: ["Ok"],
    });
    //window.location.reload();
    window.location.href = "/EnfinityCore/dashboard";
  }

  const RefreshTokenAtExpired = async (
    expireTime,
    generateTime,
    expireToken
  ) => {
    if (!isNaN(expireTime) && !isNaN(generateTime)) {
      let geneTime = Number.parseInt(generateTime);
      let exTime = Number.parseInt(expireTime);
      let totalTime = (utilFunction.getCurrentDateinLong() - geneTime) / 1000;
      exTime = exTime - totalTime - 10;
      tokenRefreshHandler(expireToken, exTime * 1000);
      /*if (exTime > 0) {
        exTime = exTime * 1000;
        if (Boolean(timeoutID)) {
          clearTimeout(timeoutID);
        }
        timeoutID = setTimeout(async () => {
          let accessToken = await RefreshTokenData(expireToken);
          setnewToken(accessToken);
        }, exTime);
      } else {
        let accessToken = await RefreshTokenData(expireToken);
        setnewToken(accessToken);
      }*/
    }
  };
  const setnewToken = (access_token) => {
    if (!Boolean(access_token)) return;
    let result = sessionStorage.getItem("authDetails");
    if (result !== null) {
      let localStorageAuthState: AuthStateType = JSON.parse(result);
      localStorageAuthState = {
        ...localStorageAuthState,
        access_token: {
          ...localStorageAuthState.access_token,
          ...access_token,
        },
      };
      setLoginDatainLocalStorage(localStorageAuthState);
      AuthSDK.setToken(localStorageAuthState.access_token);
      RefreshTokenAtExpired(
        localStorageAuthState.access_token?.expires_in,
        localStorageAuthState.access_token?.generateTime,
        localStorageAuthState.access_token?.refresh_token
      );
    }
  };
  const GenerateCRC32 = async (str) => {
    let fingerprint = await AuthSDK.Getfingerprintdata();
    return String(CRC32C.str((str || "") + fingerprint));
  };
  const MessageBox = (
    messageTitle: String,
    message: String,
    icon: "INFO" | "ERROR" | "WARNING" = "INFO",
    buttonNames: [String] = ["OK"]
  ) => {
    setMessageBox({
      isOpen: true,
      messageTitle,
      message,
      icon,
      buttonNames: buttonNames ?? ["OK"],
    });
  };
  const closeMessageBox = () => {
    setMessageBox({
      isOpen: false,
      messageTitle: "",
      message: "",
      icon: "",
      buttonNames: ["OK"],
    });
  };
  return (
    <AuthContext.Provider
      value={{
        login,
        logout,
        isLoggedIn,
        authState: state,
        isBranchSelected,
        branchSelect,
        getProfileImage: profileImage,
        setProfileImage,
        MessageBox,
        closeMessageBox,
        message,
        isAnotherTabActive,
      }}
    >
      <AccDetailContext.Provider
        value={{ tempStore, setTempStore, cardStore, setCardStore }}
      >
        {authenticating ? <LinearProgress color="secondary" /> : children}
      </AccDetailContext.Provider>
    </AuthContext.Provider>
  );
};
