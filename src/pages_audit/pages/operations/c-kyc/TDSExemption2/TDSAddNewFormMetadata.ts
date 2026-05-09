import { isValid } from "date-fns";
import {
  greaterThanDate,
  lessThanDate,
  utilFunction,
} from "@acuteinfo/common-base";
import { t } from "i18next";
import { GeneralAPI } from "registry/fns/functions";
export const TDSAddNewFormMetadata = {
  form: {
    name: "tds_exemption_form",
    label: "TDSExemptionFormDetail",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    render: {
      ordering: "sequence",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 6,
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
      Divider: {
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
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "BRANCH_CD",
      defaultValue: (_, authState) => {
        return authState?.user?.branchCode ?? "";
      },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "ENTERED_BRANCH_CD",
      defaultValue: (_, authState) => {
        return authState?.user?.branchCode ?? "";
      },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "FORM_TYPE",
      label: "ExemptionType",
      placeholder: "ExemptionType",
      options: async () => await GeneralAPI.getPMISCData("EXEMPTION_TYPE"),
      _optionsKey: () => ["getPMISCData-EXEMPTION_TYPE"],
      required: true,
      validationRun: "all",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ExemptionTypeRequired"] }],
      },
      __EDIT__: { isReadOnly: true },
      postValidationSetCrossFieldValues: async (_, formState) => {
        if (formState?.isSubmitting) return {};
        return {
          FORM_NM: {
            value: "",
            ignoreUpdate: true,
          },
        };
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "FORM_NM",
      label: "FormName",
      placeholder: "FormName",
      dependentFields: ["FORM_TYPE"],
      options: async (dependentValue, formState, _, authState) => {
        if (
          formState?.defaultView === "new" &&
          !dependentValue?.FORM_TYPE?.value
        ) {
          return await GeneralAPI.getPMISCData("TDS_EXEMPTION");
        } else if (dependentValue?.FORM_TYPE?.value) {
          return await GeneralAPI.getPMISCData(
            dependentValue?.FORM_TYPE?.value
          );
        }
        return [];
      },
      _optionsKey: (dependentValue, formState, _, authState) => {
        if (
          formState?.defaultView === "new" &&
          !dependentValue?.FORM_TYPE?.value
        ) {
          return ["getPMISCData", "TDS_EXEMPTION"];
        } else if (dependentValue?.FORM_TYPE?.value) {
          return [`getPMISCData`, dependentValue?.FORM_TYPE?.value];
        }
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["FormNameRequired"] }],
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      __EDIT__: { isReadOnly: true },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "RECEIVED_DT",
      label: "ReceivedDate",
      placeholder: "ReceivedDate",
      defaultValue: (formstate) => {
        return formstate?.WORKING_DATE;
      },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        const receivedDateRaw = currentField?.value;
        const workingDateRaw = authState?.workingDate;

        const isReceivedDateValid = utilFunction?.isValidDate(receivedDateRaw);
        const isWorkingDateValid = utilFunction?.isValidDate(workingDateRaw);

        if (!isReceivedDateValid || !isWorkingDateValid) {
          return;
        }

        const receivedDate = new Date(receivedDateRaw);
        const workingDate = new Date(workingDateRaw);

        if (receivedDate > workingDate) {
          const buttonName = await formState?.MessageBox({
            messageTitle: t("ValidationFailed"),
            message: t("receivedDateValidationMsg"),
            buttonNames: ["Ok"],
            icon: "ERROR",
          });

          if (buttonName === "Ok") {
            return {
              RECEIVED_DT: {
                value: "",
                isFieldFocused: true,
              },
            };
          }
        }
      },
      __EDIT__: { isReadOnly: true },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "EFFECTIVE_DT",
      label: "EffectiveDate",
      placeholder: "EffectiveDate",
      __EDIT__: { isReadOnly: true },
      dependentFields: ["FORM_EXPIRY_DATE"],
      isMaxWorkingDate: true,
      validate: (currentField, dependentField, formState) => {
        const value = currentField?.value;
        const expiryDate = dependentField?.FORM_EXPIRY_DATE?.value;
        const effectiveDate = new Date(value);
        const workingDate = new Date(formState?.WORKING_DATE);

        if (!value) return;

        if (!isValid(effectiveDate)) {
          return t("Mustbeavaliddate");
        }

        if (greaterThanDate(effectiveDate, workingDate, { ignoreTime: true })) {
          return t("effectiveDateValidationMsg");
        }

        if (
          expiryDate &&
          isValid(new Date(expiryDate)) &&
          !lessThanDate(effectiveDate, new Date(expiryDate), {
            ignoreTime: true,
          })
        ) {
          return t("effectiveLessThanExpiryMsg");
        }
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "FORM_EXPIRY_DATE",
      label: "ExpiryDate",
      placeholder: "ExpiryDate",
      __EDIT__: {
        isReadOnly: true,
      },
      required: true,
      isMinWorkingDate: true,
      dependentFields: ["EFFECTIVE_DT"],
      runValidationOnDependentFieldsChange: true,
      validate: (currentField, dependentField, formState) => {
        const value = currentField?.value;
        const effectiveDate = dependentField?.EFFECTIVE_DT?.value;
        const expiryDate = new Date(value);
        const effectiveDateObj = new Date(effectiveDate);
        const workingDate = new Date(formState?.WORKING_DATE);

        if (!value) {
          return t("pleaseEnterExpiryDateMsg");
        }

        if (!isValid(expiryDate)) {
          return t("Mustbeavaliddate");
        }

        if (lessThanDate(expiryDate, workingDate, { ignoreTime: true })) {
          return t("expiryGreaterOrEqualWorkingMsg");
        }

        if (
          effectiveDate &&
          isValid(effectiveDateObj) &&
          !greaterThanDate(expiryDate, effectiveDateObj, { ignoreTime: true })
        ) {
          return t("expiryGreaterThanEffectiveMsg");
        }
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "TDS_LIMIT",
      label: "ExemptionLimit",
      placeholder: "ExemptionLimit",
      defaultValue: "0.00",
      maxLength: 13,
      __EDIT__: {
        isReadOnly: true,
      },
      dependentFields: ["FORM_TYPE"],
      isReadOnly: (field, dependentFields, formState) => {
        const ExemptionType = dependentFields?.FORM_TYPE?.value;
        if (ExemptionType === "TDS_EXEMPTION") {
          return true;
        }
        return false;
      },
      setValueOnDependentFieldsChange: (dependentFields) => {
        const ExemptionType = dependentFields?.FORM_TYPE?.value;
        if (ExemptionType === "TDS_EXEMPTION") {
          return "";
        } else return null;
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "rateOfInt",
      },
      name: "TDS_RATE",
      label: "Rate",
      placeholder: "0.00",
      maxPercent: 99.99,
      defaultValue: ".00",
      fullWidth: true,
      decimalScale: 2,
      FormatProps: {
        allowNegative: false,
        isAllowed: ({ floatValue, value, formattedValue }) =>
          value === "" ||
          (!value.startsWith("00") && (floatValue ?? 0) <= 99.99),
      },
      dependentFields: ["FORM_TYPE"],
      __EDIT__: {
        isReadOnly: true,
      },
      isReadOnly: (field, dependentFields, formState) => {
        const ExemptionType = dependentFields?.FORM_TYPE?.value;
        if (ExemptionType === "TDS_EXEMPTION") {
          return true;
        }
        return false;
      },
      setValueOnDependentFieldsChange: (dependentFields) => {
        const ExemptionType = dependentFields?.FORM_TYPE?.value;
        if (ExemptionType === "TDS_EXEMPTION") {
          return "";
        } else return null;
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "TDS_CERTI_DETAILS",
      label: "ExemptionDetails",
      placeholder: "ExemptionDetails",
      type: "text",
      dependentFields: ["FORM_TYPE"],
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      __EDIT__: {
        isReadOnly: true,
        setValueOnDependentFieldsChange: (dependentFields) => {},
      },
      isReadOnly: (field, dependentFields, formState) => {
        const ExemptionType = dependentFields?.FORM_TYPE?.value;
        if (ExemptionType === "TDS_EXEMPTION") {
          return true;
        }
        return false;
      },
      setValueOnDependentFieldsChange: (dependentFields) => {
        const ExemptionType = dependentFields?.FORM_TYPE?.value;
        if (ExemptionType === "TDS_EXEMPTION") {
          return "";
        } else return null;
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 4.8, xl: 4 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "FIN_INT_AMT",
      label: "ProjectedFinInt",
      placeholder: "ProjectedFinInt",
      defaultValue: "0.00",
      maxLength: 11,
      __EDIT__: {
        isReadOnly: true,
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "SUBMISSION_DT",
      label: "SubmissiontoIT",
      placeholder: "SubmissiontoIT",
      __EDIT__: {
        isReadOnly: true,
      },
      isMinWorkingDate: true,
      validate: (currentField, dependentField, formState) => {
        const submissionDate = new Date(currentField?.value);
        const workingDate = new Date(formState?.WORKING_DATE);

        if (!currentField?.value) return;

        if (!isValid(submissionDate)) {
          return t("Mustbeavaliddate");
        }

        if (
          lessThanDate(submissionDate, workingDate, {
            ignoreTime: true,
          })
        ) {
          return t("submissionGreaterOrEqualWorkingMsg");
        }
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "datetimePicker",
      },
      name: "ENTERED_DATE",
      label: "EnteredDate",
      placeholder: "EnteredDate",
      isReadOnly: true,
      format: "dd/MM/yyyy HH:mm:ss",
      defaultValue: (fs) => {
        return fs.WORKING_DATE;
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "hidden",
      },
      defaultValue: "N",
      name: "UPLOAD",
    },
    {
      render: {
        componentType: "checkbox",
      },
      defaultValue: true,
      name: "ACTIVE",
      label: "Active",
      validationRun: "onChange",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 1, xl: 1 },
      __NEW__: {
        isReadOnly: () => true,
      },
      __EDIT__: {
        isReadOnly: (fieldValue, dependentFields, formState) => {
          const rowData = formState?.rowData ?? {};
          const isReadOnlyCondition =
            rowData.CONFIRMED === "N" ||
            rowData.UPLOAD === "Y" ||
            !fieldValue?.value;
          return isReadOnlyCondition;
        },
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "INACTIVE_DT",
      label: "InactiveDate",
      placeholder: "InactiveDate",
      isReadOnly: true,
      dependentFields: ["ACTIVE"],
      setValueOnDependentFieldsChange: (dependentFields, formstate) => {
        if (
          dependentFields?.ACTIVE?.value === true ||
          dependentFields?.ACTIVE?.value === ""
        ) {
          return "";
        } else {
          return formstate?.WORKING_DATE;
        }
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "divider",
      },
      name: "DEVIDER9",
      defaultValue: (formState) => {
        return t("TDSExenotionFormNote", {
          Details:
            formState?.state?.tabsApiResctx?.[0]?.PARA_28 === "C"
              ? t("customerId")
              : formState?.state?.tabsApiResctx?.[0]?.PARA_28 === "P"
              ? "PAN"
              : "",
        });
      },
      DividerProps: {
        sx: { color: "red", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
  ],
};
