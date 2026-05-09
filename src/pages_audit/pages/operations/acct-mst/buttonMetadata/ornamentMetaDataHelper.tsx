import { updateNodeDataAndFocus } from "components/agGridTable/utils/helper";
import * as API from "../api";
import { handleDisplayMessages } from "components/utilFunction/function";
import { utilFunction } from "@acuteinfo/common-base";
import { addDays, addMonths, addYears, format } from "date-fns";
import { checkDateGlobalPara } from "utils/helper";
import { t } from "i18next";

export const getValuerTypeOp = async (authState) => {
  const APIrequest = await API.getValuerTypeOp({
    COMP_CD: authState?.companyID,
    BRANCH_CD: authState?.user?.branchCode,
  });
  return APIrequest;
};
export const getEmpIdDDW = async (authState) => {
  const APIrequest = await API.getEmpIdDDW({
    COMP_CD: authState?.companyID,
    BRANCH_CD: authState?.user?.branchCode,
    AS_FLAG: "A",
  });
  return APIrequest;
};
export const getOrnamentType = async (authState) => {
  const APIrequest = await API.getOrnamentTypeddw({
    COMP_CD: authState?.companyID,
    BRANCH_CD: authState?.user?.branchCode,
  });
  return APIrequest;
};
export const getOrnamentValue = async ({
  node,
  api,
  value,
  context,
  authState,
  AcctMSTState,
  field,
}) => {
  if (value) {
    const APIrequest = await API.getOrnamentValue({
      COMP_CD: authState?.companyID ?? "",
      BRANCH_CD: AcctMSTState?.rowBranchCodectx
        ? AcctMSTState?.rowBranchCodectx
        : authState?.user?.branchCode ?? "",
      CALL_FROM: field ?? "",
      MKT_RATE: node?.data?.MKT_RATE ?? "",
      WEIGHT: node?.data?.WEIGHT ?? "",
      ORN_TYPE: node?.data?.ORN_TYPE ?? "",
      NO_OF_ORN: node?.data?.NO_OF_ORN ?? "",
      CARET: node?.data?.CARET ?? "",
      GROSS_WEIGHT: node?.data?.GROSS_WEIGHT ?? "",
      WORKING_DATE: authState?.workingDate ?? "",
    });
    const response = await handleDisplayMessages(
      APIrequest,
      context.MessageBox
    );

    updateNodeDataAndFocus(
      node,
      {
        DISABLE_MKT_RATE_VALUE: APIrequest?.[0]?.DISABLE_MKT_RATE_VALUE,
      },
      api,
      {
        isFieldFocused: field === "MKT_RATE",
        focusedAccessor: field === "MKT_RATE" ? "VALUER_CD" : "",
      }
    );
    setTimeout(() => {
      updateNodeDataAndFocus(node, {
        MKT_VALUE: APIrequest?.[0]?.MKT_VALUE,
        AMOUNT: APIrequest?.[0]?.AMOUNT,
        MKT_RATE: APIrequest?.[0]?.MKT_RATE,
      });
    }, 100);
  }
};

export const endDateCalculation = (node) => {
  let duration = node?.data?.LC_PERIOD_CD;
  let periodNumber = parseInt(node?.data?.LC_PERIOD_NO, 10);
  let tranDateValue = Boolean(node?.data?.LC_START_DT)
    ? format(utilFunction.getParsedDate(node?.data?.LC_START_DT), "dd/MMM/yyyy")
    : "";
  let newDate = "";

  if (tranDateValue) {
    const tranDate = Boolean(tranDateValue)
      ? format(utilFunction.getParsedDate(tranDateValue), "dd/MMM/yyyy")
      : "";
    // if (utilFunction?.isValidDate(utilFunction?.getParsedDate(tranDate))) {
    let manipulatedDate;

    switch (duration) {
      case "D":
        manipulatedDate = addDays(
          utilFunction.getParsedDate(tranDate),
          periodNumber
        );
        break;
      case "M":
        manipulatedDate = addMonths(
          utilFunction.getParsedDate(tranDate),
          periodNumber
        );
        break;
      case "Y":
        manipulatedDate = addYears(
          utilFunction.getParsedDate(tranDate),
          periodNumber
        );
        break;
      default:
        break;
    }
    if (utilFunction.isValidDate(utilFunction.getParsedDate(manipulatedDate))) {
      newDate = Boolean(manipulatedDate)
        ? format(utilFunction.getParsedDate(manipulatedDate), "dd/MMM/yyyy")
        : "";
    }
    // }
  }
  return node?.setData({
    ...node.data,
    LC_DUE_DT: newDate ?? "", // reset to rowData
  });
};

export const validateDisbAmt = async ({
  node,
  api,
  value,
  context,
  authState,
  AcctMSTState,
  field,
  otherData,
  setdisableButton,
}) => {
  const formatDate = (date: any) =>
    date ? format(utilFunction.getParsedDate(date), "dd/MMM/yyyy") : "";

  if (!value) {
    // Reset CM_DISBURSEMENT if value is empty
    updateNodeDataAndFocus(node, {
      ...node.data,
      CM_DISBURSEMENT: otherData?.LIMIT_AMOUNT?.value,
    });
    api.refreshCells({ rowNodes: [node], columns: ["CM_DISBURSEMENT"] });
    return;
  }

  setdisableButton(true);

  const APIrequest = {
    COMP_CD: authState?.companyID ?? "",
    BRANCH_CD:
      AcctMSTState?.rowBranchCodectx ?? authState?.user?.branchCode ?? "",
    SANCTIONED_AMT: otherData?.SANCTIONED_AMT?.value ?? "",
    LIMIT_AMOUNT: otherData?.LIMIT_AMOUNT?.value ?? "",
    NEW_AMT: node?.data?.DISBURSEMENT_AMT ?? "",
    NEW_DISBURSEMENT_DT: formatDate(node?.data?.DISBURSEMENT_DT),
    ORG_DISBURSEMENT_DT: formatDate(otherData?.DISBURSEMENT_DT?.value),
    INS_START_DT: formatDate(node?.data?.INS_START_DT),
    INST_DUE_DT: formatDate(otherData?.INST_DUE_DT?.value),
    INT_RATE: otherData?.INT_RATE?.value ?? "",
    INST_NO: otherData?.INST_NO?.value ?? "",
    INST_TYPE: otherData?.INSTALLMENT_TYPE?.value ?? "",
    TYPE_CD: otherData?.TYPE_CD?.value ?? "",
    SCREEN_REF: "NEXTDISBURST",
  };

  const postData = await API.validateDisbAmt(APIrequest);

  let returnValue: any = "";
  if (postData?.length > 0) {
    const response = await handleDisplayMessages(
      postData[0]?.MSG,
      context?.MessageBox
    );
    returnValue = Object.keys(response).length > 0 ? postData : "";
  }

  // Update current node
  const updatedData = {
    ...node.data,
    INST_NO: returnValue ? returnValue[0]?.INST_NO ?? "" : "",
    DISBURSEMENT_AMT: returnValue ? value : "",
    INST_RS: returnValue ? returnValue[0]?.INST_RS ?? "" : "",
    INS_START_DT: returnValue
      ? returnValue[0]?.INS_START_DT
        ? formatDate(returnValue[0]?.INS_START_DT)
        : ""
      : otherData?.INS_START_DT?.value
      ? formatDate(otherData?.INS_START_DT?.value)
      : "",
    CM_DISBURSEMENT: returnValue
      ? returnValue[0]?.CM_DISBURSEMENT
      : otherData?.LIMIT_AMOUNT?.value,
  };

  updateNodeDataAndFocus(node, updatedData, api, {
    isFieldFocused: returnValue ? false : true,
    focusedAccessor: returnValue ? "INST_NO" : "DISBURSEMENT_AMT",
  });

  // Recalculate COMPOUND_CALCULATION for all rows
  const allNodes: any[] = [];
  api.forEachNode((n: any) => allNodes.push(n));

  let cumulativeSum = 0;
  allNodes.forEach((rowNode, idx) => {
    const instRsValue = parseFloat(rowNode.data?.INST_RS) || 0;
    cumulativeSum += instRsValue;
    rowNode.setData({ ...rowNode.data, COMPOUND_CALCULATION: cumulativeSum });
  });

  // Refresh all relevant columns
  api.refreshCells({
    rowNodes: allNodes,
    columns: ["INST_NO", "INST_RS", "INS_START_DT", "COMPOUND_CALCULATION"],
  });

  setdisableButton(false);
};
export const validateDisbDate = async ({
  node,
  api,
  value,
  context,
  authState,
  AcctMSTState,
  field,
  otherData,
  setdisableButton,
  onValueChange,
}) => {
  const formatDate = (date: any) =>
    date ? format(utilFunction.getParsedDate(date), "dd/MMM/yyyy") : "";

  const colDef = { field: field };
  const errorMessage = await checkDateGlobalPara({
    node,
    api,
    value,
    colDef,
    context,
  });

  if (!value) return;

  if (errorMessage) {
    const btnName = await context.MessageBox({
      messageTitle: t("ValidationFailed"),
      message: errorMessage,
      icon: "ERROR",
      buttonNames: ["Ok"],
    });

    if (btnName === "Ok") {
      updateNodeDataAndFocus(node, { DISBURSEMENT_DT: "" }, api, {
        isFieldFocused: true,
        focusedAccessor: field,
      });
    }
    return;
  }

  setdisableButton(true);
  try {
    const APIrequest = {
      COMP_CD: authState?.companyID ?? "",
      BRANCH_CD:
        AcctMSTState?.rowBranchCodectx ?? authState?.user?.branchCode ?? "",
      INST_DUE_DT: formatDate(otherData?.INST_DUE_DT?.value),
      NEW_DISBURSEMENT_DT: formatDate(node?.data?.DISBURSEMENT_DT),
      ORG_DISBURSEMENT_DT: formatDate(otherData?.DISBURSEMENT_DT?.value),
      INST_NO: otherData?.INST_NO?.value ?? "",
      INST_RS: otherData?.INST_RS?.value ?? "",
      LIMIT_AMOUNT: node?.data?.DISBURSEMENT_AMT ?? "",
      INST_TYPE: otherData?.INSTALLMENT_TYPE?.value ?? "",
      INT_RATE: otherData?.INT_RATE?.value ?? "",
      NEW_INS_START_DT: formatDate(node?.data?.INS_START_DT),
      TYPE_CD: otherData?.TYPE_CD?.value ?? "",
      SCREEN_REF: context?.gridContext?.docCD ?? "",
    };

    const postData = await API.validateDisbDate(APIrequest);

    let returnValue: any = "";
    if (postData?.length > 0) {
      const response = await handleDisplayMessages(
        postData[0]?.MSG,
        context?.MessageBox
      );
      returnValue = Object.keys(response).length > 0 ? postData : "";
    }

    if (returnValue) {
      // API validation passed
      updateNodeDataAndFocus(
        node,
        {
          INST_NO: returnValue[0]?.INST_NO ?? "",
          INST_RS: returnValue[0]?.INST_RS ?? "",
        },
        api,
        {
          isFieldFocused: false,
          focusedAccessor: "INST_NO",
        }
      );
    } else {
      // API validation failed – clear values
      updateNodeDataAndFocus(
        node,
        {
          DISBURSEMENT_DT: "",
          INST_NO: "",
          INST_RS: "",
        },
        api,
        {
          focusedAccessor: "DISBURSEMENT_DT",
          isFieldFocused: true,
        }
      );
    }

    api.refreshCells({
      rowNodes: [node],
      columns: ["INST_NO", "INST_RS", "DISBURSEMENT_DT"],
      force: true,
    });
  } finally {
    // Always re-enable the button
    setdisableButton(false);
  }
};
