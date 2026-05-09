import React, {
  forwardRef,
  Fragment,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { t } from "i18next";
import { AuthContext } from "pages_audit/auth";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import {
  setAgGridRowData,
  validateGridAndGetData,
} from "components/agGridTable/utils/helper";
import { PurchaseContext } from "../context/PurchaseForm";
import { scfVoucherDtlMetadata } from "./metaData/metaDataGrid";
import {
  ClearCacheContext,
  displayNumber,
  getGridRowData,
  queryClient,
  usePopupContext,
} from "@acuteinfo/common-base";
import { useQuery } from "react-query";
import * as API from "../api";
import { useLocation } from "react-router-dom";
import { format } from "date-fns";

const ScfVoucherDtl = forwardRef<any, any>(
  ({ defaultView, formRef, gridData, initialVal, currentStepInfo }, ref) => {
    const gridApiRef = React.useRef<any>(null);
    const { authState } = useContext(AuthContext);
    const stepData = React.useRef<any>(initialVal);
    const { state: rows } = useLocation();
    const [rowData, setRowData] = useState<any[]>(initialVal || []);
    const { tabRefs, userState } = useContext(PurchaseContext);
    const { MessageBox } = usePopupContext();

    const { data, refetch } = useQuery<any, any>(
      ["getTFChargeCal"],
      () =>
        API.getTFChargeCal({
          A_COMP_CD: authState?.companyID,
          A_BRANCH_CD: authState?.user?.branchCode,
          A_BRANCH_BASE: authState?.user?.baseBranchCode,
          A_CUST_ID: rows?.CUSTOMER_ID,
          A_FUNC_ID: rows?.function_id,
          A_AMOUNT: gridData?.ScfDiscountDtl?.DISB_AMOUNT,
          A_DOC_TRAN_CD: rows?.TRAN_CD,
          A_TODATE: authState?.workingDate,
          A_ROUND: "Y",
          A_SPECIAL: "G",
          A_CHARGE_CD: "0",
          A_TAX_TYPE: "S",
        }),
      {
        onSuccess: (data) => {
          setRowData((old) => ({ ...old, data }));
        },
      }
    );

    const { data: viewVoucherDtl } = useQuery<any, any>(
      ["getScfDispTransData"],
      () =>
        API.getScfDispTransData({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          TRAN_CD: rows?.TRAN_CD ?? "",
          SR_CD: rows?.SR_CD ?? "",
        })
    );

    useEffect(() => {
      if (defaultView === "view" && Array.isArray(viewVoucherDtl)) {
        const updatedData = viewVoucherDtl.map((item) => ({
          ...item,
          ...(item.CHARGE_TYPE?.trim() === "6"
            ? {
                CR_ACCT_CD: item.DR_ACCT_CD || "",
                CR_ACCT_NM: item.DR_ACCT_NM || "",
                CR_ACCT_TYPE: item.DR_ACCT_TYPE || "",
                CR_BRANCH_CD: item.DR_BRANCH_CD || "",
              }
            : {}),
          ...(item.CHARGE_TYPE?.trim() === "S"
            ? { DISP_CHARGE_TYPE: "GST" }
            : {}),
          // CURRENCY_CD: "INR",
        }));

        setRowData(updatedData);
        setAgGridRowData(gridApiRef, updatedData);
      }
    }, [defaultView, viewVoucherDtl]);

    const {
      data: serviceTaxData,
      isLoading: loading,
      refetch: refetchValue,
    } = useQuery<any, any>(["getScfDispCfCharges"], () =>
      API.getScfDispCfCharges({
        A_COMP_CD: authState?.companyID ?? "",
        A_BRANCH_CD: authState?.user?.branchCode ?? "",
        A_ACCT_TYPE: rows?.ACCT_TYPE ?? "",
        A_ACCT_CD: rows?.ACCT_CD ?? "",
        A_TRAN_DT: format(new Date(rows?.TRAN_DT), "dd/MMM/yyyy") ?? "",
        A_ENT_BRANCH_CD: rows?.BRANCH_CD ?? "",
        A_DISB_AMT: String(userState.discountAmt ?? ""),
        A_DOC_TYPE: rows?.docType ?? "",
        A_FUNC_TYPE: rows?.function_id ?? "",
        A_PROCESSING_RATE: gridData?.ScfDiscountDtl?.PF_AMT ?? "",
        A_PF_AMT: gridData?.ScfDiscountDtl?.PF_AMT ?? "",
        A_DOCUMENT_CHRG: gridData?.ScfDiscountDtl?.DOC_CHARGES ?? "",
        A_CHARGES_AMT: gridData?.ScfDiscountDtl?.CHARGES ?? "",
        A_SARSAI_CHARGES: gridData?.ScfDiscountDtl?.CERSAI_CHRG ?? "",
        A_VISIT_CHRG: gridData?.ScfDiscountDtl?.VISIT_CHARGE ?? "",
        A_ANNUAL_CHRG: gridData?.ScfDiscountDtl?.ANNUAL_CHARGES ?? "",
        A_SD_AMOUNT: gridData?.ScfDiscountDtl?.SECURITY_DEPOSIT ?? "",
        A_INTEREST_AMT: gridData?.ScfDiscountDtl?.INTEREST_AMT ?? "",
        A_ADV_INTEREST_AMT: gridData?.ScfDiscountDtl?.ADV_INTREST_AMT ?? "",
        A_ADV_SD_AMT: gridData?.ScfDiscountDtl?.ADV_SECURITY_DEPOSIT ?? "",
        A_ADV_DOCUMENT_CHRG: gridData?.ScfDiscountDtl?.ADV_DOC_CHARGES ?? "",
        A_ADV_PROCESSING_FEE: gridData?.ScfDiscountDtl?.ADV_PF_AMOUNT ?? "",
        A_ADV_SARSAI_CHARGES: gridData?.ScfDiscountDtl?.ADV_CERSAI_CHRG ?? "",
        A_ADV_VISIT_CHRG: gridData?.ScfDiscountDtl?.ADV_VISIT_CHARGE ?? "",
        A_ADV_CHARGES_AMT: gridData?.ScfDiscountDtl?.ADV_CHARGES ?? "",
        A_ADV_ANNUAL_CHRG: gridData?.ScfDiscountDtl?.ADV_ANNUAL_CHARGES ?? "",
        A_INTEREST_TYPE: gridData?.ScfDiscountDtl?.INT_TYPE ?? "",
      })
    );

    useEffect(() => {
      if (data && Array.isArray(data)) {
        const serviceTaxDatarow = Array.isArray(serviceTaxData)
          ? serviceTaxData.map((item) => ({ ...item, GST_AC: false }))
          : [];

        let merged = [
          ...data,
          ...serviceTaxDatarow?.map((item) => ({
            ...item,
            DISP_CHARGE_TYPE: item?.CHARGE_TYPE === "S" ? "GST" : "",
          })),
        ];

        const finalData = merged.map((item) => {
          let updatedItem = { ...item, CURRENCY_CD: "INR" };

          if (String(item.CHARGE_TYPE).trim() === "6") {
            updatedItem = {
              ...updatedItem,
              CR_ACCT_CD: item.DR_ACCT_CD,
              CR_ACCT_NM: item.DR_ACCT_NM,
              CR_ACCT_TYPE: item.DR_ACCT_TYPE,
              CR_BRANCH_CD: item.DR_BRANCH_CD,
            };
          }

          return updatedItem;
        });

        setRowData(finalData);
      }
    }, [data, serviceTaxData]);

    useEffect(() => {
      return () => {
        queryClient.removeQueries(["getTFChargeCal"]);
        queryClient.removeQueries(["getScfDispCfCharges"]);
        queryClient.removeQueries(["getScfDispTransData"]);
      };
    }, []);

    const useGridBottom = ({ gridApi }) => {
      const updatePinnedBottomRow = () => {
        if (!gridApi?.current)
          return { CR_ACCT_TYPE: 0, CR_ACCT_CD: 0, AMOUNT: 0 };

        let remittanceTotal = 0;
        let chargeTotal = 0;
        let type6Count = 0;
        let specialSum = 0;
        let gstCount = 0;

        gridApi.current.forEachNode((node) => {
          const typeCd = (
            node.data?.CHARGE_TYPE?.value ||
            node.data?.CHARGE_TYPE ||
            ""
          ).trim();
          const disbAmt = parseFloat(
            node.data?.AMOUNT?.value || node.data?.AMOUNT || 0
          );
          const amtType = (
            node.data?.AMT_TYPE?.value ||
            node.data?.AMT_TYPE ||
            ""
          ).trim();

          if (!isNaN(disbAmt) && disbAmt !== 0) {
            if (typeCd !== "S" && typeCd !== "3") remittanceTotal += disbAmt;
            if (typeCd === "6") type6Count += disbAmt;
            if (typeCd === "S") gstCount += disbAmt;
            if (typeCd === "S") specialSum += disbAmt;
            if (
              typeCd === "3" &&
              ["20", "22", "23", "24", "25"].includes(amtType)
            )
              specialSum += disbAmt;
            if (typeCd === "3" && amtType !== "1") chargeTotal += disbAmt;
          }
        });

        const CreditDebitDiff = chargeTotal - type6Count;
        const FinalCreditDebitDiff = CreditDebitDiff + gstCount;
        // Round for display to 2 decimals to avoid tiny floating point residues
        const FinalCreditDebitDiffRounded = Number(
          (
            Math.round((FinalCreditDebitDiff + Number.EPSILON) * 100) / 100
          ).toFixed(2)
        );
        const finalAmount = type6Count - specialSum;

        gridApi.current.setGridOption("pinnedBottomRowData", [
          {
            CR_ACCT_NM: `${t("Cr./Dr. Diff.")} : ${displayNumber(
              FinalCreditDebitDiffRounded
            )}`,
          },
        ]);

        return {
          remittanceTotal,
          type6Count,
          specialSum,
          finalAmount,
          gstCount,
          FinalCreditDebitDiff,
          FinalCreditDebitDiffRounded,
        };
      };

      return { updatePinnedBottomRow };
    };

    const handletransactionKeyDown = async (params, lastColumn) => {
      const {
        event,
        column: { colDef },
        api,
        node,
        value,
        context,
      } = params;

      if (
        colDef.field === "AMOUNT" &&
        (node.data?.AMT_TYPE === "16" ||
          node.data?.AMT_TYPE === "18" ||
          node.data?.AMT_TYPE === "1") &&
        Number(value) > userState.discountAmt
      ) {
        node.setDataValue("errors", [
          ...(node.data.errors || []),
          "Transaction amount can not be greater than disbursed amount " +
            userState.discountAmt,
        ]);
        const buttons = context?.MessageBox({
          message:
            "Transaction amount can not be greater than disbursed amount " +
            userState.discountAmt,
          messageTitle: t("ValidationFailed"),
          icon: "ERROR",
        });
        node.setDataValue("AMOUNT", "");
        if (buttons === "Ok") {
          params?.node.setData({
            ...params.node.data,
            [params?.colDef?.field]: "",
          });
          params.api.setFocusedCell(node.rowIndex, [params?.colDef?.field]);
          await params.api.startEditingCell({
            rowIndex: node.rowIndex,
            colKey: [params?.colDef?.field],
          });
          return;
        }
        return;
      }
      return;
    };

    const handleValidation = async () => {
      const result = validateGridAndGetData(gridApiRef);
      const isError = result?.isError ?? false;

      if (isError) return { isError: true };
      const pinnedRowData = updatePinnedBottomRow();

      // Prefer the rounded value for validation (avoids tiny floating-point residues)
      const finalCreditDebitDiff =
        pinnedRowData.FinalCreditDebitDiffRounded ??
        pinnedRowData.FinalCreditDebitDiff ??
        0;

      // Use a small tolerance when checking equality to zero. Values below 0.005
      // will be treated as zero (currency has 2 decimal precision).
      if (Math.abs(finalCreditDebitDiff) > 0.005) {
        MessageBox({
          message: t("CRDRNotTally") + displayNumber(finalCreditDebitDiff),
          messageTitle: "ValidationFailed",
          icon: "ERROR",
          buttonNames: ["Ok"],
        });
        tabRefs.current = false;
        return true;
      }
      return false;
    };
    // Add validation to ensure FinalCreditDebitDiff is zero during save
    const handleSave = async () => {
      const gridData = getGridRowData(gridApiRef);
      if (gridData.length === 0 && currentStepInfo?.MANDATORY === "Y") {
        MessageBox({
          message: t("AtleastOneVoucherRequired"),
          messageTitle: "ValidationFailed",
          icon: "ERROR",
          buttonNames: ["Ok"],
        });
        tabRefs.current = false;
        return;
      }
      stepData.current = { ...stepData.current, field: gridData };
      if (await handleValidation()) {
        tabRefs.current = false;
        return;
      }
      tabRefs.current = true;
    };

    useImperativeHandle(ref, () => ({
      getFieldData: () => {
        return stepData.current?.field || [];
      },
      handleSubmit: (e) => handleSave(),
      isError: () => handleValidation(),
    }));

    const { updatePinnedBottomRow } = useGridBottom({ gridApi: gridApiRef });

    // Ensure only the AMOUNT field is dynamically set to read-only based on AMT_EDITABLE
    const updatedColumnDefs = scfVoucherDtlMetadata
      ?.columns({
        authState,
        formRef,
        currentStepInfo,
      })
      .map((col) => {
        if (col.accessor === "AMOUNT") {
          return {
            ...col,
            editable: (params) => {
              const rowNode = params.node?.data;
              return rowNode?.AMT_EDITABLE !== "N"; // Make AMOUNT field read-only if AMT_EDITABLE is 'N'
            },
          };
        }
        return col;
      });

    const agGridProps = {
      id: `transactionGrid` + gridData,
      columnDefs: updatedColumnDefs,
    };

    useEffect(() => {
      if (rowData?.length > 0 && gridApiRef.current) {
        setAgGridRowData(gridApiRef, rowData);
      }
    }, [rowData, gridApiRef.current]);

    const handleRetrieve = async () => {
      setRowData([]);

      const { data: newData } = await refetch();
      const { data: newServiceTaxData } = await refetchValue();

      const serviceTaxDatarow = Array.isArray(newServiceTaxData)
        ? newServiceTaxData.map((item) => ({
            ...item,
            DISP_CHARGE_TYPE: item?.CHARGE_TYPE === "S" ? "GST" : "",
          }))
        : [];

      let merged = [...(newData ?? []), ...serviceTaxDatarow];

      const finalData = merged.map((item) => {
        let updatedItem = { ...item, CURRENCY_CD: "INR" };

        if (String(item.CHARGE_TYPE).trim() === "6") {
          updatedItem = {
            ...updatedItem,
            CR_ACCT_CD: item.DR_ACCT_CD,
            CR_ACCT_NM: item.DR_ACCT_NM,
            CR_ACCT_TYPE: item.DR_ACCT_TYPE,
            CR_BRANCH_CD: item.DR_BRANCH_CD,
          };
        }

        return updatedItem;
      });

      setRowData(finalData);
    };

    const handleAddNewRow = () => {
      gridApiRef.current?.applyTransaction?.({
        add: [
          {
            GST_AC: false,
            CURRENCY_CD: "INR",
          },
        ],
      });
    };

    return (
      <Fragment>
        <AgGridTableWrapper
          agGridProps={agGridProps}
          gridConfig={scfVoucherDtlMetadata?.GridMetaDataType}
          getGridApi={gridApiRef}
          autoSelectFirst={true}
          defaultView={defaultView}
          // defaultView={"new"}
          isNewButtonVisible={defaultView !== "view"}
          newButtonLabel="Add Row"
          updatePinnedBottomRow={updatePinnedBottomRow}
          handleCustomCellKeyDown={handletransactionKeyDown}
          loading={false}
          height={"calc(100vh - 65vh)"}
          handleAddNewRow={handleAddNewRow}
          hideNewButton={true}
          buttons={
            defaultView !== "view"
              ? [
                  {
                    label: "Refresh",
                    onClick: () => handleRetrieve(),
                  },
                ]
              : []
          }
          gridContext={{
            authState,
            AMOUNT: gridData?.ScfDiscountDtl?.DISB_AMOUNT,
            gridApiRef: gridApiRef,
            data: gridData,
            rowData: rows,
          }}
        />
      </Fragment>
    );
  }
);

export default ScfVoucherDtl;
