import { DefaultErrorObject } from "@acuteinfo/common-base";
import { CUSTOM_SCREEN_FLAG } from "components/utilFunction/constant";
import { format } from "date-fns";
import { AuthSDK } from "registry/fns/auth";

export const getConfirmationGridData = async (apiReqPara) => {
  let APIURL;
  let parameters = {};

  parameters = {
    COMP_CD: apiReqPara?.COMP_CD,
    BRANCH_CD: apiReqPara?.BRANCH_CD,
    DOC_SUB_TYPE: apiReqPara?.DOCSUBTYPE,
    FUN_TYPE: apiReqPara?.FUNCTIONID,
    CURR_DT: format(new Date(apiReqPara?.workingDate), "dd-MMM-yyyy"),
  };

  switch (apiReqPara?.screenFlag) {
    case "chnfBLUCNF":
      APIURL = "GETSCFBLUCNFDATA";
      break;
    case "chnfRCNF":
      APIURL = "GETSCFRECONFLIST";
      break;
    case "chnfRTNCNF":
      APIURL = "GETSCFRECONFLIST";
      break;
    case "chnfPBDCNF":
    case "chnfSBDCNF":
    case "chnfADBDCNF":
    case "chnfAIBDCNF":
      APIURL = "GETSCFDISPCONFIRM";
      parameters = {
        COMP_CD: apiReqPara?.COMP_CD,
        BRANCH_CD: apiReqPara?.BRANCH_CD,
        DOC_SUB_TYPE: apiReqPara?.DOCSUBTYPE,
        A_FUNCTION: apiReqPara?.FUNCTIONID,
        CURR_DT: format(new Date(apiReqPara?.workingDate), "dd-MMM-yyyy"),
      };
      break;
    // Add more cases here for other screenFlag values that need SCFBillContextWrapper
    default:
      APIURL = "";
  }

  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher(APIURL, {
      ...parameters,
      COMP_CD: apiReqPara?.COMP_CD,
      BRANCH_CD: apiReqPara?.BRANCH_CD,
    });

  if (status === "0") {
    return data.map((item, index) => {
      item.UNIQUE_NO = index + 1;

      return item;
    });
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
