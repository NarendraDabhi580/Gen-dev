import { t } from "i18next";

export const retrieveParaFormMetadata = {
  form: {
    name: "retrieveParaFormMetadata",
    label: "SearchVoucherNo",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
        container: {
          direction: "row",
          spacing: 0.5,
        },
      },
    },
    componentProps: {
      numberFormat: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: { componentType: "radio" },
      name: "FLAG",
      RadioGroupProps: { row: true },
      options: [
        { label: "Voucher", value: "V" },
        { label: "Cheque", value: "C" },
      ],
      GridProps: { xs: 12, sm: 6, md: 6, lg: 6, xl: 6 },
    },
    {
      render: { componentType: "divider" },
      name: "divider",
      dependentFields: ["FLAG"],
      setValueOnDependentFieldsChange: (dependentFields) => {
        return `Enter ${
          dependentFields?.FLAG?.value === "V" ? "Voucher" : "Cheque"
        } No.`;
      },
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "TRAN_CD",
      label: "",
      required: true,
      maxLength: 12,
      dependentFields: ["FLAG"],
      isFieldFocused: true,
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      runValidationOnDependentFieldsChange: true,
      validate: (columnValue, dependentFields) =>
        columnValue?.value === ""
          ? dependentFields?.FLAG?.value === "V"
            ? "PleaseEnterVoucherNo"
            : "PleaseEnterChequeNo"
          : "",
      FormatProps: {
        isAllowed: (values) => {
          if (values.floatValue === 0) {
            return false;
          }
          return true;
        },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
  ],
};
