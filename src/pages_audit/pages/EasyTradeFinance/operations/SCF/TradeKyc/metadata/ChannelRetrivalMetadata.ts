export const ChannelRetrivalMetadata = {
  form: {
    name: "channel-retrival-form",
    label: "CustomerDetailsRetrieval",
    validationRun: "onBlur",
    resetFieldOnUnmount: false,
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
          spacing: 0.5,
        },
      },
    },
    componentProps: {
      textField: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: {
        componentType: "numberFormat",
      },
      name: "CUSTOMER_ID",
      fullWidth: true,
      label: "CustomerId",
      FormatProps: {
        allowNegative: false,
        decimalScale: 0,
        isAllowed: (values) => {
          if (values?.value?.length > 12 || values?.floatValue === 0) {
            return false;
          }
          return true;
        },
      },
      isFieldFocused: true,
      required: true,
      placeholder: "EnterCustomerId",
      runPostValidationHookAlways: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["CustomerIdisrequired"] }],
      },
      GridProps: {
        xs: 12,
        md: 6,
        sm: 6,
        lg: 6,
        xl: 6,
      },
    },
    {
      render: { componentType: "formbutton" },
      name: "RETRIEVE",
      label: "ViewDetails",
      isReadOnly: (fieldValue, dependentFields, formState) => {
        return Boolean(formState?.loading);
      },
      ignoreInSubmit: true,
      GridProps: { xs: 12, md: 2, sm: 2, lg: 2, xl: 2 },
    },
  ],
};
