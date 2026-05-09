import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";

export const getQuickView = async ({ userID, companyID, branchCode }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETQUICKACCESSVIEW", {
      // COMP_CD: "473 ",
      // BRANCH_CD: "0002",
      COMP_CD: companyID,
      BRANCH_CD: branchCode,
      USER_NAME: userID,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
