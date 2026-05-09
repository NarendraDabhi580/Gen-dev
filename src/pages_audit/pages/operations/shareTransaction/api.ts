import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";

export const validateCertiNo = async (formData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("VALIDATESHARETRNCERTINO", formData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const validateFromNo = async (formData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("VALIDATESHARETRNFROMNO", formData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getCrDrOptionData = async (reqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSHARETRNCERTINO", reqPara);

  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData.map(({ CODE, DISP_VAL, ...other }) => ({
        ...other,
        value: CODE,
        label: DISP_VAL,
      }));
    }
    console.log("responseData: ", responseData);
    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getPurposeOptions = async (reqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSHAREPURPOSEDDDW", reqPara);

  if (status !== "0") {
    throw DefaultErrorObject(message, messageDetails);
  }

  if (!Array.isArray(data)) return [];

  const typeCd = String(reqPara?.TYPE_CD);

  const trxRuleMap = {
    "1": ["6"],
    "4": ["6"],
    "6": ["6", "0"],
  };

  const allowedTRX =
    trxRuleMap[typeCd] || (Number(typeCd) <= 3 ? ["3", "0"] : null);

  return data.flatMap(({ CODE, DESCRIPTION, TRX, ...rest }) => {
    const trx = TRX?.trim();

    if (allowedTRX && !allowedTRX.includes(trx)) {
      return [];
    }

    return [
      {
        ...rest,
        value: CODE,
        label: DESCRIPTION,
        TRX: trx,
      },
    ];
  });
};

export const saveShareTrnApi = async (formData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("SHARETRANSACTIONENTRY", formData);
  if (status === "0") {
    return messageDetails;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const validateCredit = async (formData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("VALIDATESHARETRNAMOUNT", formData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const confirmOrRejectApi = async (formData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("SHARETRANSACTIONCONFIRMREJECT", formData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const validateBeforeSaveApi = async (formData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("VALIDATESHARETRNDATA", formData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
