import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";
import { isDateGapMoreThanOneMonth } from "./helper";

export const getFdPrintTempDdw = async () => {
  const { status, data, message, messageDetails } =
    await AuthSDK.internalFetcher("GETPMISCDATA", {
      CATEGORY_CD: "FD_PRINT",
    });
  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData.map(({ DATA_VALUE, DISPLAY_NM, ...rest }) => {
        return { ...rest, value: DATA_VALUE, label: DISPLAY_NM };
      });
    }
    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getDDprintPara = async ({ comp_cd, branch_cd, user_level }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETDDPRINTPARA", {
      COMP_CD: comp_cd,
      BRANCH_CD: branch_cd,
      USER_LEVEL: user_level,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const retrieveFdPrintData = async (apiReqPara) => {
  const monthGap = isDateGapMoreThanOneMonth(
    apiReqPara.FROM_DT,
    apiReqPara.TO_DT
  );
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher(
      monthGap
        ? "/enfinityCommonServiceAPI/stream/GETDYNAMICDATA/GETFDPRINTDATA"
        : "GETFDPRINTDATA",
      {
        ...apiReqPara,
      }
    );
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getFDPrintConfigDTL = async (apiReqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDPRINTCONFIGDTL", {
      ...apiReqPara,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const FDDuplicatePrint = async (reqData: any) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DODUPLICATEPRINT", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFdChargesDdw = async () => {
  const { status, data, message, messageDetails } =
    await AuthSDK.internalFetcher("GETDRTRXDDW", {});
  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData.map(({ DATA_VAL, DISP_VAL, ...rest }) => {
        return { ...rest, value: DATA_VAL, label: DISP_VAL };
      });
    }
    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
