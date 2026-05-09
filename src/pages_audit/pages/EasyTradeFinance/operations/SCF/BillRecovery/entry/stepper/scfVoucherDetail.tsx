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
import { SCFRecoveryContext } from "../../context/SCFBillRecovery";
import { scfVoucherDtlMetadata } from "../metadata/metadataGrid";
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
  (
    { defaultView, formRef, gridData, initialVal, docSubType, functionID },
    ref
  ) => {
    const gridApiRef = React.useRef<any>(null);
    const { authState } = useContext(AuthContext);
    const stepData = React.useRef<any>(initialVal);
    const { getEntries } = useContext<any>(ClearCacheContext);
    const { state: rows } = useLocation();
    const [rowData, setRowData] = useState<any[]>(initialVal || []);
    const {
      recoveryState,
      setActiveStep,
      dispatchCommon,
      tabRefs,
      setisVoucherDtl,
    } = useContext(SCFRecoveryContext);

    const { MessageBox } = usePopupContext();
    const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
      any,
      any
    >(
      ["getTFChargeCal"],
      () =>
        API.getTFChargeCal({
          A_COMP_CD: authState?.companyID,
          A_BRANCH_CD: authState?.user?.branchCode,
          A_BRANCH_BASE: authState?.user?.baseBranchCode,
          A_CUST_ID: rows?.CUSTOMER_ID,
          A_FUNC_ID: functionID,
          A_AMOUNT: recoveryState.billAmt,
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
      async () => {
        return await API.getScfDispTransData({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          TRAN_CD: rows?.TRAN_CD ?? "",
          SR_CD: rows?.SR_CD ?? "",
        });
      },
      {
        enabled: Boolean(defaultView === "view"),
      }
    );

    useEffect(() => {
      if (
        defaultView === "view" &&
        Array.isArray(viewVoucherDtl) &&
        viewVoucherDtl.length > 0
      ) {
        const updatedData = viewVoucherDtl.map((item) => {
          if (String(item.CHARGE_TYPE).trim() === "6") {
            return {
              ...item,
              CR_ACCT_CD: item.DR_ACCT_CD || "",
              CR_ACCT_NM: item.DR_ACCT_NM || "",
              CR_ACCT_TYPE: item.DR_ACCT_TYPE || "",
              CR_BRANCH_CD: item.DR_BRANCH_CD || "",
            };
          }
          return item;
        });

        setRowData(updatedData);
        setAgGridRowData(gridApiRef, updatedData);
      }
    }, [defaultView, viewVoucherDtl]);
    const {
      data: serviceTaxData,
      isLoading: loading,
      refetch: refetchValue,
    } = useQuery<any, any>(
      ["getScfRecoveryTrn"],
      async () => {
        return await API.getScfRecoveryTrn({
          A_COMP_CD: authState?.companyID ?? "",
          A_BRANCH_CD: rows?.BRANCH_CD ?? "",
          A_ACCT_TYPE: rows?.ACCT_TYPE ?? "",
          A_ACCT_CD: rows?.ACCT_CD ?? "",
          A_TRAN_DT:
            format(new Date(authState?.workingDate), "dd/MMM/yyyy") ?? "",
          A_ENT_BRANCH_CD: rows?.BRANCH_CD ?? "",
          A_DOC_TYPE: docSubType,
          A_FUNC_TYPE: functionID,
          A_RECOVERY_AMT: Number(recoveryState.billAmt) ?? 0,
          A_INTEREST_AMT: Number(recoveryState.intAmt) ?? 0,
          A_PENAL_INT_AMT: Number(recoveryState.penalAmt) ?? 0,
          A_REFUND_INT_AMT: Number(recoveryState.refundAmt) ?? 0,
          A_MARGIN_AMT: Number(recoveryState.marginAmt) ?? 0,
          A_RECOVERY_TYPE: "",
          A_INTEREST_TYPE: "",
        });
      },
      {
        enabled: Boolean(defaultView === "new"),
      }
    );

    useEffect(() => {
      if (serviceTaxData && Array.isArray(serviceTaxData)) {
        setisVoucherDtl(false);
        const serviceTaxDatarow = Array.isArray(serviceTaxData)
          ? serviceTaxData.map((item) => ({ ...item, GST_AC: false }))
          : [];

        let merged = [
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
    }, [serviceTaxData]);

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
        const finalAmount = type6Count - specialSum;

        gridApi.current.setGridOption("pinnedBottomRowData", [
          {
            // CR_ACCT_TYPE: `${t("Total Remittance")} : ${displayNumber(
            //   type6Count
            // )}`,
            AMOUNT: `${t("Cr./Dr. Diff.")} : ${displayNumber(
              FinalCreditDebitDiff
            )}`,
            //CR_ACCT_CD: `${t("Total Charges")} : ${displayNumber(specialSum)}`,
            //AMOUNT: `${t("Total Amount")} : ${displayNumber(finalAmount)}`,
          },
        ]);

        return {
          remittanceTotal,
          type6Count,
          specialSum,
          finalAmount,
          gstCount,
          FinalCreditDebitDiff,
        };
      };

      return { updatePinnedBottomRow };
    };

    useEffect(() => {
      return () => {
        let entries = getEntries() as any[];
        if (Array.isArray(entries) && entries.length > 0) {
          entries.forEach((one) => {
            queryClient.removeQueries();
          });
        }
        queryClient.removeQueries(["getTFChargeCal"]);
        queryClient.removeQueries(["getScfRecoveryTrn"]);
        queryClient.removeQueries(["getScfDispTransData"]);
      };
    }, [getEntries]);

    const handletransactionKeyDown = async (params, lastColumn) => {
      const {
        event,
        column: { colDef },
        api,
        node,
        value,
        context,
      } = params;
      const gridData1: any = gridData?.[0];
      // if (
      //   colDef.field === "DISB_AMT" &&
      //   gridData1?.DISB_AMT &&
      //   value > gridData1?.DISB_AMT
      // ) {
      //   node.setDataValue("errors", [
      //     ...(node.data.errors || []),
      //     "Transaction amount can not be greater than New disbursement amount",
      //   ]);
      //   const buttons = context?.MessageBox({
      //     message:
      //       "Transaction amount can not be greater than New disbursement amount",
      //     messageTitle: t("ValidationFailed"),
      //     icon: "ERROR",
      //   });
      //   node.setDataValue("DISB_AMT", "");
      //   if (buttons === "Ok") {
      //     params?.node.setData({
      //       ...params.node.data,
      //       [params?.colDef?.field]: "",
      //     });
      //     params.api.setFocusedCell(node.rowIndex, [params?.colDef?.field]);
      //     await params.api.startEditingCell({
      //       rowIndex: node.rowIndex,
      //       colKey: [params?.colDef?.field],
      //     });
      //     return;
      //   }
      //   return;
      // }
      return;
    };

    const { updatePinnedBottomRow } = useGridBottom({ gridApi: gridApiRef });
    const handleValidation = async () => {
      const result = validateGridAndGetData(gridApiRef);
      const isError = result?.isError ?? false;

      if (isError) return { isError: true };
      const pinnedRowData = updatePinnedBottomRow();

      const finalCreditDebitDiff = pinnedRowData.FinalCreditDebitDiff || 0;
      if (finalCreditDebitDiff !== 0) {
        MessageBox({
          message: `CRDRNotTally${Number(finalCreditDebitDiff)}`,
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

    // Ensure only the AMOUNT field is dynamically set to read-only based on AMT_EDITABLE
    const updatedColumnDefs = scfVoucherDtlMetadata
      ?.columns({
        authState,
        formRef,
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
      id: `recoveryTransactionGrid`,
      columnDefs: updatedColumnDefs,
    };

    useEffect(() => {
      if (rowData?.length > 0 && gridApiRef.current) {
        setAgGridRowData(gridApiRef, rowData);
      }
    }, [rowData, gridApiRef.current]);

    const handleRetrieve = async () => {
      setRowData([]);

      // const { data: newData } = await refetch();
      const { data: newServiceTaxData } = await refetchValue();

      const serviceTaxDatarow = Array.isArray(newServiceTaxData)
        ? newServiceTaxData.map((item) => ({
            ...item,
            DISP_CHARGE_TYPE: item?.CHARGE_TYPE === "S" ? "GST" : "",
          }))
        : [];

      let merged = [...serviceTaxDatarow];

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
          defaultView={defaultView}
          newButtonLabel="Add Row"
          updatePinnedBottomRow={updatePinnedBottomRow}
          handleCustomCellKeyDown={handletransactionKeyDown}
          loading={false}
          height={"calc(100vh - 65vh)"}
          handleAddNewRow={handleAddNewRow}
          isNewButtonVisible={defaultView === "new"}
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
