import { MasterDetailsMetaData } from "@acuteinfo/common-base";

export const loanRecoveryCnfMetadata = {
  form: {
    name: "loan-recovery-confirm-MetaData",
    label: "",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 4,
          md: 4,
        },
        container: {
          direction: "row",
          spacing: 1,
        },
      },
    },
  },
  fields: [
    {
      render: {
        componentType: "textField",
      },
      name: "AC_NO",
      label: "A/C No.",
      isReadOnly: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 5, md: 3, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_NM",
      label: "AcName",
      isReadOnly: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 5, md: 3, lg: 3, xl: 3 },
    },
    {
      render: { componentType: "amountField" },
      name: "SANCTIONED_AMT",
      label: "sanctionAmount",
      isReadOnly: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "rateOfInt" },
      name: "INT_RATE",
      label: "IntRate",
      isReadOnly: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "INST_TYPE_DISP",
      label: "IntFrequency",
      isReadOnly: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "TYPE_CD_DISP",
      label: "InstallmentType",
      isReadOnly: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "amountField" },
      name: "LIMIT_AMOUNT",
      label: "TotalDisbursedAmount",
      isReadOnly: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "INT_FUNDED",
      label: "IntFunded",
      isReadOnly: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "numberFormat" },
      name: "INT_SKIP_REASON_TRAN_CD",
      label: "MoratoriumMonths",
      isReadOnly: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "numberFormat" },
      name: "INST_NO",
      label: "NumInt",
      isReadOnly: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "amountField" },
      name: "REMAIN_DISB",
      label: "RemainingDisbursement",
      isReadOnly: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
      FormatProps: {
        allowNegative: true,
      },
    },
  ],
};
