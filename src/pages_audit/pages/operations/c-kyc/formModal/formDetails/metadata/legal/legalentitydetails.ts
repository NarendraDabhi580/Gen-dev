import { greaterThanDate, utilFunction } from "@acuteinfo/common-base";
import { PREVENT_SPECIAL_CHAR } from "components/utilFunction/constant";
import { handleDisplayMessages } from "components/utilFunction/function";
import { format } from "date-fns";
import { GeneralAPI } from "registry/fns/functions";
import * as API from "../../../../api";

export const entity_detail_legal_meta_data = (unique) => {
  return {
    form: {
      name: "personal_legal_detail_prefix_details_form",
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
        divider: {
          fullWidth: true,
        },
      },
    },
    fields: [
      {
        render: {
          componentType: "hidden",
        },
        name: "ACCT_NM",
      },
      {
        render: {
          componentType: "textField",
        },
        runExternalFunction: true,
        name: "SURNAME",
        label: "EntityName",
        required: true,
        isFieldFocused:
          unique?.customerIDctx !== "" || unique?.req_cd_ctx !== ""
            ? true
            : false,
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["EntityNameIsRequired"] }],
        },
        maxLength: 100,
        preventSpecialChars: () => PREVENT_SPECIAL_CHAR.SPECIAL_CHARACTER || "",
        validate: (columnValue) =>
          API?.validateSpecialCharsAndSpaces(columnValue),
        inputProps: API?.multipleSpaceInputProps(),
        placeholder: "EntityName",
        txtTransform: "uppercase",
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};

          const result = await API?.validateMinLength({
            fieldKey: "SURNAME",
            fieldValue: currentField?.value,
            messageKey: "lastNmValidationMsg",
            formState,
            ignoreUpdate: false,
          });

          if (result) return result;

          if (
            currentField?.value &&
            formState?.state?.isValidateCustCtx?.ALLOW_NAME_CHANGE === "N" &&
            formState?.state?.retrieveFormDataApiRes?.PERSONAL_DETAIL
              ?.SURNAME !== currentField?.value
          ) {
            formState?.handleButtonDisable(true);
            const postData = await API.validateName({
              COMP_CD: authState?.companyID ?? "",
              CUSTOMER_ID: formState?.state?.customerIDctx ?? "",
            });
            formState?.handleButtonDisable(false);
            if (Number(postData?.[0]?.TRN_CNT) > 0) {
              await API?.showValidationMessage(
                formState,
                "TransactionsfoundNamecantbechanged"
              );
              return {
                SURNAME: {
                  value:
                    formState?.state?.retrieveFormDataApiRes?.PERSONAL_DETAIL
                      ?.SURNAME ?? "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            }
          }
          return {
            ACCT_NM: { value: currentField?.value ?? "" },
          };
        },
        GridProps: { md: 4.5, lg: 3.6, xl: 3 },
      },
      {
        render: {
          componentType: "formbutton",
        },
        name: "SEARCH_BTN",
        label: "Search",
        endsIcon: "Search",
        rotateIcon: "scale(1.5)",
        ignoreInSubmit: true,
        isReadOnly: (...arg) => arg?.[2]?.state?.formmodectx === "view",
        dependentFields: ["SURNAME"],
        GridProps: { md: 1.5, lg: 1.2, xl: 1 },
      },

      {
        render: {
          componentType: "autocomplete",
        },
        runExternalFunction: true,
        name: "COMMU_CD",
        label: "Religion",
        options: async (dependentValue, formState, _, authState) =>
          await API?.getCommunityList(
            authState?.companyID,
            authState?.user?.branchCode,
            formState?.CustomerType
          ),
        _optionsKey: (_, formState, ___, authState) => {
          return [
            "getCommunityList",
            authState?.companyID,
            authState?.user?.branchCode,
            formState?.CustomerType,
          ];
        },
        placeholder: "selectReligion",
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "autocomplete",
        },
        runExternalFunction: true,
        name: "CASTE_CD",
        label: "Caste",
        placeholder: "selectCaste",
        options: async () => await GeneralAPI?.getPMISCData("CASTE_CD"),
        _optionsKey: () => ["getPMISCData-CASTE_CD"],
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },

      {
        render: {
          componentType: "autocomplete",
        },
        runExternalFunction: true,
        name: "TRADE_CD",
        label: "Occupation",
        options: async (dependentValue, formState, _, authState) =>
          await API?.getOccupationDTL(
            authState?.companyID,
            authState?.user?.branchCode,
            formState?.CustomerType
          ),
        _optionsKey: (_, formState, ___, authState) => {
          return [
            "getOccupationDTL",
            authState?.companyID,
            authState?.user?.branchCode,
            formState?.CustomerType,
          ];
        },
        required: true,
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["OccupationIsRequired"] }],
        },
        placeholder: "SelectOccupation",
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "autocomplete",
        },
        runExternalFunction: true,
        name: "SUB_CUST_TYPE",
        label: "SubCustomerType",
        options: async () => await GeneralAPI?.getPMISCData("SUB_CUST_TYPE"),
        _optionsKey: () => ["getPMISCData-SUB_CUST_TYPE"],
        placeholder: "SelectSubCustomerType",
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "autocomplete",
        },
        runExternalFunction: true,
        name: "GROUP_CD",
        label: "Group",
        options: async (dependentValue, formState, _, authState) =>
          await API?.getCustomerGroupOptions(
            authState?.companyID,
            authState?.user?.branchCode
          ),
        _optionsKey: (_, formState, ___, authState) => {
          return [
            "getCustomerGroupOptions",
            authState?.companyID,
            authState?.user?.branchCode,
          ];
        },
        placeholder: "SelectGroup",
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "autocomplete",
        },
        runExternalFunction: true,
        name: "RATE_CD",
        label: "Rating",
        options: async (dependentValue, formState, _, authState) =>
          await API?.getRatingOpDTL(
            authState?.companyID,
            authState?.user?.branchCode
          ),
        _optionsKey: (_, formState, ___, authState) => {
          return [
            "getRatingOpDTL",
            authState?.companyID,
            authState?.user?.branchCode,
          ];
        },
        placeholder: "SelectRating",
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "datePicker",
        },
        runExternalFunction: true,
        name: "BIRTH_DT",
        label: "InceptionDate",
        isMaxWorkingDate: true,
        required: true,
        placeholder: "InceptionDate",
        runPostValidationHookAlways: true,
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["InceptionDateIsRequired"] }],
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (currentField?.value) {
            const res = await API?.invalidDateResponse(
              "BIRTH_DT",
              currentField?.value,
              formState
            );
            if (res) return res;

            if (
              utilFunction.isValidDate(
                utilFunction.getParsedDate(currentField?.value)
              )
            ) {
              const reqParameters = {
                COMP_CD: authState?.companyID ?? "",
                BRANCH_CD: authState.user.branchCode ?? "",
                BIRTH_DT: Boolean(currentField?.value)
                  ? format(
                      new Date(currentField?.value),
                      "dd/MMM/yyyy"
                    ).toUpperCase()
                  : "",
                WORKING_DATE: authState?.workingDate ?? "",
                CUSTOMER_TYPE: formState?.CustomerType ?? "",
              };
              formState?.handleButtonDisable(true);
              const postData = await API?.getMinorMajorAgeData(reqParameters);
              formState?.handleButtonDisable(false);
              const response: any = await handleDisplayMessages(
                postData,
                formState?.MessageBox
              );

              const ageFinal = Math.floor(
                Number(response?.O_STATUS === "0" ? response?.AGE ?? "0" : "0")
              ).toString();
              return {
                BIRTH_DT: {
                  value: response?.O_STATUS === "0" ? currentField?.value : "",
                  isFieldFocused: !Boolean(response?.O_STATUS === "0"),
                  ignoreUpdate: Boolean(response?.O_STATUS === "0"),
                },

                AGE: { value: ageFinal ?? "", ignoreUpdate: false },
              };
            }
          } else if (!currentField?.value) {
            return {
              AGE: { value: "", ignoreUpdate: false },
            };
          }
          return {};
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "AGE",
        label: "Age",
        isReadOnly: true,
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "autocomplete",
        },
        runExternalFunction: true,
        name: "EXPLICIT_TDS",
        label: "ExplicitTDS",
        defaultValue: "N",
        required: true,
        options: [
          { label: "YES", value: "T" },
          { label: "NO", value: "N" },
        ],
        placeholder: "ExplicitTDS",
        validate: (columnValue, _, formState) => {
          if (formState?.isSubmitting) return "";
          return !columnValue?.value ? "ExplicitTDSIsRequired" : "";
        },
        postValidationSetCrossFieldValues: async (field, formState) => {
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
                  GSTIN: {
                    value: "",
                    isFieldFocused: true,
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
          componentType: "textField",
        },
        runExternalFunction: true,
        name: "GSTIN",
        label: "GSTIN",
        placeholder: "GSTIN",
        maxLength: 15,
        txtTransform: "uppercase",
        preventSpecialChars: () => sessionStorage.getItem("specialChar") || "",
        postValidationSetCrossFieldValues: async (field, formState) => {
          if (formState?.isSubmitting) return {};
          if (field?.value) {
            formState?.handleButtonDisable(true);
            const validationMSG = await API?.validateGSTIN({
              GSTIN: field?.value,
            });
            formState?.handleButtonDisable(false);
            if (Boolean(validationMSG)) {
              await API?.showValidationMessage(formState, validationMSG ?? "");
              return {
                GSTIN: { value: "", isFieldFocused: true, ignoreUpdate: true },
              };
            }
          }
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "datePicker",
        },
        runExternalFunction: true,
        name: "KYC_REVIEW_DT",
        label: "KYCRevisedDt",
        placeholder: "KYCRevisedDt",
        isMaxWorkingDate: true,
        postValidationSetCrossFieldValues: async (currentField, formState) => {
          if (formState?.isSubmitting) return {};

          if (Boolean(currentField?.value)) {
            const res = await API?.invalidDateResponse(
              "KYC_REVIEW_DT",
              currentField?.value,
              formState
            );
            if (res) return res;
            if (
              greaterThanDate(
                new Date(currentField.value),
                new Date(formState?.WORKING_DATE),
                {
                  ignoreTime: true,
                }
              )
            ) {
              await API?.showValidationMessage(
                formState,
                "KYCRevisedDateShouldBeLessThanTodaysDate"
              );

              return {
                KYC_REVIEW_DT: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            }
          }
          return {};
        },
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "autocomplete",
        },
        runExternalFunction: true,
        name: "RISK_CATEG",
        label: "RiskCategory",
        options: async () => await API?.getRiskCateg({ CALLFROM: "MAINTAB" }),
        _optionsKey: () => ["getRiskCateg-MAINTAB"],
        placeholder: "SelectRiskCategory",
        shouldExclude: (_, __, formState) =>
          !Boolean(formState?.state?.customerIDctx),
        isReadOnly: (_, __, formState) =>
          Boolean(formState?.TAB_RESPONSE?.DISABLE_RISK_CATEG === "Y"),
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "datePicker",
        },
        runExternalFunction: true,
        name: "RISK_REVIEW_DT",
        label: "RiskReviewDate",
        placeholder: "DD/MM/YYYY",
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState
        ) => {
          if (formState?.isSubmitting) return {};
          if (Boolean(currentField?.value)) {
            const res = await API?.invalidDateResponse(
              "RISK_REVIEW_DT",
              currentField?.value,
              formState
            );
            if (res) return res;
            if (
              greaterThanDate(
                new Date(authState?.workingDate),
                new Date(currentField.value),
                {
                  ignoreTime: true,
                }
              )
            ) {
              await API?.showValidationMessage(
                formState,
                "RiskreviewdateshouldbegreaterthanTodaysDate"
              );

              return {
                RISK_REVIEW_DT: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            }
          }
        },
        shouldExclude: (_, __, formState) =>
          Boolean(formState?.TAB_RESPONSE?.SHOW_RISK_REVIEW_DT === "N"),
        isReadOnly: (_, __, formState) =>
          Boolean(formState?.TAB_RESPONSE?.SHOW_RISK_REVIEW_DT === "YY"),
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "autocomplete",
        },
        runExternalFunction: true,
        name: "NATIONALITY",
        label: "Nationality",
        options: async (dependentValue, formState, _, authState) =>
          await API?.getCountryOptions(
            authState?.companyID,
            authState?.user?.branchCode
          ),
        _optionsKey: (_, formState, ___, authState) => {
          return [
            "getCountryOptions",
            authState?.companyID,
            authState?.user?.branchCode,
          ];
        },
        placeholder: "selectNationality",
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "autocomplete",
        },
        runExternalFunction: true,
        name: "RESIDENCE_STATUS",
        label: "ResidenceStatus",
        options: async () => await GeneralAPI?.getPMISCData("RESIDE_STATUS"),
        _optionsKey: () => ["getPMISCData-RESIDE_STATUS"],
        placeholder: "selectResidenceStatus",
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "textField",
        },
        runExternalFunction: true,
        name: "CCIL_ID",
        label: "CCILID",
        maxLength: 20,
        placeholder: "CCILID",
        preventSpecialChars: () => PREVENT_SPECIAL_CHAR.SPECIAL_CHARACTER || "",
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "textField",
        },
        runExternalFunction: true,
        name: "LEI_NO",
        label: "LEINO",
        txtTransform: "uppercase",
        maxLength: 20,
        placeholder: "LEINO",
        preventSpecialChars: () => PREVENT_SPECIAL_CHAR.SPECIAL_CHARACTER || "",
        postValidationSetCrossFieldValues: async (currentField, formState) => {
          if (formState?.isSubmitting) return {};
          if (currentField?.value) {
            const reqParameters = {
              LEI_NO: currentField.value ?? "",
            };
            formState?.handleButtonDisable(true);
            const postData = await API?.leiNoValidation(reqParameters);
            formState?.handleButtonDisable(false);

            const response: any = await handleDisplayMessages(
              postData,
              formState?.MessageBox
            );
            return {
              LEI_NO: {
                value: response?.O_STATUS === "0" ? currentField?.value : "",
                isFieldFocused: !(response?.O_STATUS === "0"),
                ignoreUpdate: response?.O_STATUS === "0",
              },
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
        runExternalFunction: true,
        name: "LEI_EXPIRY_DATE",
        label: "LEIExpiryDate",
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState
        ) => {
          if (formState?.isSubmitting) return {};
          if (Boolean(currentField?.value)) {
            const res = await API?.invalidDateResponse(
              "LEI_EXPIRY_DATE",
              currentField?.value,
              formState
            );
            if (res) return res;
            if (
              greaterThanDate(
                new Date(authState?.workingDate),
                new Date(currentField.value),
                {
                  ignoreTime: true,
                }
              )
            ) {
              await API?.showValidationMessage(
                formState,
                "LEIexpirydateshouldbegreaterthanTodaysDate"
              );

              return {
                LEI_EXPIRY_DATE: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            }
          }
        },
        placeholder: "LEIExpiryDate",
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
      },
      {
        render: {
          componentType: "autocomplete",
        },
        runExternalFunction: true,
        name: "PARENT_COMPANY",
        label: "ParentCompany",
        options: [
          { label: "YES", value: "Y" },
          { label: "NO", value: "N" },
        ],
        placeholder: "ParentCompany",
        validationRun: "all",
        postValidationSetCrossFieldValues: (field, formState) => {
          if (formState?.isSubmitting) return {};

          if (field?.value === "N") {
            return {
              PARENT_COMP_NM: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: false,
              },
            };
          } else return null;
        },
        shouldExclude: (_, __, formState) =>
          !Boolean(formState?.TAB_RESPONSE?.SHOW_ADDL_FIELDS === "Y"),
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 1.5 },
      },
      {
        render: {
          componentType: "textField",
        },
        runExternalFunction: true,
        name: "PARENT_COMP_NM",
        label: "ParentCompanyName",
        txtTransform: "uppercase",
        maxLength: 80,
        placeholder: "ParentCompanyName",
        dependentFields: ["PARENT_COMPANY"],
        preventSpecialChars: () => sessionStorage.getItem("specialChar") || "",
        isReadOnly: (_, dependentFieldsValues) =>
          dependentFieldsValues?.PARENT_COMPANY?.value === "N",
        shouldExclude: (_, __, formState) =>
          !Boolean(formState?.TAB_RESPONSE?.SHOW_ADDL_FIELDS === "Y"),
        GridProps: { xs: 12, sm: 12, md: 6, lg: 4.5, xl: 3 },
      },

      {
        render: {
          componentType: "autocomplete",
        },
        runExternalFunction: true,
        name: "PARNT_COMP_NATIONALITY",
        label: "COMPNATIONALITY",
        options: async (dependentValue, formState, _, authState) =>
          await API?.getCountryOptions(
            authState?.companyID,
            authState?.user?.branchCode
          ),
        _optionsKey: (_, formState, ___, authState) => {
          return [
            "getCountryOptions",
            authState?.companyID,
            authState?.user?.branchCode,
          ];
        },
        placeholder: "SelectCompNationality",
        shouldExclude: (_, __, formState) =>
          !Boolean(formState?.TAB_RESPONSE?.SHOW_ADDL_FIELDS === "Y"),
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 2 },
      },
      {
        render: {
          componentType: "textField",
        },
        runExternalFunction: true,
        name: "HQ_CUST_ID",
        label: "HQCustID",
        maxLength: 30,
        placeholder: "HQCustID",
        preventSpecialChars: () => PREVENT_SPECIAL_CHAR.SPECIAL_CHARACTER || "",
        shouldExclude: (_, __, formState) =>
          !Boolean(formState?.TAB_RESPONSE?.SHOW_ADDL_FIELDS === "Y"),
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 1.5 },
      },
      {
        render: {
          componentType: "autocomplete",
        },
        runExternalFunction: true,
        name: "HQ_INDUSTRY",
        label: "HQIndustry",
        options: async (dependentValue, formState, _, authState) =>
          await GeneralAPI?.getPMISCData("CST_HQ_IND"),
        _optionsKey: () => ["getPMISCData-CST_HQ_IND"],
        placeholder: "SelectHQIndustry",
        shouldExclude: (_, __, formState) =>
          !Boolean(formState?.TAB_RESPONSE?.SHOW_ADDL_FIELDS === "Y"),
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 2 },
      },
      {
        render: {
          componentType: "textField",
        },
        runExternalFunction: true,
        name: "SWIFT_BIC_CODE",
        label: "SwiftBICCode",
        placeholder: "SwiftBICCode",
        maxLength: 11,
        preventSpecialChars: () => PREVENT_SPECIAL_CHAR.SPECIAL_CHARACTER || "",
        shouldExclude: (_, __, formState) =>
          !Boolean(formState?.TAB_RESPONSE?.SHOW_ADDL_FIELDS === "Y"),
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 2 },
      },
      {
        render: {
          componentType: "autocomplete",
        },
        runExternalFunction: true,
        name: "RATING_AGENCY",
        label: "RatingAgency",
        options: async (dependentValue, formState, _, authState) =>
          await GeneralAPI?.getPMISCData("CST_RETNG_AGNCY"),
        _optionsKey: () => ["getPMISCData-CST_RETNG_AGNCY"],
        placeholder: "SelectRatingAgency",
        shouldExclude: (_, __, formState) =>
          !Boolean(formState?.TAB_RESPONSE?.SHOW_ADDL_FIELDS === "Y"),
        GridProps: { xs: 12, sm: 4, md: 3, lg: 2.5, xl: 2 },
      },
      {
        render: {
          componentType: "textField",
        },
        runExternalFunction: true,
        name: "REMARKS",
        label: "OtherDetails",
        placeholder: "OtherDetails",
        multiline: true,
        minRows: 2,
        maxRows: 5,
        GridProps: { xs: 12, md: 12, sm: 12, xl: 12, lg: 12 },
        maxLength: 300,
      },
    ],
  };
};
