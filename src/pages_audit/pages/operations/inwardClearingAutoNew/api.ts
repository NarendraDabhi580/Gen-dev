import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";

export const fetchRecords = async (reqData) => {
  const { data, status, message } = await AuthSDK.internalFetcher(
    "GETINWARDCLDATA",
    {
      ...reqData,
    }
  );
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message);
  }
};
export const revertBack = async (reqData) => {
  const { data, status, message } = await AuthSDK.internalFetcher(
    "GETCTSCHEQIMPFILEDDW",
    {
      ...reqData,
    }
  );
  if (status === "0") {
    if (!Array.isArray(data)) return [];

    return data.map((item) => ({
      ...item,
      TRAN_CD: item?.FILE_ID ?? "",
    }));
  } else {
    throw DefaultErrorObject(message);
  }
};
export const insertRecords = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("INWARDCLAUTOINSERT", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message);
  }
};
export const getReport = async (reqData) => {
  const { data, status, message } = await AuthSDK.internalFetcher(
    "GETINWARDCLRPT",
    {
      ...reqData,
    }
  );
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message);
  }
};
export const processRevertBack = async (reqData) => {
  const { data, status, message } = await AuthSDK.internalFetcher(
    "INWARDCLREVERTBACK",
    {
      ...reqData,
    }
  );
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message);
  }
};
export const getBatchId = async () => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETINWARDCLBATCHID", {});
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message);
  }
};
