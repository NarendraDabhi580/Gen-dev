export const orderingAcDtlFormMetadata = {
  form: {
    name: "Ordering_Ac_Details",
    label: "",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 12,
          md: 12,
        },
        container: {
          direction: "row",
          spacing: 0.5,
        },
      },
    },
    componentProps: {
      textField: { fullWidth: true },
      select: { fullWidth: true },
      datePicker: { fullWidth: true },
      numberFormat: { fullWidth: true },
      inputMask: { fullWidth: true },
      datetimePicker: { fullWidth: true },
    },
  },

  fields: [
    {
      render: {
        componentType: "divider",
      },
      name: "DEVIDER2",
      label: "orderingAcDetails",
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: { componentType: "textField" },
      name: "TO_ACCT_NO",
      label: "partyAcctNo",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "TO_ACCT_NM",
      label: "partyName",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 8, lg: 4, xl: 4 },
    },

    {
      render: { componentType: "textField" },
      name: "TO_ADD1",
      label: "partyAddress",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 12, md: 12, lg: 6, xl: 6 },
    },

    {
      render: { componentType: "amountField" },
      name: "AMOUNT",
      label: "amount",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 3, lg: 1.5, xl: 1.5 },
    },
    {
      render: { componentType: "textField" },
      name: "CONTACT_NO",
      label: "contactInfo",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 5, lg: 2.5, xl: 2.5 },
    },

    {
      render: { componentType: "textField" },
      name: "REMARKS",
      label: "remarks",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 12, md: 12, lg: 4, xl: 4 },
    },

    {
      render: { componentType: "select" },
      name: "TO_IFSCCODE",
      label: "ifscCode",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "BANK_NM",
      label: "bank",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 8, lg: 4, xl: 4 },
    },

    {
      render: { componentType: "textField" },
      name: "BRANCH_NM",
      label: "branchName",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "CENTRE_NM",
      label: "centre",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 1.5, xl: 1.5 },
    },
    {
      render: { componentType: "textField" },
      name: "DISTRICT_NM",
      label: "district",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 1.5, xl: 1.5 },
    },
    {
      render: { componentType: "textField" },
      name: "STATE_NM",
      label: "state",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 1, xl: 1 },
    },
  ],
};
