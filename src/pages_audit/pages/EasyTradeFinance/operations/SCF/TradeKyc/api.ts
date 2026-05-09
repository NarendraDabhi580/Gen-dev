import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";

export const AddScfKycdata = async (apiReq) => {
  const { status, data, message, messageDetails } =
    await AuthSDK.internalFetcher("DOSCFKYCENTRY", {
      ...apiReq,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const UpdateScfKycdata = async (apiReq) => {
  const { status, data, message, messageDetails } =
    await AuthSDK.internalFetcher("GETTRADERECENTREALIZE", {
      ...apiReq,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getScfKycData = async (apiReq) => {
  const { status, data, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSCFKYCDATA", {
      ...apiReq,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getAlluserKycDetials = async (apiReq) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETTFKYCCUSTOMER", {
      ...apiReq,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getChannelUserKycDetails = async () => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETCFKYCCONFDTL", {});
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

//// Confirmation page kyc API calls
export const ConfirmationKycDetails = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DOSCFKYCCONFIRMATION", {
      ...reqData,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const ChannelKycViewUserDetials = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSCFKYCDATA", {
      ...reqData,
    });
  if (status === "0") {
    const apiData = JSON.parse(data[0]?.KYC_DTL);

    let uniqueId = 1;
    const gridData =
      apiData.details?.flatMap((d: any) =>
        (d?.subDetails || []).map((sd: any) => ({
          ID: uniqueId++,
          EFFECTIVE_DT: d?.EFF_DT,
          COMMERCIAL_RATE: sd?.COMMERCIAL_RATE ?? "0.0",
          DISB_DAYS: sd?.DISB_DAYS ?? "",
          TENOR_DAYS: sd?.TENOR_DAYS ?? "0",
          INT_TYPE: sd?.INT_TYPE ?? "",
        }))
      ) ?? [];

    return {
      CUSTOMER_ID: apiData?.CUSTOMER_ID,
      CUSTOMER_NM: apiData?.CUST_NM,
      BRANCH_CD: apiData?.BRANCH_CD,
      DETAILS_DATA: gridData,
    };
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
