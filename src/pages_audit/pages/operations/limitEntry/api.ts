import { DefaultErrorObject } from "@acuteinfo/common-base";
import { format } from "date-fns";
import { AuthSDK } from "registry/fns/auth";
import { DynMetadata } from "./dynMetadata";

export const getSecurityListData = async (apiReq) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETLIMITSECUMSTPARENT", {
      ...apiReq,
    });
  if (status === "0") {
    let responseData = data;

    if (Array.isArray(responseData)) {
      responseData = responseData.map(({ ...other }) => {
        return {
          value: other.SECURITY_CD,
          label: other.DISPLAY_NM,
          ...other,
        };
      });
    }
    return responseData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getLimitEntryData = async (apiReqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETACCTNOVALIDATEDATA", {
      ...apiReqPara,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const fieldData = async (apiReqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETLIMITSECFIELDDISP", {
      COMP_CD: apiReqPara?.COMP_CD,
      SECURITY_CD: apiReqPara?.SECURITY_CD,
      BRANCH_CD: apiReqPara?.BRANCH_CD,
      ACCT_TYPE: apiReqPara?.ACCT_TYPE,
    });
  if (status === "0") {
    let updateData = await DynMetadata(apiReqPara, data);
    return updateData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFDbranchDDlist = async (COMP_CD) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETLIMITFDBRANCHDDW", {
      COMP_CD: COMP_CD,
    });

  if (status === "0") {
    let responseData = data;

    if (Array.isArray(responseData)) {
      responseData = responseData.map(({ BRANCH_CD, DISP_NM, ...other }) => {
        return {
          value: BRANCH_CD,
          label: DISP_NM,
        };
      });
    }
    return responseData;
  } else {
    throw DefaultErrorObject(
      message +
        " Check the GETLIMITFDBRANCHDDW API for the FD-Branch-List drop-down",
      messageDetails
    );
  }
};

export const getFDTypeDDlist = async (apiReqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETLIMITFDTYPEDDW", {
      ...apiReqPara,
    });
  if (status === "0") {
    let responseData = data;

    if (Array.isArray(responseData)) {
      responseData = responseData.map(({ ACCT_TYPE, TYPE_NM, ...other }) => {
        return {
          value: ACCT_TYPE,
          label: ACCT_TYPE + " - " + TYPE_NM,
        };
      });
    }
    return responseData;
  } else {
    throw DefaultErrorObject(
      message +
        " Check the GETLIMITFDTYPEDDW API for the FD-Account-Type drop-down",
      messageDetails
    );
  }
};

export const callAPI = async (apiName, apiReq) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher(apiName, { ...apiReq });

  if (status === "0") return data;

  throw DefaultErrorObject(message, messageDetails);
};

export const ApiService = {
  // ─── FD Details ────────────────────────────────────────────
  getFDdetail: (type, apiReq) => {
    const apiMap = {
      BRD: "GETFDBRDDETAIL",
      BFD: "GETFDBFDDETAIL",
    };
    const apiName = apiMap[type];
    if (!apiName) throw new Error(`Invalid FD type: ${type}`);
    return callAPI(apiName, apiReq);
  },

  // ─── Limit Operations ──────────────────────────────────────
  limitRate: (apiReq) => callAPI("GETLIMITRATE", apiReq),
  limitConfirm: (apiReq) => callAPI("DOLIMITCONFRIMATION", apiReq),
  crudLimitEntryData: (apiReq) => callAPI("DOLIMITENTRYDML", apiReq),
  validateInsert: (apiReq) => callAPI("VALIDATELIMITDATA", apiReq),
};

export const getFDdetailBRD = async (apiReqPara) =>
  await ApiService.getFDdetail("BRD", apiReqPara);

export const getFDdetailBFD = async (apiReqPara) =>
  await ApiService.getFDdetail("BFD", apiReqPara);

export const getLimitNSCdetail = async (apiReqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETLIMITNSCDTLBTN", {
      ...apiReqPara,
    });
  if (status === "0") {
    const dataStatus = data;
    dataStatus.map((item) => {
      item.COLLATERAL_RATE = Number.parseFloat(item.COLLATERAL_RATE).toFixed(2);
      return item;
    });
    return dataStatus;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getLimitFDdetail = async (apiReqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDDTLS", {
      ...apiReqPara,
    });
  if (status === "0") {
    const dataStatus = data;
    dataStatus.map((item) => {
      item.RATE = Number.parseFloat(item.RATE).toFixed(2);
      return item;
    });
    return dataStatus;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getLimitDTL = async (limitDetail) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETLIMITGRIDDATADISP", {
      ...limitDetail,
    });
  if (status === "0") {
    const dataStatus = data;
    dataStatus.map((item) => {
      if (item?.ALLOW_FORCE_EXP === "Y") {
        item._rowColor = "rgb(255, 196, 225)";
      }
      item.CONFIRMED_DISPLAY =
        item?.CONFIRMED === "Y" ? "Confirmed" : "Pending";
      item.PENAL_RATE =
        !item.PENAL_RATE || item.PENAL_RATE === "0" ? 0 : item.PENAL_RATE;
      item.CR_KEY = "BLANK";
      item.ignoreValue = Boolean(item?.EXPIRED_FLAG !== "A");
      return item;
    });
    return dataStatus;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const crudLimitEntryData = async (apiReq) =>
  await ApiService.crudLimitEntryData(apiReq);
export const validateInsert = async (apiReq) =>
  await ApiService.validateInsert(apiReq);

export const validateDelete = async (apiReq) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("VALIDDELETELIMITDATA", {
      ENT_DATE: apiReq.ENTERED_DATE
        ? format(new Date(apiReq.ENTERED_DATE), "dd/MMM/yyyy")
        : "",
      TRAN_CD: apiReq.TRAN_CD,
      EXP_FLAG: apiReq.EXPIRED_FLAG,
      BRANCH_CD: apiReq.BRANCH_CD,
      ACCT_TYPE: apiReq.ACCT_TYPE,
      ACCT_CD: apiReq.ACCT_CD,
      FD_TYPE: apiReq.FD_TYPE,
      FD_AC_NO: apiReq.FD_ACCT_CD,
      FD_NO: apiReq.FD_NO,
      FD_COMP_CD: apiReq.FD_COMP_CD,
      FD_BRANCH: apiReq.FD_BRANCH_CD,
      COMP_CD: apiReq.COMP_CD,
      FD_AC_TYP: apiReq.FD_TYPE,
      WORKING_DATE: apiReq.WORKING_DATE,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const limitRate = async (apiReq) => await ApiService.limitRate(apiReq);
export const limitConfirm = async (apireq) =>
  await ApiService.limitConfirm(apireq);

export const getLimitExpDate = async (apireq) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETLIMITEXPDATE", {
      COMP_CD: apireq?.COMP_CD,
      BRANCH_CD: apireq?.BRANCH_CD,
      ACCT_TYPE: apireq?.ACCT_TYPE,
      ACCT_CD: apireq?.ACCT_CD,
      SECURITY_CD: apireq?.SECURITY_CD,
      LIMIT_AMOUNT: apireq?.SANCTIONED_AMT,
      TRAN_DT: apireq?.TRAN_DT,
      AD_HOC_LIMIT_FLG: apireq?.LIMIT_TYPE,
      SHORT_LMT_FLAG: apireq?.SHORT_LMT_FLAG,
      WORKING_DATE: apireq?.WORKING_DATE,
    });

  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(
      message + " Check the GETLIMITEXPDATE API",
      messageDetails
    );
  }
};

export const confdynFieldData = async (apiReqPara) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETLIMITSECFIELDDISP", {
      COMP_CD: apiReqPara?.COMP_CD,
      SECURITY_CD: apiReqPara?.SECURITY_CD,
      BRANCH_CD: apiReqPara?.BRANCH_CD,
      ACCT_TYPE: apiReqPara?.ACCT_TYPE,
    });
  if (status === "0") {
    let newData = data?.map((val, index) => ({
      render: { componentType: val?.COMPONENT_TYPE },
      name: val?.FIELD_NAME,
      label: val?.FIELD_LABEL,
      sequence: val?.TAB_SEQ,
      defaultValue: val?.DEFAULT_VALUE,
      placeholder: val?.PLACE_HOLDER,
      required: val?.FIELD_REQUIRED === "Y",
      isReadOnly: val?.IS_READ_ONLY === "Y",
      GridProps: {
        xs: val?.XS,
        md: val?.MD,
        sm: val?.SM,
        lg: val?.LG,
        xl: val?.XL,
      },
    }));
    return newData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
