import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";

export const getBranchreqData = async (apiReqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GET_BRANCH_BANK_REQ", {
      ...apiReqPara,
    });
  if (status === "0") {
    let responseData = data;

    if (Array.isArray(responseData)) {
      responseData = responseData.map((item) => ({
        ...item,
      }));
    }

    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getTBGdmsscrdddw = async () => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GET_TBG_DMS_SCR_MST_DDW", {});
  if (status === "0") {
    let responseData = data;

    if (Array.isArray(responseData)) {
      responseData = responseData.map(({ ...item }) => ({
        value: item?.C_DOC_CD,
        label: item?.OPERATION_NAME,
        ...item,
      }));
    }

    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getBranchreqdocdtl = async (apiReqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GET_BRANCH_BANK_DOC_REQ", { ...apiReqPara });
  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData.map((item, index) => ({
        ...item,
        // ROW_EXIST: "Y",
      }));
    }
    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const saveBranchbankreq = async (apiReqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DODMSENTRYDML", { ...apiReqPara });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
