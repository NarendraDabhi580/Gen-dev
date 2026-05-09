import * as API from "../api";
import { getPMISCData } from "../api";
import { addMonths, format, isValid } from "date-fns";
import { utilFunction } from "@acuteinfo/common-base";
import { handleDisplayMessages } from "components/utilFunction/function";

export const termLoan_metadata = {
  form: {
    name: "termLoan_tab_form",
    label: "",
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
        componentType: "divider",
      },
      name: "recommendbydivider_ignoreField",
      label: "RecommendedBy",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "RECOMMENED_NM",
      label: "Name",
      placeholder: "SelectName",
      options: () => API.getAdvDirectorNameTypeOP({ A_ROLE_IND: "R" }),
      _optionsKey: () => ["getAdvDirectorNameTypeOP-R"],
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "SANCTIONED_BY",
      label: "SanctionedBy",
      options: () => API.getAdvDirectorNameTypeOP({ A_ROLE_IND: "S" }),
      _optionsKey: () => ["getAdvDirectorNameTypeOP-S"],
      placeholder: "SelectSanctionedBy",
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "RESOLUTION_NO",
      label: "ResolutionNo",
      type: "text",
      maxLength: 50,
      className: "textInputFromRight",
      placeholder: "EnterResolutionNo",
      textFieldStyle: {
        "& .MuiInputBase-input::placeholder": {
          textAlign: "left",
        },
      },
      autoComplete: "off",
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },

    {
      render: {
        componentType: "divider",
      },
      name: "Advancesdivider_ignoreField",
      label: "AdvancesBelongsToDirector",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "DAY_BOOK_GRP_CD",
      label: "Name",
      options: () => API.getAdvDirectorNameTypeOP({ A_ROLE_IND: "D" }),
      _optionsKey: () => ["getAdvDirectorNameTypeOP-D"],
      placeholder: "SelectName",
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "PATH_SIGN",
      label: "NatureOfInterest",
      type: "text",
      maxLength: 100,
      placeholder: "EnterNatureOfInterest",
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "DAY_BOOK_REVRS_GRP_CD",
      label: "Relationship",
      options: () => getPMISCData("RELATIONSHIP"),
      _optionsKey: () => ["getPMISCData-RELATIONSHIP"],
      placeholder: "SelectRelationship",
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "PTS",
      label: "SegmentPTS",
      options: (dependentValue, formState, _, authState) =>
        API.getSegmentPTSOp({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getSegmentPTSOp",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      dependentFields: ["SANCTIONED_AMT", "SANCTION_DT"],
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};

        if (
          formState?.INT_RATE_BASE_ON &&
          formState?.INT_RATE_BASE_ON === "S"
        ) {
          let postData = await API.getInterestRate({
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD:
              formState?.formMode !== "new"
                ? formState?.BRANCH_CD ?? ""
                : authState?.user?.branchCode ?? "",
            ACCT_TYPE: formState?.ACCT_TYPE ?? "",
            ACCT_CD: formState?.ACCT_CD ?? "",
            CUSTOMER_ID: formState?.CUSTOMER_ID ?? "",
            PARSE_CODE: currentField?.value ?? "",
            WORKING_DATE: authState?.workingDate ?? "",
            SANCTIONED_AMT: dependentFieldValues?.SANCTIONED_AMT?.value ?? "",
            SANCTION_DT: Boolean(dependentFieldValues?.SANCTION_DT?.value)
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.SANCTION_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            SCREEN_REF: formState?.docCD ?? "",
          });

          let returnVal;

          for (const obj of postData?.[0]?.MSG) {
            const continueProcess = await formState?.showMessageBox(obj);
            if (!continueProcess) {
              break;
            }
            if (obj?.O_STATUS === "0") {
              returnVal = postData[0];
            }
          }

          return {
            INT_RATE:
              returnVal !== ""
                ? {
                    value: returnVal?.INT_RATE ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
            PENAL_RATE:
              returnVal !== ""
                ? {
                    value: returnVal?.PENAL_RATE ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
            AG_CLR_RATE:
              returnVal !== ""
                ? {
                    value: returnVal?.AG_CLR_RATE ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
            INSURANCE_EXPIRY_PENAL_RT:
              returnVal !== ""
                ? {
                    value: returnVal?.INSURANCE_EXPIRY_PENAL_RT ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
            STOCK_EXPIRY_PENAL_RT:
              returnVal !== ""
                ? {
                    value: returnVal?.STOCK_EXPIRY_PENAL_RT ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
          };
        }
        return {};
      },
      placeholder: "SelectSegmentPTS",
      type: "text",
      __NEW__: {
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      GridProps: { xs: 12, sm: 3.6, md: 2.6, lg: 2, xl: 1.6 },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "PTS_ignoreField",
      label: "..",
      // type: "text",
      __NEW__: {
        shouldExclude() {
          return true;
        },
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        if (Boolean(formState?.formMode) && formState?.formMode === "view") {
          return true;
        } else {
          return false;
        }
      },
      GridProps: {
        xs: 12,
        sm: 0.4,
        md: 0.4,
        lg: 0.4,
        xl: 0.4,
        sx: { px: "0 !important", "& button": { minWidth: "10px" } },
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "RATING_CD",
      label: "Rating",
      isReadOnly: true,
      placeholder: "",
      type: "text",
      // ignoreInSubmit: true,
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "PURPOSE_CD",
      label: "Purpose",
      options: (dependentValue, formState, _, authState) =>
        API.getPurposeTypeOP({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getPurposeTypeOP",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      placeholder: "SelectPurpose",
      type: "text",
      dependentFields: ["SANCTIONED_AMT", "SANCTION_DT"],
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};

        if (
          currentField?.value &&
          formState?.INT_RATE_BASE_ON &&
          formState?.INT_RATE_BASE_ON === "P"
        ) {
          let postData = await API.getInterestRate({
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD:
              formState?.formMode !== "new"
                ? formState?.BRANCH_CD ?? ""
                : authState?.user?.branchCode ?? "",
            ACCT_TYPE: formState?.ACCT_TYPE ?? "",
            ACCT_CD: formState?.ACCT_CD ?? "",
            CUSTOMER_ID: formState?.CUSTOMER_ID ?? "",
            PARSE_CODE: currentField?.value ?? "",
            WORKING_DATE: authState?.workingDate ?? "",
            SANCTIONED_AMT: dependentFieldValues?.SANCTIONED_AMT?.value ?? "",
            SANCTION_DT: Boolean(dependentFieldValues?.SANCTION_DT?.value)
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.SANCTION_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            SCREEN_REF: formState?.docCD ?? "",
          });

          let returnVal;

          for (const obj of postData?.[0]?.MSG) {
            const continueProcess = await formState?.showMessageBox(obj);
            if (!continueProcess) {
              break;
            }
            if (obj?.O_STATUS === "0") {
              returnVal = postData[0];
            }
          }

          return {
            INT_RATE:
              returnVal !== ""
                ? {
                    value: returnVal?.INT_RATE ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
            PENAL_RATE:
              returnVal !== ""
                ? {
                    value: returnVal?.PENAL_RATE ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
            AG_CLR_RATE:
              returnVal !== ""
                ? {
                    value: returnVal?.AG_CLR_RATE ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
            INSURANCE_EXPIRY_PENAL_RT:
              returnVal !== ""
                ? {
                    value: returnVal?.INSURANCE_EXPIRY_PENAL_RT ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
            STOCK_EXPIRY_PENAL_RT:
              returnVal !== ""
                ? {
                    value: returnVal?.STOCK_EXPIRY_PENAL_RT ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
          };
        }
        return {};
      },
      __NEW__: {
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      GridProps: { xs: 12, sm: 3.6, md: 2.6, lg: 2, xl: 1.6 },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "PURPOSE_ignoreField",
      label: "..",
      endsIcon: "",
      type: "text",
      rotateIcon: "scale(2)",
      placeholder: "",
      __NEW__: {
        shouldExclude() {
          return true;
        },
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        if (Boolean(formState?.formMode) && formState?.formMode === "view") {
          return true;
        } else {
          return false;
        }
      },
      GridProps: {
        xs: 12,
        sm: 0.4,
        md: 0.4,
        lg: 0.4,
        xl: 0.4,
        sx: { px: "0 !important", "& button": { minWidth: "10px" } },
      },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "PARENT_GROUP",
      label: "Priority",
      options: (dependentValue, formState, _, authState) =>
        API.getPrioritParentTypeOP({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getPrioritParentTypeOP",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["Priorityisrequired"] }],
      },
      validationRun: "all",
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (currentField?.value) {
          return {
            PRIO_CD: { value: "", ignoreUpdate: true },
            SUB_PRIO_CD: { value: "" },
          };
        }
      },
      placeholder: "SelectPriority",
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "PRIO_CD",
      label: "",
      dependentFields: ["PARENT_GROUP"],
      options: (dependentValue, formState, _, authState) =>
        API.getPrioritMainTypeOP({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
          dependentValue: dependentValue,
        }),
      _optionsKey: (dependentValue, __, ___, authState) => {
        return [
          "getPrioritMainTypeOP",
          authState?.companyID,
          authState?.user?.branchCode,
          dependentValue?.PARENT_GROUP?.value,
        ];
      },
      validationRun: "all",
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (currentField?.value) {
          return {
            SUB_PRIO_CD: { value: "" },
          };
        }
      },
      // setValueOnDependentFieldsValueChange: () => {
      //   return "";
      // },
      placeholder: "",
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "SUB_PRIO_CD",
      label: "Weaker",
      dependentFields: ["PRIO_CD"],
      options: (dependentValue, formState, _, authState) =>
        API.getPriorityWeakerTypeOP({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
          dependentValue: dependentValue,
        }),
      _optionsKey: (dependentValue, __, ___, authState) => {
        return [
          "getPriorityWeakerTypeOP",
          authState?.companyID,
          authState?.user?.branchCode,
          dependentValue?.PRIO_CD?.value,
        ];
      },
      // setValueOnDependentFieldsValueChange: () => {
      //   return "";
      // },
      placeholder: "SelectWeaker",
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "PRIORITY_CD",
      label: "",
      isReadOnly: true,
      dependentFields: ["SUB_PRIO_CD", "PRIO_CD", "PARENT_GROUP"],
      setValueOnDependentFieldsChange: (dependentFields) => {
        const subPrioCd: string = dependentFields.SUB_PRIO_CD.value ?? "";
        const prioCd: string = dependentFields.PRIO_CD.value ?? "";
        const parentGroup: string = dependentFields.PARENT_GROUP.value ?? "";
        if (Boolean(subPrioCd || prioCd || parentGroup)) {
          let newValue = prioCd.trim() + parentGroup.trim() + subPrioCd.trim();
          if (newValue.length < 12) {
            newValue = newValue?.padEnd(12, " ");
          }
          return newValue;
        } else {
          return null;
        }
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "PRIORITY_ignoreField",
      label: "..",
      endsIcon: "",
      type: "text",
      rotateIcon: "scale(2)",
      placeholder: "",
      __NEW__: {
        shouldExclude() {
          return true;
        },
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        if (Boolean(formState?.formMode) && formState?.formMode === "view") {
          return true;
        } else {
          return false;
        }
      },
      GridProps: {
        xs: 12,
        sm: 0.4,
        md: 0.4,
        lg: 0.4,
        xl: 0.4,
        sx: { px: "0 !important", "& button": { minWidth: "10px" } },
      },
    },
    // {
    //   render: {
    //     componentType: "hidden",
    //   },
    //   name: "PRIORITY_CD",
    //   label: "",
    //   isReadOnly: true,
    //   required: true,
    //   schemaValidation: {
    //     type: "string",
    //     rules: [{ name: "required", params: ["ThisFieldisrequired"] }],
    //   },
    //   GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    // },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "SECURITY_CD",
      label: "Security",
      options: (dependentValue, formState, _, authState) =>
        API.getSecurityTypeOP({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getSecurityTypeOP",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      placeholder: "SelectSecurity",
      type: "text",
      __NEW__: {
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      GridProps: { xs: 12, sm: 3.6, md: 2.6, lg: 2, xl: 1.6 },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "SECURITY_ignoreField",
      label: "..",
      endsIcon: "",
      type: "text",
      rotateIcon: "scale(2)",
      placeholder: "",
      __NEW__: {
        shouldExclude() {
          return true;
        },
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        if (Boolean(formState?.formMode) && formState?.formMode === "view") {
          return true;
        } else {
          return false;
        }
      },
      GridProps: {
        xs: 12,
        sm: 0.4,
        md: 0.4,
        lg: 0.4,
        xl: 0.4,
        sx: { px: "0 !important", "& button": { minWidth: "10px" } },
      },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "NPA_CD",
      label: "NPA",
      options: (dependentValue, formState, _, authState) =>
        API.getNPATypeOP({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getNPATypeOP",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      placeholder: "SelectNPA",
      type: "text",
      __NEW__: {
        defaultValue: "01",
        shouldExclude() {
          return true;
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      isReadOnly: (fieldValue, dependentFields, formState) =>
        API.isReadOnlyOn320Flag(formState?.maintabdata?.DISABLE_NPA),
      GridProps: { xs: 12, sm: 3.6, md: 2.6, lg: 2, xl: 1.6 },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "NPA_ignoreField",
      label: "..",
      endsIcon: "",
      type: "text",
      rotateIcon: "scale(2)",
      placeholder: "",
      __NEW__: {
        shouldExclude() {
          return true;
        },
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        if (Boolean(formState?.formMode) && formState?.formMode === "view") {
          return true;
        } else {
          return false;
        }
      },
      GridProps: {
        xs: 12,
        sm: 0.4,
        md: 0.4,
        lg: 0.4,
        xl: 0.4,
        sx: { px: "0 !important", "& button": { minWidth: "10px" } },
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "NPA_DT",
      label: "NPADate",
      placeholder: "DD/MM/YYYY",
      validate: (value) => {
        if (
          Boolean(value?.value) &&
          !utilFunction.isValidDate(utilFunction.getParsedDate(value?.value))
        ) {
          return "Mustbeavaliddate";
        }
        return "";
      },
      __NEW__: {
        shouldExclude() {
          return true;
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      isReadOnly: (fieldValue, dependentFields, formState) =>
        API.isReadOnlyOn320Flag(formState?.maintabdata?.DISABLE_NPA),
      GridProps: { xs: 12, sm: 3.6, md: 2.6, lg: 2, xl: 1.6 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "CATEG_CD",
      label: "Category",
      options: (dependentValue, formState, _, authState) =>
        API.getCategoryTypeOP({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getCategoryTypeOP",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["Categoryisrequired"] }],
      },
      dependentFields: ["SANCTIONED_AMT", "SANCTION_DT"],
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};

        if (
          currentField?.value &&
          formState?.INT_RATE_BASE_ON &&
          formState?.INT_RATE_BASE_ON === "C"
        ) {
          let postData = await API.getInterestRate({
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD:
              formState?.formMode !== "new"
                ? formState?.BRANCH_CD ?? ""
                : authState?.user?.branchCode ?? "",
            ACCT_TYPE: formState?.ACCT_TYPE ?? "",
            ACCT_CD: formState?.ACCT_CD ?? "",
            CUSTOMER_ID: formState?.CUSTOMER_ID ?? "",
            PARSE_CODE: currentField?.value ?? "",
            WORKING_DATE: authState?.workingDate ?? "",
            SANCTIONED_AMT: dependentFieldValues?.SANCTIONED_AMT?.value ?? "",
            SANCTION_DT: Boolean(dependentFieldValues?.SANCTION_DT?.value)
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.SANCTION_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            SCREEN_REF: formState?.docCD ?? "",
          });

          let returnVal;

          for (const obj of postData?.[0]?.MSG) {
            const continueProcess = await formState?.showMessageBox(obj);
            if (!continueProcess) {
              break;
            }
            if (obj?.O_STATUS === "0") {
              returnVal = postData[0];
            }
          }

          return {
            INT_RATE:
              returnVal !== ""
                ? {
                    value: returnVal?.INT_RATE ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
            PENAL_RATE:
              returnVal !== ""
                ? {
                    value: returnVal?.PENAL_RATE ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
            AG_CLR_RATE:
              returnVal !== ""
                ? {
                    value: returnVal?.AG_CLR_RATE ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
            INSURANCE_EXPIRY_PENAL_RT:
              returnVal !== ""
                ? {
                    value: returnVal?.INSURANCE_EXPIRY_PENAL_RT ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
            STOCK_EXPIRY_PENAL_RT:
              returnVal !== ""
                ? {
                    value: returnVal?.STOCK_EXPIRY_PENAL_RT ?? "",
                    ignoreUpdate: true,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
          };
        } else if (!currentField?.value) {
          return {
            INT_RATE: { value: "", ignoreUpdate: false },
            PENAL_RATE: { value: "", ignoreUpdate: false },
            AG_CLR_RATE: { value: "", ignoreUpdate: false },
            INSURANCE_EXPIRY_PENAL_RT: { value: "", ignoreUpdate: false },
            STOCK_EXPIRY_PENAL_RT: { value: "", ignoreUpdate: false },
          };
        }
        return {};
      },
      placeholder: "SelectCategory",
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "NPA_REASON",
      label: "ForcefullyNPAReason",
      options: (dependentValue) => getPMISCData("npa_reason"),
      _optionsKey: () => ["getPMISCData-npa_reason"],
      placeholder: "SelectForcefullyNPAReason",
      type: "text",
      __NEW__: {
        shouldExclude() {
          return true;
        },
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },

    {
      render: {
        componentType: "divider",
      },
      name: "loanDTLdivider_ignoreField",
      label: "LoanDetail",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "APPLY_DT",
      label: "Application",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ApplicationIsRequired"] }],
      },
      placeholder: "DD/MM/YYYY",
      validate: (value) => {
        if (
          Boolean(value?.value) &&
          !utilFunction.isValidDate(utilFunction.getParsedDate(value?.value))
        ) {
          return "Mustbeavaliddate";
        }
        return "";
      },
      dependentFields: ["SANCTION_DT"],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        const request = {
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD:
            formState?.formMode !== "new"
              ? formState?.BRANCH_CD ?? ""
              : authState?.user?.branchCode ?? "",
          APPLY_DT: Boolean(currentField?.value)
            ? format(
                utilFunction.getParsedDate(currentField?.value),
                "dd/MMM/yyyy"
              )
            : "",
          SANCTION_DT: Boolean(dependentFieldValues?.SANCTION_DT?.value)
            ? format(
                utilFunction.getParsedDate(
                  dependentFieldValues?.SANCTION_DT?.value
                ),
                "dd/MMM/yyyy"
              )
            : "",
          WORKING_DATE: authState?.workingDate ?? "",
        };
        let postData = await API.validateApplyDT({ ...request });
        let response_messages: any[] = [];
        if (postData && postData && Array.isArray(postData)) {
          response_messages = postData;
        }
        if (response_messages?.length > 0) {
          const messagebox = async (msgTitle, msg, buttonNames, status) => {
            let buttonName = await formState.MessageBox({
              messageTitle: msgTitle,
              message: msg,
              buttonNames: buttonNames,
              icon:
                status === "9"
                  ? "WARNING"
                  : status === "99"
                  ? "CONFIRM"
                  : status === "999"
                  ? "ERROR"
                  : status === "0" && "SUCCESS",
            });
            return { buttonName, status };
          };
          for (let i = 0; i < response_messages?.length; i++) {
            if (response_messages[i]?.O_STATUS !== "0") {
              let btnName = await messagebox(
                response_messages[i]?.O_MSG_TITLE ??
                  response_messages[i]?.O_STATUS === "999"
                  ? "ValidationFailed"
                  : response_messages[i]?.O_STATUS === "99"
                  ? "Confirmation"
                  : response_messages[i]?.O_STATUS === "9"
                  ? "Alert"
                  : "",
                response_messages[i]?.O_MESSAGE,
                response_messages[i]?.O_STATUS === "99"
                  ? ["Yes", "No"]
                  : ["Ok"],
                response_messages[i]?.O_STATUS
              );
              if (btnName?.status === "999" || btnName?.buttonName === "No") {
                return {
                  APPLY_DT: { value: "", isFieldFocused: true },
                };
              }
            }
          }
        } else {
          return {};
        }
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "SANCTION_DT",
      label: "Sanction",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["SanctionIsRequired"] }],
      },
      placeholder: "DD/MM/YYYY",
      validate: (value) => {
        if (
          Boolean(value?.value) &&
          !utilFunction.isValidDate(utilFunction.getParsedDate(value?.value))
        ) {
          return "Mustbeavaliddate";
        }
        return "";
      },
      dependentFields: [
        "CATEG_CD",
        "PURPOSE_CD",
        "PTS",
        "SANCTIONED_AMT",
        "APPLY_DT",
        "INS_START_DT",
        "DISBURSEMENT_DT",
      ],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        const sanctionDt = currentField?.value;
        if (Boolean(currentField?.value)) {
          const monthCount = !isNaN(Number(formState?.PARA_297))
            ? Number(formState?.PARA_297)
            : 0;
          const dueDt = addMonths(new Date(sanctionDt), monthCount);
          const request = {
            COMP_CD: authState?.companyID,
            BRANCH_CD:
              formState?.formMode !== "new"
                ? formState?.BRANCH_CD ?? ""
                : authState?.user?.branchCode ?? "",
            ACCT_TYPE: formState?.ACCT_TYPE ?? "",
            ACCT_CD: formState?.ACCT_CD ?? "",
            CUSTOMER_ID: formState?.CUSTOMER_ID ?? "",
            CATEG_CD: dependentFieldValues?.CATEG_CD?.value ?? "",
            PURPOSE_CD: dependentFieldValues?.PURPOSE_CD?.value ?? "",
            PTS: dependentFieldValues?.PTS?.value ?? "",
            INT_RATE_BASE_ON: formState?.INT_RATE_BASE_ON ?? "",
            SANCTIONED_AMT: dependentFieldValues?.SANCTIONED_AMT?.value ?? "",
            SANCTION_DT: Boolean(currentField?.value)
              ? format(
                  utilFunction.getParsedDate(currentField?.value),
                  "dd/MMM/yyyy"
                )
              : "",
            APPLY_DT: Boolean(dependentFieldValues?.APPLY_DT?.value)
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.APPLY_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            INS_START_DT: Boolean(dependentFieldValues?.INS_START_DT?.value)
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.INS_START_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            DISBURSEMENT_DT: Boolean(
              dependentFieldValues?.DISBURSEMENT_DT?.value
            )
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.DISBURSEMENT_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            WORKING_DATE: authState?.workingDate,
          };
          let postData = await API.validateSanctionDT({ ...request });
          let postValue = postData?.[0];
          if (postData?.length > 0) {
            const response: any = await handleDisplayMessages(
              postData?.[0]?.MSG,
              formState?.MessageBox
            );

            if (response?.O_STATUS === "0") {
              if (postData?.[0]?.SET_RATE === "Y") {
                return {
                  STOCK_EXPIRY_PENAL_RT: {
                    value: postValue?.STOCK_EXPIRY_PENAL_RT ?? "",
                  },
                  INT_RATE: { value: postValue?.INT_RATE ?? "" },
                  AG_CLR_RATE: { value: postValue?.AG_CLR_RATE ?? "" },
                  PENAL_RATE: { value: postValue?.PENAL_RATE ?? "" },
                  INSURANCE_EXPIRY_PENAL_RT: {
                    value: postValue?.INSURANCE_EXPIRY_PENAL_RT ?? "",
                  },
                  DISBURSEMENT_DT: {
                    value: postValue?.DISBURSEMENT_DT ?? "",
                    ignoreUpdate: true,
                  },
                  INST_DUE_DT: { value: postValue?.INST_DUE_DT ?? "" },
                  INS_START_DT: {
                    value: postValue?.INS_START_DT ?? "",
                    ignoreUpdate: true,
                  },
                };
              } else {
                const getValue = (field) => {
                  if (formState?.GPARAM155 === "Y") {
                    return formState?.maintabdata?.[field] ?? "";
                  }
                  return postValue?.[field]
                    ? postValue?.[field]
                    : formState?.maintabdata?.[field] ?? "";
                };
                return {
                  DISBURSEMENT_DT: {
                    value: getValue("DISBURSEMENT_DT"),
                    ignoreUpdate: true,
                  },
                  INST_DUE_DT: {
                    value: getValue("INST_DUE_DT"),
                  },
                  INS_START_DT: {
                    value: getValue("INS_START_DT"),
                    ignoreUpdate: true,
                  },
                };
              }
            } else {
              return {
                SANCTION_DT: { value: "", isFieldFocused: true },
              };
            }
          }
        }
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "DISBURSEMENT_DT",
      label: "Disbursement",
      required: true,
      placeholder: "DD/MM/YYYY",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["DisbursementIsRequired"] }],
      },
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (Boolean(formState?.GPARAM155) && formState?.GPARAM155 === "Y") {
          return true;
        }
        return false;
      },
      validate: (value) => {
        if (
          Boolean(value?.value) &&
          !utilFunction.isValidDate(utilFunction.getParsedDate(value?.value))
        ) {
          return "Mustbeavaliddate";
        }
        return "";
      },
      dependentFields: ["SANCTION_DT", "INSTALLMENT_TYPE"],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};

        const formatDate = (date?: string) =>
          date ? format(utilFunction.getParsedDate(date), "dd/MMM/yyyy") : "";
        const disbursementDt = formatDate(currentField?.value);
        const oldDisbursementDt = formatDate(formState?.DISBURSEMENT_DT);
        const payload = {
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD:
            formState?.formMode !== "new"
              ? formState?.BRANCH_CD ?? ""
              : authState?.user?.branchCode ?? "",
          DISBURSEMENT_DT: disbursementDt,
          SANCTION_DT: formatDate(dependentFieldValues?.SANCTION_DT?.value),
          WORKING_DATE: authState?.workingDate ?? "",
          INSTALLMENT_TYPE: dependentFieldValues?.INSTALLMENT_TYPE?.value ?? "",
        };
        const postData = await API.validateDisbDT(payload);
        let apiResult = {};
        if (postData?.length > 0) {
          const response: any = await handleDisplayMessages(
            postData?.[0]?.MSG,
            formState?.MessageBox
          );

          if (response?.O_STATUS === "0") {
            apiResult = {
              INS_START_DT: {
                value: postData?.[0]?.INS_START_DT,
                ignoreUpdate: true,
              },
              INT_SKIP_REASON_TRAN_CD: {
                value: postData?.[0]?.INT_SKIP_REASON_TRAN_CD,
                ignoreUpdate: true,
              },
            };
          } else {
            apiResult = {
              DISBURSEMENT_DT: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: true,
              },
            };
          }
        }
        if (
          formState?.formMode === "edit" &&
          disbursementDt !== oldDisbursementDt
        ) {
          apiResult = {
            ...apiResult,
            INST_DUE_DT: { value: "" },
            INT_SKIP_FLAG: { value: "", ignoreUpdate: true },
          };
        }
        return apiResult;
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        if (
          formState?.formMode !== "new" &&
          formState?.DISABLE_DISBURSEMENT_DT === "Y"
        ) {
          return true;
        } else {
          return false;
        }
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "FILE_NO",
      label: "FileNo",
      type: "text",
      maxLength: 20,
      placeholder: "EnterFileNo",
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "select",
      },
      name: "INSTALLMENT_TYPE",
      label: "InstallmentType",
      options: [
        { label: "Daily", value: "D" },
        { label: "Monthly", value: "M" },
        { label: "Quarterly", value: "Q" },
        { label: "Half-Yearly", value: "H" },
        { label: "Yearly", value: "Y" },
        { label: "On Expiry", value: "E" },
      ],
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["InstallmentTypeisrequired"] }],
      },
      __NEW__: {
        defaultValue: (fs) => {
          return fs?.defaultInstallmentTypectx ?? "";
        },
      },
      defaultOptionLabel: "SelectInstallmentType",
      type: "text",
      isReadOnly: (fieldValue, dependentFields, formState) =>
        API.isReadOnlyOn320Flag(formState?.DISABLE_INSTALLMENT_TYPE),
      dependentFields: [
        "SANCTION_DT",
        "DISBURSEMENT_DT",
        "INST_NO",
        "INS_START_DT",
        "INT_RATE",
        "LIMIT_AMOUNT",
        "TYPE_CD",
        "INT_SKIP_FLAG",
        "INT_SKIP_REASON_TRAN_CD",
      ],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        let postData = await API.validateInstType({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD:
            formState?.formMode !== "new"
              ? formState?.BRANCH_CD ?? ""
              : authState?.user?.branchCode ?? "",
          WORKING_DATE: authState?.workingDate ?? "",
          SANCTION_DT: Boolean(dependentFieldValues?.SANCTION_DT?.value)
            ? format(
                utilFunction.getParsedDate(
                  dependentFieldValues?.SANCTION_DT?.value
                ),
                "dd/MMM/yyyy"
              )
            : "",
          DISBURSEMENT_DT: Boolean(dependentFieldValues?.DISBURSEMENT_DT?.value)
            ? format(
                utilFunction.getParsedDate(
                  dependentFieldValues?.DISBURSEMENT_DT?.value
                ),
                "dd/MMM/yyyy"
              )
            : "",
          INSTALLMENT_TYPE: currentField?.value ?? "",
          INST_NO: dependentFieldValues?.INST_NO?.value ?? "",
          INS_START_DT: Boolean(dependentFieldValues?.INS_START_DT?.value)
            ? format(
                utilFunction.getParsedDate(
                  dependentFieldValues?.INS_START_DT?.value
                ),
                "dd/MMM/yyyy"
              )
            : "",
          INT_RATE: dependentFieldValues?.INT_RATE?.value ?? "",
          LIMIT_AMOUNT: dependentFieldValues?.LIMIT_AMOUNT?.value ?? "",
          TYPE_CD: dependentFieldValues?.TYPE_CD?.value ?? "",
          INT_SKIP_FLAG: dependentFieldValues?.INT_SKIP_FLAG?.value ?? "",
          INT_SKIP_REASON_TRAN_CD:
            dependentFieldValues?.INT_SKIP_REASON_TRAN_CD?.value ?? "",
        });
        let response_messages: any[] = [];
        if (
          postData &&
          postData?.[0]?.MSG &&
          Array.isArray(postData?.[0]?.MSG)
        ) {
          response_messages = postData?.[0]?.MSG;
        }
        if (response_messages?.length > 0) {
          const messagebox = async (msgTitle, msg, buttonNames, status) => {
            let buttonName = await formState.MessageBox({
              messageTitle: msgTitle,
              message: msg,
              buttonNames: buttonNames,
              icon:
                status === "9"
                  ? "WARNING"
                  : status === "99"
                  ? "CONFIRM"
                  : status === "999"
                  ? "ERROR"
                  : status === "0" && "SUCCESS",
            });
            return { buttonName, status };
          };
          for (let i = 0; i < response_messages?.length; i++) {
            if (response_messages[i]?.O_STATUS !== "0") {
              let btnName = await messagebox(
                response_messages[i]?.O_MSG_TITLE ??
                  response_messages[i]?.O_STATUS === "999"
                  ? "ValidationFailed"
                  : response_messages[i]?.O_STATUS === "99"
                  ? "Confirmation"
                  : response_messages[i]?.O_STATUS === "9"
                  ? "Alert"
                  : "",
                response_messages[i]?.O_MESSAGE,
                response_messages[i]?.O_STATUS === "99"
                  ? ["Yes", "No"]
                  : ["Ok"],
                response_messages[i]?.O_STATUS
              );
              if (btnName?.status === "999" || btnName?.buttonName === "No") {
                return {
                  INSTALLMENT_TYPE: {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: true,
                  },
                };
              }
            } else {
              return {
                INST_RS: { value: postData?.[0]?.INST_RS ?? "" },
                INS_START_DT: {
                  value: postData?.[0]?.INS_START_DT ?? "",
                  ignoreUpdate: true,
                },
                INST_DUE_DT: { value: postData?.[0]?.INST_DUE_DT ?? "" },
                INT_SKIP_REASON_TRAN_CD: {
                  value: postData?.[0]?.INT_SKIP_REASON_TRAN_CD ?? "",
                  ignoreUpdate: true,
                },
              };
            }
          }
        }
        return {};
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "PACKET_NO",
      label: "PacketNo",
      type: "text",
      placeholder: "EnterPacketNo",
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (Boolean(formState?.tabFlag) && formState?.tabFlag === "GDL") {
          return false;
        }
        return true;
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        if (Boolean(formState?.tabFlag) && formState?.tabFlag === "GDL") {
          return true;
        }
        return false;
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "DESCRIPTION",
      label: "Description",
      type: "text",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["DescriptionisRequired"] }],
      },
      placeholder: "EnterDescription",
      ignoreInSubmit: (dependentField, formState, currentField) => {
        if (Boolean(formState?.tabFlag) && formState?.tabFlag === "GDL") {
          return false;
        }
        return true;
      },
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        /// Remain to add screen flag in formstate and also check gold loan tab
        if (Boolean(formState?.tabFlag) && formState?.tabFlag === "GDL") {
          return false;
        }
        return true;
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "divider",
      },
      name: "amountdivider_ignoreField",
      label: "Amount",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "APPLIED_AMT",
      label: "AppliedAmt",
      type: "text",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["AppliedIsRequired"] }],
      },
      FormatProps: {
        allowNegative: false,
        isAllowed: (values) => {
          if (values?.value?.length > 13) {
            return false;
          }
          return true;
        },
      },
      autoComplete: "off",
      // textFieldStyle: {
      //   "& .MuiInputLabel-formControl": {
      //     right: "0",
      //     left: "auto",
      //   },
      // },
      // isReadOnly: true,
      // dependentFields: ["SERVICE_TAX", "CHEQUE_TOTAL"],
      // runValidationOnDependentFieldsChange: true,
      // validate: (currentField, dependentFields, formState) => {
      //   if (
      //     Number(dependentFields.SERVICE_TAX.value) *
      //       Number(dependentFields.CHEQUE_TOTAL.value) >
      //     Number(currentField.value)
      //   ) {
      //     return "balance is less than service-charge";
      //   }
      //   return "";
      // },
      dependentFields: ["SANCTIONED_AMT"],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        const appliedAmt = parseFloat(currentField?.value);
        const sanctionedAmt = parseFloat(
          dependentFieldValues?.SANCTIONED_AMT?.value
        );
        if (formState?.isSubmitting) return {};
        if (appliedAmt && appliedAmt <= 0) {
          const Msg = await formState?.MessageBox({
            messageTitle: "ValidationFailed",
            message: "Applied Amount should be greater than zero.",
            buttonNames: ["OK"],
            icon: "ERROR",
          });
          if (Msg === "OK") {
            return {
              APPLIED_AMT: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: true,
              },
            };
          }
        } else if (sanctionedAmt && appliedAmt < sanctionedAmt) {
          const Msg = await formState?.MessageBox({
            messageTitle: "ValidationFailed",
            message: "Applied Amount can not be less than Sanctioned Amount.",
            buttonNames: ["OK"],
            icon: "ERROR",
          });
          if (Msg === "OK") {
            return {
              APPLIED_AMT: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: true,
              },
            };
          }
        }
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "SANCTIONED_AMT",
      label: "SanctionedAmt",
      maxLength: 13,
      dependentFields: [
        "CATEG_CD",
        "PURPOSE_CD",
        "PTS",
        "SANCTION_DT",
        "APPLIED_AMT",
        "LIMIT_AMOUNT",
        "RECOMMENED_NM",
      ],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        // current, hypo, TL
        if (formState?.isSubmitting) return {};
        if (Boolean(currentField?.value)) {
          const data = await API.validateANCAMT({
            COMP_CD: authState?.companyID,
            BRANCH_CD:
              formState?.formMode !== "new"
                ? formState?.BRANCH_CD ?? ""
                : authState?.user?.branchCode ?? "",
            ACCT_TYPE: formState?.ACCT_TYPE ?? "",
            ACCT_CD: formState?.ACCT_CD ?? "",
            CUSTOMER_ID: formState?.CUSTOMER_ID ?? "",
            CATEG_CD: dependentFieldValues?.CATEG_CD?.value ?? "",
            PURPOSE_CD: dependentFieldValues?.PURPOSE_CD?.value ?? "",
            PTS: dependentFieldValues?.PTS?.value ?? "",
            INT_RATE_BASE_ON: formState?.INT_RATE_BASE_ON ?? "",
            SHARE_ACCT_TYPE: formState?.SHARE_ACCT_TYPE ?? "",
            SHARE_ACCT_CD: formState?.SHARE_ACCT_CD ?? "",
            APPLIED_AMT: dependentFieldValues?.APPLIED_AMT?.value ?? "",
            LIMIT_AMOUNT: dependentFieldValues?.LIMIT_AMOUNT?.value ?? "",
            SANCTIONED_AMT: currentField?.value ?? "",
            SANCTION_DT: Boolean(dependentFieldValues?.SANCTION_DT?.value)
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.SANCTION_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            RECOMMENED_NM: dependentFieldValues?.RECOMMENED_NM?.value ?? "",
            WORKING_DATE: authState?.workingDate ?? "",
            SCREEN_REF: formState?.docCD ?? "",
          });
          if (data?.length > 0) {
            const response: any = await handleDisplayMessages(
              data?.[0]?.MSG,
              formState?.MessageBox
            );

            if (response?.O_STATUS === "0") {
              const AG_CLR_RATE = data?.[0]?.AG_CLR_RATE ?? "";
              const INSURANCE_EXPIRY_PENAL_RT =
                data?.[0]?.INSURANCE_EXPIRY_PENAL_RT ?? "";
              const INT_RATE = data?.[0]?.INT_RATE ?? "";
              const PENAL_RATE = data?.[0]?.PENAL_RATE ?? "";
              const STOCK_EXPIRY_PENAL_RT =
                data?.[0]?.STOCK_EXPIRY_PENAL_RT ?? "";
              return {
                AG_CLR_RATE: { value: AG_CLR_RATE, ignoreUpdate: true },
                INSURANCE_EXPIRY_PENAL_RT: {
                  value: INSURANCE_EXPIRY_PENAL_RT,
                  ignoreUpdate: true,
                },
                INT_RATE: { value: INT_RATE, ignoreUpdate: true },
                PENAL_RATE: { value: PENAL_RATE, ignoreUpdate: true },
                STOCK_EXPIRY_PENAL_RT: {
                  value: STOCK_EXPIRY_PENAL_RT,
                  ignoreUpdate: true,
                },
              };
            } else {
              return {
                SANCTIONED_AMT: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            }
          }
          // let response_messages: any[] = [];
          // if (data && data?.[0]?.MSG && Array.isArray(data?.[0]?.MSG)) {
          //   response_messages = data?.[0]?.MSG;
          // }
          // if (response_messages?.length > 0) {
          //   const messagebox = async (msgTitle, msg, buttonNames, status) => {
          //     let buttonName = await formState.MessageBox({
          //       messageTitle: msgTitle,
          //       message: msg,
          //       buttonNames: buttonNames,
          //       icon:
          //         status === "9"
          //           ? "WARNING"
          //           : status === "99"
          //           ? "CONFIRM"
          //           : status === "999"
          //           ? "ERROR"
          //           : status === "0" && "SUCCESS",
          //     });
          //     return { buttonName, status };
          //   };

          //   for (let i = 0; i < response_messages?.length; i++) {
          //     if (response_messages[i]?.O_STATUS !== "0") {
          //       let btnName = await messagebox(
          //         response_messages[i]?.O_MSG_TITLE ??
          //           response_messages[i]?.O_STATUS === "999"
          //           ? "ValidationFailed"
          //           : response_messages[i]?.O_STATUS === "99"
          //           ? "Confirmation"
          //           : response_messages[i]?.O_STATUS === "9"
          //           ? "Alert"
          //           : "",
          //         response_messages[i]?.O_MESSAGE,
          //         response_messages[i]?.O_STATUS === "99"
          //           ? ["Yes", "No"]
          //           : ["Ok"],
          //         response_messages[i]?.O_STATUS
          //       );
          //       if (btnName?.status === "999" || btnName?.buttonName === "No") {
          //         return {
          //           SANCTIONED_AMT: {
          //             value: "",
          //             isFieldFocused: true,
          //             ignoreUpdate: false,
          //           },
          //         };
          //       }
          //     } else {
          //       const AG_CLR_RATE = data?.[0]?.AG_CLR_RATE ?? "";
          //       const INSURANCE_EXPIRY_PENAL_RT =
          //         data?.[0]?.INSURANCE_EXPIRY_PENAL_RT ?? "";
          //       const INT_RATE = data?.[0]?.INT_RATE ?? "";
          //       const PENAL_RATE = data?.[0]?.PENAL_RATE ?? "";
          //       const STOCK_EXPIRY_PENAL_RT =
          //         data?.[0]?.STOCK_EXPIRY_PENAL_RT ?? "";
          //       return {
          //         AG_CLR_RATE: { value: AG_CLR_RATE },
          //         INSURANCE_EXPIRY_PENAL_RT: {
          //           value: INSURANCE_EXPIRY_PENAL_RT,
          //         },
          //         INT_RATE: { value: INT_RATE },
          //         PENAL_RATE: { value: PENAL_RATE },
          //         STOCK_EXPIRY_PENAL_RT: { value: STOCK_EXPIRY_PENAL_RT },
          //       };
          //     }
          //   }
          // }
        }
        // return {};
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "LIMIT_AMOUNT",
      label: "DisbursedAmount",
      autoComplete: "off",
      type: "text",
      FormatProps: {
        allowNegative: false,
        isAllowed: (values) => {
          if (values?.value?.length > 13) {
            return false;
          }
          return true;
        },
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["DisbursedIsRequired"] }],
      },
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (
          (Boolean(formState?.GPARAM155) && formState?.GPARAM155 === "Y") ||
          (Boolean(formState?.tabFlag) && formState?.tabFlag === "LTL")
        ) {
          return true;
        }
        return false;
      },
      dependentFields: [
        "DISBURSEMENT_DT",
        "INSTALLMENT_TYPE",
        "INST_NO",
        "INS_START_DT",
        "INT_RATE",
        "SANCTIONED_AMT",
        "TYPE_CD",
        "INT_SKIP_FLAG",
        "INT_SKIP_REASON_TRAN_CD",
      ],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (Boolean(currentField?.value)) {
          const data = await API.validateDisbAmount({
            COMP_CD: authState?.companyID,
            BRANCH_CD:
              formState?.formMode !== "new"
                ? formState?.BRANCH_CD ?? ""
                : authState?.user?.branchCode ?? "",
            ACCT_TYPE: formState?.ACCT_TYPE ?? "",
            ACCT_CD: formState?.ACCT_CD ?? "",
            DISBURSEMENT_DT: Boolean(
              dependentFieldValues?.DISBURSEMENT_DT?.value
            )
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.DISBURSEMENT_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            INSTALLMENT_TYPE:
              dependentFieldValues?.INSTALLMENT_TYPE?.value ?? "",
            INST_NO: dependentFieldValues?.INST_NO?.value ?? "",
            INS_START_DT: Boolean(dependentFieldValues?.INS_START_DT?.value)
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.INS_START_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            INT_RATE: dependentFieldValues?.INT_RATE?.value ?? "",
            LIMIT_AMOUNT: currentField?.value ?? "",
            SANCTIONED_AMT: dependentFieldValues?.SANCTIONED_AMT?.value ?? "",
            TYPE_CD: dependentFieldValues?.TYPE_CD?.value ?? "",
            INT_SKIP_FLAG: dependentFieldValues?.INT_SKIP_FLAG?.value ?? "",
            INT_SKIP_REASON_TRAN_CD:
              dependentFieldValues?.INT_SKIP_REASON_TRAN_CD?.value ?? "",
          });
          if (data?.length > 0) {
            const response: any = await handleDisplayMessages(
              data?.[0]?.MSG,
              formState?.MessageBox
            );

            if (response?.O_STATUS === "0") {
              const INST_RS = data?.[0]?.INST_RS ?? "";
              return {
                INST_RS: { value: INST_RS },
                DRAWING_POWER: { value: currentField?.value ?? "" },
              };
            } else {
              return {
                LIMIT_AMOUNT: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          }
        }
        return {};
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        if (
          formState?.formMode !== "new" &&
          formState?.maintabdata?.DISABLE_LIMIT_AMOUNT === "Y"
        ) {
          return true;
        } else {
          return false;
        }
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "select",
      },
      name: "TYPE_CD",
      label: "Type",
      options: [
        { label: "EMI", value: "1" },
        { label: "SIMPLE", value: "2" },
        { label: "SIMPLE with Int.", value: "3" },
        { label: "SIMPLE with Flat", value: "4" },
      ],
      defaultOptionLabel: "SelectType",
      type: "text",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["typeRequired"] }],
      },
      defaultValue: (fs) => {
        return fs?.defaultTypeCdctx ?? "";
      },
      dependentFields: [
        "DISBURSEMENT_DT",
        "INSTALLMENT_TYPE",
        "INST_NO",
        "INS_START_DT",
        "INT_RATE",
        "LIMIT_AMOUNT",
        "INT_SKIP_FLAG",
        "INT_SKIP_REASON_TRAN_CD",
      ],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};

        if (currentField?.value) {
          const request = {
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD:
              formState?.formMode !== "new"
                ? formState?.BRANCH_CD ?? ""
                : authState?.user?.branchCode ?? "",
            DISBURSEMENT_DT: Boolean(
              dependentFieldValues?.DISBURSEMENT_DT?.value
            )
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.DISBURSEMENT_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            INSTALLMENT_TYPE:
              dependentFieldValues?.INSTALLMENT_TYPE?.value ?? "",
            INST_NO: dependentFieldValues?.INST_NO?.value ?? "",
            INS_START_DT: Boolean(dependentFieldValues?.INS_START_DT?.value)
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.INS_START_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            INT_RATE: dependentFieldValues?.INT_RATE?.value ?? "",
            LIMIT_AMOUNT: dependentFieldValues?.LIMIT_AMOUNT?.value ?? "",
            TYPE_CD: currentField?.value ?? "",
            INT_SKIP_FLAG: dependentFieldValues?.INT_SKIP_FLAG?.value ?? "",
            INT_SKIP_REASON_TRAN_CD:
              dependentFieldValues?.INT_SKIP_REASON_TRAN_CD?.value ?? "",
          };
          let postData = await API.getEmi({ ...request });
          if (Array.isArray(postData) && postData?.length > 0) {
            return {
              INST_RS: { value: postData?.[0]?.INST_RS ?? "" },
            };
          } else {
            return {
              INST_RS: { value: "" },
            };
          }
        }
      },
      isReadOnly: (fieldValue, dependentFields, formState) =>
        API.isReadOnlyOn320Flag(formState?.DISABLE_TYPE_CD),
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    // {
    //   render: {
    //     componentType: "formbutton",
    //   },
    //   name: "ornamentDTL_ignoreField",
    //   label: "OrnamentDetails",
    //   placeholder: "",
    //   type: "text",
    //   shouldExclude(fieldData, dependentFieldsValues, formState) {
    //     if (
    //       Boolean(formState?.tabFlag) &&
    //       formState?.tabFlag === "GDL"
    //     ) {
    //       return false;
    //     }
    //     return true;
    //   },
    //   GridProps: { lg: 1, xl: 1 },
    // },
    {
      render: {
        componentType: "formbutton",
      },
      name: "ornamentDTL_ignoreField",
      label: "OrnamentDetails",
      placeholder: "",
      type: "text",
      dependentFields: [
        "PACKET_NO",
        "APPLIED_AMT",
        "SANCTIONED_AMT",
        "DESCRIPTION",
      ],
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (Boolean(formState?.tabFlag) && formState?.tabFlag === "GDL") {
          return false;
        }
        return true;
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "select",
      },
      name: "INT_TYPE",
      label: "InterestType",
      __NEW__: {
        defaultValue: (fs) => {
          return fs?.defaultInterestTypectx ?? "";
        },
      },
      options: [
        { label: "Monthly", value: "M" },
        { label: "Quarterly", value: "Q" },
        { label: "Half-Yearly", value: "H" },
        { label: "Yearly", value: "Y" },
        { label: "On Expiry", value: "E" },
      ],
      defaultOptionLabel: "SelectIntType",
      type: "text",
      isReadOnly: (fieldValue, dependentFields, formState) =>
        API.isReadOnlyOn320Flag(formState?.DISABLE_INT_TYPE),
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "rateOfInt",
      },
      name: "INT_RATE",
      label: "IntRateWithPer",
      placeholder: "",
      maxPercent: 999.99,
      FormatProps: {
        allowNegative: false,
        isAllowed: ({ floatValue, value, formattedValue }) =>
          value === "" ||
          (!value.startsWith("00") && (floatValue ?? 0) <= 999.99),
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        if (formState?.disableFields?.INT_RATE === "Y") {
          return true;
        } else if (
          formState?.disableFields?.INT_RATE === "N" &&
          formState?.maintabdata?.DISABLE_INT_RATE === "Y"
        ) {
          return true;
        }
        return false;
      },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (formState?.formMode === "edit" && currentField?.value) {
          return {
            RATE_WEF: { value: "", ignoreUpdate: true },
          };
        }
        return {};
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "rateOfInt",
      },
      name: "PENAL_RATE",
      label: "PenalRate",
      placeholder: "",
      maxPercent: 999.99,
      FormatProps: {
        allowNegative: false,
        isAllowed: ({ floatValue, value, formattedValue }) =>
          value === "" ||
          (!value.startsWith("00") && (floatValue ?? 0) <= 999.99),
      },
      isReadOnly: (fieldValue, dependentFields, formState) =>
        API.isReadOnlyOn320Flag(formState?.DISABLE_PENAL_RATE),
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (formState?.formMode === "edit" && currentField?.value) {
          return {
            RATE_WEF: { value: "", ignoreUpdate: true },
          };
        }
        return {};
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "rateOfInt",
      },
      name: "INSURANCE_EXPIRY_PENAL_RT",
      label: "InsuranceExpiryPenalRate",
      placeholder: "",
      maxPercent: 99.99,
      FormatProps: {
        allowNegative: false,
        isAllowed: ({ floatValue, value, formattedValue }) =>
          value === "" ||
          (!value.startsWith("00") && (floatValue ?? 0) <= 99.99),
      },
      isReadOnly: (fieldValue, dependentFields, formState) =>
        API.isReadOnlyOn320Flag(formState?.DISABLE_INSU_DUE_RATE),
      type: "text",
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (formState?.formMode === "edit" && currentField?.value) {
          return {
            RATE_WEF: { value: "", ignoreUpdate: true },
          };
        }
        return {};
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "RATE_WEF",
      label: "WEF",
      placeholder: "DD/MM/YYYY",
      validate: (value) => {
        if (
          Boolean(value?.value) &&
          !utilFunction.isValidDate(utilFunction.getParsedDate(value?.value))
        ) {
          return "Mustbeavaliddate";
        }
        return "";
      },
      __NEW__: {
        shouldExclude() {
          return true;
        },
        defaultValue: (fs, au) => {
          return au?.workingDate ?? "";
        },
      },
      dependentFields: ["INT_RATE", "PENAL_RATE", "INSURANCE_EXPIRY_PENAL_RT"],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        const ratewefdate = Boolean(currentField?.value)
          ? format(
              utilFunction.getParsedDate(currentField?.value),
              "dd/MMM/yyyy"
            )
          : "";
        const oldratewefdate = Boolean(formState?.maintabdata?.RATE_WEF)
          ? format(
              utilFunction.getParsedDate(formState?.maintabdata?.RATE_WEF),
              "dd/MMM/yyyy"
            )
          : "";
        if (currentField?.value && ratewefdate !== oldratewefdate) {
          const getValue = (key) =>
            parseFloat(dependentFieldValues?.[key]?.value ?? "");
          const getOriginal = (key) =>
            parseFloat(formState?.maintabdata?.[key] ?? "");
          const rateFields = [
            "INT_RATE",
            "PENAL_RATE",
            "INSURANCE_EXPIRY_PENAL_RT",
          ];

          const isModified = rateFields.some((field) => {
            const currentValue = getValue(field);
            const originalValue = getOriginal(field);
            return currentValue !== originalValue;
          });
          if (!isModified) {
            const msg = await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "WEFDatecantbechangewithoutchangeofRates",
              buttonNames: ["OK"],
              icon: "ERROR",
            });

            if (msg === "OK") {
              return {
                RATE_WEF: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          }
        }
        return {};
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "DOCKET_NO",
      label: "DocketNumber",
      maxLength: 20,
      placeholder: "EnterDocketNo",
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "select",
      },
      name: "NO_OF_LEAVES",
      label: "Insurance",
      options: [
        { label: "Bank", value: "0" },
        { label: "Waiver", value: "99999" },
      ],
      defaultOptionLabel: "SelectInsurance",
      __NEW__: {
        defaultValue: "0",
      },
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "nxtDisburse_ignoreField",
      label: "NextDisbursement",
      placeholder: "",
      type: "text",
      dependentFields: [
        "LIMIT_AMOUNT",
        "SANCTIONED_AMT",
        "INS_START_DT",
        "DISBURSEMENT_DT",
        "INSTALLMENT_TYPE",
        "INST_RS",
        "INST_DUE_DT",
        "INT_RATE",
        "INST_NO",
        "TYPE_CD",
        "RATE_WEF",
      ],
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        return (
          formState?.formMode === "new" || formState?.SHOW_NEXT_DISB === "N"
        );
      },

      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "vhcleDTL_ignoreField",
      label: "VehicleDetail",
      placeholder: "",
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "machineryDTL_ignoreField",
      label: "MachineryDetails",
      placeholder: "",
      type: "text",
      // isReadOnly: (fieldValue, dependentFields, formState) => {
      //   if (Boolean(formState?.formMode) && formState?.formMode === "view") {
      //     return true;
      //   } else {
      //     return false;
      //   }
      // },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "numberFormat", //come back
      },
      name: "INST_NO",
      label: "NoOfInstallment",
      maxLength: 5,
      FormatProps: {
        isAllowed: (values) => {
          if (values?.value?.length > 5) {
            return false;
          }
          return true;
        },
      },
      dependentFields: [
        "CATEG_CD",
        "PURPOSE_CD",
        "PTS",
        "SANCTIONED_AMT",
        "SANCTION_DT",
        "DISBURSEMENT_DT",
        "INSTALLMENT_TYPE",
        "INS_START_DT",
        "INT_RATE",
        "LIMIT_AMOUNT",
        "TYPE_CD",
        "INT_SKIP_FLAG",
        "INT_SKIP_REASON_TRAN_CD",
      ],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (currentField?.value) {
          const request = {
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD:
              formState?.formMode !== "new"
                ? formState?.BRANCH_CD ?? ""
                : authState?.user?.branchCode ?? "",
            ACCT_TYPE: formState?.ACCT_TYPE ?? "",
            ACCT_CD: formState?.ACCT_CD ?? "",
            CATEG_CD: dependentFieldValues?.CATEG_CD?.value ?? "",
            PURPOSE_CD: dependentFieldValues?.PURPOSE_CD?.value ?? "",
            PTS: dependentFieldValues?.PTS?.value ?? "",
            INT_RATE_BASE_ON: formState?.INT_RATE_BASE_ON ?? "",
            CUSTOMER_ID: formState?.CUSTOMER_ID ?? "",
            WORKING_DATE: authState?.workingDate ?? "",
            SANCTIONED_AMT: dependentFieldValues?.SANCTIONED_AMT?.value ?? "",
            SANCTION_DT: Boolean(dependentFieldValues?.SANCTION_DT?.value)
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.SANCTION_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            DISBURSEMENT_DT: Boolean(
              dependentFieldValues?.DISBURSEMENT_DT?.value
            )
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.DISBURSEMENT_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            INSTALLMENT_TYPE:
              dependentFieldValues?.INSTALLMENT_TYPE?.value ?? "",
            INST_NO: currentField?.value ?? "",
            INS_START_DT: Boolean(dependentFieldValues?.INS_START_DT?.value)
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.INS_START_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            INT_RATE: dependentFieldValues?.INT_RATE?.value ?? "",
            LIMIT_AMOUNT: dependentFieldValues?.LIMIT_AMOUNT?.value ?? "",
            TYPE_CD: dependentFieldValues?.TYPE_CD?.value ?? "",
            INT_SKIP_FLAG: dependentFieldValues?.INT_SKIP_FLAG?.value ?? "",
            INT_SKIP_REASON_TRAN_CD:
              dependentFieldValues?.INT_SKIP_REASON_TRAN_CD?.value ?? "",
          };
          let postData = await API.validateInstNo({ ...request });
          let response_messages: any[] = [];
          if (
            postData &&
            postData?.[0]?.MSG &&
            Array.isArray(postData?.[0]?.MSG)
          ) {
            response_messages = postData?.[0]?.MSG;
          }
          if (response_messages?.length > 0) {
            const messagebox = async (msgTitle, msg, buttonNames, status) => {
              let buttonName = await formState.MessageBox({
                messageTitle: msgTitle,
                message: msg,
                buttonNames: buttonNames,
                icon:
                  status === "9"
                    ? "WARNING"
                    : status === "99"
                    ? "CONFIRM"
                    : status === "999"
                    ? "ERROR"
                    : status === "0" && "SUCCESS",
              });
              return { buttonName, status };
            };
            for (let i = 0; i < response_messages?.length; i++) {
              if (response_messages[i]?.O_STATUS !== "0") {
                let btnName = await messagebox(
                  response_messages[i]?.O_MSG_TITLE ??
                    response_messages[i]?.O_STATUS === "999"
                    ? "ValidationFailed"
                    : response_messages[i]?.O_STATUS === "99"
                    ? "Confirmation"
                    : response_messages[i]?.O_STATUS === "9"
                    ? "Alert"
                    : "",
                  response_messages[i]?.O_MESSAGE,
                  response_messages[i]?.O_STATUS === "99"
                    ? ["Yes", "No"]
                    : ["Ok"],
                  response_messages[i]?.O_STATUS
                );
                if (btnName?.status === "999" || btnName?.buttonName === "No") {
                  return {
                    INST_NO: {
                      value: "",
                      isFieldFocused: true,
                      ignoreUpdate: true,
                    },
                  };
                }
              } else {
                return {
                  INST_DUE_DT: { value: postData?.[0]?.INST_DUE_DT ?? "" },
                  INST_RS: { value: postData?.[0]?.INST_RS ?? "" },
                };
              }
            }
          }
        }
      },
      autoComplete: "off",
      className: "textInputFromRight",
      placeholder: "EnterNoofInstallment",
      type: "text",
      isReadOnly: (fieldValue, dependentFields, formState) =>
        API.isReadOnlyOn320Flag(formState?.maintabdata?.DISABLE_INST_NO),
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "select",
      },
      name: "installment_ignoreField",
      label: "",
      options: [
        { label: "Month(s)", value: "M" },
        { label: "Quarter(s)", value: "Q" },
        { label: "Half-year(s)", value: "H" },
        { label: "Year(s)", value: "Y" },
        { label: "On Expire", value: "E" },
        { label: "Day(s)", value: "D" },
      ],
      dependentFields: ["INSTALLMENT_TYPE"],
      setValueOnDependentFieldsChange: (dependentFields) => {
        const InstallmentValue = dependentFields?.INSTALLMENT_TYPE?.value;
        if (InstallmentValue === "M") {
          return "M";
        } else if (InstallmentValue === "Q") {
          return "Q";
        } else if (InstallmentValue === "D") {
          return "D";
        } else if (InstallmentValue === "H") {
          return "H";
        } else if (InstallmentValue === "Y") {
          return "Y";
        } else if (InstallmentValue === "E") {
          return "E";
        } else {
          return "M";
        }
      },
      defaultOptionLabel: "",
      type: "text",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "INT_SKIP_FLAG",
      label: "IntFunded",
      options: [
        { label: "N/A", value: "" },
        { label: "YES", value: "Y" },
        { label: "NO", value: "N" },
      ],
      placeholder: "SelectIntFunded",
      dependentFields: [
        "INT_SKIP_REASON_TRAN_CD",
        "DISBURSEMENT_DT",
        "INST_NO",
        "INS_START_DT",
        "INSTALLMENT_TYPE",
        "INT_RATE",
        "LIMIT_AMOUNT",
        "TYPE_CD",
      ],
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (currentField?.value !== formState?.oldIntSkipValue) {
          const data = await API.validateIntSkipFlag({
            COMP_CD: authState?.companyID,
            BRANCH_CD:
              formState?.formMode !== "new"
                ? formState?.BRANCH_CD ?? ""
                : authState?.user?.branchCode ?? "",
            ACCT_TYPE: formState?.ACCT_TYPE ?? "",
            ACCT_CD: formState?.ACCT_CD ?? "",
            OLDINT_SKIP_FLAG: formState?.oldIntSkipValue ?? "",
            NEWINT_SKIP_FLAG: currentField?.value ?? "",
            INT_SKIP_REASON_TRAN_CD:
              dependentFieldValues?.INT_SKIP_REASON_TRAN_CD?.value ?? "",
            DISBURSEMENT_DT: Boolean(
              dependentFieldValues?.DISBURSEMENT_DT?.value
            )
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.DISBURSEMENT_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            INST_NO: dependentFieldValues?.INST_NO?.value ?? "",
            INS_START_DT: Boolean(dependentFieldValues?.INS_START_DT?.value)
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.INS_START_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            INSTALLMENT_TYPE:
              dependentFieldValues?.INSTALLMENT_TYPE?.value ?? "",
            INT_RATE: dependentFieldValues?.INT_RATE?.value ?? "",
            LIMIT_AMOUNT: dependentFieldValues?.LIMIT_AMOUNT?.value ?? "",
            TYPE_CD: dependentFieldValues?.TYPE_CD?.value ?? "",
            SCREEN_REF: formState?.docCD ?? "",
          });

          if (data?.length > 0) {
            const response: any = await handleDisplayMessages(
              data?.[0]?.MSG,
              formState?.MessageBox
            );

            if (response?.O_STATUS === "0") {
              const updatedFields: any = {};

              if (data?.[0]?.SET_INST_DUE_DT === "Y") {
                updatedFields.INST_DUE_DT = {
                  value: data?.[0]?.INST_DUE_DT ?? "",
                };
              }
              updatedFields.INT_SKIP_REASON_TRAN_CD = { value: "" };
              updatedFields.INST_RS = { value: data?.[0]?.INST_RS ?? "" };

              return updatedFields;
            } else {
              return {
                INT_SKIP_FLAG: {
                  value: formState?.oldIntSkipValue ?? "",
                  isFieldFocused: true,
                },
              };
            }
          }
        } else {
          return {
            INT_SKIP_REASON_TRAN_CD: {
              value: formState?.maintabdata?.INT_SKIP_REASON_TRAN_CD ?? "",
              ignoreUpdate: false,
            },
          };
        }
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        if (
          formState?.formMode !== "new" &&
          formState?.maintabdata?.DISABLE_INT_SKIP === "Y"
        ) {
          return true;
        } else {
          return false;
        }
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "INS_START_DT",
      label: "InstStartDate",
      placeholder: "DD/MM/YYYY",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["InstStartDateIsRequired"] }],
      },
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (Boolean(formState?.GPARAM155) && formState?.GPARAM155 === "Y") {
          return true;
        }
        return false;
      },
      validate: (value) => {
        if (
          Boolean(value?.value) &&
          !utilFunction.isValidDate(utilFunction.getParsedDate(value?.value))
        ) {
          return "Mustbeavaliddate";
        }
        return "";
      },
      dependentFields: [
        "DISBURSEMENT_DT",
        "INSTALLMENT_TYPE",
        "INST_NO",
        "INT_RATE",
        "LIMIT_AMOUNT",
        "TYPE_CD",
        "INT_SKIP_FLAG",
        "INT_SKIP_REASON_TRAN_CD",
      ],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};

        if (Boolean(currentField?.value)) {
          const data = await API.validateInstStartDt({
            COMP_CD: authState?.companyID,
            BRANCH_CD:
              formState?.formMode !== "new"
                ? formState?.BRANCH_CD ?? ""
                : authState?.user?.branchCode ?? "",
            DISBURSEMENT_DT: Boolean(
              dependentFieldValues?.DISBURSEMENT_DT?.value
            )
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.DISBURSEMENT_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            INSTALLMENT_TYPE:
              dependentFieldValues?.INSTALLMENT_TYPE?.value ?? "",
            INST_NO: dependentFieldValues?.INST_NO?.value ?? "",
            INS_START_DT: Boolean(currentField?.value)
              ? format(
                  utilFunction.getParsedDate(currentField?.value),
                  "dd/MMM/yyyy"
                )
              : "",
            INT_RATE: dependentFieldValues?.INT_RATE?.value ?? "",
            LIMIT_AMOUNT: dependentFieldValues?.LIMIT_AMOUNT?.value ?? "",
            TYPE_CD: dependentFieldValues?.TYPE_CD?.value ?? "",
            INT_SKIP_FLAG: dependentFieldValues?.INT_SKIP_FLAG?.value ?? "",
            INT_SKIP_REASON_TRAN_CD:
              dependentFieldValues?.INT_SKIP_REASON_TRAN_CD?.value ?? "",
          });

          if (data?.length > 0) {
            const response: any = await handleDisplayMessages(
              data?.[0]?.MSG,
              formState?.MessageBox
            );

            if (response?.O_STATUS === "0") {
              if (data?.[0]?.SET_INT_SKIP_REASON === "Y") {
                return {
                  INT_SKIP_REASON_TRAN_CD: {
                    value: data?.[0]?.INT_SKIP_REASON_TRAN_CD ?? "",
                    ignoreUpdate: true,
                  },
                };
              }

              if (data?.[0]?.SET_INST_DUE_DT === "Y") {
                return {
                  INST_DUE_DT: {
                    value: data?.[0]?.INST_DUE_DT ?? "",
                  },
                };
              }
              return { INST_RS: { value: data?.[0]?.INST_RS ?? "" } };
            } else {
              return {
                INS_START_DT: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          }
        }
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "numberFormat", //come back
      },
      name: "INT_SKIP_REASON_TRAN_CD",
      label: "MoratoriumPeriod",
      maxLength: 6,
      dependentFields: [
        "INT_SKIP_FLAG",
        "INST_NO",
        "DISBURSEMENT_DT",
        "INST_NO",
        "INS_START_DT",
        "INSTALLMENT_TYPE",
        "INT_RATE",
        "LIMIT_AMOUNT",
        "TYPE_CD",
      ],
      shouldExclude: (fieldData, dependentFieldsValues, formState) => {
        if (!Boolean(dependentFieldsValues?.INT_SKIP_FLAG?.value)) {
          return true;
        }
        return false;
      },
      __EDIT__: {
        ignoreInSubmit: (dependentField, formState) => {
          if (Boolean(formState?.GPARAM155) && formState?.GPARAM155 === "Y") {
            return true;
          }
          return false;
        },
      },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        const instNo = Number(dependentFieldValues?.INST_NO?.value);
        const current = Number(currentField?.value);
        if (!instNo || instNo === 0) {
          const buttonName = await formState.MessageBox({
            messageTitle: "ValidationFailed",
            message: "PleaseenterNoofInstallment",
            buttonNames: ["OK"],
            icon: "ERROR",
          });
          if (buttonName === "OK") {
            return {
              INST_NO: { value: "", isFieldFocused: true },
            };
          }
        } else if (current < 0) {
          const buttonName = await formState.MessageBox({
            messageTitle: "ValidationFailed",
            message: "MoratoriumPeriodcannotbelessthanZero",
            buttonNames: ["OK"],
            icon: "ERROR",
          });
          if (buttonName === "OK") {
            return {
              INT_SKIP_REASON_TRAN_CD: {
                value: "",
                isFieldFocused: true,
              },
            };
          }
        } else if (current > instNo) {
          const buttonName = await formState.MessageBox({
            messageTitle: "ValidationFailed",
            message: "MoratoriumPeriodcannotbegreaterthanNoofInstallment",
            buttonNames: ["OK"],
            icon: "ERROR",
          });
          if (buttonName === "OK") {
            return {
              INT_SKIP_REASON_TRAN_CD: {
                value: "",
                isFieldFocused: true,
              },
            };
          }
        } else {
          const data = await API.validateMoratPeriod({
            COMP_CD: authState?.companyID,
            BRANCH_CD:
              formState?.formMode !== "new"
                ? formState?.BRANCH_CD ?? ""
                : authState?.user?.branchCode ?? "",
            ACCT_TYPE: formState?.ACCT_TYPE ?? "",
            ACCT_CD: formState?.ACCT_CD ?? "",
            INT_SKIP_FLAG: dependentFieldValues?.INT_SKIP_FLAG?.value ?? "",
            INT_SKIP_REASON_TRAN_CD: currentField?.value ?? "",
            DISBURSEMENT_DT: Boolean(
              dependentFieldValues?.DISBURSEMENT_DT?.value
            )
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.DISBURSEMENT_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            INST_NO: dependentFieldValues?.INST_NO?.value ?? "",
            INS_START_DT: Boolean(dependentFieldValues?.INS_START_DT?.value)
              ? format(
                  utilFunction.getParsedDate(
                    dependentFieldValues?.INS_START_DT?.value
                  ),
                  "dd/MMM/yyyy"
                )
              : "",
            INSTALLMENT_TYPE:
              dependentFieldValues?.INSTALLMENT_TYPE?.value ?? "",
            INT_RATE: dependentFieldValues?.INT_RATE?.value ?? "",
            LIMIT_AMOUNT: dependentFieldValues?.LIMIT_AMOUNT?.value ?? "",
            TYPE_CD: dependentFieldValues?.TYPE_CD?.value ?? "",
          });
          if (data?.length > 0) {
            const response: any = await handleDisplayMessages(
              data?.[0]?.MSG,
              formState?.MessageBox
            );

            if (response?.O_STATUS === "0") {
              return {
                INST_RS: { value: data?.[0]?.INST_RS ?? "" },
                INS_START_DT: {
                  value: data?.[0]?.INS_START_DT ?? "",
                  ignoreUpdate: true,
                },
              };
            } else {
              return {
                INT_SKIP_REASON_TRAN_CD: {
                  value: formState?.maintabdata?.INT_SKIP_REASON_TRAN_CD ?? "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          }
        }
        return {};
      },
      FormatProps: {
        decimalScale: 0,
      },
      // validate: (columnValue) => {
      //     const PIN = columnValue.value
      //     if(Boolean(PIN) && PIN.length<6) {
      //         return "Pin code should be of six digits"
      //     }
      // },
      placeholder: "EnterMoratoriumPeriod",
      type: "text",
      isReadOnly: (fieldValue, dependentFields, formState) => {
        if (
          formState?.formMode !== "new" &&
          formState?.maintabdata?.DISABLE_INT_SKIP === "Y"
        ) {
          return true;
        } else {
          return false;
        }
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "INST_RS",
      label: "InstallmentAmt",
      autoComplete: "off",
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (Boolean(formState?.GPARAM155) && formState?.GPARAM155 === "Y") {
          return true;
        }
        return false;
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        if (formState?.disableFields?.INST_RS === "Y") {
          return true;
        } else if (
          formState?.disableFields?.INST_RS === "N" &&
          formState?.maintabdata?.DISABLE_INST_RS === "Y"
        ) {
          return true;
        }
        return false;
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "INST_DUE_DT",
      label: "DueDate",
      placeholder: "DD/MM/YYYY",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["DueDateRequire"] }],
      },
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (Boolean(formState?.GPARAM155) && formState?.GPARAM155 === "Y") {
          return true;
        }
        return false;
      },
      validate: (value) => {
        if (
          Boolean(value?.value) &&
          !utilFunction.isValidDate(utilFunction.getParsedDate(value?.value))
        ) {
          return "Mustbeavaliddate";
        }
        return "";
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "AGENT_CD",
      label: "Agent",
      options: (dependentValue, formState, _, authState) =>
        API.getAgentTypeOP({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getAgentTypeOP",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      placeholder: "SelectAgent",
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "DUE_AMT",
      label: "OldCredit",
      type: "text",
      FormatProps: {
        isNumber: true,
        decimalScale: 0,
        isAllowed: (values) => {
          if (values?.value?.length > 10) {
            return false;
          }
          return true;
        },
      },
      __NEW__: {
        shouldExclude() {
          return true;
        },
        defaultValue: "0",
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "CLASS_CD",
      label: "RiskCategory",
      options: (dependentValue, formState, _, authState) =>
        API.getRiskCategTypeOP({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getRiskCategTypeOP",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      placeholder: "SelectRiskCategory",
      type: "text",
      isReadOnly: (fieldValue, dependentFields, formState) =>
        API.isReadOnlyOn320Flag(formState.DISABLE_CLASS_CD),
      __NEW__: {
        shouldExclude() {
          return true;
        },
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "INDUSTRY_CODE",
      label: "Industry",
      options: (dependentValue, formState, _, authState) =>
        API.getIndustryTypeOP({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getIndustryTypeOP",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      placeholder: "SelectIndustry",
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "RENRE_CD",
      label: "RECRE",
      options: (dependentValue, formState, _, authState) =>
        API.getRECRETypeOP({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getRECRETypeOP",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      placeholder: "SelectRECRE",
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "BUSINESS_CD",
      label: "Business",
      options: (dependentValue, formState, _, authState) =>
        API.getBusinessTypeList({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "getBusinessTypeList",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      placeholder: "SelectBusiness",
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "DATE_OF_COMMENCEMENT",
      label: "CommencementDateOfCommercialOperation",
      placeholder: "DD/MM/YYYY",
      validate: (value) => {
        if (
          Boolean(value?.value) &&
          !utilFunction.isValidDate(utilFunction.getParsedDate(value?.value))
        ) {
          return "Mustbeavaliddate";
        }
        return "";
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "select",
      },
      name: "PRODUCTION_YES_NO",
      label: "ProductionStart",
      fullWidth: true,
      options: [
        { label: "YES", value: "Y" },
        { label: "NO", value: "N" },
      ],
      placeholder: "SelectProductionStart",
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "DRAWING_POWER",
      label: "",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "OD_APPLICABLE",
      ignoreInSubmit: true,
      __NEW__: {
        ignoreInSubmit: false,
        defaultValue: "T",
      },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "AGAINST_CLEARING",
      ignoreInSubmit: true,
      __NEW__: {
        ignoreInSubmit: false,
        defaultValue: "T",
      },
    },
  ],
};
