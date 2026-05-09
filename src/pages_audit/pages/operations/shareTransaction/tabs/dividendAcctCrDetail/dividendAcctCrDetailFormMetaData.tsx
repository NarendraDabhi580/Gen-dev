export const dividendAcctCrDetailFormMetaData = {
  form: {
    name: "dividendAcctCrDetailFormMetaData",
    label: "DividendAcctCrDetail",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    render: {
      ordering: "sequence",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 6,
        },
        container: {
          direction: "row",
          spacing: 0.5,
        },
      },
    },
    componentProps: {
      textField: {
        fullWidth: true,
      },
      select: {
        fullWidth: true,
      },
      datePicker: {
        fullWidth: true,
      },
      numberFormat: {
        fullWidth: true,
      },
      inputMask: {
        fullWidth: true,
      },
      datetimePicker: {
        fullWidth: true,
      },
      Divider: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: {
        componentType: "datePicker",
      },
      name: "TRAN_DT",
      label: "EntryDate",
      isReadOnly: true,
      format: "dd/MM/yyyy",
      fullWidth: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "PAYMENT_MODE",
      label: "PaymentMode",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "divider",
      },
      name: "MemberInfo_ignoreField",
      label: "MemberInfo",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "BRANCH_CD",
      label: "BranchCode",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_TYPE",
      label: "AccountType",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_CD",
      label: "AccountCode",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_NM",
      label: "Name",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 4.8, md: 4.8, lg: 4.8, xl: 4.8 },
    },

    {
      render: {
        componentType: "divider",
      },
      name: "MICRDetails_ignoreField",
      label: "MICRDetails",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_MICR_CD",
      label: "Code",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "BANK_NM",
      label: "Bank",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "MICR_CD",
      label: "MICRType",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "DESCRIPTION",
      label: "Branch",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "CR_ACCT_TYPE",
      label: "CrACType",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "CR_ACCT_CD",
      label: "CrACCode",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_NM1",
      label: "Name",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 4.8, md: 4.8, lg: 4.8, xl: 4.8 },
    },
    {
      render: {
        componentType: "divider",
      },
      name: "NEFTDetails_ignoreField",
      label: "NEFTDetails",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "NEFT_ACCT_NM",
      label: "OrderingAcName",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 4.8, md: 4.8, lg: 4.8, xl: 4.8 },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "ADD1",
      label: "OrderingAcAdd",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "CONTACT_INFO",
      label: "OrderingContact",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "divider",
      },
      name: "BeneficiaryDetails_ignoreField",
      label: "BeneficiaryDetails",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "TO_IFSC_CODE",
      label: "IFSCCode",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "NEFT_BANK_NM",
      label: "Bank",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "TO_ADD1",
      label: "Address",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "TO_CONTACT_NO",
      label: "contact",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "TO_ACCT_TYPE",
      label: "AccountType",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "TO_ACCT_NO",
      label: "AccountNo",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.4, md: 2.4, lg: 2.4, xl: 2.4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "TO_ACCT_NM",
      label: "AccountName",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 4.8, md: 4.8, lg: 4.8, xl: 4.8 },
    },
  ],
};
