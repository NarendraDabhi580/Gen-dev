import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";

export const getAcctPhotoSign = async ({
  COMP_CD,
  BRANCH_CD,
  ACCT_TYPE,
  ACCT_CD,
  WORKING_DATE,
  USERNAME,
  USERROLE,
  DOC_CD,
  DISPLAY_LANGUAGE,
}) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETACCTSIGNPHOTO", {
      COMP_CD: COMP_CD,
      BRANCH_CD: BRANCH_CD,
      ACCT_TYPE: ACCT_TYPE,
      ACCT_CD: ACCT_CD,
      WORKING_DATE: WORKING_DATE,
      USERNAME: USERNAME,
      USERROLE: USERROLE,
      DOC_CD: DOC_CD,
      DISPLAY_LANGUAGE: DISPLAY_LANGUAGE,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getCarousalCards = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DAILYTRNCARDDTL", reqData);
  if (status === "0") {
    data?.map((a) => {
      if (a?.COMPONENT_TYPE == "amountField" && !a?.COL_VALUE.includes(".")) {
        a.COL_VALUE = a.COL_VALUE + ".00";
      }
    });
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const saveAccountPhotoDtl = async ({
  BRANCH_CD,
  COMP_CD,
  ACCT_TYPE,
  ACCT_PHOTO,
  ACCT_SIGN,
  ACCT_CD,
}) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("SAVEACCOUNTPHOTODTL", {
      BRANCH_CD: BRANCH_CD,
      COMP_CD: COMP_CD,
      ACCT_TYPE: ACCT_TYPE,
      ACCT_PHOTO: ACCT_PHOTO,
      ACCT_SIGN: ACCT_SIGN,
      ACCT_CD: ACCT_CD,
    });
  if (status === "0") {
    return { message };
  } else if (status === "999") {
    return { status, message, messageDetails };
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const saveMultiCardScanData = async ({ ...reqPara }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DOMULTIPLEPHOTOSIGNUPLOAD", {
      ...reqPara,
    });

  if (status === "0") {
    return data;
  } else if (status === "999") {
    return { status, message, messageDetails };
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getMultiscanSignGridData = async ({ ...reqPara }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETMULTIACCTSIGNPHOTO", {
      ...reqPara,
    });
  if (status === "0") {
    return data.map((row, index) => ({
      ...row,
      INDEX: index,
      ACCT_PHOTO: row.ACCT_PHOTO ? row.ACCT_PHOTO : "-",
      ACCT_SIGN: row.ACCT_SIGN ? row.ACCT_SIGN : "-",
      _rowColor: index === 0 ? "#b6cdff" : "",
      SCAN_SIGN: "N",
      SCAN_IMG: "N",
    }));
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getModeOfOperationDDW = async (...reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETACCTMSTMODEDDW", {
      ...reqData[0],
    });

  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData.map(
        ({ DATA_VALUE, DISPLAY_VALUE, ...items }) => {
          return {
            ...items,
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
