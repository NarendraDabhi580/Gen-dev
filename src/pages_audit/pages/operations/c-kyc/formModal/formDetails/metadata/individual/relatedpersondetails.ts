import { isValid } from "date-fns";
import * as API from "../../../../api";
import { lessThanInclusiveDate } from "@acuteinfo/common-base";
import { t } from "i18next";
import { PREVENT_SPECIAL_CHAR, REGEX } from "components/utilFunction/constant";
import { handleDisplayMessages } from "components/utilFunction/function";
import { GeneralAPI } from "registry/fns/functions";
const commonDividerProps = {
  sx: { color: "var(--theme-color1)", fontWeight: "500" },
};
const commonIsReadOnlyIfNotActive = (_, dependentFields) =>
  !dependentFields?.["RELATED_PERSON_DTL.ACTIVE"]?.value;
const nameValidate =
  (fieldKey, validationMsgKey) => async (currentField, formState) => {
    if (formState?.isSubmitting) return {};
    const result = await API?.validateMinLength({
      fieldKey,
      fieldValue: currentField?.value,
      messageKey: validationMsgKey,
      formState,
      ignoreUpdate: true,
    });
    if (result) return result;
  };
const commonNamePostValidation =
  (fieldKey, minLengthField?: string) =>
  async (currentField, formState, authState, dependentFieldValues) => {
    if (formState?.isSubmitting) return {};
    if (minLengthField) {
      const response = nameValidate(fieldKey, minLengthField);
      const result = await response(currentField, formState);
      if (result) return result;
    }
    const index = Number(currentField?.fieldKey?.split("[")[1][0]);
    const first =
      fieldKey === "REF_FIRST_NM"
        ? currentField?.value
        : dependentFieldValues?.["RELATED_PERSON_DTL.REF_FIRST_NM"]?.value ??
          "";
    const middle =
      fieldKey === "REF_MIDDLE_NM"
        ? currentField?.value
        : dependentFieldValues?.["RELATED_PERSON_DTL.REF_MIDDLE_NM"]?.value ??
          "";
    const last =
      fieldKey === "REF_LAST_NM"
        ? currentField?.value
        : dependentFieldValues?.["RELATED_PERSON_DTL.REF_LAST_NM"]?.value ?? "";
    let full_name =
      formState?.state?.tabsApiResctx?.[0]?.NAME_PARA === "Y"
        ? `${first} ${middle} ${last}`
        : `${last} ${first} ${middle}`;
    if (formState?.state?.isValidateCustCtx?.ALLOW_NAME_CHANGE === "N") {
      formState?.handleButtonDisable(true);
      const postData = await API.validateName({
        COMP_CD: authState?.companyID ?? "",
        CUSTOMER_ID: formState?.state?.customerIDctx ?? "",
      });
      formState?.handleButtonDisable(false);
      if (Number(postData?.[0]?.TRN_CNT) > 0) {
        await API.showValidationMessage(
          formState,
          "TransactionsfoundNamecantbechanged"
        );
        return {
          [fieldKey]: {
            value: currentField?.incomingMessage?.value
              ? currentField?.incomingMessage?.value
              : formState?.state?.retrieveFormDataApiRes?.RELATED_PERSON_DTL?.[
                  index
                ]?.[fieldKey] ?? "",
            isFieldFocused: true,
            ignoreUpdate: true,
          },
        };
      } else {
        return { REF_ACCT_NM: { value: full_name } };
      }
    } else {
      return { REF_ACCT_NM: { value: full_name } };
    }
  };
const maskedFieldPostValidation =
  (unmaskedField: string) => async (currentField, formState) => {
    if (formState?.isSubmitting) return {};
    return {
      [unmaskedField]: {
        value: currentField.value ?? "",
        ignoreUpdate: false,
      },
    };
  };
const commonExpiryDatePostValidation = async (
  currentField,
  formState,
  authState,
  fieldName: string,
  errorMessage: string
) => {
  if (formState?.isSubmitting) return {};
  if (currentField.value) {
    const res = await API?.invalidDateResponse(
      fieldName,
      currentField?.value,
      formState
    );
    if (res) return res;
    if (
      lessThanInclusiveDate(
        new Date(currentField?.value).setHours(0, 0, 0, 0),
        new Date(authState?.workingDate).setHours(0, 0, 0, 0)
      )
    ) {
      await API.showValidationMessage(formState, errorMessage);
      return {
        [fieldName]: {
          value: "",
          isFieldFocused: true,
          ignoreUpdate: false,
        },
      };
    }
  }
  return {};
};
export const related_person_detail_data = {
  form: {
    name: "rel_person_details_form",
    label: "",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: { xs: 12, sm: 6 },
        container: { direction: "row", spacing: 0.5 },
      },
    },
    componentProps: {
      textField: { fullWidth: true },
      datePicker: { fullWidth: true },
      numberFormat: { fullWidth: true },
      divider: { fullWidth: true },
    },
  },
  fields: [
    {
      render: { componentType: "arrayField" },
      name: "RELATED_PERSON_DTL",
      hideRemoveIconOnSingleRecord: false,
      changeRowOrder: true,
      displayCountName: t("DetailsOfRelatedPerson"),
      addRowFn: (data) => {
        for (let i = 0; i < data?.RELATED_PERSON_DTL?.length; i++) {
          const firstNameIsEmpty =
            data?.RELATED_PERSON_DTL?.[i]?.REF_FIRST_NM === "";
          const prefixIsEmpty = data?.RELATED_PERSON_DTL?.[i]?.PREFIX_CD === "";
          if (prefixIsEmpty)
            return {
              allow: false,
              reason: t(`PleaseEnterRelatedPersonPrefix`, {
                index: i + 1,
              }),
            };
          if (firstNameIsEmpty)
            return {
              allow: false,
              reason: t(`PleaseEnterRelatedPersonFirstName`, {
                index: i + 1,
              }),
            };
        }
        return true;
      },
      removeRowFn: (formState, name, data, index) => {
        if (data?.RELATED_PERSON_DTL?.[index]?.SR_CD !== "") {
          return { allow: false, reason: t("NotAllowedToDelete") };
        }
        return true;
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
      _fields: [
        { render: { componentType: "hidden" }, name: "SR_CD" },
        { render: { componentType: "hidden" }, name: "PASSPORT_NO" },
        { render: { componentType: "hidden" }, name: "PAN_NO" },
        { render: { componentType: "hidden" }, name: "DRIVING_LICENSE_NO" },
        { render: { componentType: "hidden" }, name: "NREGA_JOB_CARD" },
        { render: { componentType: "hidden" }, name: "UNIQUE_ID" },
        { render: { componentType: "hidden" }, name: "ELECTION_CARD_NO" },
        { render: { componentType: "hidden" }, name: "OTHER_DOC_NO" },
        { render: { componentType: "hidden" }, name: "ENC_UNIQUE_ID" },
        {
          render: { componentType: "hidden" },
          name: "RESIDENCE_STATUS",
          defaultValue: "01",
        },
        {
          render: { componentType: "hidden" },
          name: "FATHER_SPOUSE",
          defaultValue: "01",
        },
        {
          render: { componentType: "divider" },
          name: "RelatedPersonDetailsDivider",
          label: "RelatedPersonDetails",
          DividerProps: commonDividerProps,
          GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
        },
        {
          render: { componentType: "autocomplete" },
          runExternalFunction: true,
          options: async () =>
            await GeneralAPI.getPMISCData("CKYC_RELAT_PERS", {
              CUST_TYPE: "I",
            }),
          _optionsKey: () => ["getPMISCData-CKYC_RELAT_PERS", "I"],
          name: "RELATED_PERSON_TYPE",
          label: "Type",
          required: true,
          schemaValidation: {
            type: "string",
            rules: [
              { name: "required", params: ["RelatedPersonTypeIsRequired"] },
            ],
          },
          placeholder: "Type",
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFields
          ) => {
            if (formState?.isSubmitting) return {};
            const showMessage = async (messageKey) => {
              await API.showValidationMessage(formState, messageKey);
              return {
                RELATED_PERSON_TYPE: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            };
            const lfNo = formState?.LF_NO;
            const entityType = formState?.state?.entityTypectx;
            const typeValue = currentField?.value?.trim();
            if (formState?.BIRTH_DT === "") {
              return await showMessage("PleaseEnterBirthDate");
            } else if (
              lfNo !== "M" &&
              entityType !== "C" &&
              typeValue === "1"
            ) {
              return await showMessage("GuardianTypeValidationMsg");
            } else if (
              lfNo === "M" &&
              entityType !== "C" &&
              typeValue !== "1"
            ) {
              const hasActive = dependentFields?.RELATED_PERSON_DTL?.some(
                (item) =>
                  item?.RELATED_PERSON_TYPE?.value?.trim() === "1" &&
                  item?.ACTIVE?.value === true
              );
              if (!hasActive) {
                return await showMessage(
                  "InCaseofMinorKYCGuardianTypeValidationMsg"
                );
              }
            }
          },
          dependentFields: ["ACTIVE", "RELATED_PERSON_DTL"],
          isReadOnly: commonIsReadOnlyIfNotActive,
        },
        {
          render: { componentType: "autocomplete" },
          runExternalFunction: true,
          name: "REF_TYPE",
          label: "RefType",
          required: true,
          schemaValidation: {
            type: "string",
            rules: [{ name: "required", params: ["RefTypeIsRequired"] }],
          },
          placeholder: "RefType",
          options: [
            { label: "OTHER", value: "O" },
            { label: "C-KYC", value: "C" },
          ],
          dependentFields: ["ACTIVE"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFieldValues
          ) => {
            if (formState?.isSubmitting) return {};
            const custFocus =
              currentField?.value === "C" &&
              dependentFieldValues?.["RELATED_PERSON_DTL.ACTIVE"]?.excluded;
            const prefixFocus =
              currentField?.value === "O" &&
              dependentFieldValues?.["RELATED_PERSON_DTL.ACTIVE"]?.excluded;
            const activeFocus =
              !dependentFieldValues?.["RELATED_PERSON_DTL.ACTIVE"]?.excluded &&
              dependentFieldValues?.["RELATED_PERSON_DTL.ACTIVE"]?.value;

            return {
              REF_CUST_ID: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: custFocus,
              },
              ACTIVE: { isFieldFocused: activeFocus },
              HIDDEN_REF_CUST_ID: { value: "", ignoreUpdate: false },
              PREFIX_CD: {
                value: "",
                ignoreUpdate: true,
                isFieldFocused: prefixFocus,
              },
              REF_FIRST_NM: {
                value: "",
                // ignoreUpdate: true
              },
              REF_MIDDLE_NM: { value: "", ignoreUpdate: true },
              REF_LAST_NM: { value: "", ignoreUpdate: true },
              RELATED_PERSON_KYC: { value: "", ignoreUpdate: false },
              REF_ACCT_NM: { value: "", ignoreUpdate: false },
              PAN_NO: { value: "", ignoreUpdate: false },
              MASKED_PAN_NO: { value: "", ignoreUpdate: false },
              DRIVING_LICENSE_NO: { value: "", ignoreUpdate: false },
              MASKED_DRIVING_LICENSE_NO: { value: "", ignoreUpdate: false },
              DRIVING_LICENSE_EXPIRY_DT: { value: "", ignoreUpdate: false },
              ELECTION_CARD_NO: { value: "", ignoreUpdate: false },
              MASKED_ELECTION_CARD_NO: { value: "", ignoreUpdate: false },
              PASSPORT_NO: { value: "", ignoreUpdate: false },
              MASKED_PASSPORT_NO: { value: "", ignoreUpdate: false },
              PASSPORT_EXPIRY_DT: { value: "", ignoreUpdate: false },
              UNIQUE_ID: { value: "", ignoreUpdate: false },
              MASKED_UNIQUE_ID: { value: "", ignoreUpdate: false },
              NREGA_JOB_CARD: { value: "", ignoreUpdate: false },
              MASKED_NREGA_JOB_CARD: { value: "", ignoreUpdate: false },
              OTHER_DOC: { value: "", ignoreUpdate: false },
              OTHER_DOC_NO: { value: "", ignoreUpdate: false },
              MASKED_OTHER_DOC_NO: { value: "", ignoreUpdate: false },
            };
          },
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        { render: { componentType: "hidden" }, name: "HIDE_CHECK" },
        { render: { componentType: "hidden" }, name: "CONFIRMED" },
        {
          render: { componentType: "checkbox" },
          runExternalFunction: true,
          name: "ACTIVE",
          label: "Active",
          dependentFields: ["HIDE_CHECK"],
          defaultValue: true,
          validationRun: "all",
          shouldExclude(fieldData, dependentFields) {
            return (
              !fieldData?.value ||
              !dependentFields?.["RELATED_PERSON_DTL.HIDE_CHECK"]?.value
            );
          },

          postValidationSetCrossFieldValues: async (
            currentField,
            formState
          ) => {
            if (formState?.isSubmitting) return {};
            if (currentField?.value === false) {
              const buttonName = await formState.MessageBox({
                messageTitle: "Confirmation",
                message: "RelatedPersonInActiveConfmMessage",
                buttonNames: ["Yes", "No"],
                icon: "CONFIRM",
              });
              return {
                ACTIVE: { value: buttonName !== "Yes", ignoreUpdate: false },
              };
            }
          },
          GridProps: { xs: 12, sm: 2, md: 2, lg: 1.5, xl: 1 },
        },
        {
          render: { componentType: "typography" },
          name: "RESET_FIELD",
          label: "Inactive",
          dependentFields: ["ACTIVE", "HIDE_CHECK"],

          shouldExclude(fieldData, dependentFields) {
            const hideCheck =
              dependentFields?.["RELATED_PERSON_DTL.HIDE_CHECK"]?.value;
            const isActive =
              dependentFields?.["RELATED_PERSON_DTL.ACTIVE"]?.value;

            return !hideCheck || !!isActive;
          },

          TypographyProps: {
            variant: "subtitle2",
            sx: {
              display: "flex",
              alignItems: "center",
              fontSize: "14px",
              color: "var(--theme-color3)",
              fontWeight: "600",
              height: "34px",
              paddingTop: "42px",
            },
          },
          GridProps: { xs: 12, sm: 2, md: 2, lg: 1.5, xl: 1 },
        },
        {
          render: { componentType: "numberFormat" },
          runExternalFunction: true,
          name: "REF_CUST_ID",
          label: "RefCustID",
          placeholder: "RefCustID",
          maxLength: 12,
          FormatProps: {
            allowNegative: false,
            decimalScale: 0,
            isAllowed: (values) => {
              return !(
                values.value.startsWith("0") || values?.value?.length > 12
              );
            },
          },
          required: true,
          runPostValidationHookAlways: true,
          schemaValidation: {
            type: "string",
            rules: [{ name: "required", params: ["RefCustIDIsRequired"] }],
          },
          dependentFields: ["REF_TYPE", "RELATED_PERSON_DTL", "ACTIVE"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          shouldExclude: (fieldData, dependentFieldsValues) =>
            dependentFieldsValues["RELATED_PERSON_DTL.REF_TYPE"]?.value !== "C",
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFieldValues
          ) => {
            if (formState?.isSubmitting) return {};

            if (currentField?.value) {
              const rowData: any[] = [];
              const currentIndex = Number(currentField?.name?.split("[")[1][0]);
              dependentFieldValues?.RELATED_PERSON_DTL?.map(
                (currRow: any, index: any) => {
                  if (index === currentIndex) {
                    rowData.push({
                      REF_CUST_ID: "",
                      ACTIVE: "N",
                    });
                  } else {
                    rowData.push({
                      REF_CUST_ID: currRow?.REF_CUST_ID?.value ?? "",
                      ACTIVE: currRow?.ACTIVE?.value ? "Y" : "N",
                    });
                  }
                }
              );
              formState?.handleButtonDisable(true);
              const gstApiData = await API.getCkycRefCusDtl({
                COMP_CD: authState?.companyID ?? "",
                BRANCH_CD: authState?.user?.branchCode ?? "",
                CUSTOMER_ID: formState?.state?.customerIDctx ?? "",
                REF_CUST_ID: currentField?.value ?? "",
                WORKING_DATE: authState?.workingDate ?? "",
                USERNAME: authState?.user?.name ?? "",
                REF_CUST_DTL: rowData ?? [],
                CUSTOMER_TYPE: formState?.state?.entityTypectx ?? "",
              });
              formState?.handleButtonDisable(false);

              if (gstApiData?.status === "999") {
                await API.showValidationMessage(
                  formState,
                  gstApiData?.messageDetails ?? ""
                );
                return;
              }

              let returnVal;
              if (gstApiData?.[0]?.MSG?.length > 0) {
                const response = await handleDisplayMessages(
                  gstApiData?.[0]?.MSG,
                  formState?.MessageBox
                );
                returnVal =
                  Object.keys(response).length > 0 ? gstApiData?.[0] : "";
              }
              return {
                REF_CUST_ID: {
                  value: returnVal?.CUSTOMER_ID ?? "",
                  ignoreUpdate: true,
                  isFieldFocused: !returnVal?.CUSTOMER_ID,
                },
                HIDDEN_REF_CUST_ID: {
                  value: returnVal?.CUSTOMER_ID ?? "",
                  ignoreUpdate: false,
                },
                SIGN_VIEW: { value: "", isFieldFocused: true },
                DRIVING_LICENSE_EXPIRY_DT: {
                  value: returnVal?.DRIVING_LICENSE_EXPIRY_DT ?? "",
                  ignoreUpdate: true,
                },
                ELECTION_CARD_NO: {
                  value: returnVal?.ELECTION_CARD_NO ?? "",
                  ignoreUpdate: false,
                },
                MASKED_ELECTION_CARD_NO: {
                  value: returnVal?.MASKED_ELECTION_CARD_NO ?? "",
                  ignoreUpdate: true,
                },
                RELATED_PERSON_KYC: {
                  value: returnVal?.RELATED_PERSON_KYC ?? "",
                  ignoreUpdate: true,
                },
                OTHER_DOC: {
                  value: returnVal?.OTHER_DOC ?? "",
                  ignoreUpdate: false,
                },
                CUSTOMER_TYPE: {
                  value: returnVal?.CUSTOMER_TYPE ?? "",
                  ignoreUpdate: false,
                },
                DRIVING_LICENSE_NO: {
                  value: returnVal?.DRIVING_LICENSE_NO ?? "",
                  ignoreUpdate: false,
                },
                MASKED_DRIVING_LICENSE_NO: {
                  value: returnVal?.MASKED_DRIVING_LICENSE_NO ?? "",
                  ignoreUpdate: true,
                },
                REF_ACCT_NM: {
                  value: returnVal?.REF_ACCT_NM ?? "",
                  ignoreUpdate: false,
                },
                UNIQUE_ID: {
                  value: returnVal?.UNIQUE_ID ?? "",
                  ignoreUpdate: false,
                },
                REF_LAST_NM: {
                  value: returnVal?.REF_LAST_NM ?? "",
                  ignoreUpdate: true,
                },
                PASSPORT_EXPIRY_DT: {
                  value: returnVal?.PASSPORT_EXPIRY_DT ?? "",
                  ignoreUpdate: true,
                },
                MASKED_UNIQUE_ID: {
                  value: returnVal?.MASKED_UNIQUE_ID ?? "",
                  ignoreUpdate: true,
                },
                REF_MIDDLE_NM: {
                  value: returnVal?.REF_MIDDLE_NM ?? "",
                  ignoreUpdate: true,
                },
                NREGA_JOB_CARD: {
                  value: returnVal?.NREGA_JOB_CARD ?? "",
                  ignoreUpdate: false,
                },
                MASKED_NREGA_JOB_CARD: {
                  value: returnVal?.MASKED_NREGA_JOB_CARD ?? "",
                  ignoreUpdate: true,
                },
                PASSPORT_NO: {
                  value: returnVal?.PASSPORT_NO ?? "",
                  ignoreUpdate: false,
                },
                MASKED_PASSPORT_NO: {
                  value: returnVal?.MASKED_PASSPORT_NO ?? "",
                  ignoreUpdate: true,
                },
                PREFIX_CD: {
                  value: returnVal?.PREFIX_CD ?? "",
                  ignoreUpdate: true,
                },
                OTHER_DOC_NO: {
                  value: returnVal?.OTHER_DOC_NO ?? "",
                  ignoreUpdate: false,
                },
                MASKED_OTHER_DOC_NO: {
                  value: returnVal?.MASKED_OTHER_DOC_NO ?? "",
                  ignoreUpdate: true,
                },
                REF_FIRST_NM: {
                  value: returnVal?.REF_FIRST_NM ?? "",
                  // ignoreUpdate: true,
                },
                PAN_NO: {
                  value: returnVal?.PAN_NO ?? "",
                  ignoreUpdate: false,
                },
                MASKED_PAN_NO: {
                  value: returnVal?.MASKED_PAN_NO ?? "",
                  ignoreUpdate: true,
                },
              };
            } else if (currentField?.value === "") {
              return {
                HIDDEN_REF_CUST_ID: { value: "", ignoreUpdate: false },
                DRIVING_LICENSE_EXPIRY_DT: { value: "", ignoreUpdate: false },
                ELECTION_CARD_NO: { value: "", ignoreUpdate: false },
                MASKED_ELECTION_CARD_NO: { value: "", ignoreUpdate: false },
                RELATED_PERSON_KYC: { value: "", ignoreUpdate: false },
                OTHER_DOC: { value: "", ignoreUpdate: false },
                CUSTOMER_TYPE: { value: "", ignoreUpdate: false },
                DRIVING_LICENSE_NO: { value: "", ignoreUpdate: false },
                MASKED_DRIVING_LICENSE_NO: { value: "", ignoreUpdate: false },
                REF_ACCT_NM: { value: "", ignoreUpdate: false },
                REF_LAST_NM: { value: "", ignoreUpdate: true },
                PASSPORT_EXPIRY_DT: { value: "", ignoreUpdate: false },
                REF_MIDDLE_NM: { value: "", ignoreUpdate: true },
                NREGA_JOB_CARD: { value: "", ignoreUpdate: false },
                MASKED_NREGA_JOB_CARD: { value: "", ignoreUpdate: false },
                PASSPORT_NO: { value: "", ignoreUpdate: false },
                MASKED_PASSPORT_NO: { value: "", ignoreUpdate: false },
                PREFIX_CD: { value: "", ignoreUpdate: true },
                OTHER_DOC_NO: { value: "", ignoreUpdate: false },
                MASKED_OTHER_DOC_NO: { value: "", ignoreUpdate: false },
                REF_FIRST_NM: {
                  value: "",
                  // ignoreUpdate: true
                },
                PAN_NO: { value: "", ignoreUpdate: false },
                MASKED_PAN_NO: { value: "", ignoreUpdate: false },
                UNIQUE_ID: { value: "", ignoreUpdate: false },
                MASKED_UNIQUE_ID: { value: "", ignoreUpdate: false },
              };
            }
          },

          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "hidden" },
          name: "HIDDEN_REF_CUST_ID",
        },
        {
          render: { componentType: "formbutton" },
          name: "SIGN_VIEW",
          label: "Signature",
          endsIcon: "",
          dependentFields: ["REF_CUST_ID", "REF_TYPE", "HIDDEN_REF_CUST_ID"],
          rotateIcon: "scale(2)",
          placeholder: "",
          isReadOnly: (fieldValue, dependentFields, formState) => {
            return (
              (formState?.state?.formmodectx === "view" &&
                !formState?.isModal) ||
              dependentFields?.["RELATED_PERSON_DTL.REF_CUST_ID"]?.value ===
                "" ||
              dependentFields?.["RELATED_PERSON_DTL.REF_CUST_ID"]?.value !==
                dependentFields?.["RELATED_PERSON_DTL.HIDDEN_REF_CUST_ID"]
                  ?.value
            );
          },
          shouldExclude: (fieldData, dependentFieldsValues, formState) =>
            dependentFieldsValues["RELATED_PERSON_DTL.REF_TYPE"]?.value !== "C",
          ignoreInSubmit: true,
          fullWidth: true,
          GridProps: { xs: 12, sm: 1.5, md: 1.2, lg: 1.2, xl: 1.2 },
        },
        {
          render: { componentType: "autocomplete" },
          runExternalFunction: true,
          name: "PREFIX_CD",
          label: "Prefix",
          placeholder: "Prefix",
          options: async () => await API.GetDynamicSalutationData("Salutation"),
          _optionsKey: () => ["GetDynamicSalutationData-Salutation"],
          required: true,
          dependentFields: ["ACTIVE"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          GridProps: { xs: 12, sm: 4, md: 1.5, lg: 1, xl: 1 },
          schemaValidation: {
            type: "string",
            rules: [{ name: "required", params: ["PrefixIsRequired"] }],
          },
        },
        {
          render: { componentType: "textField" },
          runExternalFunction: true,
          name: "REF_FIRST_NM",
          label: "FirstName",
          placeholder: "FirstName",
          maxLength: 50,
          showMaxLength: false,
          required: true,
          preventSpecialChars: () =>
            PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_NUMBER || "",
          dependentFields: ["ACTIVE", "SR_CD", "REF_MIDDLE_NM", "REF_LAST_NM"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          postValidationSetCrossFieldValues: async (
            field,
            formState,
            authState,
            dependentFieldValues
          ) => {
            if (field?.isIncomingValue) return;
            return await commonNamePostValidation(
              "REF_FIRST_NM",
              "firstNmValidationMsg"
            )(field, formState, authState, dependentFieldValues);
          },
          validate: (field) => {
            if (!field?.value) return "FirstNameIsRequired";
            return "";
          },
          txtTransform: "uppercase",
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          runExternalFunction: true,
          name: "REF_MIDDLE_NM",
          label: "MiddleName",
          placeholder: "MiddleName",
          maxLength: 50,
          showMaxLength: false,
          preventSpecialChars: () =>
            PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_NUMBER || "",
          dependentFields: ["ACTIVE", "SR_CD", "REF_FIRST_NM", "REF_LAST_NM"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          validate: (columnValue) => API?.validateCharValue(columnValue),
          postValidationSetCrossFieldValues:
            commonNamePostValidation("REF_MIDDLE_NM"),
          txtTransform: "uppercase",
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          runExternalFunction: true,
          name: "REF_LAST_NM",
          label: "LastName",
          placeholder: "LastName",
          maxLength: 50,
          showMaxLength: false,
          preventSpecialChars: () =>
            PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_NUMBER || "",
          dependentFields: ["ACTIVE", "SR_CD", "REF_MIDDLE_NM", "REF_FIRST_NM"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          validate: (columnValue) => API?.validateCharValue(columnValue),
          postValidationSetCrossFieldValues: commonNamePostValidation(
            "REF_LAST_NM",
            "lastNmValidationMsg"
          ),
          txtTransform: "uppercase",
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "numberFormat" },
          runExternalFunction: true,
          name: "RELATED_PERSON_KYC",
          label: "CkycNo",
          placeholder: "CkycNo",
          maxLength: 14,
          showMaxLength: false,
          dependentFields: ["ACTIVE", "RELATED_PERSON_DTL"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          FormatProps: {
            allowNegative: false,
            allowLeadingZeros: false,
            decimalScale: 0,
            isAllowed: (values) => {
              if (values?.value === "0" || values?.value?.length > 14) {
                return false;
              }
              return true;
            },
          },
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFieldValues
          ) => {
            if (formState?.isSubmitting) return {};
            if (currentField?.value) {
              if (currentField?.value?.length < 14) {
                await API.showValidationMessage(
                  formState,
                  "KYCNoshouldbe14digits"
                );
                return {
                  RELATED_PERSON_KYC: {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
                };
              } else {
                const currentIndex = Number(
                  currentField?.name?.split("[")[1][0]
                );
                const isDuplicate = (item, index) =>
                  index !== currentIndex &&
                  item?.RELATED_PERSON_KYC?.value === currentField?.value;
                const dupCustIDindex =
                  dependentFieldValues?.RELATED_PERSON_DTL?.findIndex(
                    isDuplicate
                  );
                if (dupCustIDindex !== -1) {
                  await API?.showValidationMessage(
                    formState,
                    t("ReferenceKYCMessage", {
                      row: dupCustIDindex + 1,
                    })
                  );
                  return {
                    RELATED_PERSON_KYC: {
                      value: "",
                      ignoreUpdate: false,
                      isFieldFocused: true,
                    },
                  };
                }
              }
            }
          },
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          name: "REF_ACCT_NM",
          label: "RefName",
          isReadOnly: true,
          placeholder: "RefName",
          maxLength: 150,
          showMaxLength: false,
          GridProps: { xs: 12, sm: 5, md: 3, lg: 5, xl: 2 },
        },

        {
          render: { componentType: "divider" },
          name: "PoIOfRelatedPersonDivider_ignoreField",
          label: "PoIOfRelatedPerson",
          DividerProps: commonDividerProps,
          GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
        },
        {
          render: { componentType: "textField" },
          runExternalFunction: true,
          name: "MASKED_PAN_NO",
          label: "PAN",
          placeholder: "AAAAA1111A",
          txtTransform: "uppercase",
          dependentFields: ["ACTIVE"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          preventSpecialChars: () =>
            PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_SPACE || "",
          maxLength: 10,
          postValidationSetCrossFieldValues: async (field, formState) => {
            if (formState?.isSubmitting) return {};
            const value = field?.value ?? "";
            const clearPANFields = {
              MASKED_PAN_NO: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: true,
              },
              PAN_NO: { value: "", ignoreUpdate: false, isFieldFocused: false },
            };
            if (value) {
              if (!REGEX?.ALPHA_NUMERIC?.test(value)) {
                await API.showValidationMessage(
                  formState,
                  "SpecialCharacterNotAllowed"
                );
                return clearPANFields;
              } else if (value?.length < 10) {
                await API.showValidationMessage(
                  formState,
                  "Pleaseenter10characterPAN"
                );
                return clearPANFields;
              } else {
                formState?.handleButtonDisable(true);
                const postData = await API.validatePAN(field);
                formState?.handleButtonDisable(false);
                const panStatus = postData?.[0]?.PAN_STATUS;
                if (panStatus === "Y") {
                  return {
                    MASKED_PAN_NO: {
                      value: value ?? "",
                      ignoreUpdate: true,
                      isFieldFocused: false,
                    },
                    PAN_NO: {
                      value: value ?? "",
                      ignoreUpdate: false,
                      isFieldFocused: false,
                    },
                  };
                } else {
                  await API.showValidationMessage(
                    formState,
                    "PleaseEnterValidPAN"
                  );
                  return clearPANFields;
                }
              }
            } else if (value === "") {
              return {
                PAN_NO: {
                  value: "",
                  ignoreUpdate: false,
                  isFieldFocused: false,
                },
              };
            }
          },
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          runExternalFunction: true,
          name: "MASKED_DRIVING_LICENSE_NO",
          label: "DrivingLicNo",
          placeholder: "DrivingLicNo",
          maxLength: 20,
          showMaxLength: false,
          txtTransform: "uppercase",
          preventSpecialChars: () =>
            PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_SPACE || "",
          dependentFields: ["ACTIVE"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          postValidationSetCrossFieldValues:
            maskedFieldPostValidation("DRIVING_LICENSE_NO"),
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "datePicker" },
          runExternalFunction: true,
          name: "DRIVING_LICENSE_EXPIRY_DT",
          label: "DrivingLicExpDt",
          placeholder: "DrivingLicExpDt",
          isMinWorkingDate: true,
          dependentFields: ["ACTIVE"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          postValidationSetCrossFieldValues: (
            currentField,
            formState,
            authState
          ) =>
            commonExpiryDatePostValidation(
              currentField,
              formState,
              authState,
              "DRIVING_LICENSE_EXPIRY_DT",
              "DrivingLicenseExpiryDateShouldBeFutureDate"
            ),

          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          runExternalFunction: true,
          name: "MASKED_ELECTION_CARD_NO",
          label: "VoterId",
          placeholder: "VoterId",
          maxLength: 20,
          showMaxLength: false,
          txtTransform: "uppercase",
          preventSpecialChars: () =>
            PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_SPACE || "",
          dependentFields: ["ACTIVE"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          postValidationSetCrossFieldValues:
            maskedFieldPostValidation("ELECTION_CARD_NO"),
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          runExternalFunction: true,
          name: "MASKED_PASSPORT_NO",
          label: "PassportNo",
          placeholder: "PassportNo",
          maxLength: 20,
          showMaxLength: false,
          txtTransform: "uppercase",
          preventSpecialChars: () =>
            PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_SPACE || "",
          dependentFields: ["ACTIVE"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          postValidationSetCrossFieldValues:
            maskedFieldPostValidation("PASSPORT_NO"),
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "datePicker" },
          runExternalFunction: true,
          name: "PASSPORT_EXPIRY_DT",
          label: "PassportExpDt",
          placeholder: "PassportExpDt",
          dependentFields: ["ACTIVE"],
          isMinWorkingDate: true,
          isReadOnly: commonIsReadOnlyIfNotActive,
          postValidationSetCrossFieldValues: (
            currentField,
            formState,
            authState
          ) =>
            commonExpiryDatePostValidation(
              currentField,
              formState,
              authState,
              "PASSPORT_EXPIRY_DT",
              "PassportExpiryDateShouldBeFutureDate"
            ),
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          runExternalFunction: true,
          name: "MASKED_UNIQUE_ID",
          label: "UniqueId",
          placeholder: "UniqueId",
          maxLength: 12,
          showMaxLength: false,
          dependentFields: ["ACTIVE"],
          inputProps: API?.numberOnlyInputProps(),
          isReadOnly: commonIsReadOnlyIfNotActive,
          postValidationSetCrossFieldValues: async (
            field,
            formState,
            authState
          ) => {
            if (formState?.isSubmitting) return {};
            const value = field?.value ?? "";
            const clearUniqueIdFields = {
              UNIQUE_ID: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: false,
              },
              MASKED_UNIQUE_ID: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: true,
              },
            };
            const setUniqueIdFields = (val: string, isDuplicate: boolean) => ({
              MASKED_UNIQUE_ID: {
                value: isDuplicate ? val : "",
                isFieldFocused: !isDuplicate,
                ignoreUpdate: isDuplicate,
              },
              UNIQUE_ID: {
                value: isDuplicate ? val : "",
              },
            });
            if (value) {
              formState?.handleButtonDisable(true);
              const postData = await API.validateUniqueId(field);
              formState?.handleButtonDisable(false);
              const uidStatus = postData?.[0]?.UID_STATUS;
              if (uidStatus === "I") {
                await API.showValidationMessage(
                  formState,
                  "PleaseEnterValidUniqueID"
                );
                return clearUniqueIdFields;
              } else if (uidStatus === "N") {
                await API.showValidationMessage(formState, "UniqueIDLength");
                return clearUniqueIdFields;
              } else if (uidStatus === "Y") {
                formState?.handleButtonDisable(true);
                const dupValidateRes = await API.checkDuplication({
                  COMP_CD: authState?.companyID ?? "",
                  BRANCH_CD: authState?.user?.branchCode ?? "",
                  CATEG_CD: formState?.CATEG_CD ?? "",
                  CUSTOMER_ID: formState?.CUSTOMER_ID ?? "",
                  DATAVALUE: value ?? "",
                  CHECK_FOR: "4",
                });
                formState?.handleButtonDisable(false);
                if (dupValidateRes?.length > 0) {
                  const response = await handleDisplayMessages(
                    dupValidateRes,
                    formState?.MessageBox
                  );
                  return setUniqueIdFields(
                    value,
                    Object.keys(response).length > 0
                  );
                }
              }
            } else if (value === "") {
              return {
                UNIQUE_ID: { value: "" },
              };
            }
          },
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          runExternalFunction: true,
          name: "MASKED_NREGA_JOB_CARD",
          label: "NREGAJobCard",
          placeholder: "NREGAJobCard",
          txtTransform: "uppercase",
          maxLength: 20,
          showMaxLength: false,
          preventSpecialChars: () =>
            PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_SPACE || "",
          dependentFields: ["ACTIVE"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          postValidationSetCrossFieldValues:
            maskedFieldPostValidation("NREGA_JOB_CARD"),
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          runExternalFunction: true,
          name: "OTHER_DOC",
          label: "OtherDoc",
          placeholder: "OtherDoc",
          txtTransform: "uppercase",
          maxLength: 50,
          showMaxLength: false,
          preventSpecialChars: () =>
            sessionStorage.getItem("specialChar") || "",
          dependentFields: ["ACTIVE"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          runExternalFunction: true,
          name: "MASKED_OTHER_DOC_NO",
          label: "OtherDocNo",
          placeholder: "OtherDocNo",
          maxLength: 20,
          showMaxLength: false,
          txtTransform: "uppercase",
          preventSpecialChars: () =>
            PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_SPACE || "",
          dependentFields: ["ACTIVE"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          postValidationSetCrossFieldValues:
            maskedFieldPostValidation("OTHER_DOC_NO"),
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },

        {
          render: { componentType: "divider" },
          name: "AttesDetailsIPVByDivider",
          label: "AttesDetailsIPVBy",
          DividerProps: commonDividerProps,
          GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
        },
        {
          render: { componentType: "autocomplete" },
          name: "RCV_DOC_TYPE",
          label: "DocReceived",
          options: async () => await GeneralAPI.getPMISCData("CKYC_RCVDOCTYPE"),
          _optionsKey: () => ["getPMISCData-CKYC_RCVDOCTYPE"],
          placeholder: "DocReceived",
          dependentFields: ["ACTIVE"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "autocomplete" },
          options: async () => await API.getRiskCateg({ CALLFROM: "RELPER" }),
          _optionsKey: () => ["getRiskCateg-RELPER"],
          name: "RISK_CATEG",
          label: "RiskCategory",
          placeholder: "SelectRiskCategory",
          dependentFields: ["ACTIVE"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "autocomplete" },
          name: "IPV_FLAG",
          label: "IPVFlag",
          options: [
            { label: "YES", value: "Y" },
            { label: "NO", value: "N" },
          ],
          placeholder: "selectIPVFlag",
          dependentFields: ["ACTIVE"],
          isReadOnly: commonIsReadOnlyIfNotActive,
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "datePicker" },
          name: "IPV_DATE",
          label: "IPVDate",
          isReadOnly: true,
          placeholder: "IPVDate",
          format: "dd/MM/yyyy HH:mm:ss",
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
          defaultValue: (formState) => {
            if (formState?.state?.customerIDctx === "")
              return formState?.attestData?.IPV_DATE;
          },
        },
        {
          render: { componentType: "autocomplete" },
          name: "IPV_EMP_CODE",
          label: "EmpCode",
          options: API.getEmpCodeList,
          _optionsKey: () => ["getEmpCodeList"],
          enableVirtualized: true,
          placeholder: "EmpCode",
          runPostValidationHookAlways: true,
          defaultValue: (formState) => {
            if (formState?.state?.customerIDctx === "")
              return formState?.attestData?.IPV_EMP_CODE;
          },
          dependentFields: ["ACTIVE"],
          isReadOnly: (current, dependent, formState) => {
            const isIpvEnabled =
              formState?.state?.tabsApiResctx?.[0]?.ENABLE_IPV_EMP_CODE === "Y";
            const isRelatedPersonActive =
              dependent?.["RELATED_PERSON_DTL.ACTIVE"]?.value !== false;
            return !(isIpvEnabled && isRelatedPersonActive);
          },

          postValidationSetCrossFieldValues: async (field, formState) => {
            if (formState?.isSubmitting) return {};
            return {
              IPV_NAME: {
                value: field?.optionData?.[0]?.DESCRIPTION ?? "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
              IPV_EMP_DESIG: {
                value: field?.optionData?.[0]?.GROUP_NAME ?? "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
            };
          },
          validate: (columnValue, dependent, formState) => {
            if (
              Boolean(
                formState?.state?.tabsApiResctx?.[0]?.ENABLE_IPV_EMP_CODE ===
                  "Y"
              ) &&
              columnValue?.value === "" &&
              !columnValue?.readOnly &&
              formState?.state?.customerIDctx === ""
            ) {
              return "EmpCodeRequired";
            }
            return "";
          },
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          name: "IPV_NAME",
          label: "EmpName",
          isReadOnly: true,
          placeholder: "EmpName",
          txtTransform: "uppercase",
          defaultValue: (formState) => {
            if (formState?.state?.customerIDctx === "")
              return formState?.attestData?.IPV_NAME;
          },
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          name: "IPV_EMP_DESIG",
          label: "EmpDesig",
          isReadOnly: true,
          placeholder: "EmpDesig",
          txtTransform: "uppercase",
          defaultValue: (formState) => {
            if (formState?.state?.customerIDctx === "")
              return formState?.attestData?.IPV_EMP_DESIG;
          },
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          name: "IPV_BRANCH",
          label: "IPVBranch",
          isReadOnly: true,
          placeholder: "IPVBranch",
          txtTransform: "uppercase",
          defaultValue: (formState) => {
            if (formState?.state?.customerIDctx === "")
              return formState?.attestData?.IPV_BRANCH;
          },
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          name: "ORG_NAME",
          label: "OrgName",
          isReadOnly: true,
          placeholder: "OrgName",
          txtTransform: "uppercase",
          defaultValue: (formState) => {
            if (formState?.state?.customerIDctx === "")
              return formState?.attestData?.ORG_NAME;
          },
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          name: "ORG_CODE",
          label: "OrgCode",
          isReadOnly: true,
          placeholder: "OrgCode",
          txtTransform: "uppercase",
          defaultValue: (formState) => {
            if (formState?.state?.customerIDctx === "")
              return formState?.attestData?.ORG_CODE;
          },
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "textField" },
          name: "PLACE_OF_DECLARE",
          label: "DecPlace",
          isReadOnly: true,
          placeholder: "DecPlace",
          txtTransform: "uppercase",
          defaultValue: (formState) => {
            if (formState?.state?.customerIDctx === "")
              return formState?.attestData?.PLACE_OF_DECLARE;
          },
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
        {
          render: { componentType: "datePicker" },
          name: "DATE_OF_DECLARE",
          label: "DecDate",
          isReadOnly: true,
          format: "dd/MM/yyyy HH:mm:ss",
          defaultValue: (formState) => {
            if (formState?.state?.customerIDctx === "")
              return formState?.attestData?.DATE_OF_DECLARE;
          },
          GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
        },
      ],
    },
  ],
};
