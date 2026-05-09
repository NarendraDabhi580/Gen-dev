import { greaterThanDate, lessThanDate } from "@acuteinfo/common-base";
import {
  getAgGridSRNo,
  handleDeleteButtonClick,
} from "components/agGridTable/utils/helper";
import {
  parse,
  startOfDay,
  format,
  isBefore,
  isAfter,
  isEqual,
  isValid,
} from "date-fns";
import { t } from "i18next";
import { getDDDWXBRLTAG, getReportType } from "../api";

export const DynamicReportCreationFormMetaData = {
  form: {
    name: "DynamicReportCreation",
    label: "",
    validationRun: "onBlur",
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
      rateOfInt: {
        fullWidth: true,
      },
    },
  },

  fields: [
    {
      render: {
        componentType: "hidden",
      },
      name: "TRAN_CD",
      ignoreInSubmit: true,
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "EFF_DATE",
      label: "EffectiveDate",
      placeholder: "EffectiveDate",
      __EDIT__: { isReadOnly: true },
      isMaxWorkingDate: true,
      validate: (currentField, dependentField, formState, authState) => {
        const value = currentField?.value;

        const effectiveDate = new Date(value);
        const workingDate = new Date(authState?.workingDate);

        if (!value) return;

        if (!isValid(effectiveDate)) {
          return t("Mustbeavaliddate");
        }

        if (greaterThanDate(effectiveDate, workingDate, { ignoreTime: true })) {
          return t("effectiveDateValidationMsg");
        }
      },
      GridProps: { xs: 3, sm: 1.5, md: 1.5, lg: 1.5, xl: 1.5 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "DESCRIPTION",
      label: "Description",
      placeholder: "EnterDescription",
      maxLength: 200,
      required: true,
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["DescriptionisRequired"] }],
      },
      GridProps: { xs: 12, sm: 4, md: 4, lg: 4, xl: 3 },
    },

    {
      render: {
        componentType: "autocomplete",
      },
      name: "REPORT_TYPE",
      label: "ReportType",
      required: true,
      options: (dependentValue, formState, _, authState) => {
        return getReportType({
          CATEGORY_CD: "REPORT_TYPE",
        });
      },
      _optionsKey: (_, formState, ___, authState) => {
        return ["getReportType", "REPORT_TYPE"];
      },
      placeholder: "selectReportType",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["TypeIsRequired"] }],
      },
      GridProps: { xs: 12, sm: 3, md: 3, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "checkbox",
      },
      name: "STORE_DATA",
      label: "storeData",
      defaultValue: false,
      GridProps: { xs: 2, sm: 2, md: 2, lg: 1.5, xl: 1.5 },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "DESCRIPTION_WIDTH",
      label: "Width",
      autoComplete: "off",
      fullWidth: true,
      GridProps: { xs: 3, sm: 1.5, md: 1.5, lg: 1.5, xl: 1.5 },
      alignment: "right",
      FormatProps: {
        isAllowed: (values) => {
          if (values?.value?.length > 6) {
            return false;
          }
          if (values.floatValue === 0) {
            return false;
          }
          return true;
        },
      },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "NO_OF_DEC",
      label: "noOfDec",
      defaultValue: "0",
      FormatProps: {
        isAllowed: (values) => {
          if (values?.value?.length > 2) {
            return false;
          }
          if (values.floatValue === 0) {
            return false;
          }
          return true;
        },
      },
      GridProps: { xs: 3, sm: 1.5, md: 1.5, lg: 1.5, xl: 1.5 },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "NO_OF_COL",
      label: "noOfCol",
      defaultValue: "1",
      fullWidth: true,
      FormatProps: {
        isAllowed: (values) => {
          if (values?.value?.length > 2) {
            return false;
          }
          if (values.floatValue === 0) {
            return false;
          }
          return true;
        },
      },

      GridProps: { xs: 3, sm: 1.5, md: 1.5, lg: 1.5, xl: 1.5 },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "NO_OF_REC",
      label: "noofRows",
      placeholder: "noofRows",
      fullWidth: true,
      GridProps: { xs: 3, sm: 1.5, md: 1, lg: 1, xl: 1 },
      defaultValue: 1,
      dependentFields: ["NO_OF_COL", "TRAN_CD"],
      ignoreInSubmit: true,
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        const total =
          currentField?.value * dependentFieldValues?.NO_OF_COL?.value;
        const totalRows = currentField?.value;
        const totalCols = dependentFieldValues?.NO_OF_COL?.value;
        const tran_cd = dependentFieldValues?.TRAN_CD?.value;

        const arr = Array.from({ length: totalRows * totalCols }, (_, i) => {
          const rowNumber = Math.floor(i / totalCols) + 1;
          const colNumber = (i % totalCols) + 1;
          const rowLoop = rowNumber.toString().padStart(3, "0");

          return {
            LINE_NO: `${rowNumber}`,
            SR_CD: `${rowNumber}`,
            TRAN_CD: tran_cd,
            COLUMN_NO: `${colNumber}`,
            FORMULA: "T________",
            SDT: [],
            DESCRIPTION: `${rowLoop}.${colNumber}`,
            GROUP_CD: `${rowLoop}.${colNumber}`,
            ABS_ACT_FLAG: "0",
            FONT_HEIGHT: "10",
            FONT_WEIGHT: "400",
            FONT_ITALIC: "0",
            FONT_UNDERLINE: "0",
            FONT_STRIKETHROUGH: "0",
            TEXTCOLOR: "0",
            BACKCOLOR: "16777215",
          };
        });

        const btn = await formState.MessageBox({
          messageTitle: "Confirmation",
          message: `${t("populateRowsCnfmMsg", {
            rowsCount: total,
          })}`,
          icon: "CONFIRM",
          buttonNames: ["Yes", "No"],
        });
        if (btn === "Yes") {
          formState.setDataOnFieldChange("DATA", arr);
        }
      },
      shouldExclude: (val1, dependent, fs) => {
        return fs?.formMode !== "new";
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "FONT_FACE",
      label: "fontName",
      placeholder: "fontName",
      maxLength: 200,
      type: "text",
      required: true,
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["DescriptionisRequired"] }],
      },
      GridProps: {
        xs: 12,
        sm: 4,
        md: 4,
        lg: 4,
        xl: 3,
      },
    },

    {
      render: {
        componentType: "autocomplete",
      },
      name: "XBRL_TRAN_CD",
      label: "SelectXBRLTag",
      placeholder: "SelectXBRLConfiguration",
      options: (dependentValue, formState, _, authState) => {
        return getDDDWXBRLTAG({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        });
      },
      _optionsKey: "getDDDWXBRLTAG",
      required: false,
      GridProps: {
        xs: 12,
        sm: 4,
        md: 4,
        lg: 4,
        xl: 3,
      },
    },

    {
      render: {
        componentType: "numberFormat",
      },
      name: "FIGURE_DIVIDE_BY",
      label: "figureDivideBy",
      GridProps: { xs: 3, sm: 1.5, md: 1.5, lg: 1.5, xl: 1.5 },
      defaultValue: 1,
      FormatProps: {
        isAllowed: (values) => {
          if (values?.value?.length > 6) {
            return false;
          }
          if (values.floatValue === 0) {
            return false;
          }
          return true;
        },
      },
    },
  ],
};
