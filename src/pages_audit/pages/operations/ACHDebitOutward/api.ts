import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";

export const getNachTrn = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETNACHTRNTYPE", reqData);
  if (status === "0") {
    const newData = data?.map((item: any) => ({
      label: item?.DESCRIPTION,
      value: item?.NACH_TRN_TYPE,
      defaultValue: "ACHD",
    }));
    return newData || [];
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getAchPresentBankList = async () => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GET_ACH_PRESENT_BANK_LIST", {});
  if (status === "0") {
    const newData = data?.map((item: any) => ({
      label: item?.SPN_BANK_NM,
      value: item?.BANK_PREFIX,
      defaultValue: "NPCI",
    }));
    return newData || [];
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getUtilsCd = async () => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETACHUTLTCODE", {});
  if (status === "0") {
    const newData = data?.map((item: any) => ({
      label: item?.COLUMN_VALUE,
      value: item?.COLUMN_VALUE,
      defaultValue: "BMCB00001000001269",
    }));
    return newData || [];
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getMndtCategory = async () => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETACHMNDTCATEGORY", {});
  if (status === "0") {
    const newData = data?.map((item: any) => ({
      label: item?.CATEGORY_DESC,
      value: item?.CATEGORY_CD,
    }));
    return newData || [];
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getCancelCd = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETACHREASONLIST", reqData);
  if (status === "0") {
    const newData = data?.map((item: any) => ({
      label: item?.REASON_DESC,
      value: item?.CODE,
    }));
    return newData || [];
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getScanZip = async () => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETACHPENDINGZIP", {});
  if (status === "0") {
    const newData = data?.map((item: any) => ({
      label: item?.ZIP_NAME,
      value: item?.ZIP_NAME,
    }));
    return newData || [];
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getImageNm = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETACHPENDINGFILE", reqData);
  if (status === "0") {
    const newData = data?.map((item: any) => ({
      label: item?.IMG_FILE_NM,
      value: item?.TRAN_CD,
    }));
    return newData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getAchParams = async () => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETACHPARAMETERS", {});
  if (status === "0") {
    return data || [];
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getMicrValidate = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("VALIDATEACHMICRIFSC", {
      MICR_IFSC_CODE: reqData,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getAccNoValidation = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("CHECKACHOUTDUPREG", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getGenSchedData = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETACHSCHEDULEDTL", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getSchedDataEdit = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETACHSCHEDULEDETAILS", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const confirmAchEntry = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("confirmACHOutwardEntry", reqData);
  if (status === "0") {
    return message;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const submitdata = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("NACHOUTWARDDML", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getACHList =
  ({ reqPara }) =>
  async (fromNo, toNo, sortBy, filterBy, abort) => {
    const { data, status, message, messageDetails } =
      await AuthSDK.internalFetcher(
        "GETACHOUTWARDRETRIEVE",
        {
          ORDERBY_COLUMNS: sortBy,
          FROM_ROW: fromNo,
          FILTER_CONDITIONS: filterBy,
          TO_ROW: toNo,
          IS_PAGE: true,
          ...reqPara(),
        },

        {},
        null,
        abort
      );

    if (status === "0") {
      data[0].REPORT_DATA = data?.[0]?.REPORT_DATA?.map((item, index) => ({
        ...item,
        INDEX: index,
        DISPLAY_STATUS:
          item?.STATUS === "A"
            ? "Accept"
            : item?.STATUS === "R"
            ? "Reject"
            : item?.STATUS === "C"
            ? "Cancel"
            : "Pending",
        DISPLAY_CNCL: item?.VALID_UPTO_CNCL === "Y" ? "Date" : "Cancel",
        _isReadOnly: item?.DISABLE_STATUS === "Y",
      }));

      return data;
    } else {
      throw DefaultErrorObject(message, messageDetails);
    }
  };
export const getACHListOnConfirmation =
  ({ reqPara }) =>
  async (fromNo, toNo, sortBy, filterBy, abort) => {
    const { data, status, message, messageDetails } =
      await AuthSDK.internalFetcher(
        "GETACHOUTWARDCONFPENDING",
        {
          ORDERBY_COLUMNS: sortBy,
          FROM_ROW: fromNo,
          FILTER_CONDITIONS: filterBy,
          TO_ROW: toNo,
          IS_PAGE: true,
        },
        {},
        null,
        abort
      );

    if (status === "0") {
      data[0].REPORT_DATA = data?.[0]?.REPORT_DATA?.map((item, index) => ({
        ...item,
        INDEX: index,
        DISPLAY_STATUS:
          item?.STATUS === "A"
            ? "Accept"
            : item?.STATUS === "R"
            ? "Reject"
            : item?.STATUS === "C"
            ? "Cancel"
            : "Pending",
        DISPLAY_CNCL: item?.VALID_UPTO_CNCL === "Y" ? "Date" : "Cancel",
        _isReadOnly: item?.DISABLE_STATUS === "Y",
      }));

      return data;
    } else {
      throw DefaultErrorObject(message, messageDetails);
    }
  };

export const getExtraACHDetails = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETACHFULLDETAILS", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getEditImage = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher(`GETACHMANDATEIMAGE`, reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
