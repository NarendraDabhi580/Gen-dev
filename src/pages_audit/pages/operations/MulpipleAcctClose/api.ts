import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";
import LoaderImg from "../DailyTransaction/TRNHeaderTabs/HoldCharge/Loader.gif";

const handleRowUncheckColor = () => {
  const rows: any = document.querySelectorAll('[class*="MuiTableRow-root"]');

  rows?.forEach((row: any) => {
    const checkbox: any = row?.querySelector?.('input[type="checkbox"]');

    // uncheck safely
    if (checkbox?.checked) {
      checkbox.checked = false;
    }

    // remove selected class safely
    row?.classList?.remove?.("Mui-selected");

    // reset background color
    if (row?.style) row.style.background = "";
  });
};

export const getAccountCloseList =
  ({ reqPara }) =>
  async (fromNo, toNo, sortBy, filterBy, abort) => {
    handleRowUncheckColor();
    const { data, status, message, messageDetails } =
      await AuthSDK.internalFetcher(
        "GETACCTTOBECLOSED",
        {
          COMP_CD: reqPara?.COMP_CD ?? "",
          BRANCH_CD: reqPara?.BRANCH_CD ?? "",
          ACCT_TYPE: reqPara?.ACCT_TYPE ?? "",
          ASON_DT: reqPara?.ASON_DT ?? "",
          ORDERBY_COLUMNS: sortBy,
          FROM_ROW: fromNo,
          FILTER_CONDITIONS: filterBy,
          TO_ROW: toNo,
          IS_PAGE: true,
          ...reqPara,
        },

        {},
        null,
        abort
      );

    if (status === "0") {
      data[0].REPORT_DATA = data?.[0]?.REPORT_DATA?.map((item, index) => ({
        ...item,
        INDEX: index,
        _isReadOnly: item?.DISABLE_STATUS === "Y",
        PROCESS: LoaderImg,
        FLAG: "N",
      }));

      return data;
    } else {
      throw DefaultErrorObject(message, messageDetails);
    }
  };

// export const getAccountCloseList = async (reqData: any) => {
//   const { data, status, message, messageDetails } =
//     await AuthSDK.internalFetcher("GETACCTTOBECLOSED", reqData);
//   if (status === "0") {
//     let responseData = data?.map((item, index) => {
//       return {
//         ...item,
//         INDEX: index,
//         _isReadOnly: item?.DISABLE_STATUS === "Y",
//         PROCESS: LoaderImg,
//         FLAG: "N",
//       };
//     });
//     return responseData;
//   } else {
//     throw DefaultErrorObject(message, messageDetails);
//   }
// };
export const multipleAccountClose = async (reqData: any) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DOCLOSEACCT", reqData);
  if (status) {
    return { status, message, messageDetails };
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const multipleAccountCloseValidation = async (reqData: any) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("VALIDATEACCOUNTTOCLOSE", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
