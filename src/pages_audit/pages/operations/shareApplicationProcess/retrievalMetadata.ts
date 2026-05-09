import { isValid } from "date-fns";
import { t } from "i18next";

export const shareAppRetrievalMetadata: any = {
  listDetails: [
    {
      apiUrl: "GETPMISCDATA",
      displayValue: "DISPLAY_VALUE",
      dataValue: "DATA_VALUE",
      accecorName: "APP_STATUS",
      displayLabel: "Application Status",
      positionTop: false,
      otherReqPara: {
        CATEGORY_CD: "APP_STATUS",
      },
    },
  ],
  form: {
    name: "dynamic Retrieval",
    label: "Retrieval Parameters",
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
        componentType: "datePicker",
      },
      name: "FROM_DT",
      label: "FromDates",
      placeholder: "",
      format: "dd/MM/yyyy",
      dependentFields: ["TO_DT"],
      validate: (currentField, dependentField) => {
        if (Boolean(currentField?.value) && !isValid(currentField?.value)) {
          return t("Mustbeavaliddate");
        }

        if (
          currentField?.value &&
          dependentField?.TO_DT?.value &&
          new Date(currentField.value) > new Date(dependentField.TO_DT.value)
        ) {
          return t("fromDtValidateMsge");
        }

        return "";
      },
      GridProps: {
        xs: 8,
        md: 6,
        sm: 6,
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "TO_DT",
      label: "ToDates",
      placeholder: "",
      format: "dd/MM/yyyy",
      runValidationOnDependentFieldsChange: true,
      GridProps: {
        xs: 8,
        md: 6,
        sm: 6,
      },
      dependentFields: ["FROM_DT"],
      validate: (currentField, dependentField) => {
        if (Boolean(currentField?.value) && !isValid(currentField?.value)) {
          return "Mustbeavaliddate";
        }
        if (
          new Date(currentField?.value) <
          new Date(dependentField?.FROM_DT?.value)
        ) {
          return "ToDateshouldbegreaterthanorequaltoFromDate";
        }
        return "";
      },
    },
  ],
};
export const retrievalTypeMetadata: any = {
  listDetails: [
    {
      apiUrl: "GETPMISCDATA",
      uniqueKey: "MST(1335)",
      displayValue: "DISPLAY_VALUE",
      dataValue: "DATA_VALUE",
      accecorName: "APP_TYPE",
      displayLabel: "",
      positionTop: false,
      otherReqPara: {
        CATEGORY_CD: "SHARE_APP_TYPE",
      },
    },
  ],
  form: {
    name: "dynamic Retrieval",
    label: "Retrieval Parameters",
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
  fields: [],
};
