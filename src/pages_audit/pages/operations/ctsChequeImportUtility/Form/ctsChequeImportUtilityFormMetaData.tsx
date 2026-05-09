import { getSelectFileOptions } from "../api";

export const CtsChequeImportUtilityFormMetaData = {
  form: {
    name: "ctsOWClearing",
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
          sm: 6,
          md: 4,
          lg: 3,
        },
        container: {
          direction: "row",
          spacing: 1,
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
        componentType: "autocomplete",
      },
      name: "FILE",
      label: "SelectFile",
      placeholder: "SelectName",
      options: (dependentValue, formState, _, authState) =>
        getSelectFileOptions({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
        }),
      _optionsKey: (_, formState, ___, authState) => {
        return [
          "getSelectFileOptions",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      GridProps: { xs: 12, sm: 6, md: 4, lg: 3, xl: 2 },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "IMAGE_PATH",
      label: "ImagePath",
      isReadOnly: true,
      placeholder: "",
      type: "text",
      GridProps: { xs: 12, sm: 6, md: 8, lg: 6, xl: 6 },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "SELECT",
      label: "Select File",
      rotateIcon: "scale(1.5)",
      placeholder: "",
      type: "text",
      GridProps: { xs: 6, sm: 3, md: 2, lg: 1, xl: 1 },
      isReadOnly(fieldData, dependent, formState) {
        if (formState?.disableButtons) {
          return true;
        } else {
          return false;
        }
      },
    },

    {
      render: {
        componentType: "formbutton",
      },
      dependentFields: ["FILE", "IMAGE_PATH", "IMPORT_PROCESS"],
      name: "RETRIEVE",
      label: "Retrieve",
      rotateIcon: "scale(1.5)",
      placeholder: "",
      type: "text",
      GridProps: { xs: 6, sm: 3, md: 2, lg: 1, xl: 1 },
      isReadOnly(fieldData, dependent, formState) {
        if (formState?.disableButtons) {
          return true;
        } else {
          return false;
        }
      },
    },

    {
      render: {
        componentType: "spacer",
      },
      name: "SPACER",
      GridProps: { xs: 12, sm: 12, md: 12, lg: 1, xl: 2 },
    },

    {
      render: {
        componentType: "checkbox",
      },
      name: "FRONT_FLAG",
      label: "FrontImage",
      placeholder: "OnEnter Submit",
      defaultValue: true,
      GridProps: { xs: 4, sm: 4, md: 2, lg: 2, xl: 1 },
      isReadOnly: true,
    },

    {
      render: {
        componentType: "checkbox",
      },
      name: "BACK_FLAG",
      label: "BackImage",
      placeholder: "OnEnter Submit",
      defaultValue: false,
      GridProps: { xs: 4, sm: 4, md: 2, lg: 2, xl: 1 },
    },

    {
      render: {
        componentType: "checkbox",
      },
      name: "BW_FLAG",
      label: "BlackAndWhite",
      placeholder: "OnEnter Submit",
      defaultValue: false,
      GridProps: { xs: 4, sm: 4, md: 2, lg: 2, xl: 1 },
    },

    {
      render: {
        componentType: "numberFormat",
      },
      name: "COMPRESSION_RATIO",
      label: "CompressionRatio",
      placeholder: "",
      type: "text",
      GridProps: { xs: 12, sm: 6, md: 3, lg: 2, xl: 1 },
      FormatProps: {
        allowNegative: false,
        allowLeadingZeros: false,
        isAllowed: (values) => {
          if (values?.value?.length > 3) {
            return false;
          }
          if (values.floatValue === 0) {
            return false;
          }
          return true;
        },
      },
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        currentField,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};

        if (field?.value < 0 || field?.value > 100) {
          let buttonName = await formState?.MessageBox({
            messageTitle: "ValidationFailed",
            message: "Compression Ratio should be between 1 to 100",
            buttonNames: ["Ok"],
            icon: "ERROR",
          });
          if (buttonName === "Ok") {
            return {
              COMPRESSION_RATIO: {
                value: 25,
                isFieldFocused: true,
              },
            };
          }
        }
      },
    },

    {
      render: {
        componentType: "formbutton",
      },
      dependentFields: ["FILE"],
      name: "IMPORT_PROCESS",
      label: "Start Import Process",
      rotateIcon: "scale(1.5)",
      placeholder: "",
      type: "text",
      GridProps: { xs: 12, sm: 6, md: 3, lg: 2, xl: 2 },
      isReadOnly(fieldData, dependent, formState) {
        if (formState?.disableButtons) {
          return true;
        } else {
          return false;
        }
      },
    },
  ],
};
