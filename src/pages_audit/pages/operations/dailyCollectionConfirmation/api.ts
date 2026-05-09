import { AuthSDK } from "registry/fns/auth";
import { DefaultErrorObject } from "@acuteinfo/common-base";

// Populate main grid data for agent also for header form
export const getAgentCollectionData = async (apiReq) => {
  const { status, message, messageDetails, data } =
    await AuthSDK.internalFetcher("GETDAILYCOLLHDR", apiReq);
  if (status === "0") {
    return data ?? [];
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

// Get collection details grid data
export const getCollectionDetailData = async ({
  COMP_CD,
  BRANCH_CD,
  TRAN_CD,
}) => {
  const { status, message, messageDetails, data } =
    await AuthSDK.internalFetcher("GETDAILYCOLLDTL", {
      COMP_CD,
      BRANCH_CD,
      TRAN_CD,
    });

  if (status === "0") {
    return data ?? [];
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

// Reject daily collection entry
export const rejectDailyCollectionEntry = async (apiReq) => {
  const { status, data, message, messageDetails } =
    await AuthSDK.internalFetcher("DODAILYCOLLECTIONCONFIRMATION", {
      ...apiReq,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
