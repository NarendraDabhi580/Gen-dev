import { Dialog } from "@mui/material";
import {
  useContext,
  useMemo,
  useRef,
  useEffect,
  useCallback,
  useState,
} from "react";
import { format } from "date-fns";
import { useTranslation } from "react-i18next";

import AgGridTableWrapper from "components/AgGridTableWrapper";
import {
  displayNumber,
  setAgGridRowData,
  validateGridAndGetData,
} from "components/agGridTable/utils/helper";
import {
  LoaderPaperComponent,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";

import { AcctMSTContext } from "../AcctMSTContext";
import { AuthContext } from "pages_audit/auth";
import { nextDisbursementBtnMetadata } from "../buttonMetadata/nextDisbursmentButtonMetadata";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";

const NextDisbursementButton = ({
  closeDialog,
  btnData,
  otherData,
  openDilog,
  onSaveCallback,
  onAfterSaveComplete,
}) => {
  const { AcctMSTState, UpdBtnDataonSavectx, handleBtnDataonSavectx } =
    useContext(AcctMSTContext);
  const { authState } = useContext(AuthContext);
  const { t } = useTranslation();
  const gridApi = useRef<any>(null);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const isGparam155Y =
    (AcctMSTState?.gparam155 ?? AcctMSTState?.tabsApiResctx?.[0]?.GPARA_155) ===
    "Y";

  // const effectiveMode = isGparam155Y
  //   ? "view"
  //   : AcctMSTState?.formmodectx ?? "new";
  const effectiveMode =
    !isGparam155Y && AcctMSTState?.formmodectx === "edit" ? "edit" : "view";

  const gridData = useMemo(
    () =>
      AcctMSTState?.UpdDatactx?.["NEXT_DISBURSEMENT_BUTTON_DTL"] ||
      AcctMSTState?.retrievebtnDataApiRes?.["NEXT_DISBURSEMENT_BUTTON_DTL"] ||
      AcctMSTState?.btnDatactx?.["NEXT_DISBURSEMENT_BUTTON_DTL"] ||
      [],
    [
      AcctMSTState?.UpdDatactx,
      AcctMSTState?.retrievebtnDataApiRes,
      AcctMSTState?.btnDatactx,
    ]
  );
  const recalculateCumulativeSum = (rows) => {
    // Recalculate COMPOUND_CALCULATION for all rows based on cumulative INST_RS
    let cumulativeSum = 0;
    return rows.map((row) => {
      if (
        row.INST_RS !== undefined &&
        row.INST_RS !== null &&
        row.INST_RS !== ""
      ) {
        cumulativeSum += parseFloat(row.INST_RS) || 0;
      }
      return {
        ...row,
        COMPOUND_CALCULATION: String(cumulativeSum),
      };
    });
  };

  const updatePinnedBottomRow = useCallback(() => {
    if (!gridApi.current) return;
    const limitAmount = parseFloat(otherData?.LIMIT_AMOUNT?.value) || 0;
    let totalDisbursementAmt = 0;
    gridApi.current.forEachNode((node) => {
      const { ACTIVE_VISIBLE, CM_DISBURSEMENT } = node?.data || {};
      if (ACTIVE_VISIBLE === "Y") {
        totalDisbursementAmt = parseFloat(CM_DISBURSEMENT);
      }
    });
    const grandTotal = totalDisbursementAmt
      ? totalDisbursementAmt
      : limitAmount;
    gridApi.current.setGridOption("pinnedBottomRowData", [
      {
        DISBURSEMENT_DT: t("Total Disburse:-"),
        DISBURSEMENT_AMT: displayNumber(grandTotal),
      },
    ]);
  }, [otherData?.LIMIT_AMOUNT?.value]);

  const preparedRowData = useMemo(() => {
    const rows = gridData.length ? [...gridData] : [];

    const formattedWorkingDate = authState?.workingDate
      ? format(
          utilFunction.getParsedDate(authState?.workingDate),
          "dd/MMM/yyyy"
        )
      : "";

    const lastGridRow = gridData?.length ? gridData[gridData.length - 1] : null;
    const resolvedRateWef = lastGridRow?.RATE_WEF
      ? format(utilFunction.getParsedDate(lastGridRow?.RATE_WEF), "dd/MMM/yyyy")
      : formattedWorkingDate;

    // Keep RATE_WEF in the active row aligned with the last available grid row value.
    const normalizedRows = rows.map((row) =>
      row?.ACTIVE_VISIBLE === "Y" ? { ...row, RATE_WEF: resolvedRateWef } : row
    );

    const shouldAddRow =
      parseFloat(otherData?.LIMIT_AMOUNT?.value) <
      parseFloat(otherData?.SANCTIONED_AMT?.value);
    const apiReturnsNoRecords = gridData.length === 0;
    const isFirstDisbursement = shouldAddRow && apiReturnsNoRecords;
    if (
      !isGparam155Y &&
      shouldAddRow &&
      effectiveMode !== "view" &&
      !apiReturnsNoRecords
    ) {
      normalizedRows.push({
        DISBURSEMENT_DT: authState?.workingDate
          ? format(
              utilFunction.getParsedDate(authState?.workingDate),
              "dd/MMM/yyyy"
            )
          : "",
        INSTALLMENT_TYPE: otherData?.INSTALLMENT_TYPE?.value ?? "",
        RATE_WEF: resolvedRateWef,
        INS_START_DT: otherData?.INS_START_DT?.value
          ? format(
              utilFunction.getParsedDate(otherData?.INS_START_DT?.value),
              "dd/MMM/yyyy"
            )
          : "",
        COMPOUND_CALCULATION:
          normalizedRows?.length > 0
            ? normalizedRows[normalizedRows.length - 1]?.COMPOUND_CALCULATION ??
              ""
            : "",
        ACTIVE_VISIBLE: "Y",
        INT_RATE: otherData?.INT_RATE?.value ?? "",
      });
    } else if (isFirstDisbursement && effectiveMode !== "view") {
      normalizedRows.push({
        DISBURSEMENT_DT: otherData?.DISBURSEMENT_DT?.value
          ? format(
              utilFunction.getParsedDate(otherData.DISBURSEMENT_DT.value),
              "dd/MMM/yyyy"
            )
          : "",
        INSTALLMENT_TYPE: otherData?.INSTALLMENT_TYPE?.value ?? "",
        RATE_WEF: resolvedRateWef,
        INS_START_DT: otherData?.INS_START_DT?.value
          ? format(
              utilFunction.getParsedDate(otherData?.INS_START_DT?.value),
              "dd/MMM/yyyy"
            )
          : "",
        COMPOUND_CALCULATION:
          normalizedRows?.length > 0
            ? normalizedRows[normalizedRows.length - 1]?.COMPOUND_CALCULATION ??
              ""
            : "",
        ACTIVE_VISIBLE: "Y",
        REMARKS: "FIRST DISBURSEMENT",
        INST_NO: otherData?.INST_NO?.value ?? "",
        INT_RATE: otherData?.INT_RATE?.value ?? "",
      });
    }
    // Recalculate cumulative sum for all rows to ensure consistency
    return recalculateCumulativeSum(normalizedRows);
  }, []);

  useEffect(() => {
    if (!gridApi.current) return;

    setAgGridRowData(gridApi, preparedRowData);
    updatePinnedBottomRow();
  }, [preparedRowData, updatePinnedBottomRow]);

  const [disableButton, setdisableButton] = useState(false);

  const SubmitHandler = async () => {
    const result = validateGridAndGetData(gridApi);
    const isError = result?.isError ?? false;
    if (isError || disableButton) {
      return;
    } else {
      const data = result?.rowData ?? [];
      const UpdatedData = data?.map(({ ...item }) => {
        const sanitizedItem = Object.fromEntries(
          Object.entries(item).map(([key, value]) => [
            key,
            value === undefined ? "" : value,
          ])
        );
        return {
          DISBURSEMENT_AMT: sanitizedItem.DISBURSEMENT_AMT ?? "",
          DISBURSEMENT_DT: sanitizedItem.DISBURSEMENT_DT ?? "",
          INSTALLMENT_TYPE: sanitizedItem.INSTALLMENT_TYPE ?? "",
          INST_NO: sanitizedItem.INST_NO ?? "",
          INST_RS: sanitizedItem.INST_RS ?? "",
          INT_RATE: sanitizedItem.INT_RATE ?? "",
          INS_START_DT: sanitizedItem.INS_START_DT ?? "",
          LOAN_DUE_DT: otherData.INST_DUE_DT?.value
            ? format(
                utilFunction.getParsedDate(otherData.INST_DUE_DT.value),
                "dd/MMM/yyyy"
              )
            : "",
          REMARKS: sanitizedItem.REMARKS ?? "",
          ACTIVE: "Y",
          SR_CD: sanitizedItem.SR_CD ?? "",
          RATE_WEF: sanitizedItem.RATE_WEF ?? "",
          COMP_CD: authState?.companyID ?? "",
          ACCT_CD: AcctMSTState?.acctNumberctx ?? "",
          ACCT_TYPE: AcctMSTState?.accTypeValuectx ?? "",
          BRANCH_CD: AcctMSTState?.rowBranchCodectx
            ? AcctMSTState?.rowBranchCodectx
            : authState?.user?.branchCode ?? "",
          INST_TYPE: otherData?.TYPE_CD?.value ?? "",
        };
      });
      const oldDataRetrieve = AcctMSTState?.retrievebtnDataApiRes
        ?.NEXT_DISBURSEMENT_BUTTON_DTL
        ? AcctMSTState?.retrievebtnDataApiRes?.NEXT_DISBURSEMENT_BUTTON_DTL
        : btnData?.data ?? [];
      const OldData = oldDataRetrieve?.map(({ ...item }) => {
        return {
          DISBURSEMENT_AMT: item.DISBURSEMENT_AMT ?? "",
          DISBURSEMENT_DT: item.DISBURSEMENT_DT ?? "",
          INSTALLMENT_TYPE: item.INSTALLMENT_TYPE ?? "",
          INST_NO: item.INST_NO ?? "",
          INST_RS: item.INST_RS ?? "",
          INT_RATE: item.INT_RATE ?? "",
          INS_START_DT: item.INS_START_DT ?? "",
          LOAN_DUE_DT: item.LOAN_DUE_DT ?? "",
          REMARKS: item.REMARKS ?? "",
          ACTIVE: item.ACTIVE ?? "",
          SR_CD: item.SR_CD ?? "",
          RATE_WEF: item.RATE_WEF ?? "",
          COMP_CD: item.COMP_CD ?? "",
          ACCT_CD: item.ACCT_CD ?? "",
          ACCT_TYPE: item.ACCT_TYPE ?? "",
          BRANCH_CD: item.BRANCH_CD ?? "",
          INST_TYPE: item.INST_TYPE ?? "",
        };
      });
      const TemplateData = {
        ACCT_CD: AcctMSTState?.acctNumberctx,
        ACCT_TYPE: AcctMSTState?.accTypeValuectx,
        BRANCH_CD: AcctMSTState?.rowBranchCodectx
          ? AcctMSTState?.rowBranchCodectx
          : authState?.user?.branchCode ?? "",
        REQ_CD: AcctMSTState?.req_cd_ctx ?? "",
        COMP_CD: authState?.companyID ?? "",
      };
      let newData = UpdatedData ?? [];
      let oldData = OldData ?? [];
      let FinalReq = {};
      const transformed2 = utilFunction?.transformDetailDataForDML(
        oldData,
        newData,
        ["SR_CD"]
      );
      const finalData =
        Array.isArray(transformed2?.isNewRow) &&
        transformed2.isNewRow.length > 0
          ? {
              isNewRow: transformed2.isNewRow,
              isUpdatedRow: [],
              isDeleteRow: [],
            }
          : {};
      const checkForDataInRows = (rows) => {
        return rows?.some((row) => row && Object?.keys(row)?.length > 0);
      };
      if (
        checkForDataInRows(finalData?.isNewRow) ||
        checkForDataInRows(finalData?.isUpdatedRow) ||
        checkForDataInRows(finalData?.isDeleteRow)
      ) {
        const detailPayload = {
          ...finalData,
          ...TemplateData,
          IsNewRow: true,
        };
        FinalReq = {
          NEXT_DISBURSEMENT_BUTTON_DTL: detailPayload,

          ACCT_CD: TemplateData.ACCT_CD,
          ACCT_TYPE: TemplateData.ACCT_TYPE,
          BRANCH_CD: TemplateData.BRANCH_CD,
          REQ_CD: TemplateData.REQ_CD,
          COMP_CD: TemplateData.COMP_CD,

          IsNewRow: false,
          REQ_FLAG: AcctMSTState?.acctNumberctx ? "E" : "F",
          SAVE_FLAG: AcctMSTState?.acctNumberctx ? "E" : "F",
        };
        const MSG = await MessageBox({
          message: "AreYouSureToSaveTheData",
          messageTitle: "Confirmation",
          buttonNames: ["Yes", "No"],
          icon: "CONFIRM",
        });
        if (MSG === "Yes") {
          UpdBtnDataonSavectx(data, "NEXT_DISBURSEMENT_BUTTON_DTL");
          handleBtnDataonSavectx(FinalReq);
          CloseMessageBox();
          closeDialog();
          onAfterSaveComplete?.();
          // Calculate totals to pass back to parent (matching updatePinnedBottomRow logic)
          const limitAmount =
            parseFloat(
              AcctMSTState?.retrieveFormDataApiRes?.MAIN_DETAIL?.LIMIT_AMOUNT
            ) || 0;
          let totalDisbursementAmt = 0;

          // Since COMPOUND_CALCULATION is cumulative, we only need the last row's value
          const lastRowCompoundCalculation =
            data.length > 0
              ? parseFloat(data[data.length - 1]?.COMPOUND_CALCULATION) || 0
              : 0;

          // Only sum DISBURSEMENT_AMT where ACTIVE_VISIBLE === "Y" (same as updatePinnedBottomRow)
          data.forEach((row) => {
            if (row.ACTIVE_VISIBLE === "Y") {
              const disbAmt = parseFloat(row?.DISBURSEMENT_AMT) || 0;
              totalDisbursementAmt += disbAmt;
            }
          });

          const grandTotal = totalDisbursementAmt + limitAmount;

          // Call the callback to update parent component fields
          if (onSaveCallback) {
            onSaveCallback({
              totalLimitAmount: grandTotal,
              totalInstallmentAmount: lastRowCompoundCalculation,
            });
          }
        } else {
          CloseMessageBox();
        }
      } else {
        handleBtnDataonSavectx([]);
      }
    }
  };

  const agGridProps = {
    id: "nextDisbursementBtnGrid",
    columnDefs: nextDisbursementBtnMetadata.columns({
      authState,
      AcctMSTState,
      otherData,
      effectiveMode,
      setdisableButton,
    }),
    rowData: preparedRowData,
    onCellValueChanged: updatePinnedBottomRow,
    getRowStyle: (params: any) => {
      const griddata = params?.node?.data;
      if (griddata?.RESCHEDULED === "Y") {
        return {
          backgroundColor: "#28ee38",
        };
      }
      return undefined;
    },
  };
  const isLoading =
    !AcctMSTState?.isFreshEntryctx &&
    !AcctMSTState?.retrievebtnDataApiRes?.["NEXT_DISBURSEMENT_BUTTON_DTL"] &&
    btnData?.isLoading;

  const labelUpdate = useMemo(() => {
    const mainDetail = AcctMSTState?.retrieveFormDataApiRes_ORG["MAIN_DETAIL"];
    const formDetail = AcctMSTState?.formDatactx["MAIN_DETAIL"];
    const code = [
      mainDetail?.COMP_CD,
      mainDetail?.BRANCH_CD,
      mainDetail?.ACCT_TYPE,
      mainDetail?.ACCT_CD,
    ]
      ?.map((val) => val?.trim() || "")
      ?.join("");
    const name = formDetail?.ACCT_NM
      ? formDetail?.ACCT_NM
      : mainDetail?.ACCT_NM ?? "";
    return {
      ...nextDisbursementBtnMetadata,
      gridConfig: {
        ...nextDisbursementBtnMetadata.gridConfig,
        gridLabel: `Multiple Disbursement Detail Code: ${code} Name: ${name}`,
      },
    };
  }, [AcctMSTState?.retrieveFormDataApiRes_ORG, AcctMSTState?.formDatactx]);
  return (
    <Dialog
      open={openDilog}
      maxWidth="xl"
      PaperProps={{
        style: {
          width: "80%",
          overflow: "auto",
          padding: "10px",
        },
      }}
    >
      {isLoading ? (
        <LoaderPaperComponent />
      ) : (
        <AgGridTableWrapper
          agGridProps={agGridProps}
          gridConfig={labelUpdate.gridConfig}
          getGridApi={gridApi}
          gridContext={{
            authState,
            mode: effectiveMode,
            docCD,
          }}
          updatePinnedBottomRow={updatePinnedBottomRow}
          defaultView={effectiveMode}
          isNewButtonVisible={effectiveMode !== "view"}
          hideNewButton={false}
          handleCustomCellKeyDown={() => true}
          buttons={[
            {
              label: t("SaveClose"),
              onClick: () => {
                setTimeout(() => {
                  SubmitHandler();
                }, 200);
              },
              disabled: effectiveMode === "view" || disableButton,
            },
            {
              label: t("Close"),
              onClick: closeDialog,
            },
          ]}
        />
      )}
    </Dialog>
  );
};

export default NextDisbursementButton;
