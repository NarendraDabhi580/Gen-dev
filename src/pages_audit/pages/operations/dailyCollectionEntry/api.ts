import { AuthSDK } from "registry/fns/auth";
import { DefaultErrorObject } from "@acuteinfo/common-base";

// Get agent list for retrieval dialog
export const getAgentList = async ({ COMP_CD, BRANCH_CD, WORKING_DATE }) => {
  const { status, message, messageDetails, data } =
    await AuthSDK.internalFetcher("GETAGENTMSTRETRIVE", {
      COMP_CD,
      BRANCH_CD,
      WORKING_DATE,
    });
  if (status === "0") {
    return data ?? [];
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

// Get daily collection parameters on screen load
export const getDailyCollectionParams = async ({ BRANCH_CD, COMP_CD }) => {
  const { status, message, messageDetails, data } =
    await AuthSDK.internalFetcher("GETDAILYCOLLPARAM", {
      BRANCH_CD,
      COMP_CD,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

// Populate grid data
export const populateCollectionData = async (apiReq) => {
  const { status, message, messageDetails, data } =
    await AuthSDK.internalFetcher("GETDAILYCOLLAGENTACCT", apiReq);

  if (status === "0") {
    return (data ?? [])?.map((row: any, index: number) => ({
      ...row,
      SR_NO: row?.SR_NO ?? index + 1,
      PAGE_BREAK: row?.PAGE_BREAK ?? false,
      AMOUNT_1: row?.AMOUNT_1 ?? 0,
      CUM_SUM: 0,
    }));
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

// Save daily collection entry
export const saveDailyCollectionEntry = async (apiReq) => {
  const { status, data, message, messageDetails } =
    await AuthSDK.internalFetcher("DODAILYCOLLECTIONENTRY", {
      ...apiReq,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

// Get daily collection entry details
export const getDailyCollectionDetail = async ({
  workingDate,
  enterCompanyID,
  enterBranchCode,
}) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETDAILYCOLLECTIONDETAIL", {
      GD_DATE: workingDate,
      ENT_COMP_CD: enterCompanyID,
      ENT_BRANCH_CD: enterBranchCode,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
