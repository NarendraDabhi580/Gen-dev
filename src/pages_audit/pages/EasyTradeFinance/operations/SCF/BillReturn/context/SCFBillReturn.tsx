import { createContext, useEffect, useReducer, useRef } from "react";
import { StateType, ActionType, ContextType } from "./type";
import React from "react";

const inititalState: StateType = {
  formData: {},
  oldformData: {},
  form1Data: {},
  grid4: {},
  grid5: [],
  oldData3: [],
  oldData4: {},
  activeStep: 0,
  isBackButton: false,
  billAmt: 0,
  intAmt: 0,
  penalAmt: 0,
  refundAmt: 0,
  marginAmt: 0,
  recoveryType: "",
  intType: "",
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
    case "oldformData":
      return {
        ...state,
        oldformData: { ...state?.formData, ...action.payload },
      };
    case "grid4":
      return {
        ...state,
        grid4: { ...state?.grid4, ...action.payload },
      };
    case "grid5":
      return {
        ...state,
        grid5: action.payload,
      };
    case "oldData3":
      return {
        ...state,
        oldData3: action.payload,
      };
    case "oldData4":
      return {
        ...state,
        oldData4: action.payload,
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

export const SCFReturnContext = createContext<any>(inititalState);

export const SCFReturnContextWrapper = ({ children }) => {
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

  const setReturnType = (value) => {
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
  const setisLastStep = (value) => {
    dispatch({
      type: "isLastStep",
      payload: { isLastStep: value },
    });
  };

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  return (
    <SCFReturnContext.Provider
      value={{
        recoveryState: state,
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
        setReturnType,
        setIntType,
        setisLastStep,
      }}
    >
      {children}
    </SCFReturnContext.Provider>
  );
};
