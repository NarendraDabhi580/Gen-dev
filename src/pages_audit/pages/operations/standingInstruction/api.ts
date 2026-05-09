import { DefaultErrorObject } from "@acuteinfo/common-base";
import { AuthSDK } from "registry/fns/auth";

const feqMap = {
  M: "Month(s)",
  D: "Day(s)",
  Q: "Quarterly",
  H: "Half Yearly",
  Y: "Year(s)",
};
const getDispFeqType = (feqType) => feqMap[feqType] ?? feqType;

export const getSearchActiveSi =
  ({ reqPara }) =>
  async (fromNo, toNo, sortBy, filterBy, abort) => {
    const { data, status, message, messageDetails } =
      await AuthSDK.internalFetcher(
        "GETSISEARCHBTN",
        {
          COMP_CD: reqPara?.companyID,
          BRANCH_CD: reqPara?.branchCode,
          ACTIVE_SI_FLAG: reqPara?.activeSiFlag,
          ORDERBY_COLUMNS: sortBy,
          FROM_ROW: fromNo,
          TO_ROW: toNo,
          FILTER_CONDITIONS: filterBy,
          IS_PAGE: true,
        },
        {},
        null,
        abort
      );
    if (status === "0") {
      return [
        {
          REPORT_DATA:
            data?.[0]?.REPORT_DATA?.map((item, index) => ({
              ...item,
              _rowColor: item.DOC_STATUS === "N" ? "rgb(255, 0, 0)" : undefined,
              DISP_FEQ_TYPE: getDispFeqType(item.FEQ_TYPE),
              DOC_STATUS: item.DOC_STATUS === "Y",
              INDEX: `${fromNo + index}`,
              ROWS: data?.length,
            })) ?? [],
          COUNT: data?.[0]?.COUNT ?? toNo + 1,
        },
      ];
    } else {
      throw DefaultErrorObject(message, messageDetails);
    }
  };

export const getStandingInstructionData =
  ({ reqPara }) =>
  async (fromNo, toNo, sortBy, filterBy, abort) => {
    const { data, status, message, messageDetails } =
      await AuthSDK.internalFetcher(
        "GETSIHDR",
        {
          ENT_COMP_CD: reqPara?.companyID ?? "",
          ENT_BRANCH_CD: reqPara?.branchCode ?? "",
          ORDERBY_COLUMNS: sortBy,
          FROM_ROW: fromNo,
          TO_ROW: toNo,
          FILTER_CONDITIONS: filterBy,
          IS_PAGE: true,
          // ...reqPara,
        },
        {},
        null,
        abort
      );
    if (status === "0") {
      return [
        {
          REPORT_DATA: data?.[0]?.REPORT_DATA ?? [],
          COUNT: data?.[0]?.COUNT ?? toNo + 1,
        },
      ];
    } else {
      throw DefaultErrorObject(message, messageDetails);
    }
  };

export const getStandingInstructionInnerData = async ({
  companyID,
  branchCode,
  Tran_cd,
}) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSIGRIDDATADISP", {
      COMP_CD: companyID,
      BRANCH_CD: branchCode,
      TRAN_CD: Tran_cd,
      CONFIRMED: "A",
    });
  if (status === "0") {
    return data.map((item) => {
      return {
        ...item,
        FEQ_TYPE: getDispFeqType(item.FEQ_TYPE),
        DOC_STATUS: item.DOC_STATUS === "Y",
      };
    });
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getSIAsExcutedData = async ({
  companyID,
  branchCode,
  acct_type,
  acct_cd,
}) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSIASEXECUTEDBTN", {
      COMP_CD: companyID,
      BRANCH_CD: branchCode,
      ACCT_TYPE: acct_type,
      ACCT_CD: acct_cd,
    });

  if (status === "0") {
    return data.map((item, index) => {
      return {
        ...item,
        INDEX: index,
      };
    });
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getSiExecuteDetailViewData = async ({
  companyID,
  branchCode,
  Tran_cd,
  Line_id,
  Sr_cd,
}) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSIEXECUTEDTLBTN", {
      COMP_CD: companyID,
      BRANCH_CD: branchCode,
      TRAN_CD: Tran_cd,
      LINE_ID: Line_id,
      SR_CD: Sr_cd,
    });
  if (status === "0") {
    return data.map((item) => {
      return {
        ...item,
        FEQ_TYPE: getDispFeqType(item.FEQ_TYPE),
        SI_CHARGE: item.SI_CHARGE || "0",
      };
    });
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const validateStandingInstructionData = async ({ ...reqdata }) => {
  const { data, status, message } = await AuthSDK.internalFetcher(
    "VALIDATESIDATA",
    {
      ...reqdata,
    }
  );
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message);
  }
};

export const getSiCharge = async ({ ...reqData }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSICHARGE", {
      ...reqData,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const AuditDataDetail = async ({
  companyID,
  branchCode,
  Tran_cd,
  Lien_id,
  Sr_cd,
  sub_lineid,
  execute_date,
}) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSIDTLAUDITBTN", {
      EXECUTE_DT: execute_date,
      COMP_CD: companyID,
      ENT_BRANCH_CD: branchCode,
      TABLE_NM: "SI_SDT_EXECUTE_DTL",
      A_TRAN_CD: Tran_cd,
      A_SR_CD: Sr_cd,
      A_LINE_ID: Lien_id,
      A_SUB_LINE_ID: sub_lineid,
    });

  if (status === "0") {
    return data.map((item) => ({
      ...item,
    }));
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getDebitAccountvalidation = async ({ reqData }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSIDRACDTL", {
      ...reqData,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getCreditAccountvalidation = async ({ reqData }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSICRACDTL", {
      ...reqData,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const deleteSIDetailData = async ({ reqData }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("VALIDATESIDELETEEXECDTL", { ...reqData });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const deleteSIExecuteDetail = async ({ reqdata }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DODELETESIEXECDTL", { ...reqdata });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const addStandingInstructionTemplate = async (reqdata) => {
  const { status, message, messageDetails } = await AuthSDK.internalFetcher(
    "SAVESTANDINGINSTRUCTIONENTRY",
    {
      ...reqdata,
    }
  );
  if (status === "0") {
    return message;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const updateSiAsExecute = async ({ data: reqdata }) => {
  const { status, message, messageDetails } = await AuthSDK.internalFetcher(
    "DOSIEXECUTION",
    {
      ...reqdata,
    }
  );
  if (status === "0") {
    return message;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const updateSiDetailData = async ({ data: reqdata }) => {
  const { status, message, messageDetails } = await AuthSDK.internalFetcher(
    "DOSIEXECUTIONDETAILVIEW",
    {
      ...reqdata,
    }
  );
  if (status === "0") {
    return message;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const validateSiExecuteDays = async ({
  CR_ACCT_CD,
  CR_ACCT_TYPE,
  CR_COMP_CD,
  CR_BRANCH_CD,
  START_DT,
  WORKING_DATE,
  DISPLAY_LANGUAGE,
  EXECUTE_DAY,
}) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("VALIDATESIEXECUTEDAY", {
      CR_ACCT_CD: CR_ACCT_CD,
      CR_ACCT_TYPE: CR_ACCT_TYPE,
      CR_COMP_CD: CR_COMP_CD,
      CR_BRANCH_CD: CR_BRANCH_CD,
      START_DT: START_DT,
      EXECUTE_DAY: EXECUTE_DAY,
      WORKING_DATE: WORKING_DATE,
      DISPLAY_LANGUAGE: DISPLAY_LANGUAGE,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
export const getDisableDrBranchParams = async ({ branchCD, companyID }) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETSIPARAM", {
      COMP_CD: companyID,
      BRANCH_CD: branchCD,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
