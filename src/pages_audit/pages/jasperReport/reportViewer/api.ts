import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";

export const getReportBlobdata = async (reqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETREPORT", reqPara);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
