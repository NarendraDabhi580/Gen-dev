export const transFormMetaData = {
  form: {
    name: "trans-cfm-metadata",
    label: "PendingScrollNotobeConfirm",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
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
    },
  },
  fields: [
    {
      render: {
        componentType: "spacer",
      },
      name: "SPACER",
      GridProps: {
        xs: 3,
        md: 3,
        sm: 3,
        lg: 3,
        xl: 3,
      },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "INPUT_SCROLL",
      label: "EnterScrollNo",
      placeholder: "PleaseEnterScrollNo",
      isFieldFocused: true,
      FormatProps: {
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 0,
        isAllowed: (values) => {
          if (values?.floatValue === 0) {
            return false;
          }
          return true;
        },
      },
      fullWidth: true,
      autoComplete: false,
      GridProps: {
        xs: 12,
        sm: 4,
        md: 4,
        lg: 4,
        xl: 4,
      },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "Ok",
      label: "Ok",
      dependentFields: ["INPUT_SCROLL"],
      GridProps: { xs: 1, sm: 1, md: 1, lg: 1, xl: 1 },
    },
  ],
};
