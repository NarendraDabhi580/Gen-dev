import { DefaultErrorObject } from "@acuteinfo/common-base";
import { CUSTOM_SCREEN_FLAG } from "components/utilFunction/constant";
import { AuthSDK } from "registry/fns/auth";

export const getConfirmationGridData = async (apiReqPara) => {
  let APIURL = "";
  let parameters = {};

  switch (apiReqPara?.screenFlag) {
    case "chequebookCFM":
      APIURL = "GETCHQCNFDATADISP";
      parameters = {
        FROM_DATE: apiReqPara?.FROM_DATE ?? apiReqPara?.workingDate,
        TO_DATE: apiReqPara?.TO_DATE ?? apiReqPara?.workingDate,
        FLAG: apiReqPara?.FLAG ?? "B",
      };
      break;

    case "limitCFM":
      APIURL = "GETLMTCNFDATADISP";
      break;

    case "stockCFM":
      APIURL = "GETSTOCKCNFDATADISP";
      break;

    case "stopPaymentCFM":
      APIURL = "GETSTOPCNFDATADISP";
      break;

    case "lienCFM":
      APIURL = "GETLIENCNFDATADISP";
      break;

    case "tempOdCFM":
      APIURL = "GETTEMPODAGCNFDATAGRID";
      break;

    case "insuranceCFM":
      APIURL = "GETINSURANCECNFDATADISP";
      parameters = {
        ENT_COMP_CD: apiReqPara?.COMP_CD,
        ENT_BRANCH_CD: apiReqPara?.BRANCH_CD,
        GD_DATE: apiReqPara?.workingDate,
      };
      break;

    case "disburseCFM":
      APIURL = "GETDISBCONFGRID";
      parameters = {
        WORKING_DATE: apiReqPara?.workingDate ?? "",
      };
      break;

    case "unclaimedCFM":
      APIURL = "GETUNCLAIMPAYMENTDATA";
      parameters = {
        ACCT_TYPE: "",
        ACCT_CD: "",
        FLAG: "",
        CONFIRMED: "0",
        LOGIN_BRANCH: apiReqPara?.BRANCH_CD ?? "",
        FOR: "D",
        WORKING_DATE: apiReqPara?.workingDate ?? "",
        USERNAME: apiReqPara?.USERNAME ?? "",
        USERROLE: apiReqPara?.USERROLE ?? "",
        SCREEN_REF: apiReqPara?.SCREEN_REF ?? "",
      };
      break;

    case "photosignatureCFM":
      APIURL = "GETCUSTSIGNPHOTOCONFGRID";
      break;

    case CUSTOM_SCREEN_FLAG.SHARE_APP_ENTRY:
      APIURL = "GETSHAREAPPMAINTABDTL";
      parameters = {
        COMP_CD: apiReqPara?.COMP_CD,
        BRANCH_CD: apiReqPara?.BRANCH_CD,
        WORKING_DATE: apiReqPara?.workingDate ?? "",
        SCREEN_REF: apiReqPara?.SCREEN_REF ?? "",
      };
      break;
    case CUSTOM_SCREEN_FLAG.SHARE_APP_CONFIRM:
      APIURL = "GETSHAREAPPMAINTABDTL";
      parameters = {
        COMP_CD: apiReqPara?.COMP_CD,
        BRANCH_CD: apiReqPara?.BRANCH_CD,
        WORKING_DATE: apiReqPara?.workingDate ?? "",
        SCREEN_REF: "A",
      };
      break;

    case CUSTOM_SCREEN_FLAG.SHARE_TRANSACTION:
      APIURL = "GETSHARETRANCONFGRID";
      parameters = {
        COMP_CD: apiReqPara?.COMP_CD,
        BRANCH_CD: apiReqPara?.BRANCH_CD,
        WORKING_DATE: apiReqPara?.workingDate ?? "",
        SCREEN_REF: apiReqPara?.SCREEN_REF ?? "",
      };
      break;

    default:
      throw new Error("Invalid screen flag");
  }

  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher(APIURL, {
      ...parameters,
      COMP_CD: apiReqPara?.COMP_CD,
      BRANCH_CD: apiReqPara?.BRANCH_CD,
    });

  if (status === "0") {
    let updateData = data.map((item, index) =>
      formatRowByScreen(item, index, apiReqPara)
    );

    if (apiReqPara?.screenFlag === "stopPaymentCFM") {
      updateData = sortStopPaymentData(updateData);
    } else if (apiReqPara?.screenFlag === "limitCFM") {
      updateData = sortLimitData(updateData);
    }

    return updateData;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

const formatRowByScreen = (item, index, apiReqPara) => {
  switch (apiReqPara?.screenFlag) {
    case "chequebookCFM":
      return formatChequebookData(item, apiReqPara);

    case "limitCFM":
      return formatLimitData(item);

    case "stockCFM":
      return formatStockData(item);

    case "stopPaymentCFM":
      return formatStopPaymentData(item);

    case "lienCFM":
      return formatLienData(item);

    case "disburseCFM":
      return {
        ...item,
        UNIQUE_NO: index + 1,
      };

    default:
      return item;
  }
};

const formatDecimal = (value) =>
  value ? parseFloat(value).toFixed(2) : "0.00";

const formatChequebookData = (item, apiReqPara) => ({
  ...item,
  SERVICE_TAX: formatDecimal(item.SERVICE_TAX),
  ACCT_BAL: item?.TRAN_BAL,
  CHEQUE_TOTALS: item.CHEQUE_TOTAL,
  CHEQUE_FROM_TO: `${item.CHEQUE_FROM} - ${item.CHEQUE_TO}`,
  LOGIN_USERNAME: apiReqPara?.USERNAME,
  DISPLAY_AUTO_CHQBK_FLAG:
    item?.AUTO_CHQBK_FLAG === "Y"
      ? "Yes"
      : item?.AUTO_CHQBK_FLAG === "N"
      ? "No"
      : "",
  _rowColor:
    item.AUTO_CHQBK_PRINT_FLAG && item.CONFIRMED === "N"
      ? "rgb(225, 0, 0)"
      : "",
});

const formatLimitData = (item) => ({
  ...item,
  INT_RATE: formatDecimal(item.INT_RATE),
  PENAL_RATE: formatDecimal(item.PENAL_RATE),
  AD_HOC_LIMIT_FLG:
    item.AD_HOC_LIMIT_FLG === "N"
      ? "Normal Limit"
      : item.AD_HOC_LIMIT_FLG === "A"
      ? "Ad-Hoc Limit"
      : null,

  DISP_EXPIRED_FLAG:
    item.EXPIRED_FLAG === "A"
      ? "Active"
      : item.EXPIRED_FLAG === "E"
      ? "Expired"
      : item.EXPIRED_FLAG,

  _rowColor: item.STATUS_FLAG === "E" ? "rgb(255, 225, 225)" : "",
});

const sortLimitData = (data) => {
  const flagOrder = {
    A: 1,
    E: 2,
  };

  const flagLabel = {
    A: "Limit Entry",
    E: "Force Expired",
  };

  let rowIndex = 1;

  return [...data]
    .sort((a, b) => flagOrder[a.STATUS_FLAG] - flagOrder[b.STATUS_FLAG])
    .reduce((result, current, index, arr) => {
      if (index === 0 || arr[index - 1].STATUS_FLAG !== current.STATUS_FLAG) {
        result.push({
          isBlankRow: true,
          TRAN_CD: `blank-${index}`,
          FULL_AC_NO: flagLabel[current.STATUS_FLAG] || "56465",
          _style: {
            background: "var(--theme-color4)",
            pointerEvents: "none",
            margin: "10px 5px",
            border: "3px solid var(--theme-color1)",
            boxShadow:
              "rgba(0, 0, 0, 0.25) 0px 0.0625em 0.0625em, rgba(0, 0, 0, 0.25) 0px 0.125em 0.5em, rgba(255, 255, 255, 0.1) 0px 0px 0px 1px inset",
          },
        });
      }

      result.push({
        ...current,
        SR_NO: rowIndex++,
      });

      return result;
    }, []);
};

const formatStockData = (item) => ({
  ...item,
  STOCK_VALUE: formatDecimal(item.STOCK_VALUE),
  MARGIN: formatDecimal(item.MARGIN),
  DRAWING_POWER: formatDecimal(item.DRAWING_POWER),
});

const formatStopPaymentData = (item) => ({
  ...item,
  CHEQUE_FROM_TO: `${item.CHEQUE_FROM} - ${item.CHEQUE_TO}`,
});

const sortStopPaymentData = (data) => {
  const flagOrder = {
    D: 1,
    P: 2,
    S: 3,
  };

  const flagLabel = {
    D: "PDC",
    P: "Stop Payment",
    S: "Surrender Cheque",
  };

  let rowIndex = 1;

  return [...data]
    .sort((a, b) => flagOrder[a.FLAG] - flagOrder[b.FLAG])
    .reduce((result, current, index, arr) => {
      if (index === 0 || arr[index - 1].FLAG !== current.FLAG) {
        result.push({
          isBlankRow: true,
          TRAN_CD: `blank-${index}`,
          FULL_AC_NO: flagLabel[current.FLAG] || "",
          _style: {
            background: "var(--theme-color4)",
            pointerEvents: "none",
            margin: "10px 5px",
            border: "3px solid var(--theme-color1)",
            boxShadow:
              "rgba(0, 0, 0, 0.25) 0px 0.0625em 0.0625em, rgba(0, 0, 0, 0.25) 0px 0.125em 0.5em, rgba(255, 255, 255, 0.1) 0px 0px 0px 1px inset",
          },
        });
      }

      result.push({
        ...current,
        SR_NO: rowIndex++,
      });

      return result;
    }, []);
};

const formatLienData = (item) => ({
  ...item,
  PARENT_CD_NM: `${item.PARENT_CD} - ${item.LEAN_NM}`,
  LIEN_STATUS_DISPLAY:
    item.LIEN_STATUS === "A"
      ? "Active"
      : item.LIEN_STATUS === "E"
      ? "Expired"
      : null,
  UNIQUE_NUM: Math.floor(Math.random() * 100000) + item?.SR_CD,
});
