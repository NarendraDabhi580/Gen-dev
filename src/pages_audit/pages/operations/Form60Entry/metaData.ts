import { utilFunction } from "@acuteinfo/common-base";
import {
  handleDisplayMessages,
  validateHOBranch,
} from "components/utilFunction/function";
import { isEmpty } from "lodash";
import * as API from "./api";

export const Form60EntryMetaData = {
  form: {
    name: "Form60Entryform",
    label: "",
    validationRun: "onBlur",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 6,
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
      numberFormat: {
        fullWidth: true,
      },
      datePicker: {
        fullWidth: true,
      },
      autocomplete: {
        fullWidth: true,
      },
      phoneNumberOptional: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: { componentType: "divider" },
      name: "divider1",
      label: "Transaction",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: { componentType: "autocomplete" },
      name: "TRAN_MODE",
      label: "Mode",
      required: true,
      placeholder: "SelectMode",
      options: () => {
        return API.getdropdownData({
          CATEGORY_CD: "FORM60_TRN_MODE",
        });
      },
      _optionsKey: () => ["getdropdownData-FORM60_TRN_MODE"],
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["transactionModeRequired"] }],
      },
      isFieldFocused: true,
      GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "autocomplete" },
      name: "TRAN_TYPE",
      label: "Type",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["transactionTypeRequired"] }],
      },
      placeholder: "enterType",
      _optionsKey: () => ["getdropdownData-FORM60_TRN_TYPE"],
      options: () => {
        return API.getdropdownData({
          CATEGORY_CD: "FORM60_TRN_TYPE",
        });
      },
      GridProps: { xs: 12, sm: 6, md: 4, lg: 4, xl: 4 },
    },
    {
      render: { componentType: "amountField" },
      name: "AMOUNT",
      label: "Amount",
      placeholder: "EnterAmount",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["amountRequired"] }],
      },
      maxLength: 13,
      FormatProps: {
        allowNegative: false,
        decimalScale: 2,
      },
      GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "numberFormat" },
      name: "CUSTOMER_ID",
      label: "CustomerId",
      placeholder: "EnterCustomerID",
      required: true,
      FormatProps: {
        allowNegative: false,
        isAllowed: (values) => {
          const value = values?.value;
          if (value === "") return true;
          return Boolean(
            /^[0-9]+$/.test(value) &&
              !value?.startsWith("0") &&
              value?.length <= 12
          );
        },
      },
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (Boolean(field?.value)) {
          const data = await API.getCustomerData({
            CUSTOMER_ID: field?.value,
            COMP_CD: authState?.companyID ?? "",
            SCREEN_REF: formState?.docCD ?? "",
            BRANCH_CD: authState?.user?.branchCode,
          });

          const message: any = await handleDisplayMessages(
            data?.[0]?.MSG,
            formState?.MessageBox
          );
          const returnValue = message.O_STATUS === "0" ? data?.[0] : {};
          if (!isEmpty(returnValue)) {
            return {
              ACCT_NM: { value: returnValue?.ACCT_NM ?? "" },
              ADD1: { value: returnValue?.ADD1 ?? "" },
              ADD2: { value: returnValue?.ADD2 ?? "" },
              AREA_CD: { value: returnValue?.AREA_CD ?? "" },
              AREA_NM: { value: returnValue?.AREA_NM ?? "" },
              BIRTH_DT: { value: returnValue?.BIRTH_DT ?? "" },
              CITY_CD: { value: returnValue?.CITY_CD ?? "" },
              CITY_NM: { value: returnValue?.CITY_NM ?? "" },
              CONTACT1: { value: returnValue?.CONTACT1 ?? "" },
              COUNTRY_CD: { value: returnValue?.COUNTRY_CD ?? "" },
              COUNTRY_NM: { value: returnValue?.COUNTRY_NM ?? "" },
              DISTRICT_CD: { value: returnValue?.DISTRICT_CD ?? "" },
              DISTRICT_NM: { value: returnValue?.DISTRICT_NM ?? "" },
              FATHER_NM: { value: returnValue?.FATHER_NM ?? "" },
              GENDER: { value: returnValue?.GENDER ?? "" },
              MOBILE_NO: { value: returnValue?.MOBILE_NO ?? "" },
              PIN_CODE: { value: returnValue?.PIN_CODE ?? "" },
              STATE_CD: { value: returnValue?.STATE_CD ?? "" },
              STATE_NM: { value: returnValue?.STATE_NM ?? "" },
              UNIQUE_ID: { value: returnValue?.UNIQUE_ID ?? "" },
            };
          } else {
            return {
              CUSTOMER_ID: {
                value: "",
                isFieldFocused: true,
              },
              ACCT_NM: { value: "" },
              ADD1: { value: "" },
              ADD2: { value: "" },
              AREA_CD: { value: "" },
              AREA_NM: { value: "" },
              BIRTH_DT: { value: "" },
              CITY_CD: { value: "" },
              CITY_NM: { value: "" },
              CONTACT1: { value: "" },
              COUNTRY_CD: { value: "" },
              COUNTRY_NM: { value: "" },
              DISTRICT_CD: { value: "" },
              DISTRICT_NM: { value: "" },
              FATHER_NM: { value: "" },
              GENDER: { value: "" },
              MOBILE_NO: { value: "" },
              PIN_CODE: { value: "" },
              STATE_CD: { value: "" },
              STATE_NM: { value: "" },
              UNIQUE_ID: { value: "" },
            };
          }
        }
        return {};
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["CustomerIDisrequired"] }],
      },
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "UNIQUE_ID",
      label: "UniqueId",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "_accountNumber" },
      branchCodeMetadata: {
        required: false,
        schemaValidation: {},
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          authState
        ) => {
          if (formState?.isSubmitting) return {};

          const isHOBranch = await validateHOBranch(
            field,
            formState?.MessageBox,
            authState
          );

          if (isHOBranch) {
            return {
              BRANCH_CD: {
                value: "",
                ignoreUpdate: false,
              },
            };
          }

          return {};
        },

        GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
        runPostValidationHookAlways: true,
      },
      accountTypeMetadata: {
        dependentFields: ["BRANCH_CD"],
        validationRun: "onChange",
        required: false,
        schemaValidation: {},
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (field?.value && !dependentFieldValues?.BRANCH_CD?.value) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "enterBranchCode",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            if (buttonName === "Ok") {
              return {
                ACCT_TYPE: {
                  value: "",
                  isFieldFocused: false,
                  ignoreUpdate: true,
                },
                BRANCH_CD: {
                  value: "",
                  ignoreUpdate: true,
                },
                ACCT_CD: { value: "", ignoreUpdate: false },
              };
            }
          }
        },
        runPostValidationHookAlways: true,
        GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
      },
      accountCodeMetadata: {
        name: "ACCT_CD",
        autoComplete: "off",
        dependentFields: [
          "ACCT_TYPE",
          "BRANCH_CD",
          "TRAN_CD",
          "ACCT_NM",
          "CUSTOMER_ID",
        ],
        runPostValidationHookAlways: true,
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldsValues
        ) => {
          if (!currentField?.value) return {};
          if (formState?.isSubmitting) return {};
          if (currentField.value && !dependentFieldsValues?.ACCT_TYPE?.value) {
            const btn = await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "enterAccountType",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            if (btn === "Ok") {
              return {
                ACCT_CD: {
                  value: "",
                  isFieldFocused: false,
                  ignoreUpdate: false,
                },
                ACCT_TYPE: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
            return {};
          }

          if (
            currentField?.value &&
            dependentFieldsValues?.BRANCH_CD?.value &&
            dependentFieldsValues?.ACCT_TYPE?.value &&
            dependentFieldsValues?.CUSTOMER_ID?.value
          ) {
            const reqParams = {
              BRANCH_CD: dependentFieldsValues?.BRANCH_CD?.value,
              COMP_CD: authState?.companyID ?? "",
              ACCT_TYPE: dependentFieldsValues?.ACCT_TYPE?.value,
              ACCT_CD: utilFunction.getPadAccountNumber(
                currentField?.value,
                dependentFieldsValues?.ACCT_TYPE?.optionData?.[0] ?? ""
              ),
              CUSTOMER_ID: dependentFieldsValues?.CUSTOMER_ID?.value,
              GD_TODAY_DT: authState?.workingDate ?? "",
              SCREEN_REF: formState?.docCD ?? "",
            };

            const postData = await API.validateAccountNumber(reqParams);

            const messageResult = await handleDisplayMessages(
              postData?.[0]?.MSG,
              formState.MessageBox
            );

            if (!isEmpty(messageResult)) {
              return {
                ACCT_CD: {
                  value: reqParams.ACCT_CD,
                  isFieldFocused: false,
                  ignoreUpdate: true,
                },
                JOINT_CNT: {
                  value: postData?.[0]?.JOINT_CNT,
                  isFieldFocused: false,
                },
              };
            } else {
              return {
                ACCT_CD: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
                JOINT_CNT: {
                  value: "",
                },
              };
            }
          }
          if (!currentField?.value) {
            return {
              ACCT_NM: { value: "" },
              TRAN_BAL: { value: "" },
            };
          }
          return {};
        },
        fullWidth: true,
        GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
      },
    },
    {
      render: { componentType: "numberFormat" },
      name: "JOINT_CNT",
      label: "numberOfPersonInvolved",
      maxLength: 3,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "datePicker" },
      name: "BIRTH_DT",
      label: "BirthDate",
      fullWidth: true,
      format: "dd/MM/yyyy",
      isReadOnly: true,
      placeholder: "DD/MM/YYYY",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "GENDER_DISP",
      label: "Gender",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "ACCT_NM",
      label: "Name",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 3, xl: 3 },
    },
    {
      render: { componentType: "textField" },
      name: "FATHER_NM",
      label: "FatherName",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 3, xl: 3 },
    },
    {
      render: { componentType: "phoneNumberOptional" },
      name: "CONTACT1",
      label: "PhoneNo",
      isReadOnly: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 2, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "phoneNumberOptional" },
      name: "MOBILE_NO",
      label: "MobileNo",
      isReadOnly: true,
      fullWidth: true,
      GridProps: { xs: 12, sm: 2, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "formbutton" },
      name: "PRINTFORM",
      label: "PrintForm",
      ignoreInSubmit: true,
      dependentFields: ["TRAN_CD"],
      GridProps: { xs: 12, sm: 3, md: 3, lg: 2, xl: 2 },
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        return formState?.formMode === "new";
      },
    },
    {
      render: { componentType: "textField" },
      name: "ADD1",
      label: "add1",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 6, lg: 6, xl: 6 },
    },
    {
      render: { componentType: "textField" },
      name: "ADD2",
      label: "add2",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 6, lg: 6, xl: 6 },
    },
    {
      render: { componentType: "textField" },
      name: "AREA_NM",
      label: "Area",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "pincode" },
      name: "PIN_CODE",
      label: "PINCode",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "CITY_NM",
      label: "City",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "DISTRICT_NM",
      label: "District",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "STATE_NM",
      label: "State",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "COUNTRY_NM",
      label: "Country",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "divider" },
      name: "divider5",
      label: "ifAppliedForPANAndItIsNotYetGenerated",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: { componentType: "datePicker" },
      name: "PAN_APP_DT",
      label: "ApplicationDate",
      placeholder: "DD/MM/YYYY",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 3, xl: 3 },
    },
    {
      render: { componentType: "textField" },
      name: "PAN_ACK_NO",
      label: "AcknowledgementNo",
      placeholder: "EnterAcknowledgementNo",
      maxLength: 20,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 3, xl: 3 },
    },
    {
      render: { componentType: "divider" },
      name: "divider6",
      label: "ifNotPANFillBelowForm",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: { componentType: "amountField" },
      name: "AGRI_INCOME",
      label: "agriculturalIncome",
      FormatProps: {
        allowNegative: false,
        decimalScale: 2,
      },
      maxLength: 13,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 3, xl: 3 },
    },
    {
      render: { componentType: "amountField" },
      name: "NON_AGRI_INCOME",
      label: "otherThanAgriculturalIncome",
      FormatProps: {
        allowNegative: false,
        decimalScale: 2,
      },
      required: true,
      maxLength: 13,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["amountRequired"] }],
      },
      GridProps: { xs: 12, sm: 6, md: 4, lg: 3, xl: 3 },
    },
    {
      render: { componentType: "divider" },
      name: "divider7",
      label: "detailsOfDocumentsBeingProduced",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: { componentType: "autocomplete" },
      name: "ID_DOC_TYPE",
      label: "documentCodeForIdentification",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["idDocumentCodeisrequired"] }],
      },
      _optionsKey: () => ["getdropdownData-FORM60_DOC"],
      options: () => {
        return API.getdropdownData({
          CATEGORY_CD: "FORM60_DOC",
        });
      },
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "ID_DOC_NO",
      label: "documentNumberForIdentification",
      dependentFields: ["ID_DOC_TYPE"],
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        return (
          dependentFieldsValues?.ID_DOC_TYPE?.value === "01" &&
          formState?.screenPara?.[0]?.PARA_118 === "Y"
        );
      },
      maxLength: 50,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "ID_DOC_AUTHO",
      maxLength: 50,
      label: "nameAndAddressIssuingAuthorityForIdentification",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "autocomplete" },
      name: "ADD_DOC_TYPE",
      label: "documentCodeAddress",
      options: () => {
        return API.getdropdownData({
          CATEGORY_CD: "FORM60_DOC",
        });
      },
      _optionsKey: () => ["getdropdownData-FORM60_DOC"],
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "ADD_DOC_NO",
      label: "documentNumberAddress",
      dependentFields: ["ADD_DOC_TYPE"],
      maxLength: 50,
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        return (
          dependentFieldsValues?.ADD_DOC_TYPE?.value === "01" &&
          formState?.screenPara?.[0]?.PARA_118 === "Y"
        );
      },
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "ADD_DOC_AUTHO",
      maxLength: 50,
      label: "nameAndAddressIssuingAuthorityForAddress",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField" },
      name: "REMARKS",
      label: "Remarks",
      maxLength: 200,
      placeholder: "PleaseEnterRemarks",
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
  ],
};
