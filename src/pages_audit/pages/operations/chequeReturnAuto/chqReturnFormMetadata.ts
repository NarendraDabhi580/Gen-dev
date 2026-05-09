import { isValid } from "date-fns";
import { getClearingTypeDDW, getClgZoneData } from "../cheQueSearch/api";
import { getClearingCentreDDW } from "./api";
import { getProMiscData } from "../lockerVisitEntry/api";

export const returnChequeFormMetaData = {
  form: {
    name: "cheque-return-auto",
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
      amountField: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: { componentType: "autocomplete" },
      name: "TRAN_CD",
      placeholder: "clearingCentre",
      label: "clearingCentre",
      runExternalFunction: true,
      validationRun: "onChange",
      isFieldFocused: true,
      options: (dependentValue, formState, _, authState) => {
        return getClearingCentreDDW({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        });
      },

      _optionsKey: (_, __, ___, authState) => {
        return [
          "getClearingCenterDDW",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      fullWidth: true,

      GridProps: { xs: 2, sm: 2, md: 2, lg: 3, xl: 3 },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (currentField?.value) {
          formState?.clearData();
          return {
            CLEARING_TYPE: {
              value: currentField?.optionData[0]?.label ?? "",
            },
          };
        }
      },
    },
    {
      render: { componentType: "hidden" },
      name: "CLEARING_TYPE",
    },
    {
      render: { componentType: "datePicker" },
      name: "FROM_DT",
      label: "fromDate",
      placeholder: "DD/MM/YYYY",
      required: true,
      isWorkingDate: true,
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
        md: 3.5,
        sm: 3.5,
        lg: 1.1,
        xl: 1.1,
      },
    },
    {
      render: { componentType: "datePicker" },
      name: "TO_DATE",
      label: "toDate",
      placeholder: "DD/MM/YYYY",
      dependentFields: ["FROM_DT"],
      fullWidth: true,
      required: true,
      isWorkingDate: true,
      runValidationOnDependentFieldsChange: true,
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
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ToDateIsRequired"] }],
      },
      GridProps: {
        xs: 12,
        md: 3.5,
        sm: 3.5,
        lg: 1.1,
        xl: 1.1,
      },
    },
    {
      render: { componentType: "autocomplete" },
      name: "TRAN_TYPE",
      placeholder: "TransactionType",
      label: "TransactionType",
      options: (dependentValue, formState, _, authState) => {
        return getClearingTypeDDW({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        });
      },
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getClearingTypeDDW",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      fullWidth: true,
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (currentField?.value) {
          formState?.clearData();
          return {};
        }
      },
      GridProps: { xs: 2, sm: 2, md: 2, lg: 2, xl: 1.7 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "ZONE_TRAN_TYPE",
      GridProps: { xs: 6, sm: 6, md: 4, lg: 1, xl: 1 },
    },
    {
      render: { componentType: "autocomplete" },
      name: "ZONE_CD",
      label: "Zone",
      dependentFields: ["ZONE_TRAN_TYPE"],
      placeholder: "enterZone",
      options: (dependentValue, formState, _, authState) => {
        return getClgZoneData({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
          ZONE_TRAN_TYPE: "W",
        });
      },
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getClgZoneData",
          authState?.companyID,
          authState?.user?.branchCode,
          "W",
        ];
      },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};

        if (currentField?.value) {
          formState?.clearData();
          return {
            ZONE_TRAN_TYPE: {
              value: currentField?.optionData[0]?.ZONE_TRAN_TYPE ?? "",
              isFieldFocused: true,
              ignoreUpdate: false,
            },
          };
        }
      },
      GridProps: { xs: 2, sm: 2, md: 2, lg: 2, xl: 2 },
      fullWidth: true,
    },
    {
      render: { componentType: "autocomplete" },
      name: "FROM_BRANCH",
      label: "entryFromBranch",
      options: () => getProMiscData("FROM_BRANCH"),
      defaultValue: "O",
      _optionsKey: "getProMiscData-F5SEARCHFIELD",
      fullWidth: true,
      GridProps: { xs: 2, sm: 2, md: 2, lg: 3, xl: 3 },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (currentField?.value) {
          formState?.clearData();
          return {};
        }
      },
    },
    {
      render: {
        componentType: "checkbox",
      },
      name: "MICR_PARA",
      label: "CheckBankCode",
      defaultValue: true,
      GridProps: { xs: 12, sm: 6, md: 3, lg: 2.5, xl: 2 },
    },
  ],
};
