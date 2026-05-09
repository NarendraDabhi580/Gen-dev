import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";

export const getCurrency = async (req) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETCCYDDW", {
      ...req,
    });

  if (status === "999") {
    return { status: status, message: message };
  } else if (status === "0") {
    return data.map(({ CURRENCY_CODE, CURRENCY_CD }) => ({
      DATA_VALUE: CURRENCY_CODE,
      DISPLAY_VALUE: CURRENCY_CD,
      value: CURRENCY_CODE,
      label: CURRENCY_CD,
    }));
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const validateNewAmt = async (req) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETDUALCCYTRNCAL", {
      ...req,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getGriddata = async (req) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFCYCARDRATEDTL", {
      ...req,
    });
  if (status === "0") {
    return data.map((rest) => ({
      ...rest,
    }));
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
