import { createContext, useReducer } from "react";
import { StateType, ActionType, ContextType } from "./type";
import React from "react";

const inititalState: StateType = {
  formData: {},
  activeStep: 0,
  isBackButton: false,
  billAmt: 0,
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

export const SCFBillContext = createContext<any>(inititalState);

export const SCFBillContextWrapper = ({ children }) => {
  const [state, dispatch] = useReducer(userReducer, inititalState);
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
  return (
    <SCFBillContext.Provider
      value={{
        userState: state,
        setActiveStep,
        dispatchCommon,
        resetAllData,
        setIsBackButton,
        setFlag,
        tabRefs,
        setBillAmt,
        setFormData,
        setisLastStep,
      }}
    >
      {children}
    </SCFBillContext.Provider>
  );
};
