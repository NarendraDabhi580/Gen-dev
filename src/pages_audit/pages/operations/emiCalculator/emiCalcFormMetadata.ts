import { t } from "i18next";
import * as API from "./api";
export const EmiCalculatorFormMetadata = {
  form: {
    name: "emiCalcForm",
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
      amountField: {
        fullWidth: true,
      },
      numberFormat: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: { componentType: "autocomplete" },
      name: "INST_TYPE",
      label: "InstallmentType",
      placeholder: "select Installment Type",
      runPostValidationHookAlways: true,
      AlwaysRunPostValidationSetCrossFieldValues: {
        alwaysRun: true,
        touchAndValidate: true,
      },
      options: (currentField, dependentFields, __, authState) =>
        API.getEMIInstType({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getEMIInstType",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      defaultValue: "1",
      dependentFields: [
        "LOAN_AMT",
        "INT_RATE",
        "INT_SKIP_FLAG",
        "INST_PERIOD",
        "INST_NO",
      ],

      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        formState.setDataOnFieldChange("GET_DATA", {
          INST_TYPE: currentField?.value ?? "",
          LOAN_AMT: dependentFieldValues?.LOAN_AMT?.value ?? "",
          INT_RATE: dependentFieldValues?.INT_RATE?.value ?? "",
          INT_SKIP_FLAG: dependentFieldValues?.INT_SKIP_FLAG?.value ?? "",
          INST_PERIOD: dependentFieldValues?.INST_PERIOD?.value ?? "",
          INST_NO: dependentFieldValues?.INST_NO?.value ?? "",
        });
        formState.setDataOnFieldChange("RESET_DATA", { RESET_DATA: true });
      },
      GridProps: { xs: 12, sm: 4.5, md: 2.75, lg: 2.25, xl: 2 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "LOAN_AMT",
      label: "LoanAmount",
      autoComplete: "off",
      type: "text",
      autoCompelete: "off",
      required: true,
      FormatProps: {
        allowNegative: false,
        allowLeadingZeros: false,
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: [t("LoanAmountisrequired")] }],
      },
      AlwaysRunPostValidationSetCrossFieldValues: {
        alwaysRun: true,
        touchAndValidate: true,
      },
      dependentFields: [
        "INST_TYPE",
        "INT_RATE",
        "INT_SKIP_FLAG",
        "INST_PERIOD",
        "INST_NO",
      ],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        formState.setDataOnFieldChange("GET_DATA", {
          INST_TYPE: dependentFieldValues?.INST_TYPE?.value ?? "",
          LOAN_AMT: currentField?.value ?? "",
          INT_RATE: dependentFieldValues?.INT_RATE?.value ?? "",
          INT_SKIP_FLAG: dependentFieldValues?.INT_SKIP_FLAG?.value ?? "",
          INST_PERIOD: dependentFieldValues?.INST_PERIOD?.value ?? "",
          INST_NO: dependentFieldValues?.INST_NO?.value ?? "",
        });
        return {
          INSTALLMENT_NO: {
            value: "",
            ignoreUpdate: true,
          },
        };
      },

      GridProps: { xs: 12, sm: 4.5, md: 3, lg: 1.8, xl: 1.8 },
    },
    {
      render: {
        componentType: "rateOfInt",
      },
      name: "INT_RATE",
      label: "Interest Rate",
      type: "text",
      fullWidth: true,
      autoComplete: "off",
      runExternalFunction: true,
      className: "textInputFromRight",
      required: true,
      FormatProps: {
        allowLeadingZeros: false,
        allowNegative: false,
        isAllowed: (values) => {
          if (values?.value?.length > 6) {
            return false;
          }
          return true;
        },
        dependentFields: [
          "INST_TYPE",
          "LOAN_AMT",
          "INT_SKIP_FLAG",
          "INST_PERIOD",
          "INST_NO",
        ],

        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          formState.setDataOnFieldChange("GET_DATA", {
            INST_TYPE: dependentFieldValues?.INST_TYPE?.value ?? "",
            LOAN_AMT: dependentFieldValues?.LOAN_AMT?.value ?? "",
            INT_RATE: currentField?.value ?? "",
            INT_SKIP_FLAG: dependentFieldValues?.INT_SKIP_FLAG?.value ?? "",
            INST_PERIOD: dependentFieldValues?.INST_PERIOD?.value ?? "",
            INST_NO: dependentFieldValues?.INST_NO?.value ?? "",
          });
        },
      },
      AlwaysRunPostValidationSetCrossFieldValues: {
        alwaysRun: true,
        touchAndValidate: true,
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: [t("InterestRateisrequired")] }],
      },

      GridProps: { xs: 6, sm: 3, md: 1.5, lg: 1, xl: 1 },
    },
    {
      render: { componentType: "autocomplete" },
      name: "INT_SKIP_FLAG",
      label: "InterestFunded",
      options: (currentField, dependentFields, __, authState) =>
        API.getEMICalcIntFund({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getEMICalcIntFund",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      runPostValidationHookAlways: true,
      AlwaysRunPostValidationSetCrossFieldValues: {
        alwaysRun: true,
        touchAndValidate: true,
      },
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "autocomplete" },
      name: "INST_PERIOD",
      label: "Period",
      placeholder: "Select Period",
      options: (currentField, dependentFields, __, authState) =>
        API.getEMICalcPeriod({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getEMICalcPeriod",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      AlwaysRunPostValidationSetCrossFieldValues: {
        alwaysRun: true,
        touchAndValidate: true,
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [
          { name: "required", params: [t("InstallmentPeriodisrequired")] },
        ],
      },
      dependentFields: [
        "INST_TYPE",
        "LOAN_AMT",
        "INT_RATE",
        "INT_SKIP_FLAG",
        "INST_NO",
      ],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        formState.setDataOnFieldChange("GET_DATA", {
          INST_TYPE: dependentFieldValues?.INST_TYPE?.value ?? "",
          LOAN_AMT: dependentFieldValues?.LOAN_AMT?.value ?? "",
          INT_RATE: dependentFieldValues?.INT_RATE?.value ?? "",
          INT_SKIP_FLAG: dependentFieldValues?.INT_SKIP_FLAG?.value ?? "",
          INST_PERIOD: currentField?.value ?? "",
          INST_NO: dependentFieldValues?.INST_NO?.value ?? "",
        });
      },
      GridProps: { xs: 6, sm: 4, md: 2.5, lg: 1.8, xl: 1.8 },
    },
    {
      render: { componentType: "textField" },
      name: "INST_NO",
      label: "No. of Installment",
      autoComplete: "off",
      required: true,
      fullWidth: true,
      maxLength: 3,
      showMaxLength: false,
      AlwaysRunPostValidationSetCrossFieldValues: {
        alwaysRun: true,
        touchAndValidate: true,
      },
      inputProps: {
        onInput: (event) => {
          let value = event.target.value;
          value = value.replace(/[^0-9]/g, "");
          value = value.replace(/^0+/, "");
          event.target.value = value;
        },
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: [t("NoofInstallmentisrequired")] }],
      },
      dependentFields: [
        "LOAN_AMT",
        "INT_RATE",
        "INT_SKIP_FLAG",
        "INST_PERIOD",
        "INST_TYPE",
      ],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        formState.setDataOnFieldChange("GET_DATA", {
          INST_TYPE: dependentFieldValues?.INST_TYPE?.value ?? "",
          LOAN_AMT: dependentFieldValues?.LOAN_AMT?.value ?? "",
          INT_RATE: dependentFieldValues?.INT_RATE?.value ?? "",
          INT_SKIP_FLAG: dependentFieldValues?.INT_SKIP_FLAG?.value ?? "",
          INST_PERIOD: dependentFieldValues?.INST_PERIOD?.value ?? "",
          INST_NO: currentField?.value ?? "",
        });
      },
      GridProps: { xs: 6, sm: 4, md: 2, lg: 1, xl: 1 },
    },
  ],
};
