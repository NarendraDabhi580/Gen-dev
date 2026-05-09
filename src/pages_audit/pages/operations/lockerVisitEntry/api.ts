import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";
export const getProMiscData = async (category_cd: string) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher(`GETPROPMISCDATA`, {
      CATEGORY_CD: category_cd,
    });
  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData.map(({ DATA_VALUE, DISPLAY_VALUE }) => {
        return {
          value: DATA_VALUE,
          label: DISPLAY_VALUE,
          defaultValueKey: "I",
        };
      });
    }
    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const signatureButtonStauts = async (reqData: any) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETLOCROOMVISITPARAM", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getPersonList = async () => {
  const { status, data, message, messageDetails } =
    await AuthSDK.internalFetcher("GETLOCROOMVISITPERSON", {});
  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData.map(({ PERSON_NAME, TRAN_CD }) => {
        return {
          value: TRAN_CD,
          displayValue: PERSON_NAME,
          label: PERSON_NAME,
        };
      });
    }
    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getPersonDetails = async (reqData) => {
  const { status, data, message, messageDetails } =
    await AuthSDK.internalFetcher("GETLOCROOMVISITRNDTL", reqData);
  if (status === "0") {
    let responseData = data;
    return responseData[0];
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getOperationStatus = async (reqData: any) => {
  const { status, data, message, messageDetails } =
    await AuthSDK.internalFetcher("GETPROPMISCDATA", reqData);
  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData.map(
        ({ DESCRIPTION, TRAN_CD, DEFAULT_TRAN_CD, ...other }) => {
          return {
            value: TRAN_CD,
            label: DESCRIPTION,
            defaultValue: DEFAULT_TRAN_CD,
            ...other,
          };
        }
      );
    }
    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const visitEntryCheckInRequest = async (reqData: any) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DOLOCKERROOMVISITORENTRYDML", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
