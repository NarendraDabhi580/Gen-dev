import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";

export const getUserLoginDisConfData = async (apiReq) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETUSERLOGINDISCNFDATA", apiReq);
  if (status === "0") {
    const updatedData = data;
    updatedData.map((item) => {
      item._rowColor = item?.ROWCOLOR ?? "";
    });
    return updatedData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const userDisableOTPConfirmReject = async (apiReq) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("USERDISCONFIRMREJECT", apiReq);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
