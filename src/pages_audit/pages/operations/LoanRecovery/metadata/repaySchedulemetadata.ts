import { components, GridMetaDataType } from "@acuteinfo/common-base";

export const RepayScheduleGridMetaData: GridMetaDataType = {
  gridConfig: {
    dense: true,
    gridLabel: " ",
    rowIdColumn: "SR_CD",
    defaultColumnConfig: {
      width: 350,
      minWidth: 300,
      //maxWidth: 400,
    },
    allowColumnReordering: true,
    disableSorting: false,
    hideHeader: false,
    disableGroupBy: true,
    defaultPageSize: 200,
    containerHeight: {
      min: "75vh",
      max: "75vh",
    },
    isCusrsorFocused: true,
    allowRowSelection: false,
    hideFooter: true,
    hideActionBar: true,
  },
  columns: [
    {
      accessor: "SR_CD",
      columnName: "SrNo",
      sequence: 1,
      alignment: "left",
      componentType: "default",
      width: 50,
      minWidth: 40,
      maxWidth: 100,
    },
    // {
    //   accessor: "DISBURSEMENT_DT",
    //   columnName: "DisbursementDate",
    //   sequence: 3,
    //   alignment: "center",
    //   componentType: "date",
    //   dateFormat: "dd/MM/yyyy",
    //   width: 170,
    //   minWidth: 150,
    //   maxWidth: 200,
    // },
    // {
    //   accessor: "DISBURSEMENT_AMT",
    //   columnName: "DisbursementAmount",
    //   sequence: 4,
    //   alignment: "right",
    //   componentType: "currency",
    //   currencyRefColumn: "CURRENCY_CD",
    //   width: 190,
    //   minWidth: 100,
    //   maxWidth: 200,
    //   isTotalWithCurrency: true,
    //   totalDecimalCount: 2,
    // },
    // {
    //   accessor: "INT_RATE",
    //   columnName: "InterestRate",
    //   sequence: 6,
    //   alignment: "right",
    //   componentType: "default",
    //   width: 130,
    //   minWidth: 100,
    //   maxWidth: 150,
    // },
    {
      accessor: "INS_START_DT",
      columnName: "EMIDate",
      sequence: 2,
      alignment: "center",
      componentType: "date",
      dateFormat: "dd/MM/yyyy",
      width: 100,
      minWidth: 100,
      maxWidth: 200,
    },
    {
      accessor: "INST_RS",
      columnName: "EMIAmount",
      sequence: 3,
      alignment: "right",
      componentType: "currency",
      currencyRefColumn: "CURRENCY_CD",
      width: 190,
      minWidth: 100,
      maxWidth: 200,
      isTotalWithCurrency: true,
      totalDecimalCount: 2,
    },
    // {
    //   accessor: "FROM_DT",
    //   columnName: "FromDate",
    //   sequence: 10,
    //   alignment: "center",
    //   componentType: "date",
    //   dateFormat: "dd/MM/yyyy",
    //   width: 170,
    //   minWidth: 150,
    //   maxWidth: 200,
    // },
    // {
    //   accessor: "TO_DT",
    //   columnName: "ToDate",
    //   sequence: 11,
    //   alignment: "center",
    //   componentType: "date",
    //   dateFormat: "dd/MM/yyyy",
    //   width: 170,
    //   minWidth: 150,
    //   maxWidth: 200,
    // },
    {
      accessor: "PRIN_DEMAND_AMT",
      columnName: "PrincipalAmount",
      sequence: 5,
      alignment: "right",
      componentType: "currency",
      currencyRefColumn: "CURRENCY_CD",
      width: 190,
      minWidth: 100,
      maxWidth: 200,
      isTotalWithCurrency: true,
      setFooterValue(total, rows) {
        const filteredRows = rows?.filter(
          ({ original }) => original.PRIN_DEMAND_AMT
        );
        const sum =
          filteredRows?.reduce((acc, { original }) => {
            // Split the CHQ_AMT_LIST by commas, convert each to a number, and sum them
            const chqAmtListSum = original.PRIN_DEMAND_AMT.split(",")
              .map(Number) // Convert to numbers
              .reduce((a, b) => a + b, 0); // Sum the numbers in this row
            return acc + chqAmtListSum; // Add to the accumulator
          }, 0) ?? 0;
        const formattedSum = sum.toFixed(2);

        return [formattedSum];
      },
    },
    {
      accessor: "INT_DEMAND_AMT",
      columnName: "Interest",
      sequence: 6,
      alignment: "right",
      componentType: "currency",
      currencyRefColumn: "CURRENCY_CD",
      width: 190,
      minWidth: 100,
      maxWidth: 200,
      isTotalWithCurrency: true,
      setFooterValue(total, rows) {
        const filteredRows = rows?.filter(
          ({ original }) => original.INT_DEMAND_AMT
        );
        const sum =
          filteredRows?.reduce((acc, { original }) => {
            // Split the CHQ_AMT_LIST by commas, convert each to a number, and sum them
            const chqAmtListSum = original.INT_DEMAND_AMT.split(",")
              .map(Number) // Convert to numbers
              .reduce((a, b) => a + b, 0); // Sum the numbers in this row
            return acc + chqAmtListSum; // Add to the accumulator
          }, 0) ?? 0;
        const formattedSum = sum.toFixed(2);

        return [formattedSum];
      },
    },
    {
      accessor: "CHRG_DEMAND_AMT",
      columnName: "Charge",
      sequence: 7,
      alignment: "right",
      componentType: "currency",
      currencyRefColumn: "CURRENCY_CD",
      width: 190,
      minWidth: 100,
      maxWidth: 200,
      isTotalWithCurrency: true,
      setFooterValue(total, rows) {
        const filteredRows = rows?.filter(
          ({ original }) => original.CHRG_DEMAND_AMT
        );
        const sum =
          filteredRows?.reduce((acc, { original }) => {
            // Split the CHQ_AMT_LIST by commas, convert each to a number, and sum them
            const chqAmtListSum = original.CHRG_DEMAND_AMT.split(",")
              .map(Number) // Convert to numbers
              .reduce((a, b) => a + b, 0); // Sum the numbers in this row
            return acc + chqAmtListSum; // Add to the accumulator
          }, 0) ?? 0;
        const formattedSum = sum.toFixed(2);

        return [formattedSum];
      },
    },
    {
      accessor: "REPAY_PRIN_AMT",
      columnName: "PrincipalRepay",
      sequence: 8,
      alignment: "right",
      componentType: "currency",
      currencyRefColumn: "CURRENCY_CD",
      width: 190,
      minWidth: 100,
      maxWidth: 200,
      isTotalWithCurrency: true,
      color: "green",
      setFooterValue(total, rows) {
        const filteredRows = rows?.filter(
          ({ original }) => original.REPAY_PRIN_AMT
        );
        const sum =
          filteredRows?.reduce((acc, { original }) => {
            // Split the CHQ_AMT_LIST by commas, convert each to a number, and sum them
            const chqAmtListSum = original.REPAY_PRIN_AMT.split(",")
              .map(Number) // Convert to numbers
              .reduce((a, b) => a + b, 0); // Sum the numbers in this row
            return acc + chqAmtListSum; // Add to the accumulator
          }, 0) ?? 0;
        const formattedSum = sum.toFixed(2);

        return [formattedSum];
      },
    },

    {
      accessor: "REPAY_INT_AMT",
      columnName: "InterestRepay",
      sequence: 9,
      alignment: "right",
      componentType: "currency",
      currencyRefColumn: "CURRENCY_CD",
      width: 190,
      minWidth: 100,
      maxWidth: 200,
      isTotalWithCurrency: true,
      color: "green",
      setFooterValue(total, rows) {
        const filteredRows = rows?.filter(
          ({ original }) => original.REPAY_INT_AMT
        );
        const sum =
          filteredRows?.reduce((acc, { original }) => {
            // Split the CHQ_AMT_LIST by commas, convert each to a number, and sum them
            const chqAmtListSum = original.REPAY_INT_AMT.split(",")
              .map(Number) // Convert to numbers
              .reduce((a, b) => a + b, 0); // Sum the numbers in this row
            return acc + chqAmtListSum; // Add to the accumulator
          }, 0) ?? 0;
        const formattedSum = sum.toFixed(2);

        return [formattedSum];
      },
    },
    {
      accessor: "REPAY_CHARGE_AMT",
      columnName: "ChargesRepay",
      sequence: 10,
      alignment: "right",
      componentType: "currency",
      currencyRefColumn: "CURRENCY_CD",
      width: 190,
      minWidth: 100,
      maxWidth: 200,
      color: "green",
      isTotalWithCurrency: true,
      setFooterValue(total, rows) {
        const filteredRows = rows?.filter(
          ({ original }) => original.REPAY_CHARGE_AMT
        );
        const sum =
          filteredRows?.reduce((acc, { original }) => {
            // Split the CHQ_AMT_LIST by commas, convert each to a number, and sum them
            const chqAmtListSum = original.REPAY_CHARGE_AMT.split(",")
              .map(Number) // Convert to numbers
              .reduce((a, b) => a + b, 0); // Sum the numbers in this row
            return acc + chqAmtListSum; // Add to the accumulator
          }, 0) ?? 0;
        const formattedSum = sum.toFixed(2);

        return [formattedSum];
      },
    },
    {
      accessor: "PRIN_OS",
      columnName: "OsPrincipal",
      sequence: 11,
      alignment: "right",
      componentType: "currency",
      currencyRefColumn: "CURRENCY_CD",
      width: 200,
      minWidth: 120,
      maxWidth: 220,
      isTotalWithCurrency: false,
    },
    {
      accessor: "INT_OS",
      columnName: "OsInterest",
      sequence: 12,
      alignment: "right",
      componentType: "currency",
      currencyRefColumn: "CURRENCY_CD",
      width: 200,
      minWidth: 120,
      maxWidth: 220,
      isTotalWithCurrency: false,
    },

    {
      accessor: "CHRG_OS",
      columnName: "OsCharges",
      sequence: 13,
      alignment: "right",
      componentType: "currency",
      currencyRefColumn: "CURRENCY_CD",
      width: 200,
      minWidth: 120,
      maxWidth: 220,
      isTotalWithCurrency: false,
    },
    {
      accessor: "PRIN_CLOSE",
      columnName: "RepayPrincipalClosingBalance",
      sequence: 14,
      alignment: "right",
      componentType: "currency",
      currencyRefColumn: "CURRENCY_CD",
      width: 200,
      minWidth: 120,
      maxWidth: 220,
      isTotalWithCurrency: false,
    },
    {
      accessor: "END_BAL",
      columnName: "ClosingBalance",
      sequence: 17,
      alignment: "right",
      componentType: "currency",
      currencyRefColumn: "CURRENCY_CD",
      width: 190,
      minWidth: 100,
      maxWidth: 200,
    },
  ],
};
