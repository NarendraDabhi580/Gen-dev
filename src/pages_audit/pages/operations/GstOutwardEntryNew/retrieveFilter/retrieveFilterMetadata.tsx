import { isBefore, isValid } from "date-fns";

export const retrieveFilterMetadata = {
  form: {
    name: "retrieveCompoBMetadata",
    label: "enterRetrivalPara",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        container: {
          direction: "row",
          spacing: 0.5,
        },
      },
    },
    componentProps: {
      datePicker: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: { componentType: "datePicker" },
      name: "A_FROM_DT",
      label: "fromDate",
      placeholder: "DD/MM/YYYY",
      required: true,
      fullWidth: true,
      validate: (value) => {
        if (Boolean(value?.value) && !isValid(value?.value)) {
          return "Mustbeavaliddate";
        }

        return "";
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["FromDateIsRequired"] }],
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
      render: { componentType: "datePicker" },
      name: "A_TO_DT",
      label: "toDate",
      placeholder: "DD/MM/YYYY",
      dependentFields: ["A_FROM_DT"],
      fullWidth: true,
      required: true,
      runValidationOnDependentFieldsChange: true,
      validate: (currentField, dependentField) => {
        if (Boolean(currentField?.value) && !isValid(currentField?.value)) {
          return "Mustbeavaliddate";
        }
        if (
          isBefore(
            new Date(currentField?.value),
            new Date(dependentField?.A_FROM_DT?.value)
          )
        ) {
          return "ToDateshouldbegreaterthanorequaltoFromDate";
        }
        return "";
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ToDateIsRequired"] }],
      },
      GridProps: {
        xs: 12,
        md: 6,
        sm: 6,
        lg: 6,
        xl: 6,
      },
    },
  ],
};
