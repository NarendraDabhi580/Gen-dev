import { DefaultErrorObject } from "@acuteinfo/common-base";
import { format } from "date-fns";
import { AuthSDK } from "registry/fns/auth";

export const getFDViewDtl = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDVIEWDTL", reqData);
  if (status === "0") {
    return data?.map((item: any) => {
      const updatedItem = {
        ...item,
        INT_RATE: Number(item?.INT_RATE ?? 0).toFixed(2),
        TOT_AMT: Number(item?.TOT_AMT ?? 0).toFixed(2),
      };
      if (updatedItem?.LEAN_FLAG.trim() === "Y") {
        updatedItem._rowColor = "rgb(255, 225, 225)";
      }
      return updatedItem;
    });
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getPaidFDViewDtl = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETPAIDFDVIEWDTL", reqData);
  if (status === "0") {
    return data?.map((item: any) => {
      const updatedItem = {
        ...item,
        INT_RATE: Number(item?.INT_RATE ?? 0).toFixed(2),
      };
      return updatedItem;
    });
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFDViewMasterDtl = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDVIEWMASTER", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const validateAcctDtl = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DOVALIDATEACCOUNT", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFDParaDetail = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDPARADETAIL", { ...reqData });
  if (status === "0") {
    return data;
  } else if (status === "999") {
    return { status: status, messageDetails: message };
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFDParaDetails = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDPARADETAIL", { ...reqData });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFDIntDetail = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDINTDTL", { ...reqData });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const checkAllowModifyFDData = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("CHECKALLOWMODIFYFD", { ...reqData });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFDIntTermDDWData = async () => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDINTTERM", {});
  if (status === "0") {
    return Array.isArray(data)
      ? data?.map(({ DISP_VAL, DATA_VAL }) => ({
          value: DATA_VAL ?? "",
          label: DISP_VAL ?? "",
        }))
      : [];
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getPeriodDDWData = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETPERIODLIST", {
      ...reqData,
    });
  if (status === "0") {
    return Array.isArray(data)
      ? data?.map(({ DESCR, PERIOD_CD, DEFAULT_VALUE }) => ({
          value: PERIOD_CD ?? "",
          label: DESCR ?? "",
          tenorDefaultVal: DEFAULT_VALUE ?? "",
        }))
      : [];
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getMatureInstDDWData = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETMATUREINSTDTL", {
      ...reqData,
    });
  if (status === "0") {
    return Array.isArray(data)
      ? data?.map(({ MATURE_INST, DESCRIPTION, DEFAULT_VALUE, ...other }) => ({
          value: MATURE_INST ?? "",
          label: DESCRIPTION ?? "",
          matureInstDefaultVal: DEFAULT_VALUE ?? "",
          ...other,
        }))
      : [];
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFDIntRate = async (
  currField,
  dependentFields,
  auth,
  formState
) => {
  let currFieldName = currField?.name?.split("/");
  let fieldName = currFieldName[currFieldName.length - 1];
  let tranDate =
    fieldName === "TRAN_DT"
      ? currField?.value
      : dependentFields?.TRAN_DT?.value;
  let periodCode =
    fieldName === "PERIOD_CD"
      ? currField?.value
      : dependentFields?.PERIOD_CD?.value;
  let periodNo =
    fieldName === "PERIOD_NO"
      ? currField?.value
      : dependentFields?.PERIOD_NO?.value;

  let principalAmt =
    Number(dependentFields?.CASH_AMT?.value) +
    Number(dependentFields?.TRSF_AMT?.value);

  if (
    currField?.value &&
    dependentFields?.BRANCH_CD?.value &&
    dependentFields?.ACCT_TYPE?.value &&
    dependentFields?.ACCT_CD?.value
  ) {
    const { data, status, message } = await AuthSDK.internalFetcher(
      "GETFDINTRATE",
      {
        COMP_CD: auth?.companyID ?? "",
        BRANCH_CD: dependentFields?.BRANCH_CD?.value ?? "",
        ACCT_TYPE: dependentFields?.ACCT_TYPE?.value ?? "",
        ACCT_CD: dependentFields?.ACCT_CD?.value ?? "",
        CATEG_CD: dependentFields?.CATEG_CD?.value ?? "",
        TRAN_DT: tranDate ? format(tranDate, "dd-MMM-yyyy") : "",
        TRSF_AMT: dependentFields?.TRSF_AMT?.value,
        PERIOD_CD: periodCode,
        PERIOD_NO: periodNo,
        MATURITY_DT: "",
        PRE_INT_FLAG: "N",
        PRINCIPAL_AMT: String(principalAmt),
      }
    );
    if (status === "0") {
      const intRate = parseFloat(data?.[0]?.INT_RATE ?? "")?.toFixed(2);
      const maturityDt = data?.[0]?.MATURITY_DT ?? "";
      const termCd = dependentFields?.TERM_CD?.value ?? "";

      // Call GETFDMATURITYAMT with the fresh MATURITY_DT from GETFDINTRATE
      let maturityAmt = "";
      let monthlyInt = "";

      try {
        const maturityResponse = await AuthSDK.internalFetcher(
          "GETFDMATURITYAMT",
          {
            COMP_CD: auth?.companyID ?? "",
            BRANCH_CD: dependentFields?.BRANCH_CD?.value ?? "",
            ACCT_TYPE: dependentFields?.ACCT_TYPE?.value ?? "",
            ACCT_CD: dependentFields?.ACCT_CD?.value ?? "",
            CATEG_CD: dependentFields?.CATEG_CD?.value ?? "",
            TRAN_DT: tranDate ? format(tranDate, "dd-MMM-yyyy") : "",
            TRSF_AMT: dependentFields?.TRSF_AMT?.value ?? "",
            PERIOD_CD: periodCode ?? "",
            PERIOD_NO: periodNo ?? "",
            MATURITY_DT: maturityDt
              ? format(new Date(maturityDt), "dd-MMM-yyyy")
              : "",
            PRE_INT_FLAG: "N",
            PRINCIPAL_AMT: principalAmt,
            TERM_CD: termCd,
            INT_RATE: intRate,
          }
        );

        if (maturityResponse.status === "0") {
          maturityAmt = maturityResponse.data?.[0]?.MATURITY_AMT ?? "";
          monthlyInt = maturityResponse.data?.[0]?.MONTHLY_INT ?? "";
        }
      } catch (error) {
        console.error("Error fetching maturity amount:", error);
      }

      formState?.handleDisableButton(false);

      const result: any = {
        INT_RATE: {
          value: intRate,
          ignoreUpdate: true,
        },
        MATURITY_DT: {
          value: maturityDt,
          ignoreUpdate: true,
        },
        MIN_AMT: {
          value: data?.[0]?.MIN_AMT ?? "",
          ignoreUpdate: true,
        },
        MAX_AMT: {
          value: data?.[0]?.MAX_AMT ?? "",
          ignoreUpdate: true,
        },
        MIN_DAYS: {
          value: data?.[0]?.MIN_DAYS ?? "",
          ignoreUpdate: true,
        },
        MAX_DAYS: {
          value: data?.[0]?.MAX_DAYS ?? "",
          ignoreUpdate: true,
        },
      };

      // Add maturity amount and monthly interest if available
      if (maturityAmt) {
        result.MATURITY_AMT = {
          value: maturityAmt,
          ignoreUpdate: false,
        };
      }
      if (monthlyInt) {
        result.MONTHLY_INT = {
          value: monthlyInt,
          ignoreUpdate: true,
        };
      }

      return result;
    } else {
      let buttonName = await formState?.MessageBox({
        messageTitle: "Error",
        message: message || "Unknownerroroccured",
        buttonNames: ["Ok"],
        icon: "ERROR",
      });

      if (buttonName === "Ok") {
        formState?.handleDisableButton(false);
        return {
          [fieldName]: {
            value: "",
            error: message ?? "",
            ignoreUpdate: true,
          },
          INT_RATE: {
            value: "",
            ignoreUpdate: true,
          },
          MATURITY_DT: {
            value: "",
            ignoreUpdate: true,
          },
        };
      }
    }
  } else {
    formState?.handleDisableButton(false);
    return {};
  }
};

export const getFDMaturityAmt = async (
  currField,
  dependentFields,
  auth,
  formState
) => {
  let currFieldName = currField?.name?.split("/");
  let fieldName = currFieldName[currFieldName.length - 1];
  let termCd =
    fieldName === "TERM_CD"
      ? currField?.value
      : dependentFields?.TERM_CD?.value ?? "";
  let intRate =
    fieldName === "INT_RATE"
      ? currField?.value
      : dependentFields?.INT_RATE?.value ?? "";
  let principalAmt =
    Number(dependentFields?.CASH_AMT?.value ?? 0) +
    Number(dependentFields?.TRSF_AMT?.value ?? 0);

  if (
    currField?.value &&
    dependentFields?.BRANCH_CD?.value &&
    dependentFields?.ACCT_TYPE?.value &&
    dependentFields?.ACCT_CD?.value
  ) {
    const { data, status, message } = await AuthSDK.internalFetcher(
      "GETFDMATURITYAMT",
      {
        COMP_CD: auth?.companyID ?? "",
        BRANCH_CD: dependentFields?.BRANCH_CD?.value ?? "",
        ACCT_TYPE: dependentFields?.ACCT_TYPE?.value ?? "",
        ACCT_CD: dependentFields?.ACCT_CD?.value ?? "",
        CATEG_CD: dependentFields?.CATEG_CD?.value ?? "",
        TRAN_DT: dependentFields?.TRAN_DT?.value
          ? format(dependentFields?.TRAN_DT?.value, "dd-MMM-yyyy")
          : "",
        TRSF_AMT: dependentFields?.TRSF_AMT?.value ?? "",
        PERIOD_CD: dependentFields?.PERIOD_CD?.value ?? "",
        PERIOD_NO: dependentFields?.PERIOD_NO?.value ?? "",
        MATURITY_DT: dependentFields?.MATURITY_DT?.value
          ? format(dependentFields?.MATURITY_DT?.value, "dd-MMM-yyyy")
          : "",
        PRE_INT_FLAG: "N",
        PRINCIPAL_AMT: principalAmt,
        TERM_CD: termCd,
        INT_RATE: intRate,
      }
    );
    if (status === "0") {
      formState?.handleDisableButton(false);
      return {
        MATURITY_AMT: {
          value: data?.[0]?.MATURITY_AMT ?? "",
          ignoreUpdate: false,
        },
        MONTHLY_INT: {
          value: data?.[0]?.MONTHLY_INT ?? "",
          ignoreUpdate: true,
        },
      };
    } else {
      let buttonName = await formState?.MessageBox({
        messageTitle: "Error",
        message: message || "Unknownerroroccured",
        buttonNames: ["Ok"],
        icon: "ERROR",
      });

      if (buttonName === "Ok") {
        formState?.handleDisableButton(false);
        return {
          [fieldName]: {
            value: "",
            error: message ?? "",
            ignoreUpdate: true,
          },
          MATURITY_AMT: {
            value: "",
            ignoreUpdate: false,
          },
          MONTHLY_INT: {
            value: "",
            ignoreUpdate: true,
          },
        };
      }
    }
  } else {
    formState?.handleDisableButton(false);
    return {};
  }
};

export const validateFDDepAmt = async (
  currField,
  dependentFields,
  auth,
  formState
) => {
  let currFieldName = currField?.name?.split("/");
  let fieldName = currFieldName[currFieldName.length - 1];
  let cashAmt =
    fieldName === "CASH_AMT"
      ? currField?.value
      : dependentFields?.CASH_AMT?.value;
  let transAmt =
    fieldName === "TRSF_AMT"
      ? currField?.value
      : dependentFields?.TRSF_AMT?.value;

  if (
    (cashAmt || transAmt || Number(dependentFields?.MATURITY_AMT?.value) > 0) &&
    dependentFields?.BRANCH_CD?.value &&
    dependentFields?.ACCT_TYPE?.value &&
    dependentFields?.ACCT_CD?.value
  ) {
    const { data, status, message } = await AuthSDK.internalFetcher(
      "VALIDATEFDDEPAMT",
      {
        A_COMP_CD: auth?.companyID ?? "",
        A_BRANCH_CD: dependentFields?.BRANCH_CD?.value ?? "",
        A_ACCT_TYPE: dependentFields?.ACCT_TYPE?.value ?? "",
        A_ACCT_CD: dependentFields?.ACCT_CD?.value ?? "",
        A_BASE_BRANCH: auth?.user?.branchCode ?? "",
        A_CATEG_CD: dependentFields?.CATEG_CD?.value ?? "",
        A_MATURITY_DT: dependentFields?.MATURITY_DT?.value
          ? format(dependentFields?.MATURITY_DT?.value, "dd-MMM-yyyy")
          : "",
        A_TRAN_DT: dependentFields?.TRAN_DT?.value
          ? format(dependentFields?.TRAN_DT?.value, "dd-MMM-yyyy")
          : "",

        A_PERIOD_CD: dependentFields?.PERIOD_CD?.value ?? "",
        A_PERIOD_NO: dependentFields?.PERIOD_NO?.value ?? "",
        A_CASH_AMT: cashAmt ?? "",
        A_TRSF_AMT: transAmt ?? "",
        A_SPL_AMT: dependentFields?.SPL_AMT?.value ?? "",
        A_DEP_FAC: dependentFields?.DEP_FAC?.value ?? "",
        A_AGG_DEP_CUSTID: dependentFields?.AGG_DEP_CUSTID.value ?? "",
        WORKING_DATE: auth?.workingDate ?? "",
      }
    );
    if (status === "0") {
      formState?.handleDisableButton(false);
      return {
        INT_RATE: {
          value: data?.[0]?.INT_RATE ?? "",
          ignoreUpdate: false,
        },
      };
    } else {
      let buttonName = await formState?.MessageBox({
        messageTitle: "Error",
        message: message || "Unknownerroroccured",
        buttonNames: ["Ok"],
        icon: "ERROR",
      });
      if (buttonName === "Ok") {
        formState?.handleDisableButton(false);
        return {
          [fieldName]: {
            value: "",
            error: message ?? "",
            isFieldFocused: true,
            ignoreUpdate: true,
          },
          INT_RATE: {
            value: "",
            ignoreUpdate: true,
          },
        };
      }
    }
  } else {
    formState?.handleDisableButton(false);
    return {};
  }
};

export const getFDRenewMaturityAmt = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDMATURITYAMT", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const checkLienAcct = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("CHECKLIEN", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const validAndUpdateFDDtl = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("VALIDATEUPDATEFDDETAILS", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const validateFDDetails = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("VALIDATEFDDETAILS", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const saveFDDetails = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("SAVEFDDETAILS", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const checkAllowFDPay = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("CHECKALLOWFDPAY", { ...reqData });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getPrematureRate = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETPREMATRATE", { ...reqData });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFDPaymentDtl = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDPAYMENTDTL", { ...reqData });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const validatePaymetEntry = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("VALIDATEFDPAYMENT", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const saveFDPaymentDtls = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("SAVEFDPAYMENTFDDETAILS", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFDRenewData = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDRENEWDATA", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const saveFDRenewDepositDtl = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DOSAVEPAYMENTANDFDDEPOSITEDTL", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const saveFDLienEntryDtl = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("SAVELIENENTRYDTL", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const validateAccountAndGetDetail = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("VALIDATEFDCRDRACCT", {
      COMP_CD: reqData?.COMP_CD ?? "",
      BRANCH_CD: reqData?.BRANCH_CD ?? "",
      CD_BRANCH_CD: reqData?.CD_BRANCH_CD ?? "",
      CD_ACCT_TYPE: reqData?.CD_ACCT_TYPE ?? "",
      CD_ACCT_CD: reqData?.CD_ACCT_CD ?? "",
      FD_BRANCH_CD: reqData?.FD_BRANCH_CD ?? "",
      FD_ACCT_TYPE: reqData?.FD_ACCT_TYPE ?? "",
      FD_ACCT_CD: reqData?.FD_ACCT_CD ?? "",
      FD_CUSTOMER_ID: reqData?.FD_CUSTOMER_ID ?? "",
      SCREEN_REF: reqData?.SCREEN_REF ?? "",
      WORKING_DATE: reqData?.WORKING_DATE ?? "",
      USERNAME: reqData?.USERNAME ?? "",
      USERROLE: reqData?.USERROLE ?? "",
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFDButtons = async () => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDBUTTONS", {});
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFDRelatedAcDtl = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDRELATEDAC", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const validateFDRelatedAc = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("VALIDATEFDRELATEDAC", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const doFDRelatedAcEntry = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("DOFDENTRY", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFDDoubleScheme = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDDOUBLESCHEME", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const finInterestJasper = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFININTEREST", {
      ...reqData,
    });
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFDMaturityDtForScheme = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDINTRATE", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFDIntSchedule = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDINTSCHEDULE", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};

export const getFDRenewHistory = async (reqData) => {
  const { data, status, message, messageDetails } =
    await AuthSDK.internalFetcher("GETFDRENEWHISTRY", reqData);
  if (status === "0") {
    return data;
  } else {
    throw DefaultErrorObject(message, messageDetails);
  }
};
