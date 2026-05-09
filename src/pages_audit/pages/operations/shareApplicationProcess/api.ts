import { DefaultErrorObject } from "@acuteinfo/common-base";
import { CUSTOM_DATE_FORMAT } from "components/utilFunction/constant";
import { format, parse } from "date-fns";
import { AuthSDK } from "registry/fns/auth";

export const getRetrievalGridData = async (apiReqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSHAREAPPPROCDATA", {
      ...apiReqPara,
    });
  if (status === "0") {
    return data.map((item: any, index) => ({
      ...item,
      SR_NO: `${index + 1}`,
      TRAN_DT: item?.TRAN_DT
        ? format(
            parse(item.TRAN_DT, "yyyy-MM-dd HH:mm:ss.S", new Date()),
            CUSTOM_DATE_FORMAT?.APP_DATE_FORMAT
          ).toUpperCase()
        : "",
    }));
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getretrievalshareTypeList = async (apiReqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETPASSBOOKENTRYHDR", {
      ...apiReqPara,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getAcctNo = async (apiReqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSHAREAPPPROCTRFAC", {
      ...apiReqPara,
    });
  if (status === "0") {
    return data;
  } else if (status === "999") {
    return { status, message };
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getProceed = async (apiReqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DOSHAREAPPLICATIONPROCESS", {
      ...apiReqPara,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
