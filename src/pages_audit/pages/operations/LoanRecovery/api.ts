import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";
import { format, isValid } from "date-fns";

export const getPMISCData = async (CATEGORY_CD) => {
  let payload = {
    CATEGORY_CD: CATEGORY_CD,
  };
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETPMISCDATA", payload);
  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData.map(
        ({ DATA_VALUE, DISPLAY_VALUE, ...other }) => {
          return {
            ...other,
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

export const getAccLoanDtl = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETINVLOANDTL", {
      A_COMP_CD: reqData?.COMP_CD,
      A_BRANCH_CD: reqData?.BRANCH_CD,
      A_ACCT_TYPE: reqData?.ACCT_TYPE,
      A_ACCT_CD: reqData?.ACCT_CD,
      A_ASON_DATE: isValid(reqData?.A_ASON_DT)
        ? format(new Date(reqData?.A_ASON_DT), "dd/MMM/yyyy")
        : "",
      A_VALUE_DT: isValid(reqData?.A_VALUE_DT)
        ? format(new Date(reqData?.A_VALUE_DT), "dd/MMM/yyyy")
        : "",
    });
  if (status === "0") {
    let responseData = data;

    return responseData[0];
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const loanRecoveryEntryDML = async (formData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DOLOANRECOVERYDML", formData);
  if (status === "0") {
    return message;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

// Confirm/Reject API
export const entryConfirm = async (req) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DOCONFLOANREPAYMENTENTRY", {
      ...req,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

// --TRANSACTION grid data
export const getLoanRecoveryConfTrn = async (req) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETLOANRECOVERYCONFTRNDATA", {
      ...req,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getLoanSchedule = async (req) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETLOANSCHEDULEINV", {
      ...req,
    });
  if (status === "0") {
    // return data;
    const dataStatus = data;
    // dataStatus.map((item) => {
    //   if (item?.COLOR_STATUS === "Y") {
    //     item._rowColor = item?.COLOR_VALUE;
    //   }
    // });
    return dataStatus;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getLoanScheduleDTL = async (
  reportID,
  filter,
  otherAPIRequestPara
) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETLOANSCHDTLINV", otherAPIRequestPara);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
