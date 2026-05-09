import { displayNumber } from "components/agGridTable/utils/helper";
import { t } from "i18next";
import React, { useEffect } from "react";

const useGridTransactionSummary = ({ gridApi, dilogueOpen, formRef }) => {
  const updatePinnedBottomRow = async () => {
    if (!gridApi.current) return;

    let totalDebitAmount = 0;
    let rowData: any[] = [];
    let firstRowAmount = 0;
    const FormRefData = await formRef?.current?.getFieldData();

    gridApi.current.forEachNode((node, index) => {
      let typeCd = node.data.TYPE_CD?.value || node.data.TYPE_CD;
      let disbAmt = node.data?.DISB_AMT?.value || node.data?.DISB_AMT;
      let gst = node.data?.GST?.value || node.data?.GST;

      const amount = parseFloat(disbAmt ?? 0) + parseFloat(gst ?? 0);

      rowData.push(node?.data);

      // Save first row amount separately
      if (index === 0) {
        firstRowAmount = amount;
        return; // skip first row from debit sum
      }

      // Only sum debit amounts (excluding typeCd "3")
      if (typeCd?.trim() !== "3") {
        totalDebitAmount += amount;
      }
    });

    // Net debit (excluding first row)
    const totalFinalAmount = totalDebitAmount;
    const totalNetDebitAmount =
      parseFloat(FormRefData?.NEW_AMT ?? 0) - totalDebitAmount;

    gridApi.current.setGridOption("pinnedBottomRowData", [
      {
        TYPE_CD: `${t("TotalRows")}: ${rowData?.length}`,
        DISB_AMT: `${t("Debit")}: ${displayNumber(totalDebitAmount)}`,
        REMARKS: `${t("NetDisbursement")}: ${displayNumber(
          totalNetDebitAmount
        )}`,
        OPP_ACCT_TYPE: `${t("NetDebit")}: ${displayNumber(totalFinalAmount)}`,
      },
    ]);
  };

  useEffect(() => {
    if (gridApi && dilogueOpen) {
      updatePinnedBottomRow();
    }
  }, [gridApi, dilogueOpen]);

  return { updatePinnedBottomRow };
};

export default useGridTransactionSummary;
