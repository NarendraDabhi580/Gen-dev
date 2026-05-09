import React, { useEffect } from "react";
import { ctsOutwardEditableTableMetaData } from "../allMetaData/ctsOutwardEditableTableMetaData";
import { inwardReturnEditableTableMetaData } from "../allMetaData/inwardReturnEditableTableMetaData";
import {
  displayNumber,
  validateGridAndGetData,
} from "components/agGridTable/utils/helper";

const useCtsOutwardTable = ({
  gridApi,
  formState,
  authState,
  setOpenAddBankForm,
  setBankData,
  defaultView,
  data,
  getOutwardClearingData,
  setCurrentRowIndex,
  zoneTranType,
  chequeDetailData,
  currencyRef,
}) => {
  let apiData = getOutwardClearingData?.data || getOutwardClearingData;

  const updatePinnedBottomRow = async () => {
    if (!gridApi) return;
    const formdata = await formState.current?.getFieldData();

    const finalSlipAmount = formdata?.AMOUNT
      ? formdata?.AMOUNT
      : getOutwardClearingData?.[0]?.AMOUNT;
    let totalAmount = 0;
    let totalSlipAmount = parseFloat(finalSlipAmount ?? 0);

    gridApi.current.forEachNode((node) => {
      totalAmount += parseFloat(node.data?.AMOUNT ?? 0);
    });

    const totalPendingAmount = totalSlipAmount - totalAmount;

    gridApi.current.setGridOption("pinnedBottomRowData", [
      {
        CHEQUE_NO: "Total",
        AMOUNT: displayNumber(
          totalAmount,
          defaultView === "new"
            ? currencyRef?.current
            : apiData?.[0]?.CURRENCY_CD
        ),
        CHEQUE_DATE: displayNumber(
          totalPendingAmount,
          defaultView === "new"
            ? currencyRef?.current
            : apiData?.[0]?.CURRENCY_CD
        ),
      },
    ]);
  };

  const agGridProps = {
    id: "lien-entry-table",
    columnDefs:
      zoneTranType === "S"
        ? ctsOutwardEditableTableMetaData.columns(
            formState,
            authState,
            setOpenAddBankForm,
            setBankData,
            setCurrentRowIndex,
            defaultView,
            data
          )
        : inwardReturnEditableTableMetaData.columns(
            formState,
            authState,
            setOpenAddBankForm,
            setBankData,
            setCurrentRowIndex,
            defaultView
          ),
    rowData:
      (defaultView === "new"
        ? data?.map((item) => ({
            ...item,
            TRAN_DT: data?.[0]?.TRAN_DATE ?? "",
            RANGE_DT: data?.[0]?.RANGE_FROM_DT ?? "",
            CHQ_MICR_VISIBLE: data?.[0]?.CHQ_MICR_VISIBLE ?? "",
            PAYEE_AC_MANDATORY: data?.[0]?.PAYEE_AC_MANDATORY ?? "",
            CHQ_MICR_CD: 10,
          }))
        : apiData?.map((item) => ({
            ...item,
            AMOUNT: item?.AMOUNT_D2,
            DISPLAY_BANK_CD: `${item?.BANK_CD} ${item?.BANK_NM}`,
          }))) || "",
    // pinnedBottomRowData: [],
    onCellValueChanged: updatePinnedBottomRow,
  };

  const handleAddNewRow = () => {
    const result = validateGridAndGetData(gridApi);
    if (!result?.isError) {
      const lastRowData = result?.rowData?.[result?.rowData?.length - 1];
      gridApi.current.applyTransaction({
        add: data?.map((item) => ({
          ...item,
          TRAN_DT: data?.[0]?.TRAN_DATE ?? "",
          RANGE_DT: data?.[0]?.RANGE_FROM_DT ?? "",
          CHQ_MICR_VISIBLE: data?.[0]?.CHQ_MICR_VISIBLE ?? "",
          PAYEE_AC_MANDATORY: data?.[0]?.PAYEE_AC_MANDATORY ?? "",
          CHQ_MICR_CD: 10,
          ECS_USER_NO: chequeDetailData?.chequeDetails[0]?.ECS_USER_NO,
          CURRENCY_CD: currencyRef?.current ?? "",
          //TODO:  Commented out for now because the first row auto-sets the bank code in the second row (as requested by Kukarwada Bank)
          // ...(data?.[0]?.ENABLE_BANK_DROPDOWN === "Y" && {
          //   BANK_CD: lastRowData?.BANK_CD ?? "",
          //   DISPLAY_BANK_CD: lastRowData?.DISPLAY_BANK_CD ?? "",
          //   BANK_CD_OPT: lastRowData?.BANK_CD_OPT ?? "",
          //   BANK_NM: lastRowData?.BANK_NM ?? "",
          // }),
        })),
      });
    }
  };
  useEffect(() => {
    if (gridApi.current && formState.current) {
      updatePinnedBottomRow();
    }
  }, [gridApi, formState, currencyRef?.current]);

  return {
    updatePinnedBottomRow,
    agGridProps,
    handleAddNewRow,
  };
};

export default useCtsOutwardTable;
