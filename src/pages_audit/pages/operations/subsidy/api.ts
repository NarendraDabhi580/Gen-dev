import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";

// Get Retrieval Data
export const retrievedata = async (req) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSUBSIDYHDRDATA", {
      ...req,
    });
  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData.map((item, index) => ({
        ...item,
        ROW_CD: `${index}`,
      }));
    }
    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

// For AG Grid Data fetch
export const getGriddata = async (req) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSUBSIDYDTLDATA", {
      ...req,
    });
  if (status === "0") {
    return data.map((rest) => ({
      ...rest,
      ROW_EXIST: "Y",
    }));
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

// For Submit handling
export const submitdata = async (req) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DOSUBSIDYENTRYDML", {
      ...req,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
