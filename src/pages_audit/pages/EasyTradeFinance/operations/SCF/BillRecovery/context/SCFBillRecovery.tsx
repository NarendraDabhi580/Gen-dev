import { createContext, useEffect, useReducer, useRef } from "react";
import { StateType, ActionType, ContextType } from "./type";
import React from "react";

const inititalState: StateType = {
  formData: {},
  activeStep: 0,
  isBackButton: false,
  billAmt: 0,
  intAmt: 0,
  penalAmt: 0,
  refundAmt: 0,
  marginAmt: 0,
  recoveryType: "",
  intType: "",
  partRecovery: "",
  isVoucherDtl: false,
  isLastStep: false,
};

const userReducer = (state: StateType, action: ActionType): StateType => {
  switch (action.type) {
    case "commonType":
      return {
        ...state,
        ...action.payload,
      };
    case "activeStep":
      return {
        ...state,
        ...action.payload,
      };
    case "formData":
      return {
        ...state,
        formData: { ...state?.formData, ...action.payload },
      };
    case "resetAllData":
      return inititalState;
    case "billAmt":
      return {
        ...state,
        ...action.payload,
      };
    case "intAmt":
      return {
        ...state,
        ...action.payload,
      };
    case "penalAmt":
      return {
        ...state,
        ...action.payload,
      };
    case "refundAmt":
      return {
        ...state,
        ...action.payload,
      };
    case "marginAmt":
      return {
        ...state,
        ...action.payload,
      };
    case "recoveryType":
      return {
        ...state,
        ...action.payload,
      };
    case "intType":
      return {
        ...state,
        ...action.payload,
      };
    case "partRecovery":
      return {
        ...state,
        ...action.payload,
      };
    case "isVoucherDtl":
      return {
        ...state,
        ...action.payload,
      };
    case "isLastStep":
      return {
        ...state,
        ...action.payload,
      };
    default: {
      return state;
    }
  }
};

export const SCFRecoveryContext = createContext<any>(inititalState);

export const SCFRecoveryContextWrapper = ({ children }) => {
  const [state, dispatch] = useReducer(userReducer, inititalState);
  const stateRef = useRef(state);

  const tabRefs = React.useRef(false);
  const setActiveStep = (value) => {
    dispatch({
      type: "activeStep",
      payload: {
        activeStep: value,
      },
    });
  };
  const setFormData = (value) => {
    dispatch({
      type: "formDatactx",
      payload: {
        formdata: value,
      },
    });
  };
  const setBillAmt = (value) => {
    dispatch({
      type: "billAmt",
      payload: { billAmt: value },
    });
  };
  const setIntAmt = (value) => {
    dispatch({
      type: "intAmt",
      payload: { intAmt: value },
    });
  };
  const setPenalAmt = (value) => {
    dispatch({
      type: "penalAmt",
      payload: { penalAmt: value },
    });
  };

  const setRefundAmt = (value) => {
    dispatch({
      type: "refundAmt",
      payload: { refundAmt: value },
    });
  };

  const setMarginAmt = (value) => {
    dispatch({
      type: "marginAmt",
      payload: { marginAmt: value },
    });
  };

  const setRecoveryType = (value) => {
    dispatch({
      type: "recoveryType",
      payload: { recoveryType: value },
    });
  };

  const setIntType = (value) => {
    dispatch({
      type: "intType",
      payload: { intType: value },
    });
  };
  const setPartRecovery = (value) => {
    dispatch({
      type: "partRecovery",
      payload: { partRecovery: value },
    });
  };
  const setisVoucherDtl = (value) => {
    dispatch({
      type: "isVoucherDtl",
      payload: { isVoucherDtl: value },
    });
  };
  const setisLastStep = (value) => {
    dispatch({
      type: "isLastStep",
      payload: { isLastStep: value },
    });
  };
  const resetAllData = (data) => {
    dispatch({
      type: "resetAllData",
      payload: {},
    });
  };

  const setIsBackButton = (data) => {
    dispatch({
      type: "commonType",
      payload: {
        isBackButton: data,
      },
    });
  };
  const dispatchCommon = (type: string, payload: object) => {
    dispatch({
      type: type,
      payload: payload ?? {},
    });
  };
  const setFlag = (value) => {
    dispatch({
      type: "commonType",
      payload: {
        flag: value,
      },
    });
  };

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  return (
    <SCFRecoveryContext.Provider
      value={{
        recoveryState: state,
        recoveryStateRef: stateRef,
        setActiveStep,
        dispatchCommon,
        resetAllData,
        setIsBackButton,
        setFlag,
        tabRefs,
        setBillAmt,
        setFormData,
        setIntAmt,
        setPenalAmt,
        setRefundAmt,
        setMarginAmt,
        setRecoveryType,
        setIntType,
        setPartRecovery,
        setisVoucherDtl,
        setisLastStep,
      }}
    >
      {children}
    </SCFRecoveryContext.Provider>
  );
};
