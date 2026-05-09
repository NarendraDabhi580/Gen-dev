import { lessThanInclusiveDate } from "@acuteinfo/common-base";
import { PREVENT_SPECIAL_CHAR, REGEX } from "components/utilFunction/constant";
import { handleDisplayMessages } from "components/utilFunction/function";
import { getUdyamRegNoStatus } from "pages_audit/pages/operations/acct-mst/api";
import { GeneralAPI } from "registry/fns/functions";
import * as API from "../../../../api";
import { t } from "i18next";
import { el } from "date-fns/locale";

export const kyc_proof_of_identity_meta_data = (unique) => {
  return {
    form: {
      name: "kyc_poi_details_form",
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
          componentType: "autocomplete",
        },
        name: "FORM_60",
        label: "Form6061",
        placeholder: "selectForm6061",
        defaultValue: "N",
        required: true,
        dependentFields: ["PAN_NO_HIDDEN"],
        isFieldFocused: Boolean(unique?.entityTypectx === "I"),
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
        options: [
          { label: "Form60", value: "Y" },
          { label: "Form 61", value: "F" },
          { label: "No", value: "N" },
        ],
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          ___,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (field?.value === "F" || field?.value === "Y") {
            return {
              PAN_NO: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
            };
          } else {
            return {
              PAN_NO: {
                value: dependentFieldsValues?.PAN_NO_HIDDEN?.value ?? "",
              },
            };
          }
        },
        validate: (columnValue, dependentFieldsValues) => {
          if (!columnValue?.value) {
            return "Form6061IsRequired";
          }
          return "";
        },
      },
      {
        render: {
          componentType: "hidden",
        },
        name: "VISIBLE_DUP_PAN",
        ignoreInSubmit: true,
      },
      {
        render: {
          componentType: "hidden",
        },
        name: "PAN_NO",
      },
      {
        render: {
          componentType: "hidden",
        },
        name: "PAN_NO_HIDDEN",
      },
      {
        render: {
          componentType: "hidden",
        },
        name: "UNIQUE_ID",
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
      },
      {
        render: {
          componentType: "hidden",
        },
        name: "ELECTION_CARD_NO",
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
      },
      {
        render: {
          componentType: "hidden",
        },
        name: "NREGA_JOB_CARD",
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
      },
      {
        render: {
          componentType: "hidden",
        },
        name: "OTHER_DOC_NO",
      },
      {
        render: {
          componentType: "hidden",
        },
        name: "PASSPORT_NO",
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
      },
      {
        render: {
          componentType: "hidden",
        },
        name: "DRIVING_LICENSE_NO",
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "MASKED_PAN_NO",
        label: "PANNo",
        placeholder: "AAAAA1111A",
        txtTransform: "uppercase",
        dependentFields: ["FORM_60"],
        required: true,
        runPostValidationHookAlways: true,
        preventSpecialChars: () => {
          return PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_SPACE || "";
        },
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          authState,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          const value = field?.value ?? "";
          const clearPANFields = {
            MASKED_PAN_NO: {
              value: "",
              ignoreUpdate: false,
              isFieldFocused: true,
            },
            PAN_NO: { value: "", ignoreUpdate: false, isFieldFocused: false },
            PAN_NO_HIDDEN: { value: "" },
          };
          const setPANFields = {
            MASKED_PAN_NO: {
              value: value,
              ignoreUpdate: true,
              isFieldFocused: false,
            },
            PAN_NO: {
              value: value,
              ignoreUpdate: false,
              isFieldFocused: false,
            },
            PAN_NO_HIDDEN: { value: value },
          };
          if (value) {
            if (value?.length !== 10) {
              await API?.showValidationMessage(
                formState,
                "Pleaseenter10characterPAN"
              );
              return clearPANFields;
            } else {
              for (let i = 0; i < 5; i++) {
                if (!isNaN(value[i])) {
                  await API?.showValidationMessage(formState, "InvalidPAN");
                  return clearPANFields;
                }
              }
              for (let i = 5; i <= 8; i++) {
                if (isNaN(value[i])) {
                  await API?.showValidationMessage(
                    formState,
                    t("DigitShouldBeNumber", { digit: i + 1 })
                  );
                  return clearPANFields;
                }
              }
              if (!isNaN(value[9])) {
                await API?.showValidationMessage(
                  formState,
                  "LastDigitOfPANShouldBeCharacter"
                );
                return clearPANFields;
              }
              formState?.handleButtonDisable(true);
              const postData = await API?.validatePAN(field);
              formState?.handleButtonDisable(false);
              const panStatus = postData?.[0]?.PAN_STATUS;
              if (panStatus !== "Y") {
                await API?.showValidationMessage(
                  formState,
                  "PleaseEnterValidPAN"
                );
                return clearPANFields;
              } else if (postData?.[0]?.PAN_STATUS === "Y") {
                formState?.handleButtonDisable(true);
                const DuplicatValidation: any = await API?.checkDuplication({
                  COMP_CD: authState?.companyID ?? "",
                  BRANCH_CD: authState?.user?.branchCode ?? "",
                  CATEG_CD: formState?.CATEG_CD ?? "",
                  CUSTOMER_ID: formState?.CUSTOMER_ID ?? "",
                  DATAVALUE: value ?? "",
                  CHECK_FOR: "1",
                });
                formState?.handleButtonDisable(false);
                let returnVal;
                if (DuplicatValidation?.length > 0) {
                  const response = await handleDisplayMessages(
                    DuplicatValidation,
                    formState?.MessageBox
                  );

                  returnVal =
                    Object.keys(response).length > 0 ? DuplicatValidation : "";
                }
                if (!returnVal) return clearPANFields;
                const isDuplicate = returnVal?.[0]?.OPEN_REASON === "Y";
                if (!isDuplicate) {
                  if (unique?.updatedReq?.PERSONAL_DETAIL_PAN_DUP) {
                    delete unique?.updatedReq?.PERSONAL_DETAIL_PAN_DUP;
                  }
                  return setPANFields;
                }
                const result = await formState?.asyncFunction();
                if (result === "Clear") return clearPANFields;
                if (result === "Saved") return setPANFields;
                return result;
              }
            }
          } else if (field?.value === "") {
            return {
              PAN_NO: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
              PAN_NO_HIDDEN: {
                value: "",
              },
            };
          }
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
        validate: (columnValue, dependentFieldsValues, formState) => {
          if (
            dependentFieldsValues?.FORM_60?.value === "N" &&
            !columnValue?.value
          ) {
            if (formState?.state?.entityTypectx === "C") {
              return "PanNoIsRequired";
            } else if (formState?.state?.entityTypectx === "I") {
              if (
                formState?.LF_NO === "M" &&
                formState?.state?.tabsApiResctx?.[0]?.ALLOW_MINOR_WO_PAN !== "Y"
              ) {
                return "PanNoIsRequired";
              } else if (formState?.LF_NO === "J" || formState?.LF_NO === "S") {
                return "PanNoIsRequired";
              } else {
                return "";
              }
            }
            return "";
          }
          return "";
        },

        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return !Boolean(dependentFieldsValues?.FORM_60?.value === "N");
        },
        maxLength: 10,
      },
      {
        render: {
          componentType: "formbutton",
        },
        name: "PAN_DUP_DTL_BTN",
        label: ". . .",
        dependentFields: ["PAN_NO", "VISIBLE_DUP_PAN"],
        ignoreInSubmit: true,
        isReadOnly: (fieldValue, dependentFields, formState) => {
          if (formState?.state?.fromctx === "confirmation-entry") {
            return false;
          } else if (
            formState?.state?.fromctx !== "confirmation-entry" &&
            formState?.state?.formmodectx !== "view"
          ) {
            return false;
          } else {
            return true;
          }
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return !Boolean(
            dependentFieldsValues?.VISIBLE_DUP_PAN?.value === "Y"
          );
        },
        GridProps: { xs: 6, sm: 4, md: 1, lg: 1, xl: 1 },
      },
      {
        render: { componentType: "checkbox" },
        name: "ADHAR_PAN_LINK",
        label: "aadharPanLink",
        dependentFields: ["FORM_60"],
        defaultValue: true,
        validationRun: "onChange",
        GridProps: { xs: 6, sm: 4, md: 2, lg: 1, xl: 1 },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          const FORM60 = dependentFieldsValues?.FORM_60?.value;
          if (formState?.state?.entityTypectx === "I") {
            return !Boolean(dependentFieldsValues?.FORM_60?.value === "N");
          } else if (formState?.state?.entityTypectx === "C") {
            return true;
          }
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
        postValidationSetCrossFieldValues: async (currentField, formState) => {
          if (currentField?.value === false) {
            let btnName = await formState?.MessageBox({
              messageTitle: "Alert",
              message: "aadharPanLinkValidationMsg",
              icon: "WARNING",
            });
          }
        },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "MASKED_UNIQUE_ID",
        label: "UIDAadhaar",
        placeholder: "UIDAadhaar",
        maxLength: 12,
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 3 },
        inputProps: API?.numberOnlyInputProps(),
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          authState,
          dependentFieldsValues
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
          if (!value) {
            return { UNIQUE_ID: { value: "" } };
          }
          if (value) {
            formState?.handleButtonDisable(true);
            const postData = await API?.validateUniqueId(field);
            formState?.handleButtonDisable(false);
            const uidStatus = postData?.[0]?.UID_STATUS;
            if (uidStatus === "N") {
              await API?.showValidationMessage(formState, "UniqueIDLength");
              return clearUniqueIdFields;
            } else if (uidStatus === "I") {
              await API?.showValidationMessage(formState, "UniqueIDisinvalid");
              return clearUniqueIdFields;
            } else if (uidStatus === "Y") {
              formState?.handleButtonDisable(true);
              const dupValidateRes = await API?.checkDuplication({
                COMP_CD: authState?.companyID ?? "",
                BRANCH_CD: authState?.user?.branchCode ?? "",
                CATEG_CD: formState?.CATEG_CD ?? "",
                CUSTOMER_ID: formState?.CUSTOMER_ID ?? "",
                DATAVALUE: value ?? "",
                CHECK_FOR: "4",
              });
              formState?.handleButtonDisable(false);
              let returnVal = false;
              if (dupValidateRes?.length > 0) {
                const response = await handleDisplayMessages(
                  dupValidateRes,
                  formState?.MessageBox
                );
                return setUniqueIdFields(
                  value,
                  (returnVal = Object.keys(response).length > 0)
                );
              }
            }
          }
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "MASKED_ELECTION_CARD_NO",
        label: "VoterId",
        placeholder: "VoterId",
        maxLength: 20,
        txtTransform: "uppercase",
        preventSpecialChars: () => {
          return PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_SPACE || "";
        },
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          authState,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (field?.value) {
            formState?.handleButtonDisable(true);
            const dupValidateRes = await API?.checkDuplication({
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: authState?.user?.branchCode ?? "",
              CATEG_CD: formState?.CATEG_CD ?? "",
              CUSTOMER_ID: formState?.CUSTOMER_ID ?? "",
              DATAVALUE: field?.value ?? "",
              CHECK_FOR: "5",
            });
            formState?.handleButtonDisable(false);
            let returnVal;
            if (dupValidateRes?.length > 0) {
              const response = await handleDisplayMessages(
                dupValidateRes,
                formState?.MessageBox
              );

              if (Object.keys(response).length > 0) {
                returnVal = response;
              } else {
                returnVal = "";
              }
            }
            return {
              MASKED_ELECTION_CARD_NO: {
                value: returnVal !== "" ? field?.value : "",
                isFieldFocused: !returnVal,
                ignoreUpdate: returnVal,
              },
              ELECTION_CARD_NO: { value: returnVal !== "" ? field?.value : "" },
            };
          } else if (field?.value === "") {
            return {
              ELECTION_CARD_NO: { value: "" },
            };
          }
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 3 },
      },
      {
        render: {
          componentType: "autocomplete",
        },
        name: "EXPLICIT_TDS",
        label: "ExplicitTDS",
        defaultValue: "N",
        required: true,
        placeholder: "ExplicitTDS",
        validationRun: "all",
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
        options: [
          { label: "Yes", value: "T" },
          { label: "No", value: "N" },
        ],
        validate: (columnValue, _, formState) => {
          if (formState?.isSubmitting) return "";
          if (!columnValue?.value) {
            return "ExplicitTDSIsRequired";
          }
          return "";
        },
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          ___,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (Boolean(field?.value)) {
            if (field?.value === "T") {
              const buttonName = await formState.MessageBox({
                messageTitle: "CONFIRMATION",
                message:
                  "SystemWillDeductTDSFromCustomersInterestEvenIfItIsUnderTDSLimit",
                buttonNames: ["Yes", "No"],
                icon: "CONFIRM",
              });
              if (buttonName === "No") {
                return {
                  EXPLICIT_TDS: {
                    value: "N",
                  },
                };
              }
              if (buttonName === "Yes") {
                return {
                  NREGA_JOB_CARD: {
                    value: "",
                    isFieldFocused: true,
                  },
                };
              }
            }
          }
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "MASKED_NREGA_JOB_CARD",
        label: "NREGA",
        maxLength: 20,
        placeholder: "NREGA",
        txtTransform: "uppercase",
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
        preventSpecialChars: () => {
          return PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_SPACE || "";
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentField
        ) => {
          if (formState?.isSubmitting) return {};
          return {
            NREGA_JOB_CARD: {
              value: currentField.value ?? "",
            },
          };
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "OTHER_DOC",
        label: "OtherPoI",
        placeholder: "OtherPoI",
        txtTransform: "uppercase",
        maxLength: 50,
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
        preventSpecialChars: () => {
          return PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_NUMBER || "";
        },
        validate: (columnValue) => {
          if (!/^[a-zA-Z\s]*$/.test(columnValue?.value)) {
            return "PleaseEnterCharacterValue";
          }
          return "";
        },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "MASKED_OTHER_DOC_NO",
        label: "PoINo",
        placeholder: "PoINo",
        maxLength: 25,
        txtTransform: "uppercase",
        preventSpecialChars: () => {
          return PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_SPACE || "";
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentField
        ) => {
          if (formState?.isSubmitting) return {};
          return {
            OTHER_DOC_NO: {
              value: currentField.value ?? "",
            },
          };
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },

      {
        render: {
          componentType: "autocomplete",
        },
        name: "RATE_CD",
        label: "Rating",
        placeholder: "Rating",
        options: async (dependentValue, formState, _, authState) =>
          await API?.getRatingOpDTL(
            authState?.companyID,
            authState?.user?.branchCode
          ),
        _optionsKey: (_, __, ___, authState) => {
          return [
            "getRatingOpDTL",
            authState?.companyID,
            authState?.user?.branchCode,
          ];
        },
        defaultOptionLabel: "Rating",
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
      },

      {
        render: {
          componentType: "textField",
        },
        name: "GSTIN",
        label: "GSTIN",
        placeholder: "GSTIN",
        maxLength: 15,
        txtTransform: "uppercase",
        preventSpecialChars: () => {
          return sessionStorage.getItem("specialChar") || "";
        },
        postValidationSetCrossFieldValues: async (field, formState) => {
          if (formState?.isSubmitting) return {};
          if (field?.value) {
            const validationMSG = await API?.validateGSTIN({
              GSTIN: field?.value,
            });
            if (Boolean(validationMSG)) {
              await API?.showValidationMessage(formState, validationMSG ?? "");
              return {
                GSTIN: { value: "", isFieldFocused: true, ignoreUpdate: true },
              };
            }
          }
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },

      {
        render: {
          componentType: "numberFormat",
        },
        name: "DIN_NO",
        label: "DIN",
        placeholder: "DIN",
        maxLength: 8,
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },

      {
        render: {
          componentType: "divider",
          sequence: 1,
        },
        name: "passportDivider",
        label: "PassportDetails",
        DividerProps: {
          sx: { color: "var(--theme-color1)", fontWeight: "500" },
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
        GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "MASKED_PASSPORT_NO",
        label: "PassportNo",
        placeholder: "EnterPassportNo",
        maxLength: 20,
        txtTransform: "uppercase",
        preventSpecialChars: () => {
          return PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_SPACE || "";
        },
        validate: (columnValue, allField, flag) => {
          if (
            !Boolean(columnValue.value) &&
            Boolean(
              flag.RESIDENCE_STATUS &&
                (flag.RESIDENCE_STATUS === "02" ||
                  flag.RESIDENCE_STATUS === "03")
            )
          ) {
            return "PassportIsRequired";
          }
        },
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          authState,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (field?.value) {
            formState?.handleButtonDisable(true);
            const dupValidateRes = await API?.checkDuplication({
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: authState?.user?.branchCode ?? "",
              CATEG_CD: formState?.CATEG_CD ?? "",
              CUSTOMER_ID: formState?.CUSTOMER_ID ?? "",
              DATAVALUE: field?.value ?? "",
              CHECK_FOR: "2",
            });
            formState?.handleButtonDisable(false);
            let returnVal;
            if (dupValidateRes?.length > 0) {
              const response = await handleDisplayMessages(
                dupValidateRes,
                formState?.MessageBox
              );

              if (Object.keys(response).length > 0) {
                returnVal = response;
              } else {
                returnVal = "";
              }
            }
            return {
              MASKED_PASSPORT_NO: {
                value: returnVal !== "" ? field?.value : "",
                isFieldFocused: !returnVal,
                ignoreUpdate: returnVal,
              },
              PASSPORT_NO: { value: returnVal !== "" ? field?.value : "" },
              PASSPORT_AUTHORITY_CD: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
              PASSPORT_ISSUE_DT: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: false,
              },
              PASSPORT_EXPIRY_DT: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: false,
              },
            };
          } else if (field?.value === "") {
            return {
              PASSPORT_NO: { value: "", ignoreUpdate: false },
              PASSPORT_AUTHORITY_CD: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
              PASSPORT_ISSUE_DT: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: false,
              },
              PASSPORT_EXPIRY_DT: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: false,
              },
            };
          }
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "autocomplete",
        },
        name: "PASSPORT_AUTHORITY_CD",
        label: "Autho",
        placeholder: "Autho",
        dependentFields: ["MASKED_PASSPORT_NO"],
        options: async () => await GeneralAPI?.getPMISCData("Authority"),
        _optionsKey: () => ["getPMISCData-Authority"],
        validate: (columnValue, allField, flag) => {
          if (!Boolean(columnValue.value)) {
            const passport = allField?.MASKED_PASSPORT_NO?.value;
            if (Boolean(passport)) {
              return "AuthoIsRequired";
            }
          }
        },
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          ___,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          return {
            PASSPORT_ISSUE_DT: {
              value: "",
              ignoreUpdate: false,
              isFieldFocused: false,
            },
            PASSPORT_EXPIRY_DT: {
              value: "",
              ignoreUpdate: false,
              isFieldFocused: false,
            },
          };
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "datePicker",
        },
        name: "PASSPORT_ISSUE_DT",
        label: "IssueDate",
        placeholder: "IssueDate",
        dependentFields: ["MASKED_PASSPORT_NO"],
        isMaxWorkingDate: true,
        validate: (columnValue, allField, flag) => {
          if (!Boolean(columnValue.value)) {
            const passport = allField?.MASKED_PASSPORT_NO?.value;
            if (Boolean(passport)) {
              return "IssueDateRequired";
            }
            return "";
          }
          return "";
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (Boolean(currentField?.value)) {
            const res = await API?.invalidDateResponse(
              "PASSPORT_ISSUE_DT",
              currentField?.value,
              formState
            );
            if (res) return res;
            if (currentField?._maxDt) {
              await API?.showValidationMessage(
                formState,
                "PassportIssueDateCantBeGreaterThanTodaysDate"
              );
              return {
                PASSPORT_ISSUE_DT: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            }
          }
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "datePicker",
        },
        name: "PASSPORT_EXPIRY_DT",
        label: "ExpiryDate",
        placeholder: "ExpiryDate",
        dependentFields: ["MASKED_PASSPORT_NO", "PASSPORT_ISSUE_DT"],
        isMinWorkingDate: true,
        validate: (currentField, dependentField, formState, ...rest) => {
          const passport = dependentField?.MASKED_PASSPORT_NO?.value;
          if (Boolean(passport) && currentField?.value === "") {
            return "ExpiryDateRequired";
          }
          return "";
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (Boolean(currentField?.value)) {
            const res = await API?.invalidDateResponse(
              "PASSPORT_EXPIRY_DT",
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
              await API?.showValidationMessage(
                formState,
                "PassportExpiryDatecantBeLessThanOrEqualToTodaysDate"
              );
              return {
                PASSPORT_EXPIRY_DT: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            }
          }
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "divider",
          sequence: 1,
        },
        name: "drivingLicenseDivider",
        label: "DrivingLicenseDetails",
        DividerProps: {
          sx: { color: "var(--theme-color1)", fontWeight: "500" },
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
        GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "MASKED_DRIVING_LICENSE_NO",
        label: "drivingLiceneceNo",
        placeholder: "drivingLiceneceNo",
        maxLength: 20,
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          authState,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (field?.value) {
            formState?.handleButtonDisable(true);
            const dupValidateRes = await API?.checkDuplication({
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: authState?.user?.branchCode ?? "",
              CATEG_CD: formState?.CATEG_CD ?? "",
              CUSTOMER_ID: formState?.CUSTOMER_ID ?? "",
              DATAVALUE: field?.value ?? "",
              CHECK_FOR: "3",
            });
            formState?.handleButtonDisable(false);
            let returnVal;
            if (dupValidateRes?.length > 0) {
              const response = await handleDisplayMessages(
                dupValidateRes,
                formState?.MessageBox
              );

              if (Object.keys(response).length > 0) {
                returnVal = response;
              } else {
                returnVal = "";
              }
            }
            return {
              MASKED_DRIVING_LICENSE_NO: {
                value: returnVal !== "" ? field?.value : "",
                isFieldFocused: !returnVal,
                ignoreUpdate: returnVal,
              },
              DRIVING_LICENSE_NO: {
                value: returnVal !== "" ? field?.value : "",
              },
              DRIVING_LICENSE_AUTHORITY_CD: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
              DRIVING_LICENSE_ISSUE_DT: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: false,
              },
              DRIVING_LICENSE_EXPIRY_DT: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: false,
              },
            };
          } else if (field?.value === "") {
            return {
              DRIVING_LICENSE_NO: { value: "" },
              DRIVING_LICENSE_AUTHORITY_CD: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
              DRIVING_LICENSE_ISSUE_DT: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: false,
              },
              DRIVING_LICENSE_EXPIRY_DT: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: false,
              },
            };
          }
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
        preventSpecialChars: () => {
          return PREVENT_SPECIAL_CHAR.SPECIAL_CHAR_WITH_SPACE || "";
        },
        txtTransform: "uppercase",
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "autocomplete",
        },
        name: "DRIVING_LICENSE_AUTHORITY_CD",
        label: "Autho",
        options: async () => await GeneralAPI?.getPMISCData("Authority"),
        _optionsKey: () => ["getPMISCData-Authority"],
        dependentFields: ["MASKED_DRIVING_LICENSE_NO"],
        validate: (columnValue, allField, flag) => {
          if (!Boolean(columnValue?.value)) {
            const driving = allField?.MASKED_DRIVING_LICENSE_NO?.value;
            if (Boolean(driving)) {
              return "AuthoIsRequired";
            }
          }
        },
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          ___,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          return {
            DRIVING_LICENSE_ISSUE_DT: {
              value: "",
              ignoreUpdate: false,
              isFieldFocused: false,
            },
            DRIVING_LICENSE_EXPIRY_DT: {
              value: "",
              ignoreUpdate: false,
              isFieldFocused: false,
            },
          };
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
        placeholder: "Autho",
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "datePicker",
        },
        name: "DRIVING_LICENSE_ISSUE_DT",
        label: "IssueDate",
        dependentFields: ["MASKED_DRIVING_LICENSE_NO"],
        isMaxWorkingDate: true,
        validate: (columnValue, allField, flag) => {
          if (!Boolean(columnValue.value)) {
            const driving = allField?.MASKED_DRIVING_LICENSE_NO?.value;
            if (Boolean(driving)) {
              return "IssueDateRequired";
            }
          }
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (Boolean(currentField?.value)) {
            const res = await API?.invalidDateResponse(
              "DRIVING_LICENSE_ISSUE_DT",
              currentField?.value,
              formState
            );
            if (res) return res;
            if (currentField?._maxDt) {
              await API?.showValidationMessage(
                formState,
                "DrivingLicenseIssueDateCantBeGreaterThanTodaysDate"
              );
              return {
                DRIVING_LICENSE_ISSUE_DT: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            }
          }
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
        placeholder: "IssueDate",
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "datePicker",
        },
        name: "DRIVING_LICENSE_EXPIRY_DT",
        label: "ExpiryDate",
        dependentFields: ["MASKED_DRIVING_LICENSE_NO"],
        isMinWorkingDate: true,
        placeholder: "ExpiryDate",
        validate: (columnValue, allField, flag) => {
          if (!Boolean(columnValue?.value)) {
            const driving = allField?.MASKED_DRIVING_LICENSE_NO?.value;
            if (Boolean(driving)) {
              return "ExpiryDateRequired";
            }
          }
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (Boolean(currentField?.value)) {
            const res = await API?.invalidDateResponse(
              "DRIVING_LICENSE_EXPIRY_DT",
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
              await API?.showValidationMessage(
                formState,
                "DrivingLicenseExpiryDateCantBeLessThanOrEqualToTodaysDate"
              );

              return {
                DRIVING_LICENSE_EXPIRY_DT: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            }
          }
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx === "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx === "C";
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "UDYAM_REG_NO",
        label: "URN/UAN",
        placeholder: "URN/UAN",
        maxLength: 20,
        txtTransform: "uppercase",
        preventSpecialChars: () => {
          return sessionStorage.getItem("specialChar") || "";
        },
        postValidationSetCrossFieldValues: async (currentField, formState) => {
          if (formState?.isSubmitting) return {};
          if (currentField?.value) {
            formState?.handleButtonDisable(true);
            const validationMSG = await getUdyamRegNoStatus(currentField.value);
            formState?.handleButtonDisable(false);
            if (Boolean(validationMSG)) {
              await API?.showValidationMessage(
                formState,
                validationMSG ?? "",
                "UdyamValidationFailed"
              );
              return {
                UDYAM_REG_NO: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          }
          return {};
        },
        shouldExclude(fieldData, dependentFieldsValues, formState) {
          return formState?.state?.entityTypectx !== "C";
        },
        ignoreInSubmit: (dependentField, formState, currentField) => {
          return formState?.state?.entityTypectx !== "C";
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
    ],
  };
};

const toFieldValueMap = (values: Record<string, any>) => {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, { value }])
  );
};

const getCurrentAddressAreaResetMap = () =>
  toFieldValueMap({
    AREA_CD: "",
    CITY_CD: "",
    DISTRICT: "",
    STATE: "",
    COUNTRY: "",
    STATE_CD: "",
    COUNTRY_CD: "",
    PIN_CODE: "",
  });

const getCurrentAddressAreaWithParentResetMap = () =>
  toFieldValueMap({
    PARENT_AREA: "",
    CITY_CD: "",
    DISTRICT: "",
    STATE: "",
    COUNTRY: "",
    STATE_CD: "",
    COUNTRY_CD: "",
    PIN_CODE: "",
  });

const getCurrentAddressAreaWithAreaResetMap = () =>
  toFieldValueMap({
    PARENT_AREA: "",
    CITY_CD: "",
    DISTRICT: "",
    STATE: "",
    COUNTRY: "",
    STATE_CD: "",
    COUNTRY_CD: "",
    AREA_CD: "",
  });

const getCurrentAddressLocationResetMap = () =>
  toFieldValueMap({
    DISTRICT: "",
    STATE: "",
    COUNTRY: "",
    STATE_CD: "",
    COUNTRY_CD: "",
  });

const getLocalAddressAreaResetMap = () =>
  toFieldValueMap({
    LOC_PARENT_AREA: "",
    LOC_AREA_CD: "",
    LOC_CITY_CD: "",
    LOC_PIN_CODE: "",
    LOC_DISTRICT: "",
    LOC_STATE: "",
    LOC_COUNTRY: "",
    LOC_STATE_CD: "",
    LOC_COUNTRY_CD: "",
  });

const getCurrentAddressFromAreaOptionMap = (option) =>
  toFieldValueMap({
    PARENT_AREA: option?.PARENT_AREA,
    CITY_CD: option?.CITY_CD ?? "",
    DISTRICT: option?.DIST_NM ?? "",
    STATE: option?.STATE_NM ?? "",
    COUNTRY: option?.COUNTRY_NM ?? "",
    STATE_CD: option?.STATE_CD ?? "",
    COUNTRY_CD: option?.COUNTRY_CD ?? "",
    PIN_CODE: option?.PIN_CODE,
  });

const getCurrentAddressFromPinOptionMap = (option) =>
  toFieldValueMap({
    PARENT_AREA: option?.PARENT_AREA,
    CITY_CD: option?.CITY_CD ?? "",
    DISTRICT: option?.DIST_NM ?? "",
    STATE: option?.STATE_NM ?? "",
    COUNTRY: option?.COUNTRY_NM ?? "",
    STATE_CD: option?.STATE_CD ?? "",
    COUNTRY_CD: option?.COUNTRY_CD ?? "",
    AREA_CD: option?.AREA_CD,
  });

const getLocalAddressFromAreaOptionMap = (option, areaCd, pinCode) =>
  toFieldValueMap({
    LOC_PARENT_AREA: option?.PARENT_AREA,
    LOC_AREA_CD: areaCd,
    LOC_CITY_CD: option?.CITY_CD ?? "",
    LOC_PIN_CODE: pinCode,
    LOC_DISTRICT: option?.DIST_NM,
    LOC_STATE: option?.STATE_NM,
    LOC_COUNTRY: option?.COUNTRY_NM,
    LOC_STATE_CD: option?.STATE_CD,
    LOC_COUNTRY_CD: option?.COUNTRY_CD,
  });

const getLocalAddressFromPinOptionMap = (option, pinCode) =>
  toFieldValueMap({
    LOC_PARENT_AREA: option?.PARENT_AREA,
    LOC_AREA_CD: option?.AREA_CD,
    LOC_CITY_CD: option?.CITY_CD,
    LOC_PIN_CODE: pinCode,
    LOC_DISTRICT: option?.DIST_NM,
    LOC_STATE: option?.STATE_NM,
    LOC_COUNTRY: option?.COUNTRY_NM,
    LOC_STATE_CD: option?.STATE_CD,
    LOC_COUNTRY_CD: option?.COUNTRY_CD,
  });

const getCurrentAddressFromCityOptionMap = (option) =>
  toFieldValueMap({
    DISTRICT: option?.DISTRICT ?? "",
    STATE: option?.STATE ?? "",
    COUNTRY: option?.COUNTRY ?? "",
    STATE_CD: option?.STATE_CD ?? "",
    COUNTRY_CD: option?.COUNTRY_CD ?? "",
  });

const getLocalAddressFromCityOptionMap = (option, cityCd) =>
  toFieldValueMap({
    LOC_CITY_CD: cityCd,
    LOC_DISTRICT: option?.DISTRICT ?? "",
    LOC_STATE: option?.STATE ?? "",
    LOC_COUNTRY: option?.COUNTRY ?? "",
    LOC_STATE_CD: option?.STATE_CD ?? "",
    LOC_COUNTRY_CD: option?.COUNTRY_CD ?? "",
  });

export const kyc_proof_of_address_meta_data = {
  form: {
    name: "kyc_poa_individual_details_form",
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
        componentType: "divider",
        sequence: 1,
      },
      name: "currentAddDivider",
      label: "CurrentAddress",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "ADDRESS_TYPE",
      label: "AddressType",
      placeholder: "SelectAddressType",
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
      options: async (_, formState, __, ___) => {
        return await GeneralAPI?.getPMISCData("ADDRESS_TYPE", {
          CUST_TYPE: formState?.state?.entityTypectx,
        });
      },
      _optionsKey: (_, formState, __, ___) => {
        return ["getPMISCData-ADDRESS_TYPE", formState?.state?.entityTypectx];
      },
      dependentFields: ["SAME_AS_PER"],
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        ___,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (dependentFieldsValues?.SAME_AS_PER?.value) {
          return {
            LOC_ADD_TYPE: {
              value: field?.value ?? "",
              ignoreUpdate: false,
              isFieldFocused: false,
            },
          };
        }
        return {};
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ADD1",
      label: "Line1",
      required: true,
      maxLength: 50,
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      inputProps: {
        onInput: (e) => {
          e.target.value = e.target.value.replace(/  +/g, " ");
        },
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["Line1IsRequired"] }],
      },
      placeholder: "Address1",
      txtTransform: "uppercase",
      dependentFields: ["SAME_AS_PER"],
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        ___,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (dependentFieldsValues?.SAME_AS_PER?.value) {
          return {
            LOC_ADD1: {
              value: field?.value ?? "",
              ignoreUpdate: false,
              isFieldFocused: false,
            },
          };
        }
        return {};
      },
      GridProps: { xs: 12, sm: 5, md: 3.2, lg: 3.2, xl: 3.3 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ADD2",
      label: "Line2",
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      placeholder: "Address2",
      maxLength: 50,
      inputProps: {
        onInput: (e) => {
          e.target.value = e.target.value.replace(/  +/g, " ");
        },
      },
      txtTransform: "uppercase",
      dependentFields: ["SAME_AS_PER"],
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        ___,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (dependentFieldsValues?.SAME_AS_PER?.value) {
          return {
            LOC_ADD2: {
              value: field?.value ?? "",
              ignoreUpdate: false,
              isFieldFocused: false,
            },
          };
        }
        return {};
      },
      GridProps: { xs: 12, sm: 5, md: 3.2, lg: 3.2, xl: 3.3 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ADD3",
      label: "Line3",
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      placeholder: "Address3",
      maxLength: 50,
      inputProps: {
        onInput: (e) => {
          e.target.value = e.target.value.replace(/  +/g, " ");
        },
      },
      txtTransform: "uppercase",
      dependentFields: ["SAME_AS_PER"],
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        ___,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (dependentFieldsValues?.SAME_AS_PER?.value) {
          return {
            LOC_ADD3: {
              value: field?.value ?? "",
              ignoreUpdate: false,
              isFieldFocused: false,
            },
          };
        }
        return {};
      },
      GridProps: { xs: 12, sm: 5, md: 3.2, lg: 3.2, xl: 3.3 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "PARENT_AREA",
      label: "Parent Area",
      dependentFields: ["SAME_AS_PER", "PIN_CODE", "AREA_FILTER_SOURCE"],
      options: async (_dep, _fs, _depTrans, authState) => {
        return await API?.getParentAreaOptions({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
        });
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        const gPara150 =
          formState?.state?.tabsApiResctx?.[0]?.SHOW_ADDL_FIELDS === "Y";
        if (Boolean(gPara150)) {
          return true;
        }
        return false;
      },
      _optionsKey: (__, _, ___, authState) => {
        return [
          "getParentAreaOptions",
          authState?.companyID,
          authState?.user?.branchCode,
          "CKYC",
        ];
      },
      validationRun: "onChange",
      postValidationSetCrossFieldValues: (
        field,
        formState,
        ___,
        dependentFields
      ) => {
        if (formState?.isSubmitting || field?.isIncomingValue) return {};
        const pinValue = dependentFields?.PIN_CODE?.value;
        const source = dependentFields?.AREA_FILTER_SOURCE?.value;

        if (!source && field?.value && !pinValue) {
          if (formState?.setParentRef) formState.setParentRef.current = true;
          if (formState?.setPinRef) formState.setPinRef.current = false;
        }

        const setData = getCurrentAddressAreaResetMap();
        const localResetData = getLocalAddressAreaResetMap();

        if (!field?.value) {
          if (dependentFields?.SAME_AS_PER?.value) {
            return {
              ...setData,
              ...localResetData,
              AREA_FILTER_SOURCE: { value: "" },
            };
          } else {
            return {
              ...setData,
              AREA_FILTER_SOURCE: { value: "" },
            };
          }
        }

        if (dependentFields?.SAME_AS_PER?.value) {
          return {
            ...setData,
            ...localResetData,
            AREA_FILTER_SOURCE: {
              value: source ? source : pinValue ? "PIN" : "PARENT",
            },
            LOC_PARENT_AREA: {
              value: field?.value ?? "",
            },
          };
        }

        return {
          ...setData,
          AREA_FILTER_SOURCE: {
            value: source ? source : pinValue ? "PIN" : "PARENT",
          },
        };
      },
      placeholder: "Parent Area",
      defaultOptionLabel: "Parent Area",
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "AREA_CD",
      label: "Area",
      dependentFields: [
        "PIN_CODE",
        "SAME_AS_PER",
        "PARENT_AREA",
        "AREA_FILTER_SOURCE",
        "AREA_CD_HIDDEN",
      ],
      filterOptionsCb: (options, dep) => {
        const pin = dep.PIN_CODE.value;
        const parentArea = dep.PARENT_AREA.value;
        const filterSource = dep.AREA_FILTER_SOURCE?.value;

        if (filterSource === "PIN" && pin) {
          return options.filter((i) => i.PIN_CODE === pin);
        }

        if (filterSource === "PARENT" && parentArea) {
          return options.filter((i) => i.PARENT_AREA === parentArea);
        }

        if (filterSource === "AREA") {
          return options;
        }

        if (pin) {
          return options.filter((i) => i.PIN_CODE === pin);
        }

        if (parentArea) {
          return options.filter((i) => i.PARENT_AREA === parentArea);
        }

        return options;
      },
      enableVirtualized: true,
      options: async (dependentValue, _, __, authState) => {
        return await API?.getAreaList({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
        });
      },
      _optionsKey: (dependentValue, _, ___, authState) => {
        return [
          "getAreaList",
          authState?.companyID,
          authState?.user?.branchCode,
          "CKYC",
        ];
      },
      validationRun: "onChange",
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        ___,
        dependentFields
      ) => {
        if (formState?.isSubmitting || field?.isIncomingValue) return {};
        if (formState?.setParentRef) formState.setParentRef.current = false;
        if (formState?.setPinRef) formState.setPinRef.current = false;
        const pinValue = dependentFields?.PIN_CODE?.value;
        const parentAreaValue = dependentFields?.PARENT_AREA?.value;
        const source = dependentFields?.AREA_FILTER_SOURCE?.value;
        const resolvedSource = source
          ? source
          : pinValue
          ? "PIN"
          : parentAreaValue
          ? "PARENT"
          : "AREA";

        let setData: any = getCurrentAddressAreaWithParentResetMap();

        if (!field?.value) {
          if (dependentFields?.SAME_AS_PER?.value) {
            return {
              ...setData,
              ...getLocalAddressAreaResetMap(),
              AREA_FILTER_SOURCE: { value: "" },
            };
          }
          return {
            ...setData,
            AREA_FILTER_SOURCE: { value: "" },
          };
        }

        const filteredOpt =
          dependentFields?.AREA_CD_HIDDEN?.filteredOptions?.filter(
            (item) => item?.AREA_CD === field?.value
          );
        const selectedAreaOption = filteredOpt?.[0];

        setData = getCurrentAddressFromAreaOptionMap(selectedAreaOption);

        if (
          Boolean(formState?.state?.customerIDctx) ||
          Boolean(formState?.state?.req_cd_ctx)
        ) {
          const btnName = await formState.MessageBox({
            messageTitle: "Confirmation",
            message: "Doyouwanttopopulatearearelateddetails",
            buttonNames: ["Yes", "No"],
            icon: "CONFIRM",
          });

          if (btnName === "Yes") {
            if (dependentFields?.SAME_AS_PER?.value) {
              return {
                ...setData,
                ...getLocalAddressFromAreaOptionMap(
                  selectedAreaOption,
                  field?.value,
                  selectedAreaOption?.PIN_CODE
                ),
                AREA_FILTER_SOURCE: { value: resolvedSource },
                PROOF_OF_ADD: {
                  isFieldFocused: true,
                },
              };
            }
            return {
              ...setData,
              AREA_FILTER_SOURCE: { value: resolvedSource },
              PROOF_OF_ADD: {
                isFieldFocused: true,
              },
            };
          }
          if (dependentFields?.SAME_AS_PER?.value) {
            return {
              AREA_FILTER_SOURCE: { value: resolvedSource },
              LOC_AREA_CD: {
                value: field?.value,
              },
              AREA_CD: { value: field?.value, isFieldFocused: true },
            };
          }
          return {
            AREA_FILTER_SOURCE: { value: resolvedSource },
            AREA_CD: { isFieldFocused: true },
          };
        }

        if (dependentFields?.SAME_AS_PER?.value) {
          return {
            ...setData,
            ...getLocalAddressFromAreaOptionMap(
              selectedAreaOption,
              field?.value,
              selectedAreaOption?.PIN_CODE
            ),
            AREA_FILTER_SOURCE: { value: resolvedSource },
            PROOF_OF_ADD: {
              isFieldFocused: true,
            },
          };
        }
        return {
          ...setData,
          AREA_FILTER_SOURCE: { value: resolvedSource },
          PROOF_OF_ADD: {
            isFieldFocused: true,
          },
        };
      },
      placeholder: "Area",
      defaultOptionLabel: "Area",
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "AREA_CD_HIDDEN",
      label: "",
      shouldExclude: true,
      ignoreInSubmit: true,
      options: async (dependentValue, _, __, authState) => {
        return await API?.getAreaList({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
        });
      },
      _optionsKey: (dependentValue, _, ___, authState) => {
        return [
          "getAreaList",
          authState?.companyID,
          authState?.user?.branchCode,
          "CKYC",
        ];
      },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "AREA_FILTER_SOURCE",
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "PIN_CODE",
      label: "PIN",
      required: true,
      maxLength: 6,
      runPostValidationHookAlways: true,
      FormatProps: {
        decimalScale: 0,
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
      validate: (columnValue, dependentFields) => {
        const PIN = columnValue.value;
        if (!Boolean(PIN)) {
          return "PINIsRequired";
        } else if (PIN?.length < 6) {
          return "PinCodeShouldBeOfSixDigits";
        }
        return "";
      },
      placeholder: "EnterPinCode",
      dependentFields: [
        "SAME_AS_PER",
        "AREA_CD",
        "AREA_CD_HIDDEN",
        "PARENT_AREA",
        "AREA_FILTER_SOURCE",
      ],
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        ___,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting || field?.isIncomingValue) return {};
        const parentAreaValue = dependentFieldsValues?.PARENT_AREA?.value;
        const source = dependentFieldsValues?.AREA_FILTER_SOURCE?.value;

        if (!source && field?.value && !parentAreaValue) {
          if (formState?.setParentRef) formState.setParentRef.current = false;
          if (formState?.setPinRef) formState.setPinRef.current = true;
        }

        let setData: any = getCurrentAddressAreaWithAreaResetMap();

        if (!field?.value) {
          if (dependentFieldsValues?.SAME_AS_PER?.value) {
            return {
              ...setData,
              ...getLocalAddressAreaResetMap(),
              AREA_FILTER_SOURCE: { value: "" },
            };
          }
          return {
            ...setData,
            AREA_FILTER_SOURCE: { value: "" },
          };
        }

        if (field?.value.length < 6) {
          await API?.showValidationMessage(
            formState,
            "PinCodeShouldBeOfSixDigits"
          );
          if (dependentFieldsValues?.SAME_AS_PER?.value) {
            return {
              ...getCurrentAddressAreaResetMap(),
              ...getLocalAddressAreaResetMap(),
              AREA_FILTER_SOURCE: { value: "" },
              PIN_CODE: {
                value: "",
                isFieldFocused: true,
              },
            };
          }
          return {
            ...setData,
            AREA_FILTER_SOURCE: { value: "" },
            PIN_CODE: {
              value: "",
              isFieldFocused: true,
            },
          };
        }

        const filteredArea =
          dependentFieldsValues?.AREA_CD_HIDDEN?.filteredOptions?.filter(
            (item) => item?.PIN_CODE === field?.value
          );
        const selectedAreaByPin = filteredArea?.[0];

        setData = getCurrentAddressFromPinOptionMap(selectedAreaByPin);

        if (
          Boolean(formState?.state?.customerIDctx) ||
          Boolean(formState?.state?.req_cd_ctx)
        ) {
          const btnName = await formState.MessageBox({
            messageTitle: "Confirmation",
            message: "Doyouwanttopopulatearearelateddetails",
            buttonNames: ["Yes", "No"],
            icon: "CONFIRM",
          });

          if (btnName === "Yes") {
            if (dependentFieldsValues?.SAME_AS_PER?.value) {
              return {
                ...setData,
                ...getLocalAddressFromPinOptionMap(
                  selectedAreaByPin,
                  field?.value
                ),
                AREA_FILTER_SOURCE: {
                  value: source ? source : parentAreaValue ? "PARENT" : "PIN",
                },
                PROOF_OF_ADD: {
                  isFieldFocused: true,
                },
              };
            }
            return {
              ...setData,
              AREA_FILTER_SOURCE: {
                value: source ? source : parentAreaValue ? "PARENT" : "PIN",
              },
              PROOF_OF_ADD: {
                isFieldFocused: true,
              },
            };
          }
          if (dependentFieldsValues?.SAME_AS_PER?.value) {
            return {
              AREA_FILTER_SOURCE: {
                value: source ? source : parentAreaValue ? "PARENT" : "PIN",
              },
              LOC_PIN_CODE: {
                value: field?.value,
              },
              PIN_CODE: {
                value: field?.value,
                isFieldFocused: true,
              },
            };
          }
          return {
            AREA_FILTER_SOURCE: {
              value: source ? source : parentAreaValue ? "PARENT" : "PIN",
            },
            PIN_CODE: {
              value: field?.value,
              isFieldFocused: true,
            },
          };
        }

        if (dependentFieldsValues?.SAME_AS_PER?.value) {
          return {
            ...setData,
            ...getLocalAddressFromPinOptionMap(selectedAreaByPin, field?.value),
            AREA_FILTER_SOURCE: {
              value: source ? source : parentAreaValue ? "PARENT" : "PIN",
            },
            PROOF_OF_ADD: {
              isFieldFocused: true,
            },
          };
        }
        return {
          ...setData,
          AREA_FILTER_SOURCE: {
            value: source ? source : parentAreaValue ? "PARENT" : "PIN",
          },
          PROOF_OF_ADD: {
            isFieldFocused: true,
          },
        };
      },
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "CITY_CD",
      label: "City",
      required: true,
      runPostValidationHookAlways: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["CityIsRequired"] }],
      },
      validationRun: "onChange",
      dependentFields: ["AREA_CD", "SAME_AS_PER", "PIN_CODE", "AREA_CD_HIDDEN"],
      isReadOnly: (formData, dependentFields) => {
        return Boolean(dependentFields?.AREA_CD?.value);
      },
      options: async (dependentValue, formState, _, authState) =>
        await API?.CityTypeOP(
          authState?.companyID,
          authState?.user?.branchCode
        ),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "CityTypeOP",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      placeholder: "City",
      postValidationSetCrossFieldValues: (
        field,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting || field?.isIncomingValue) return {};

        const filteredArea =
          dependentFieldsValues?.AREA_CD_HIDDEN?.filteredOptions?.filter(
            (item) => item?.AREA_CD === dependentFieldsValues?.AREA_CD?.value
          );
        const cityOptionData = field?.optionData;
        const selectedCityOption = cityOptionData?.[0];

        let setData: any = getCurrentAddressLocationResetMap();

        if (!field?.value) {
          if (dependentFieldsValues?.SAME_AS_PER?.value) {
            return {
              ...setData,
              ...getLocalAddressFromCityOptionMap(undefined, ""),
            };
          }
          return setData;
        }

        setData = getCurrentAddressFromCityOptionMap(selectedCityOption);

        if (dependentFieldsValues?.SAME_AS_PER?.value) {
          return {
            ...setData,
            ...getLocalAddressFromCityOptionMap(
              selectedCityOption,
              field?.value ?? ""
            ),
          };
        }

        return setData;
      },
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "DISTRICT",
      label: "District",
      isReadOnly: true,
      placeholder: "District",
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "STATE",
      label: "State",
      isReadOnly: true,
      placeholder: "State",
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "COUNTRY",
      label: "Country",
      isReadOnly: true,
      placeholder: "Country",
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "STATE_CD",
      label: "UnionTerritoriesCode",
      isReadOnly: true,
      placeholder: "UnionTerritoriesCode",
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "COUNTRY_CD",
      label: "CountryCode",
      isReadOnly: true,
      placeholder: "CountryCode",
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "PROOF_OF_ADD",
      label: "ProofofAdd",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ProofofAddressIsRequired"] }],
      },
      placeholder: "ProofofAdd",
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
      options: async (dependentValue, formState, _, authState) => {
        return await GeneralAPI?.getPMISCData("CKYC_ADD_PROOF", {
          CUST_TYPE: formState?.state?.entityTypectx,
        });
      },
      _optionsKey: (_, formState, ___, authState) => {
        return ["getPMISCData-CKYC_ADD_PROOF", formState?.state?.entityTypectx];
      },
      dependentFields: ["SAME_AS_PER"],
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        ___,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (dependentFieldsValues?.SAME_AS_PER?.value) {
          return {
            LOC_PROOF_OF_ADD: {
              value: field?.value ?? "",
              ignoreUpdate: false,
              isFieldFocused: false,
            },
          };
        }
        return {};
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "OTHER_POA",
      label: "OthersPoA",
      placeholder: "OthersPoA",
      dependentFields: ["PROOF_OF_ADD"],
      runValidationOnDependentFieldsChange: true,
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      maxLength: 75,
      validate: (columnValue, dependentFields) => {
        if (
          dependentFields?.PROOF_OF_ADD?.value?.trim() === "99" &&
          columnValue?.value === ""
        ) {
          return "OthersPoArequired";
        }
        return "";
      },
      txtTransform: "uppercase",
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
    },

    {
      render: {
        componentType: "divider",
        sequence: 1,
      },
      name: "localAddDivider",
      label: "CorrespondenceAddress",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: { componentType: "checkbox" },
      name: "SAME_AS_PER",
      label: "SameAsPermanentAddress",
      defaultValue: false,
      runPostValidationHookAlways: true,
      validationRun: "onChange",
      dependentFields: [
        "ADDRESS_TYPE",
        "ADD1",
        "ADD2",
        "ADD3",
        "PIN_CODE",
        "AREA_CD",
        "PARENT_AREA",
        "CITY_CD",
        "DISTRICT",
        "STATE",
        "COUNTRY",
        "STATE_CD",
        "COUNTRY_CD",
        "PROOF_OF_ADD",
      ],
      postValidationSetCrossFieldValues: (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (!Boolean(currentField?.value)) {
          return {
            LOC_ADD_TYPE: {
              value: "",
            },
            LOC_ADD1: {
              value: "",
            },
            LOC_ADD2: {
              value: "",
            },
            LOC_ADD3: {
              value: "",
            },
            LOC_PIN_CODE: {
              value: "",
            },
            LOC_AREA_CD: {
              value: "",
            },
            LOC_PARENT_AREA: {
              value: "",
            },
            LOC_CITY_CD: {
              value: "",
            },
            LOC_DISTRICT: {
              value: "",
            },
            LOC_STATE: {
              value: "",
            },
            LOC_COUNTRY: {
              value: "",
            },
            LOC_STATE_CD: {
              value: "",
            },
            LOC_COUNTRY_CD: {
              value: "",
            },
            LOC_PROOF_OF_ADD: {
              value: "",
            },
          };
        } else {
          return {
            LOC_ADD_TYPE: {
              value: dependentFieldsValues?.ADDRESS_TYPE?.value,
            },
            LOC_ADD1: {
              value: dependentFieldsValues?.ADD1?.value,
            },
            LOC_ADD2: {
              value: dependentFieldsValues?.ADD2?.value,
            },
            LOC_ADD3: {
              value: dependentFieldsValues?.ADD3?.value,
            },
            LOC_PIN_CODE: {
              value: dependentFieldsValues?.PIN_CODE?.value,
            },
            LOC_AREA_CD: {
              value: dependentFieldsValues?.AREA_CD?.value,
            },
            LOC_PARENT_AREA: {
              value: dependentFieldsValues?.PARENT_AREA?.value,
            },
            LOC_CITY_CD: {
              value: dependentFieldsValues?.CITY_CD?.value,
            },
            LOC_DISTRICT: {
              value: dependentFieldsValues?.DISTRICT?.value,
            },
            LOC_STATE: {
              value: dependentFieldsValues?.STATE?.value,
            },
            LOC_COUNTRY: {
              value: dependentFieldsValues?.COUNTRY?.value,
            },
            LOC_STATE_CD: {
              value: dependentFieldsValues?.STATE_CD?.value,
            },
            LOC_COUNTRY_CD: {
              value: dependentFieldsValues?.COUNTRY_CD?.value,
            },
            LOC_PROOF_OF_ADD: {
              value: dependentFieldsValues?.PROOF_OF_ADD?.value,
            },
          };
        }
      },

      GridProps: { xs: 12, sm: 4, md: 2, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "LOC_ADD_TYPE",
      label: "LocalAddressType",
      placeholder: "LocalAddressType",
      dependentFields: ["SAME_AS_PER"],
      options: async (_, formState, __, ___) => {
        return await GeneralAPI?.getPMISCData("ADDRESS_TYPE", {
          CUST_TYPE: formState?.state?.entityTypectx,
        });
      },
      _optionsKey: (_, formState, __, ___) => {
        return ["getPMISCData-ADDRESS_TYPE", formState?.state?.entityTypectx];
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        return dependentFields?.SAME_AS_PER?.value;
      },
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "LOC_ADD1",
      label: "Line1",
      required: true,
      maxLength: 50,
      dependentFields: ["SAME_AS_PER"],
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      inputProps: {
        onInput: (e) => {
          e.target.value = e.target.value.replace(/  +/g, " ");
        },
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["Line1IsRequired"] }],
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        return dependentFields?.SAME_AS_PER?.value;
      },
      placeholder: "Address1",
      txtTransform: "uppercase",
      GridProps: { xs: 12, sm: 5, md: 4, lg: 3.6, xl: 4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "LOC_ADD2",
      label: "Line2",
      placeholder: "Address2",
      maxLength: 50,
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      dependentFields: ["SAME_AS_PER"],
      isReadOnly: (fieldValue, dependentFields, formState) => {
        return dependentFields?.SAME_AS_PER?.value;
      },
      inputProps: {
        onInput: (e) => {
          e.target.value = e.target.value.replace(/  +/g, " ");
        },
      },
      txtTransform: "uppercase",
      GridProps: { xs: 12, sm: 5, md: 4, lg: 3.6, xl: 4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "LOC_ADD3",
      label: "Line3",
      placeholder: "Address3",
      maxLength: 50,
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      dependentFields: ["SAME_AS_PER"],
      isReadOnly: (fieldValue, dependentFields, formState) => {
        return dependentFields?.SAME_AS_PER?.value;
      },
      inputProps: {
        onInput: (e) => {
          e.target.value = e.target.value.replace(/  +/g, " ");
        },
      },
      txtTransform: "uppercase",
      GridProps: { xs: 12, sm: 5, md: 4, lg: 3.6, xl: 4 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "LOC_PARENT_AREA",
      label: "Parent Area",
      dependentFields: [
        "SAME_AS_PER",
        "LOC_PIN_CODE",
        "LOC_AREA_FILTER_SOURCE",
      ],
      options: async (___, _, __, authState) => {
        return await API?.getParentAreaOptions({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
        });
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        const sameAsPer = dependentFields.SAME_AS_PER.value;
        const gPara150 =
          formState?.state?.tabsApiResctx?.[0]?.SHOW_ADDL_FIELDS === "Y";
        if (Boolean(sameAsPer) || Boolean(gPara150)) {
          return true;
        }
        return false;
      },
      _optionsKey: (__, _, ___, authState) => {
        return [
          "getParentAreaOptions",
          authState?.companyID,
          authState?.user?.branchCode,
          "CKYC",
        ];
      },
      validationRun: "onChange",
      postValidationSetCrossFieldValues: (
        field,
        formState,
        ___,
        dependentFields
      ) => {
        if (
          formState?.isSubmitting ||
          field?.isIncomingValue ||
          Boolean(dependentFields?.SAME_AS_PER?.value)
        )
          return {};

        const pinValue = dependentFields?.LOC_PIN_CODE?.value;
        const source = dependentFields?.LOC_AREA_FILTER_SOURCE?.value;

        if (!source && field?.value && !pinValue) {
          if (formState?.setParentRef) formState.setParentRef.current = true;
          if (formState?.setPinRef) formState.setPinRef.current = false;
        }

        let setData: any = {
          LOC_AREA_CD: {
            value: "",
          },
          LOC_PIN_CODE: {
            value: "",
          },
          LOC_CITY_CD: {
            value: "",
          },
          LOC_DISTRICT: {
            value: "",
          },
          LOC_STATE: {
            value: "",
          },
          LOC_COUNTRY: {
            value: "",
          },
          LOC_STATE_CD: {
            value: "",
          },
          LOC_COUNTRY_CD: {
            value: "",
          },
        };

        if (!field?.value) {
          return {
            ...setData,
            LOC_AREA_FILTER_SOURCE: { value: "" },
          };
        }

        return {
          ...setData,
          LOC_AREA_FILTER_SOURCE: {
            value: source ? source : pinValue ? "PIN" : "PARENT",
          },
        };
      },
      placeholder: "Parent Area",
      defaultOptionLabel: "Parent Area",
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "LOC_AREA_CD",
      label: "Area",
      dependentFields: [
        "LOC_PIN_CODE",
        "SAME_AS_PER",
        "LOC_PARENT_AREA",
        "LOC_AREA_FILTER_SOURCE",
        "AREA_CD_HIDDEN",
      ],
      filterOptionsCb: (options, dep) => {
        const pin = dep.LOC_PIN_CODE.value;
        const parentArea = dep.LOC_PARENT_AREA.value;
        const filterSource = dep.LOC_AREA_FILTER_SOURCE?.value;

        if (filterSource === "PIN" && pin) {
          return options.filter((i) => i.PIN_CODE === pin);
        }

        if (filterSource === "PARENT" && parentArea) {
          return options.filter((i) => i.PARENT_AREA === parentArea);
        }

        if (filterSource === "AREA") {
          return options;
        }

        if (pin) {
          return options.filter((i) => i.PIN_CODE === pin);
        }

        if (parentArea) {
          return options.filter((i) => i.PARENT_AREA === parentArea);
        }

        return options;
      },
      enableVirtualized: true,
      options: async (dependentValue, formState, _, authState) => {
        return await API?.getAreaList({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
        });
      },
      _optionsKey: (dependentValue, formState, ___, authState) => {
        return [
          "getAreaList",
          authState?.companyID,
          authState?.user?.branchCode,
          "CKYC",
        ];
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        const sameAsPer = dependentFields.SAME_AS_PER.value;
        if (Boolean(sameAsPer)) {
          return true;
        }
        return false;
      },
      validationRun: "onChange",
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        ___,
        dependentFieldsValues
      ) => {
        if (
          formState?.isSubmitting ||
          field?.isIncomingValue ||
          Boolean(dependentFieldsValues?.SAME_AS_PER?.value)
        )
          return {};

        if (formState?.setParentRef) formState.setParentRef.current = false;
        if (formState?.setPinRef) formState.setPinRef.current = false;
        const pinValue = dependentFieldsValues?.LOC_PIN_CODE?.value;
        const parentAreaValue = dependentFieldsValues?.LOC_PARENT_AREA?.value;
        const source = dependentFieldsValues?.LOC_AREA_FILTER_SOURCE?.value;
        const resolvedSource = source
          ? source
          : pinValue
          ? "PIN"
          : parentAreaValue
          ? "PARENT"
          : "AREA";

        if (!field?.value) {
          if (formState?.setParentRef) formState.setParentRef.current = false;
          if (formState?.setPinRef) formState.setPinRef.current = false;
          return {
            ...getLocalAddressAreaResetMap(),
            LOC_AREA_FILTER_SOURCE: { value: "" },
          };
        }

        const filteredOpt =
          dependentFieldsValues?.AREA_CD_HIDDEN?.filteredOptions?.filter(
            (item) => item?.AREA_CD === field?.value
          );
        const selectedAreaOption = filteredOpt?.[0];

        const setData = getLocalAddressFromAreaOptionMap(
          selectedAreaOption,
          field?.value,
          selectedAreaOption?.PIN_CODE ?? ""
        );

        if (
          Boolean(formState?.state?.customerIDctx) ||
          Boolean(formState?.state?.req_cd_ctx)
        ) {
          const btnName = await formState.MessageBox({
            messageTitle: "Confirmation",
            message: "Doyouwanttopopulatearearelateddetails",
            buttonNames: ["Yes", "No"],
            icon: "CONFIRM",
          });

          if (btnName === "Yes") {
            return {
              ...setData,
              LOC_AREA_FILTER_SOURCE: { value: resolvedSource },
              LOC_PROOF_OF_ADD: {
                isFieldFocused: true,
              },
            };
          }
          return {
            LOC_AREA_FILTER_SOURCE: { value: resolvedSource },
            LOC_AREA_CD: {
              value: field?.value,
              isFieldFocused: true,
            },
          };
        }

        return {
          ...setData,
          LOC_AREA_FILTER_SOURCE: { value: resolvedSource },
          LOC_PROOF_OF_ADD: {
            isFieldFocused: true,
          },
        };
      },
      defaultOptionLabel: "Area",
      placeholder: "Area",
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "LOC_PIN_CODE",
      label: "PIN",
      placeholder: "EnterPinCode",
      runPostValidationHookAlways: true,
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2.4, xl: 2 },
      required: true,
      maxLength: 6,
      FormatProps: {
        decimalScale: 0,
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
      isReadOnly: (fieldValue, dependentFields, formState) => {
        return dependentFields?.SAME_AS_PER?.value;
      },
      validate: (columnValue, allField, flag) => {
        const PIN = columnValue.value;
        if (!Boolean(PIN)) {
          return "PINIsRequired";
        } else if (PIN?.length < 6) {
          return "PinCodeShouldBeOfSixDigits";
        }
        return "";
      },
      dependentFields: [
        "SAME_AS_PER",
        "LOC_AREA_CD",
        "AREA_CD_HIDDEN",
        "LOC_PARENT_AREA",
        "LOC_AREA_FILTER_SOURCE",
      ],
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        ___,
        dependentFieldsValues
      ) => {
        if (
          formState?.isSubmitting ||
          field?.isIncomingValue ||
          Boolean(dependentFieldsValues?.SAME_AS_PER?.value)
        )
          return {};

        const parentAreaValue = dependentFieldsValues?.LOC_PARENT_AREA?.value;
        const source = dependentFieldsValues?.LOC_AREA_FILTER_SOURCE?.value;

        if (!source && field?.value && !parentAreaValue) {
          if (formState?.setParentRef) formState.setParentRef.current = false;
          if (formState?.setPinRef) formState.setPinRef.current = true;
        }

        if (!field?.value) {
          return {
            ...getLocalAddressAreaResetMap(),
            LOC_AREA_FILTER_SOURCE: { value: "" },
          };
        }

        if (field?.value.length < 6) {
          await API?.showValidationMessage(
            formState,
            "PinCodeShouldBeOfSixDigits"
          );
          return {
            ...getLocalAddressAreaResetMap(),
            LOC_AREA_FILTER_SOURCE: { value: "" },
            LOC_PIN_CODE: {
              value: "",
              isFieldFocused: true,
            },
          };
        }

        const filteredArea =
          dependentFieldsValues?.AREA_CD_HIDDEN?.filteredOptions?.filter(
            (item) => item?.PIN_CODE === field?.value
          );
        const selectedAreaByPin = filteredArea?.[0];

        const setData = getLocalAddressFromPinOptionMap(
          selectedAreaByPin,
          field?.value
        );

        const resolvedSource = source
          ? source
          : parentAreaValue
          ? "PARENT"
          : "PIN";

        if (
          Boolean(formState?.state?.customerIDctx) ||
          Boolean(formState?.state?.req_cd_ctx)
        ) {
          const btnName = await formState.MessageBox({
            messageTitle: "Confirmation",
            message: "Doyouwanttopopulatearearelateddetails",
            buttonNames: ["Yes", "No"],
            icon: "CONFIRM",
          });
          if (btnName === "Yes") {
            return {
              ...setData,
              LOC_AREA_FILTER_SOURCE: {
                value: resolvedSource,
              },
              LOC_PROOF_OF_ADD: {
                isFieldFocused: true,
              },
            };
          }
          return {
            LOC_AREA_FILTER_SOURCE: {
              value: resolvedSource,
            },
            LOC_PIN_CODE: {
              value: field?.value,
              isFieldFocused: true,
            },
          };
        }

        return {
          ...setData,
          LOC_AREA_FILTER_SOURCE: {
            value: resolvedSource,
          },
          LOC_PROOF_OF_ADD: {
            isFieldFocused: true,
          },
        };
      },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "LOC_AREA_FILTER_SOURCE",
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "LOC_CITY_CD",
      label: "City",
      required: true,
      runPostValidationHookAlways: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["CityIsRequired"] }],
      },
      validationRun: "onChange",
      dependentFields: [
        "LOC_AREA_CD",
        "SAME_AS_PER",
        "LOC_PIN_CODE",
        "AREA_CD_HIDDEN",
      ],
      isReadOnly: (formData, dependentFields) => {
        const sameAsPer = dependentFields?.SAME_AS_PER.value;
        const area_cd = dependentFields?.LOC_AREA_CD?.value;
        return Boolean(area_cd) || Boolean(sameAsPer);
      },
      options: async (dependentValue, formState, _, authState) =>
        await API?.CityTypeOP(
          authState?.companyID,
          authState?.user?.branchCode
        ),
      _optionsKey: (_, __, ___, authState) => {
        return [
          "CityTypeOP",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      placeholder: "City",
      postValidationSetCrossFieldValues: (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (
          formState?.isSubmitting ||
          currentField?.isIncomingValue ||
          Boolean(dependentFieldsValues?.SAME_AS_PER?.value)
        )
          return {};

        if (!currentField?.value) {
          return getLocalAddressFromCityOptionMap(undefined, "");
        }

        if (Boolean(dependentFieldsValues?.LOC_AREA_CD?.value)) {
          const filteredArea =
            dependentFieldsValues?.AREA_CD_HIDDEN?.filteredOptions?.filter(
              (item) =>
                item?.AREA_CD === dependentFieldsValues?.LOC_AREA_CD?.value
            );
          const selectedAreaOption = filteredArea?.[0];
          return getLocalAddressFromCityOptionMap(
            selectedAreaOption,
            currentField?.value ?? ""
          );
        }

        const selectedCityOption = currentField?.optionData?.[0];
        return getLocalAddressFromCityOptionMap(
          selectedCityOption,
          currentField?.value ?? ""
        );
      },
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "LOC_DISTRICT",
      label: "District",
      placeholder: "District",
      isReadOnly: true,

      GridProps: { xs: 12, sm: 4, md: 2, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "LOC_STATE",
      label: "State",
      placeholder: "State",
      isReadOnly: true,

      GridProps: { xs: 12, sm: 4, md: 2, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "LOC_COUNTRY",
      label: "Country",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "LOC_STATE_CD",
      label: "UnionTerritoriesCode",
      placeholder: "UnionTerritoriesCode",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "LOC_COUNTRY_CD",
      label: "CountryCode",
      placeholder: "CountryCode",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "LOC_PROOF_OF_ADD",
      label: "ProofofAdd",
      placeholder: "ProofofAdd",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ProofofAddressIsRequired"] }],
      },
      dependentFields: ["SAME_AS_PER"],
      isReadOnly: (fieldValue, dependentFields, formState) => {
        return dependentFields?.SAME_AS_PER?.value;
      },
      options: async (dependentValue, formState, _, authState) => {
        return await GeneralAPI?.getPMISCData("CKYC_LOC_POA", {
          CUST_TYPE: formState?.state?.entityTypectx,
        });
      },
      _optionsKey: (dependentValue, formState, ___, authState) => {
        return ["getPMISCData-CKYC_LOC_POA", formState?.state?.entityTypectx];
      },
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2.4, xl: 2 },
    },

    {
      render: {
        componentType: "divider",
        sequence: 1,
      },
      name: "contactDivider",
      label: "Contact",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "CONTACT1",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "CONTACT2",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "ENC_UNIQUE_ID",
      defaultValue: "",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "CONTACT3",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "CONTACT4",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "CONTACT5",
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "STD_1",
      label: "PhoneO",
      placeholder: "countryCode",
      maxLength: 5,
      GridProps: { xs: 12, sm: 4, md: 0.7, lg: 0.8, xl: 0.7 },
      FormatProps: {
        allowNegative: false,
        allowLeadingZeros: true,
        decimalScale: 0,
        isAllowed: (values) => {
          if (values?.value?.length > 5) {
            return false;
          }
          return true;
        },
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "MASKED_CONTACT1",
      label: "",
      placeholder: "EnterPhoneO",
      maxLength: 10,
      FormatProps: {
        allowNegative: false,
        allowLeadingZeros: true,
        isAllowed: (values) => {
          if (values?.value?.length > 10) {
            return false;
          }
          return true;
        },
      },
      inputProps: API?.numberOnlyInputProps(),
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentField
      ) => {
        if (formState?.isSubmitting) return {};
        return {
          CONTACT1: {
            value: currentField.value ?? "",
          },
        };
      },
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "spacer",
      },
      name: "SPACER1",
      GridProps: {
        xs: 0.1,
      },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "STD_4",
      label: "PhoneR",
      placeholder: "countryCode",
      maxLength: 5,
      FormatProps: {
        decimalScale: 0,
        allowNegative: false,
        allowLeadingZeros: true,
        isAllowed: (values) => {
          if (values?.value?.length > 5) {
            return false;
          }
          return true;
        },
      },
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        return Boolean(formState?.state?.entityTypectx === "C");
      },
      GridProps: { xs: 12, sm: 4, md: 0.7, lg: 0.8, xl: 0.7 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "MASKED_CONTACT4",
      label: "",
      placeholder: "EnterPhoneR",
      maxLength: 10,
      FormatProps: {
        allowNegative: false,
        allowLeadingZeros: true,
        isAllowed: (values) => {
          if (values?.value?.length > 10) {
            return false;
          }
          return true;
        },
      },
      inputProps: API?.numberOnlyInputProps(),
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        return Boolean(formState?.state?.entityTypectx === "C");
      },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentField
      ) => {
        if (formState?.isSubmitting) return {};
        return {
          CONTACT4: {
            value: currentField.value ?? "",
          },
        };
      },
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "spacer",
      },
      name: "SPACER2",
      GridProps: {
        xs: 0.1,
      },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "STD_2",
      label: "MobileNo",
      maxLength: 3,
      required: true,
      defaultValue: "91",
      placeholder: "countryCode",
      FormatProps: {
        decimalScale: 0,
        allowNegative: false,
        allowLeadingZeros: true,
        isAllowed: (values) => {
          if (values?.value?.length > 3) {
            return false;
          }
          return true;
        },
      },
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        if (formState?.state?.formmodectx === "edit") {
          if (formState?.CONTACT2_ENABLE === "Y") {
            return false;
          } else {
            return true;
          }
        } else {
          return false;
        }
      },
      GridProps: { xs: 12, sm: 4, md: 0.7, lg: 0.8, xl: 0.7 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "MASKED_CONTACT2",
      label: "",
      inputProps: API?.numberOnlyInputProps(),
      validate: (columnValue, allField, formState) => {
        if (columnValue?.value === "") {
          if (formState?.state?.formmodectx === "edit") {
            if (formState?.CONTACT2_ENABLE === "Y") {
              return "MobileNoisRequired";
            } else {
              return "";
            }
          } else {
            return "MobileNoisRequired";
          }
        }
        return "";
      },
      required: true,
      placeholder: "EnterMobileNo",
      maxLength: 20,
      FormatProps: {
        allowNegative: false,
        allowLeadingZeros: true,
        isAllowed: (values) => {
          if (values?.value?.length > 20) {
            return false;
          }
          return true;
        },
      },
      dependentFields: ["STD_2"],
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        if (formState?.state?.formmodectx === "edit") {
          if (formState?.CONTACT2_ENABLE === "Y") {
            return false;
          } else {
            return true;
          }
        } else {
          return false;
        }
      },
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (field?.value) {
          formState?.handleButtonDisable(true);
          const postData = await API?.validateMobileNo(
            field,
            dependentFieldsValues?.STD_2?.value,
            formState
          );
          formState?.handleButtonDisable(false);
          if (
            Boolean(postData?.[0]?.MOBILE_STATUS) &&
            postData?.[0]?.MOBILE_STATUS !== ""
          ) {
            await API?.showValidationMessage(
              formState,
              postData?.[0]?.MOBILE_STATUS ?? ""
            );
            return {
              MASKED_CONTACT2: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: true,
              },
              CONTACT2: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: false,
              },
            };
          } else {
            formState?.handleButtonDisable(true);
            const dupValidateRes = await API?.checkDuplication({
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: authState?.user?.branchCode ?? "",
              CATEG_CD: formState?.CATEG_CD ?? "",
              CUSTOMER_ID: formState?.CUSTOMER_ID ?? "",
              DATAVALUE: field?.value ?? "",
              CHECK_FOR: "6",
            });
            formState?.handleButtonDisable(false);
            let returnVal;
            if (dupValidateRes?.length > 0) {
              const response = await handleDisplayMessages(
                dupValidateRes,
                formState?.MessageBox
              );

              if (Object.keys(response).length > 0) {
                returnVal = response;
              } else {
                returnVal = "";
              }
            }
            return {
              MASKED_CONTACT2: {
                value: returnVal !== "" ? field?.value : "",
                isFieldFocused: !returnVal,
                ignoreUpdate: returnVal,
              },
              CONTACT2: { value: returnVal !== "" ? field?.value : "" },
            };
          }
        } else if (field?.value === "") {
          return {
            CONTACT2: { value: "" },
          };
        }
      },
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "spacer",
      },
      name: "SPACER3",
      GridProps: {
        xs: 0.1,
      },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "STD_5",
      label: "MobileNum2",
      placeholder: "countryCode",
      //remove default value as needed by Banas Bank/Aditya shah sir (this is not same as EBC)
      // defaultValue: "91",
      maxLength: 3,
      FormatProps: {
        decimalScale: 0,
        isAllowed: (values) => {
          if (values?.value?.length > 3) {
            return false;
          }
          return true;
        },
      },
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        return Boolean(formState?.state?.entityTypectx === "I");
      },
      GridProps: { xs: 12, sm: 4, md: 0.7, lg: 0.8, xl: 0.7 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "MASKED_CONTACT5",
      label: "",
      required: true,
      placeholder: "EnterMobileNo2",
      maxLength: 10,
      FormatProps: {
        isAllowed: (values) => {
          if (values?.value?.length > 10) {
            return false;
          }
          return true;
        },
      },
      inputProps: API?.multipleSpaceInputProps(),
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        return Boolean(formState?.state?.entityTypectx === "I");
      },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentField
      ) => {
        if (formState?.isSubmitting) return {};
        return {
          CONTACT5: {
            value: currentField.value ?? "",
          },
        };
      },
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "STD_3",
      label: "Fax",
      placeholder: "countryCode",
      maxLength: 5,
      FormatProps: {
        decimalScale: 0,
        allowNegative: false,
        allowLeadingZeros: true,
        isAllowed: (values) => {
          if (values?.value?.length > 5) {
            return false;
          }
          return true;
        },
      },
      GridProps: { xs: 12, sm: 4, md: 0.7, lg: 0.8, xl: 0.7 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "MASKED_CONTACT3",
      label: "",
      placeholder: "Fax",
      maxLength: 10,
      FormatProps: {
        allowNegative: false,
        allowLeadingZeros: true,
        isAllowed: (values) => {
          if (values?.value?.length > 10) {
            return false;
          }
          return true;
        },
      },
      inputProps: API?.numberOnlyInputProps(),
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentField
      ) => {
        if (formState?.isSubmitting) return {};
        return {
          CONTACT3: {
            value: currentField.value ?? "",
          },
        };
      },
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "E_MAIL_ID",
      label: "EmailId",
      placeholder: "EnterEmailID",
      maxLength: 60,
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        ___,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (field?.value) {
          formState?.handleButtonDisable(true);
          const postData = await API?.validateEmailID(field?.value);
          formState?.handleButtonDisable(false);
          const EMAIL_ID_STATUS = postData?.[0]?.EMAIL_ID_STATUS;
          if (EMAIL_ID_STATUS === "0") {
            await API?.showValidationMessage(
              formState,
              "PleaseEnterValidEmailID"
            );

            return {
              E_MAIL_ID: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: true,
              },
            };
          }
        }
      },
      txtTransform: "lowercase",
      GridProps: { xs: 12, sm: 4, md: 4, lg: 2.4, xl: 3 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "E_MAIL_ID2",
      label: "EmailId2",
      maxLength: 60,
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        ___,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (field?.value) {
          formState?.handleButtonDisable(true);
          const postData = await API?.validateEmailID(field?.value);
          formState?.handleButtonDisable(false);
          const EMAIL_ID_STATUS = postData?.[0]?.EMAIL_ID_STATUS;
          if (EMAIL_ID_STATUS === "0") {
            await API?.showValidationMessage(
              formState,
              "PleaseEnterValidEmailID2"
            );
            return {
              E_MAIL_ID2: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: true,
              },
            };
          }
        }
      },
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        return Boolean(formState?.state?.entityTypectx === "I");
      },
      placeholder: "EnterEmailId2",
      txtTransform: "lowercase",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 3 },
    },
  ],
};
export const kyc_dup_reason_form = {
  form: {
    name: "kyc_dup_reason_form",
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
        componentType: "autocomplete",
      },
      name: "PAN_DUP_REASON_DDW",
      label: "reasonOfDuplicate",
      placeholder: "reasonOfDuplicate",
      ignoreInSubmit: true,
      options: async () => await GeneralAPI?.getPMISCData("DUP_REASON"),
      _optionsKey: () => ["getPMISCData-DUP_REASON"],
      postValidationSetCrossFieldValues: async (currentField, formState) => {
        if (formState?.isSubmitting) return {};
        if (currentField?.value) {
          return {
            PAN_DUP_REASON: {
              value: currentField?.optionData?.[0]?.label ?? "",
              ignoreUpdate: false,
            },
          };
        }
        return {};
      },
      GridProps: { xs: 12, sm: 6, md: 6, lg: 6, xl: 6 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "PAN_DUP_REASON",
      label: "reasonOfDuplicate",
      maxLength: 300,
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["DupReasonIsRequired"] }],
      },
      GridProps: { xs: 12, sm: 6, md: 6, lg: 6, xl: 6 },
    },
  ],
};
