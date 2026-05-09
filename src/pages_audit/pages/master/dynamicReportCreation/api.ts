import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";
import {
  ALLOWED_LQ_KEYS,
  ALLOWED_SDT_KEYS,
  ALLOWED_XHBR_KEYS,
} from "./allowedkeys";
import { format } from "date-fns";
import { CUSTOM_DATE_FORMAT } from "components/utilFunction/constant";
export const getDynamicReportData = async ({ companyID, branchCode }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETDYNAMICREPORTCREATIONDATA", {
      COMP_CD: companyID,
      BRANCH_CD: branchCode,
    });
  if (status === "0") {
    return data.map((item) => ({
      ...item,
      EFF_DATE: item.EFF_DATE
        ? format(new Date(item.EFF_DATE), CUSTOM_DATE_FORMAT?.APP_DATE_FORMAT)
        : "",
    }));
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const DynamicReportCreationDML = async (formData: any) => {
  const { status, message, messageDetails } = await AuthSDK.internalFetcher(
    "DYNAMICREPORTCREATIONDML",
    formData
  );
  if (status === "0") {
    return message;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getSdtGridData = async ({ COMP_CD, BRANCH_CD, TRAN_CD }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETDYNAMICTAGDATA", {
      COMP_CD,
      BRANCH_CD,
      TRAN_CD,
    });
  if (status === "0") {
    return data.map((item, index) => {
      const filteredItem = Object.fromEntries(
        Object.entries(item).filter(([key]) => ALLOWED_XHBR_KEYS.includes(key))
      );

      return {
        ...filteredItem,
        INDEX: `${index + 1}`,
      };
    });
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getDDDWXBRLTAG = async ({
  COMP_CD: companyID,
  BRANCH_CD: branchCode,
}) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DDDWXBRLTAG", {
      COMP_CD: companyID,
      BRANCH_CD: branchCode,
    });
  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData.map(
        ({ DESCRIPTION, TRAN_CD, DEFAULT_TRAN_CD, ...other }) => {
          return {
            value: TRAN_CD,
            label: DESCRIPTION,
            ...other,
          };
        }
      );
    }
    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getLqDtlData = async ({ COMP_CD, BRANCH_CD, TRAN_CD }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GET_LQ_DTL_DATA", {
      COMP_CD: COMP_CD,
      BRANCH_CD: BRANCH_CD,
      TRAN_CD: TRAN_CD,
    });
  if (status === "0") {
    return data.map((item, index) => {
      const filteredItem: any = {};

      ALLOWED_LQ_KEYS.forEach((key) => {
        filteredItem[key] = item?.[key];
      });

      return {
        ...filteredItem,
        INDEX: index + 1,
        _rowColor: index === 0 ? "#b6cdff" : "",
      };
    });
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const DynamicReportDTLDML = async (formData: any) => {
  const { status, message, messageDetails } = await AuthSDK.internalFetcher(
    "DYNAMICREPORTDTLDML",
    formData
  );
  if (status === "0") {
    return message;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getReportType = async ({ CATEGORY_CD }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETPROPMISCDATA", {
      CATEGORY_CD: CATEGORY_CD,
    });
  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData.map(
        ({ DESCRIPTION, DISPLAY_VALUE, DATA_VALUE, ...other }) => {
          return {
            value: DATA_VALUE,
            label: DISPLAY_VALUE,
            ...other,
          };
        }
      );
    }
    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getQueryRecords = async ({
  COMP_CD,
  BRANCH_CD,
  TRAN_CD,
  SR_CD,
}) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETDYNAMICFORMULADESC", {
      COMP_CD: COMP_CD,
      BRANCH_CD: BRANCH_CD,
      TRAN_CD: TRAN_CD,
      SR_CD: SR_CD,
    });
  if (status === "0") {
    return data.map((item, index) => {
      const filteredItem: Record<string, any> = {};
      ALLOWED_SDT_KEYS.forEach((key) => {
        if (key in item) filteredItem[key] = item[key];
      });

      return {
        ...filteredItem,
        INDEX: index + 1,
        FORMULA: item?.QUERY_NO,
        _rowColor: index === 0 ? "#b6cdff" : "",
      };
    });
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getMaxTranCd = async ({ COMP_CD, BRANCH_CD }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETLQDTLTRANCD", {
      COMP_CD: COMP_CD,
      BRANCH_CD: BRANCH_CD,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getTaxonomyTag = async ({ COMP_CD, BRANCH_CD }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETXBRLTAGNMDDW", {
      COMP_CD: COMP_CD,
      BRANCH_CD: BRANCH_CD,
    });
  if (status === "0") {
    let responseData = data;
    if (Array.isArray(responseData)) {
      responseData = responseData.map(
        ({ XBRL_TAG_NAME, TRAN_CD, ...other }) => {
          return {
            value: TRAN_CD,
            label: XBRL_TAG_NAME,
            ...other,
          };
        }
      );
    }
    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
