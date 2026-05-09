import { isValid } from "date-fns";
import * as API from "../api";
import { lessThanDate } from "@acuteinfo/common-base";

export const UserLoginOTPEntryFormMetaData = {
  form: {
    name: "userLoginOTPEntryForm",
    label: "",
    validationRun: "onBlur",
    resetFieldOnUnmount: false,
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 6,
          md: 6,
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
      autocomplete: {
        fullWidth: true,
      },
      checkbox: {
        fullWidth: true,
      },
    },
  },

  fields: [
    {
      render: {
        componentType: "textField",
      },
      name: "USER_NAME",
      label: "UserName",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 4, md: 4, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "DISABLE_FLAG",
      label: "DisableParameter",
      placeholder: "SelectDisableParameter",
      options: () => API?.getUserLoginDisDDWData({ CATEG_CD: "LOGIN_DISABLE" }),
      _optionsKey: () => ["getUserLoginDisDDWData-LOGIN_DISABLE"],
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["DisableParameterRequired"] }],
      },
      GridProps: { xs: 12, sm: 4, md: 4, lg: 2.6, xl: 2 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "FROM_DT",
      label: "EffectiveFromDate",
      placeholder: "DD/MM/YYYY",
      format: "dd/MM/yyyy",
      required: true,
      validate: (currentField, dependentFields, formState) => {
        if (Boolean(currentField?.value) && !isValid(currentField?.value)) {
          return "Mustbeavaliddate";
        }
        if (
          lessThanDate(currentField?.value, new Date(formState?.workingDate), {
            ignoreTime: true,
          })
        ) {
          return "FromDateGreaterThanOrEqualToWorkingDate";
        }
        return "";
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["EffectiveFromDateRequired"] }],
      },
      GridProps: {
        xs: "12",
        sm: "4",
        md: "4",
        lg: "1.7",
        xl: "2",
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "TO_DT",
      label: "EffectiveToDate",
      placeholder: "DD/MM/YYYY",
      format: "dd/MM/yyyy",
      required: true,
      dependentFields: ["FROM_DT"],
      runValidationOnDependentFieldsChange: true,
      validate: (currentField, dependentFields, formState) => {
        if (Boolean(currentField?.value) && !isValid(currentField?.value)) {
          return "Mustbeavaliddate";
        }
        if (
          lessThanDate(
            currentField?.value,
            new Date(dependentFields?.FROM_DT?.value),
            {
              ignoreTime: true,
            }
          )
        ) {
          return "ToDateGreaterThanOrEqualToFromDate";
        }
        return "";
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["EffectiveToDateRequired"] }],
      },
      GridProps: {
        xs: "12",
        sm: "4",
        md: "4",
        lg: "1.7",
        xl: "2",
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "REMARKS",
      label: "Remarks",
      placeholder: "EnterRemarks",
      txtTransform: "uppercase",
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      required: true,
      maxLength: 300,
      showMaxLength: false,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["RemarksIsRequired"] }],
      },
      GridProps: { xs: 12, sm: 4, md: 4, lg: 4, xl: 4 },
    },
  ],
};
