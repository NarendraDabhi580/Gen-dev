import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";

export const getUserLoginDisHDRData = async (apiReq) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETUSERLOGINDISHDRDATA", apiReq);
  if (status === "0") {
    return data.map((item) => ({
      ...item,
      _rowColor: item._rowColor ?? "",
    }));
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getUserLoginDisDDWData = async (apiReq) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETUSERLOGINDISDDW", apiReq);
  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData?.map(
        ({ DISPLAY_VALUE, DATA_VALUE, ...others }) => {
          return {
            ...others,
            value: DATA_VALUE,
            label: DISPLAY_VALUE,
          };
        }
      );
    }
    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const userListData = async () => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSECURITYUSERS", {});
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const userDisableOTPEntryExpire = async (apiReq) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("USERDISABLEOTPENTRYEXPIRE", apiReq);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const validateUserLoginDisData = async (apiReq) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("VALIDATEUSERLOGINDISDATA", apiReq);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const userDisableOTPEntry = async (apiReq) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("USERDISABLEOTPENTRY", apiReq);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
