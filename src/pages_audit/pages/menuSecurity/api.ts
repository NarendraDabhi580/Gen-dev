import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";

export const getApplicationOptions = async ({ userid }) => {
  const { status, data, message, messageDetails } =
    await AuthSDK.internalFetcher("GETNEWUSERSECAPPACCESS", {
      USER_NAME: userid,
    });
  if (status === "0") {
    return data
      ?.filter((item) => item.TRAN_CD !== "51")
      .map((item) => {
        const { TRAN_CD, APP_NM, ...rest } = item;
        return { value: TRAN_CD, label: APP_NM, ...rest };
      });
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getReportList = async () => {
  const { status, data, message, messageDetails } =
    await AuthSDK.internalFetcher("GETMENURPTGRPLIST", {
      CATEG_CD: "DYNAMIC_RPT",
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getGrantedScreensList = async (payload) => {
  const { status, data, message, messageDetails } =
    await AuthSDK.internalFetcher("SCREENACCESSRIGHTS", payload);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getAllScreensList = async (payload) => {
  const { status, data, message, messageDetails } =
    await AuthSDK.internalFetcher("ALLSCREENACCESS", payload);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const saveScreenRights = async (payload) => {
  const { status, data, message, messageDetails } =
    await AuthSDK.internalFetcher("SAVEUSERSCREENRIGHTS", payload);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getUserGroupList = async () => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSECMSTGRPNMDDW", {});
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
