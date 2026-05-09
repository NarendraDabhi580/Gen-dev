import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";
export const getClearingCentreDDW = async ({ COMP_CD, BRANCH_CD }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETCHQRAUTOTRANCDDW", {
      COMP_CD: COMP_CD,
      BRANCH_CD: BRANCH_CD,
    });
  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData.map(({ DESCRIPTION, TRAN_CD, ...items }) => {
        return {
          ...items,
          value: TRAN_CD,
          label: DESCRIPTION,
        };
      });
    }
    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getReturnedChequeDetails = async ({ COMP_CD, BRANCH_CD }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETACCTMODEMSTDATADISP", {
      COMP_CD,
      BRANCH_CD,
    });

  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const uploadFileData = async (reqData: FormData) => {
  console.log("reqData: ", reqData);
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("CHEQUERETURNAUTOINSERT", reqData);

  if (status === "0") {
    return data.map((item) => ({
      ...item,
      ACCT_CD_DISP: `${item.BRANCH_CD} - ${item.ACCT_TYPE} - ${item.ACCT_CD}`,
      DESCRIPTION: item?.REASON ?? "",
    }));
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getGridData = async ({ reqPara }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETCHEQUEERRORLOGDATA", {
      ...reqPara,
    });

  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const saveprocceed = async (reqPara: any) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("CHEQUERETURNDATA", {
      ...reqPara,
    });

  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
