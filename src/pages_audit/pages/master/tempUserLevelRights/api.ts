import { DefaultErrorObject } from "@acuteinfo/common-base";
import { getFormattedDate } from "components/agGridTable/utils/helper";

import { AuthSDK } from "registry/fns/auth";

export const getEmpUsrList = async (reqdata) => {
  const { data, status, message } = await AuthSDK.internalFetcher(
    "GETTEMPUSERLIST",
    reqdata
  );
  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData.map(
        ({ USER_NAME, DESCRIPTION, ...items }) => {
          return {
            ...items,
            value: DESCRIPTION,
            label: USER_NAME,
          };
        }
      );
    }
    return responseData;
  } else {
    throw DefaultErrorObject(message);
  }
};
export const getEmpUsrLevelList = async (reqdata) => {
  const { data, status, message } = await AuthSDK.internalFetcher(
    "GETTEMPRIGHTSUSRLEVEL",
    reqdata
  );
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
    throw DefaultErrorObject(message);
  }
};
export const getRetrievedData = async (reqdata) => {
  const formatDecimal = (value: any) => {
    if (!value) return "";
    const num = Number(value);
    if (isNaN(num)) return "0.00";
    return num.toFixed(2);
  };
  const { data, status, message } = await AuthSDK.internalFetcher(
    "GETTEMPRIGHTSDTL",
    reqdata
  );
  if (status === "0") {
    return Array.isArray(data) && data.length
      ? [...data]
          .sort((a, b) => {
            if (a.ALLOW_EDIT === b.ALLOW_EDIT) return 0;
            return a.ALLOW_EDIT === "Y" ? 1 : -1;
          })
          .map((item, index) => ({
            ...item,
            SR_NO: `${index + 1}`,
            ORG_ACTIVE_FLAG: item.ACTIVE_FLAG,
            DR_TRF_LIMIT: formatDecimal(item.DR_TRF_LIMIT),
            CR_CLG_LIMIT: formatDecimal(item.CR_CLG_LIMIT),
            CR_TRF_LIMIT: formatDecimal(item.CR_TRF_LIMIT),
            DR_CASH_LIMIT: formatDecimal(item.DR_CASH_LIMIT),
            DR_CLG_LIMIT: formatDecimal(item.DR_CLG_LIMIT),
            ORG_CR_CASH_LIMIT: formatDecimal(item.ORG_CR_CASH_LIMIT),
            ORG_CR_CLG_LIMIT: formatDecimal(item.ORG_CR_CLG_LIMIT),
            ORG_CR_TRF_LIMIT: formatDecimal(item.ORG_CR_TRF_LIMIT),
            ORG_DR_CASH_LIMIT: formatDecimal(item.ORG_DR_CASH_LIMIT),
            ORG_DR_CLG_LIMIT: formatDecimal(item.ORG_DR_CLG_LIMIT),
            ORG_DR_TRF_LIMIT: formatDecimal(item.ORG_DR_TRF_LIMIT),
            FROM_DT: getFormattedDate(item.FROM_DT, "dd/MMM/yyyy"),
            TO_DT: getFormattedDate(item.TO_DT, "dd/MMM/yyyy"),
            ENTERED_DATE:
              getFormattedDate(item.ENTERED_DATE ?? "", "dd/MMM/yyyy") ?? "",
          }))
      : [];
  } else {
    throw DefaultErrorObject(message);
  }
};
export const getActiveDropdown = async (reqdata) => {
  const { data, status, message } = await AuthSDK.internalFetcher(
    "GETPROPMISCDATA",
    reqdata
  );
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
    throw DefaultErrorObject(message);
  }
};
export const validateUserRights = async (reqdata) => {
  const { data, status, message } = await AuthSDK.internalFetcher(
    "VALIDATETEMPRIGHTS",
    reqdata
  );
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message);
  }
};
export const saveTempUserRights = async (reqdata) => {
  const { data, status, message } = await AuthSDK.internalFetcher(
    "ENCTEMPUSERLEVELDML",
    reqdata
  );
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message);
  }
};
