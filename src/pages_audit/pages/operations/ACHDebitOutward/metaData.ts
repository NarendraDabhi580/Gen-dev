import { utilFunction } from "@acuteinfo/common-base";
import { PREVENT_SPECIAL_CHAR } from "components/utilFunction/constant";
import {
  handleDisplayMessages,
  validateHOBranch,
} from "components/utilFunction/function";
import {
  format,
  isAfter,
  isBefore,
  isEqual,
  parse,
  startOfDay,
} from "date-fns";
import { isValid } from "date-fns/esm";
import { GeneralAPI } from "registry/fns/functions";
import * as API from "./api";
import { is } from "date-fns/locale";
import { t } from "i18next";

const showAlert = async (
  MessageBox: any,
  messageTitle: string,
  message: string
) => {
  const btn = await MessageBox({
    messageTitle,
    message,
    buttonNames: ["Ok"],
    icon: "WARNING",
  });
  return btn === "Ok";
};

export const CommonMetaData = {
  form: {
    name: "ACH-Debit-Outward-Registration",
    label: "",
    validationRun: "onBlur",
    resetFieldOnUnmount: false,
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
          spacing: 1,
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
      typography: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: {
        componentType: "autocomplete",
      },
      name: "NACH_TRN_TYPE",
      label: "AchType",
      defaultValueKey: "defaultValue",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["AchTypeReq"] }],
      },
      required: true,
      options: (value) => API.getNachTrn({ NACH_TRN_TYPE: "ACHD" }),
      _optionsKey: "getNachTrn.ACHD",
      GridProps: { xs: 12, sm: 6, md: 3, lg: 3, xl: 3 },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "MSG_ID",
      label: "MSGID",
      type: "text",
      isReadOnly: true,
      // schemaValidation: {
      //   type: "string",
      //   rules: [{ name: "required", params: ["MSGIDReq"] }],
      // },
      // required: true,
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        formState?.formMode === "new",
      maxLength: 11,
      GridProps: { xs: 6, sm: 3, md: 3, lg: 3, xl: 3 },
    },
    {
      render: { componentType: "datePicker" },
      name: "MNDT_FRDT",
      label: "MndtDate",
      placeholder: "DD/MM/YYYY",
      fullWidth: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["MndtDateReq"] }],
      },
      defaultValue: (formState, authState) => {
        const parseDMY = (str) => parse(str, "dd/MM/yyyy", new Date());
        const workingDate = parseDMY(
          format(new Date(authState?.workingDate), "dd/MM/yyyy")
        );
        return workingDate;
      },
      validate: (value, authState, formState, __) => {
        const parseDMY = (str) => parse(str, "dd/MM/yyyy", new Date());
        const workingDate = parseDMY(
          format(new Date(formState?.workingDate), "dd/MM/yyyy")
        );
        const onlyDate = (d) => startOfDay(new Date(d));
        const enteredDate = onlyDate(value?.value);
        if (Boolean(value?.value) && !isValid(value?.value)) {
          return "Mustbeavaliddate";
        }
        if (isAfter(enteredDate, workingDate)) {
          return "MNDTlessthanEqualToRegDt";
        }
        return "";
      },
      required: true,
      GridProps: { xs: 12, sm: 6, md: 3, lg: 3, xl: 3 },
    },
    {
      render: { componentType: "datePicker" },
      name: "TRAN_DT",
      label: "RegDt",
      placeholder: "DD/MM/YYYY",
      fullWidth: true,
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["RegDtReq"] }],
      },
      isReadOnly: true,
      defaultValue: (formState, authState) => {
        const parseDMY = (str) => parse(str, "dd/MM/yyyy", new Date());
        const workingDate = parseDMY(
          format(new Date(authState?.workingDate), "dd/MM/yyyy")
        );
        return workingDate;
      },
      GridProps: { xs: 12, sm: 6, md: 3, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "divider",
      },
      label: "OrderingAccNo",
      name: "OrderingAccNo",
      DividerProps: {
        sx: {
          "&:before": {
            width: "1% !important",
          },
          margin: "12px 0px 5px 0px !important",
        },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: { componentType: "_accountNumber" },
      branchCodeMetadata: {
        name: "BRANCH_CD",
        // isReadOnly: true,
        runPostValidationHookAlways: true,
        validationRun: "onChange",
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["BranchCodeReqired"] }],
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          const isHOBranch = await validateHOBranch(
            currentField,
            formState?.MessageBox,
            authState
          );
          if (isHOBranch) {
            return {
              BRANCH_CD: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: false,
              },
            };
          }
          return {
            ACCT_NM: { value: "" },
            ACCT_TYPE: { value: "" },
            ACCT_CD: { value: "", ignoreUpdate: false },
          };
        },
        GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
      },
      accountTypeMetadata: {
        name: "ACCT_TYPE",
        label: "PartyAccType",
        runExternalFunction: true,
        runPostValidationHookAlways: true,
        isFieldFocused: true,
        dependentFields: ["BRANCH_CD"],
        placeholder: "SelectPartyAccType",
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["PartyAccTypeRequired"] }],
        },
        options: (dependentValue, formState, _, authState) => {
          return GeneralAPI?.get_Account_Type({
            COMP_CD: authState?.companyID,
            BRANCH_CD: dependentValue?.BRANCH_CD?.value,
            USER_NAME: authState?.user?.id,
            DOC_CD: formState?.docCD,
          });
        },
        _optionsKey: (dependentValue, __, ___, authState) => {
          return [
            "get_Account_Type",
            authState?.companyID,
            dependentValue?.BRANCH_CD?.value,
            authState?.user?.id,
            "SUBSIDYTYPE",
          ];
        },
        isReadOnly: (d, o, formState) => formState?.formMode === "view",
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (currentField?.value && !dependentFieldValues?.BRANCH_CD?.value) {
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
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          }
          return {
            ACCT_CD: { value: "", ignoreUpdate: false },
            ACCT_NM: { value: "" },
          };
        },
        GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
      },
      accountCodeMetadata: {
        name: "ACCT_CD",
        label: "PartyAccNum",
        autoComplete: "off",
        dependentFields: ["ACCT_TYPE", "BRANCH_CD"],
        isReadOnly: (d, o, formState) =>
          formState?.formMode === "edit" || formState?.formMode === "view",
        runPostValidationHookAlways: true,
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (
            currentField?.value &&
            !dependentFieldValues?.ACCT_TYPE?.value?.length
          ) {
            const okPressed = await showAlert(
              formState?.MessageBox,
              "Alert",
              "EnterAccountType"
            );
            if (okPressed) {
              return {
                ACCT_CD: {
                  value: "",
                  isFieldFocused: false,
                  ignoreUpdate: true,
                },
                ACCT_TYPE: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          }

          if (
            currentField?.value &&
            dependentFieldValues?.BRANCH_CD?.value &&
            dependentFieldValues?.ACCT_TYPE?.value
          ) {
            const reqParameters = {
              BRANCH_CD: dependentFieldValues?.BRANCH_CD?.value ?? "",
              COMP_CD: authState?.companyID ?? "",
              ACCT_TYPE: dependentFieldValues?.ACCT_TYPE?.value ?? "",
              ACCT_CD: utilFunction?.getPadAccountNumber(
                currentField?.value,
                dependentFieldValues?.ACCT_TYPE?.optionData?.[0] ?? {}
              ),
              SCREEN_REF: formState?.docCD ?? "",
            };

            const postData = await GeneralAPI?.getAccNoValidation(
              reqParameters
            );
            const response: Record<string, any> = await handleDisplayMessages(
              postData?.MSG,
              formState?.MessageBox,
              {
                onYes: () => postData,
                onNo: () => ({}),
              }
            );

            const isValidResponse = Object?.keys(response || {})?.length > 0;
            return {
              ACCT_CD: isValidResponse
                ? {
                    value: utilFunction?.getPadAccountNumber(
                      currentField?.value,
                      dependentFieldValues?.ACCT_TYPE?.optionData
                    ),
                    ignoreUpdate: true,
                    isFieldFocused: false,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
              ACCT_NM: { value: isValidResponse ? postData?.ACCT_NM : "" },
            };
          }

          if (!currentField?.value) {
            return { ACCT_NM: { value: "" } };
          }

          return {};
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["PartyAccNumRequired"] }],
        },
        placeholder: "PartyAccNum",
        fullWidth: true,
        GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_NM",
      label: "AccountName",
      placeholder: "AccountName",
      type: "text",
      isReadOnly: true,
      GridProps: { xs: 6, sm: 5, md: 4, lg: 4, xl: 4 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "MNDT_TYPE",
      label: "MndtType",
      defaultValueKey: "defaultValue",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["MndtTypeReq"] }],
      },
      required: true,
      options: [
        {
          label: "MMS Mndt",
          value: "MMS",
          defaultValue: "MMS",
        },
        {
          label: "API Mndt",
          value: "API",
          defaultValue: "MMS",
        },
      ],
      _optionsKey: "getNachTrn.ACHD",
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "divider",
      },
      label: "UtilityTitleDivider",
      name: "UtilityTitleDivider",
      DividerProps: {
        sx: {
          "&:before": {
            width: "1% !important",
          },
          margin: "12px 0px 5px 0px !important",
        },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "UTILITY_CD",
      label: "UtilityCode",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["UtilityCodeReq"] }],
      },
      defaultValueKey: "defaultValue",
      required: true,
      options: (value) => API.getUtilsCd(),
      _optionsKey: "getUtilsCd",
      GridProps: { xs: 12, sm: 6, md: 3, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "BANK_PREFIX",
      label: "BankPre",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["BankPreReq"] }],
      },
      defaultValueKey: "defaultValue",
      required: true,
      options: (value) => API.getAchPresentBankList(),
      _optionsKey: "getAchPresentBankList",
      GridProps: { xs: 12, sm: 6, md: 3, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "UMRN",
      label: "UMRN",
      placeholder: "UMRN",
      type: "text",
      maxLength: 30,
      GridProps: { xs: 6, sm: 5, md: 4, lg: 4, xl: 4 },
    },
    {
      render: {
        componentType: "checkbox",
      },
      name: "CBS_SCHD",
      label: "EmiSchedule",
      defaultValue: false,
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ProcessingTypeReq"] }],
      },
      validationRun: "onChange",
      postValidationSetCrossFieldValues: async (current) => {
        if (current?.value) {
          return {
            VALID_UPTO_CNCL: {
              value: "N",
            },
            VALID_UPTO: {
              value: "",
            },
          };
        } else {
          return {
            VALID_UPTO_CNCL: {
              value: "Y",
            },
          };
        }
      },
      GridProps: { xs: 12, sm: 4, md: 4, lg: 3, xl: 1.5 },
    },
    {
      render: {
        componentType: "divider",
      },
      label: "NachDetails",
      name: "NachDetails",
      DividerProps: {
        sx: {
          "&:before": {
            width: "1% !important",
          },
          margin: "12px 0px 5px 0px !important",
        },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "EXEC_TYPE",
      label: "ProcessingType",
      defaultValueKey: "defaultValue",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ProcessingTypeReq"] }],
      },
      required: true,
      options: [
        {
          label: "Recurring",
          value: "RCUR",
          defaultValue: "RCUR",
        },
        {
          label: "One-Off",
          value: "OOFF",
          defaultValue: "RCUR",
        },
      ],
      GridProps: { xs: 12, sm: 4, md: 2, lg: 1.6, xl: 1 },
    },
    {
      render: {
        componentType: "spacer",
      },
      dependentFields: ["EXEC_TYPE"],
      name: "SPACER1",
      GridProps: { xs: 12, sm: 4, md: 2, lg: 1.7, xl: 1.3 },
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        dependentFieldValues?.EXEC_TYPE?.value !== "OOFF",
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "FEQ_TYPE",
      label: "frequency",
      defaultValueKey: "defaultValue",
      dependentFields: ["EXEC_TYPE"],
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["frequencyReq"] }],
      },
      required: true,
      options: [
        {
          label: "Daily",
          value: "DAIL",
          defaultValue: "MNTH",
        },
        {
          label: "Weekly",
          value: "WEEK",
          defaultValue: "MNTH",
        },
        {
          label: "Monthly",
          value: "MNTH",
          defaultValue: "MNTH",
        },
        {
          label: "QURT",
          value: "Quaterly",
          defaultValue: "MNTH",
        },
        {
          label: "Semi Annually",
          value: "MAIN",
          defaultValue: "MNTH",
        },
        {
          label: "Yearly",
          value: "YEAR",
          defaultValue: "MNTH",
        },
        {
          label: "Bi-Monthly",
          value: "BIMN",
          defaultValue: "MNTH",
        },
        {
          label: "Adhoc",
          value: "ADHO",
          defaultValue: "MNTH",
        },
        {
          label: "Intra Day",
          value: "INDA",
          defaultValue: "MNTH",
        },
      ],
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        dependentFieldValues?.EXEC_TYPE?.value === "OOFF",
      GridProps: { xs: 12, sm: 4, md: 2, lg: 1.7, xl: 1.3 },
    },
    {
      render: { componentType: "datePicker" },
      name: "START_DT",
      label: "StartDate",
      placeholder: "DD/MM/YYYY",
      fullWidth: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["StartDateisrequired"] }],
      },
      runValidationOnDependentFieldsChange: true,
      dependentFields: ["VALID_UPTO", "TRAN_DT"],
      required: true,
      validate: (currentField, dependentField, formState, __) => {
        if (formState?.isSubmitting) return {};
        const onlyDate = (d) => startOfDay(new Date(d));
        const enteredDate = onlyDate(currentField?.value);
        const ValidUpTo = onlyDate(dependentField?.VALID_UPTO?.value);
        const tran_dt = onlyDate(dependentField?.TRAN_DT?.value);
        if (
          isAfter(enteredDate, ValidUpTo) ||
          isEqual(enteredDate, ValidUpTo)
        ) {
          return "StartDateLessThanValidUpto";
        }
        if (isBefore(enteredDate, tran_dt)) {
          return "StartDateGreaterThanRegDt";
        }
        return "";
      },
      GridProps: { xs: 12, sm: 4, md: 1.7, lg: 1.5, xl: 1.3 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "VALID_UPTO_CNCL",
      label: "Validby",
      defaultValue: "Y",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ValidbyReq"] }],
      },
      dependentFields: ["CBS_SCHD"],
      required: true,
      options: [
        {
          label: "Date",
          value: "Y",
        },
        {
          label: "Cancel",
          value: "N",
        },
      ],
      GridProps: { xs: 12, sm: 4, md: 1.6, lg: 1.3, xl: 1 },
    },
    {
      render: {
        componentType: "spacer",
      },
      dependentFields: ["VALID_UPTO_CNCL"],
      name: "SPACER2",
      GridProps: { xs: 12, sm: 4, md: 1.7, lg: 1.5, xl: 1.3 },

      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        dependentFieldValues?.VALID_UPTO_CNCL?.value !== "N",
    },
    {
      render: { componentType: "datePicker" },
      name: "VALID_UPTO",
      label: "ValidUpTo",
      placeholder: "DD/MM/YYYY",
      fullWidth: true,
      dependentFields: ["VALID_UPTO_CNCL", "MNDT_TYPE"],
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ValidUptoDateisrequired"] }],
      },
      required: true,
      runValidationOnDependentFieldsChange: true,
      GridProps: { xs: 12, sm: 4, md: 1.7, lg: 1.5, xl: 1.3 },
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        dependentFieldValues?.VALID_UPTO_CNCL?.value === "N",
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "AMOUNT",
      label: "SIAmount",
      type: "text",
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentField
      ) => {
        if (formState?.isSubmitting) return {};
        formState.amountRef.current = currentField?.value;
        return {
          MNDT_AMOUNT: {
            value: currentField.value ?? "",
          },
        };
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["SIAmountisRequired"] }],
      },
      required: true,
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.2, xl: 1.4 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "MNDT_AMOUNT",
      label: "MndtAmount",
      type: "text",
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      dependentFields: ["AMOUNT"],
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["MndtAmountReq"] }],
      },
      runValidationOnDependentFieldsChange: true,
      validate: (currentField, dependentField, formState, __) => {
        if (formState?.isSubmitting) return {};
        if (
          Number(currentField?.value) < Number(dependentField?.AMOUNT?.value)
        ) {
          return "AmountLessSi";
        }
        if (
          Number(currentField?.value) >
          Number(formState?.apiPrams?.[0]?.API_MNDT_LIMIT)
        ) {
          return t("AmountLessApiMndtAmt", {
            AMOUNT: formState?.apiPrams?.[0]?.API_MNDT_LIMIT,
            interpolation: { escapeValue: false },
          });
        }
      },
      required: true,
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.2, xl: 1.4 },
    },
    {
      render: {
        componentType: "checkbox",
      },
      name: "MAX_AMT",
      label: "Maxamt",
      defaultValue: false,

      GridProps: { xs: 12, sm: 4, md: 1.5, lg: 1.5, xl: 0.8 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "CATEGORY_CD",
      label: "MndtCategory",
      required: true,
      // defaultValueKey: "defaultValue",
      options: (value) => API.getMndtCategory(),
      _optionsKey: "getMndtCategory",
      GridProps: { xs: 12, sm: 8, md: 4, lg: 3.2, xl: 2.5 },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["MndtCategoryReq"] }],
      },
    },
    {
      render: {
        componentType: "divider",
      },
      label: "ReceiverBank",
      name: "ReceiverBank",
      DividerProps: {
        sx: {
          "&:before": {
            width: "1% !important",
          },
          margin: "12px 0px 5px 0px !important",
        },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "DEST_BANK_IIN",
      label: "MicrIfscIin",
      placeholder: "MicrIfscIin",
      type: "text",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["MicrIfscIinReq"] }],
      },
      maxLength: 11,
      GridProps: { xs: 6, sm: 3, md: 3, lg: 1.6, xl: 1.6 },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentField
      ) => {
        if (formState?.isSubmitting) return {};
        if (
          currentField?.value?.length < 6 ||
          currentField?.value?.length > 11
        ) {
          return {
            DEST_BANK_IIN: {
              error: "enterValidIINcode",
            },
          };
        } else {
          try {
            const postData = await API?.getMicrValidate(currentField?.value);
            const response: Record<string, any> = await handleDisplayMessages(
              postData,
              formState?.MessageBox,
              {
                onYes: () => postData,
                onNo: () => ({}),
              }
            );
            const isValidResponse = Object?.keys(response || {})?.length > 0;
            if (!isValidResponse) {
              return {
                DEST_BANK_IIN: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            }
          } catch (error) {
            console.log(error, "errorrrrrr");
          }
        }
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "DEST_ACCT_NO",
      label: "ACNo",
      placeholder: "EnterAcNo",
      type: "text",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["AcctNoIsRequired"] }],
      },
      dependentFields: [
        "START_DT",
        "AMOUNT",
        "DEST_BANK_IIN",
        "ACCT_CD",
        "ACCT_TYPE",
        "BRANCH_CD",
      ],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (currentField?.value) {
          // find the first dependent key with empty value
          const missingKey = Object.keys(dependentFieldValues).find((key) => {
            const val = dependentFieldValues[key]?.value;
            return val == null || val === "";
          });

          const errorObj = {
            START_DT: "StartDateisrequired",
            AMOUNT: "MndtAmountReq",
            DEST_BANK_IIN: "MicrIfscIinReq",
            ACCT_CD: "PartyAccNumRequired",
            ACCT_TYPE: "PartyAccTypeRequired",
            BRANCH_CD: "BranchCodeReqired",
          };

          if (missingKey) {
            const okPressed = await showAlert(
              formState?.MessageBox,
              "Alert",
              `${errorObj?.[missingKey]}`
            );

            if (okPressed) {
              return {
                DEST_ACCT_NO: {
                  value: "",
                  isFieldFocused: false,
                  ignoreUpdate: true,
                },
                [missingKey]: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          }
        }
        if (
          currentField?.value &&
          dependentFieldValues?.BRANCH_CD?.value &&
          dependentFieldValues?.ACCT_TYPE?.value
        ) {
          const reqParameters = {
            DEST_ACCT_NO: currentField?.value,
            BRANCH_CD: dependentFieldValues?.BRANCH_CD?.value ?? "",
            COMP_CD: authState?.companyID ?? "",
            ACCT_TYPE: dependentFieldValues?.ACCT_TYPE?.value ?? "",
            ACCT_CD: dependentFieldValues?.ACCT_CD?.value ?? "",
            SCREEN_REF: formState?.docCD ?? "",
            START_DT: dependentFieldValues?.START_DT?.value ?? "",
            DEST_BANK_IIN: dependentFieldValues?.DEST_BANK_IIN?.value ?? "",
            AMOUNT: dependentFieldValues?.AMOUNT?.value ?? "",
          };

          const postData = await API?.getAccNoValidation(reqParameters);
          const response: Record<string, any> = await handleDisplayMessages(
            postData,
            formState?.MessageBox,
            {
              onYes: () => postData,
              onNo: () => ({}),
            }
          );

          const isValidResponse = Object?.keys(response || {})?.length > 0;
        }

        if (!currentField?.value) {
          return { ACCT_NM: { value: "" } };
        }

        return {};
      },
      maxLength: 20,
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 4, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "DEST_ACCT_NM",
      label: "AccountName",
      placeholder: "AccountName",
      type: "text",
      maxLength: 100,
      txtTransform: "uppercase",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["AcctNameReq"] }],
      },
      GridProps: { xs: 6, sm: 5, md: 5, lg: 4, xl: 4 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "DEST_ACCT_TYPE",
      label: "AccountType",
      defaultValueKey: "defaultValue",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["AccountTypeReqired"] }],
      },
      required: true,
      options: [
        {
          label: "Saving",
          value: "SAVINGS",
          defaultValue: "SAVINGS",
        },
        {
          label: "Current",
          value: "CURRENT",
          defaultValue: "SAVINGS",
        },
        {
          label: "CC",
          value: "CC",
          defaultValue: "SAVINGS",
        },
        {
          label: "Other",
          value: "OTHER",
          defaultValue: "SAVINGS",
        },
      ],
      GridProps: { xs: 12, sm: 3, md: 2, lg: 1.7, xl: 1.3 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "SCHEME_TYPE",
      label: "SchemeType",
      placeholder: "SchemeType",
      type: "text",
      maxLength: 35,
      txtTransform: "uppercase",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["SchemeTypeReq"] }],
      },
      GridProps: { xs: 12, sm: 8, md: 6, lg: 4, xl: 3 },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "DEST_AREA_PHNO",
      label: "PhoneNo",
      placeholder: "countryCode",
      //remove default value as needed by Banas Bank/Aditya shah sir (this is not same as EBC)
      // defaultValue: "91",
      maxLength: 3,
      FormatProps: {
        decimalScale: 0,
        isAllowed: (values) => !(values?.value?.length > 3),
      },
      GridProps: { xs: 4, sm: 2, md: 1, lg: 0.8, xl: 0.7 },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "DEST_PHNO",
      label: "",
      required: true,
      placeholder: "EnterPhoneNo",
      maxLength: 10,
      FormatProps: {
        isAllowed: (values) => !(values?.value?.length > 10),
      },
      preventSpecialChars: () => {
        return PREVENT_SPECIAL_CHAR.SPECIAL_CHARACTER || "";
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
      type: "text",
      GridProps: { xs: 8, sm: 4, md: 3, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "DEST_CNTRY_CD",
      label: "MobileNum",
      placeholder: "countryCode",
      //remove default value as needed by Banas Bank/Aditya shah sir (this is not same as EBC)
      // defaultValue: "91",
      maxLength: 3,
      FormatProps: {
        decimalScale: 0,
        isAllowed: (values) => !(values?.value?.length > 3),
      },
      GridProps: { xs: 4, sm: 2, md: 1, lg: 0.8, xl: 0.7 },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "DEST_MOBNO",
      label: "",
      required: true,
      placeholder: "EnterMobileNo",
      maxLength: 10,
      FormatProps: {
        isAllowed: (values) => {
          if (values?.value?.length > 10) {
            return false;
          }
          return true;
        },
      },
      preventSpecialChars: () => {
        return PREVENT_SPECIAL_CHAR.SPECIAL_CHARACTER || "";
      },
      type: "text",
      GridProps: { xs: 8, sm: 4, md: 3, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "textField", group: 0 },
      name: "DEST_EMAIL_ID",
      maxLength: 50,
      type: "text",
      fullWidth: true,
      label: "EmailId",
      placeholder: "EnterEmailID",
      GridProps: {
        xs: 12,
        md: 7,
        sm: 9,
        lg: 5,
        xl: 3,
      },
      validate: (columnValue, allField, flag) => {
        let emailRegex =
          /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        if (columnValue.value && !emailRegex.test(columnValue.value)) {
          return "PleaseEnterValidEmailID";
        }
        return "";
      },
    },
    {
      render: { componentType: "textField", group: 0 },
      name: "DEST_OTH_DTL",
      maxLength: 50,
      type: "text",
      fullWidth: true,
      label: "PanNumOthDetails",
      placeholder: "EnterPanNumOthDetails",
      GridProps: {
        xs: 12,
        md: 7,
        sm: 9,
        lg: 5,
        xl: 3,
      },
    },
    {
      render: {
        componentType: "divider",
      },
      label: "",
      name: "divider2",
      DividerProps: {
        sx: {
          "&:before": {
            width: "1% !important",
          },
          margin: "12px 0px 5px 0px !important",
        },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "STATUS",
      label: "Status",
      defaultValueKey: "defaultValue",
      validationRun: "all",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["StatusRequired"] }],
      },
      required: true,
      options: [
        {
          label: "Accept",
          value: "A",
          defaultValue: "P",
        },
        {
          label: "Reject",
          value: "R",
          defaultValue: "P",
        },
        {
          label: "Cancel",
          value: "C",
          defaultValue: "P",
        },
        {
          label: "Pending",
          value: "P",
          defaultValue: "P",
        },
      ],
      GridProps: { xs: 12, sm: 4, md: 2, lg: 1.7, xl: 1.3 },
    },
    {
      render: { componentType: "datePicker" },
      name: "DEACTIVE_DT",
      label: "Deactivedate",
      placeholder: "DD/MM/YYYY",
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2.2, xl: 1.7 },
      dependentFields: ["STATUS"],
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        dependentFieldValues?.STATUS?.value === "P" ||
        dependentFieldValues?.STATUS?.value === "A" ||
        !Boolean(dependentFieldValues?.STATUS?.value),
    },

    {
      render: {
        componentType: "autocomplete",
      },
      name: "CANCEL_REASON_CD",
      label: "CancelReason",
      options: (value) => API.getCancelCd({ REASON_TYPE: "C" }),
      _optionsKey: "getCancelCd.C",
      GridProps: { xs: 12, sm: 6, md: 6, lg: 3, xl: 3 },
      dependentFields: ["STATUS"],
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        !(dependentFieldValues?.STATUS?.value === "C"),
    },

    {
      render: { componentType: "textField" },
      name: "ACCEPTED",
      maxLength: 50,
      type: "text",
      fullWidth: true,
      label: "Accepted",
      isReadOnly: true,
      GridProps: {
        xs: 12,
        md: 4,
        sm: 5,
        lg: 3,
        xl: 3,
      },
      dependentFields: ["STATUS"],
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        dependentFieldValues?.STATUS?.value === "P" ||
        !Boolean(dependentFieldValues?.STATUS?.value),
    },
    {
      render: { componentType: "textField" },
      name: "REASON_CD",
      maxLength: 50,
      type: "text",
      fullWidth: true,
      label: "ReasonCode",
      isReadOnly: true,
      GridProps: {
        xs: 12,
        md: 4,
        sm: 5,
        lg: 3,
        xl: 3,
      },
      dependentFields: ["STATUS"],
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        dependentFieldValues?.STATUS?.value === "P" ||
        !Boolean(dependentFieldValues?.STATUS?.value),
    },
    {
      render: {
        componentType: "divider",
      },
      label: "",
      name: "Devider1",
      DividerProps: {
        sx: {
          "&:before": {
            width: "1% !important",
          },
          margin: "12px 0px 5px 0px !important",
        },
      },
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        formState?.formMode === "edit",
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "SCAN_ZIP",
      label: "ZipBatch",
      options: (value) => API.getScanZip(),
      _optionsKey: "getScanZip",
      GridProps: { xs: 12, sm: 6, md: 6, lg: 3, xl: 3 },
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        formState?.formMode === "edit",
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "IMAGE_NM",
      label: "ImageNm",
      dependentFields: ["SCAN_ZIP"],
      options: (dependentValue, formState, _, authState) => {
        if (dependentValue?.SCAN_ZIP?.value)
          return API.getImageNm({
            ZIP_NAME: dependentValue?.SCAN_ZIP?.value ?? "",
          });
        return [];
      },
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        formState?.formMode === "edit",
      _optionsKey: (_, formState, dependentValue, authState) => {
        return ["getImageNm", dependentValue?.SCAN_ZIP?.value];
      },
      GridProps: { xs: 12, sm: 6, md: 6, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "divider",
      },
      label: "Amendment",
      name: "Amendment",
      DividerProps: {
        sx: {
          "&:before": {
            width: "1% !important",
          },
          margin: "12px 0px 5px 0px !important",
        },
      },
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        formState?.formMode === "new",
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "checkbox",
      },
      name: "AMEND",
      label: "Amend",
      defaultValue: false,
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        formState?.formMode === "new",
      GridProps: { xs: 12, sm: 4, md: 4, lg: 3, xl: 1.5 },
    },
    {
      render: { componentType: "datePicker" },
      name: "AMEND_DT",
      label: "AmendDate",
      placeholder: "DD/MM/YYYY",
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 2, lg: 2.2, xl: 1.7 },
      dependentFields: ["AMEND"],
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        !dependentFieldValues?.AMEND?.value,
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "AMEND_REASON_CD",
      label: "AmendmentReason",
      options: (value) => API.getCancelCd({ REASON_TYPE: "M" }),
      _optionsKey: "getCancelCd.M",
      GridProps: { xs: 12, sm: 6, md: 6, lg: 3, xl: 3 },
      dependentFields: ["AMEND"],
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        !dependentFieldValues?.AMEND?.value,
    },
    {
      render: {
        componentType: "divider",
      },
      label: "",
      name: "lastdivider",
      DividerProps: {
        sx: {
          "&:before": {
            width: "1% !important",
          },
          margin: "12px 0px 5px 0px !important",
        },
      },
      shouldExclude: (fieldData, dependentFieldValues, formState) =>
        formState?.formMode === "new",
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "GENERATE_SCHEDULE",
      label: "getSchedule",
      dependentFields: [
        "VALID_UPTO",
        "START_DT",
        "FEQ_TYPE",
        "TRAN_CD",
        "ENTERED_BRANCH_CD",
        "ENTERED_COMP_CD",
        "AMOUNT",
      ],
      placeholder: "",
      type: "text",
      runValidationOnDependentFieldsChange: true,
      isReadOnly: (fieldValue, dependentFields, formState) =>
        !(
          Boolean(dependentFields?.VALID_UPTO?.value) &&
          Boolean(dependentFields?.START_DT?.value) &&
          Boolean(dependentFields?.FEQ_TYPE?.value) &&
          Boolean(dependentFields?.AMOUNT?.value)
        ),
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "MANDATE_IMAGE",
      label: "mndtImage",
      dependentFields: ["MNDT_TYPE"],
      placeholder: "",
      type: "text",
      runValidationOnDependentFieldsChange: true,
      isReadOnly: (fieldValue, dependentFields, formState) =>
        Boolean(dependentFields?.MNDT_TYPE?.value === "API"),
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
  ],
};
