import { GridMetaDataType } from "@acuteinfo/common-base";
import { validateHOBranch } from "components/utilFunction/function";
import { t } from "i18next";
import { GeneralAPI } from "registry/fns/functions";
import * as API from "./api";

export const DualCurrencyTrnGridMetaData: GridMetaDataType = {
  gridConfig: {
    dense: true,
    gridLabel: "",
    rowIdColumn: "SR_CD",
    defaultColumnConfig: {
      width: 350,
      minWidth: 300,
      maxWidth: 400,
    },
    allowColumnReordering: true,
    disableSorting: false,
    hideHeader: false,
    disableGroupBy: true,
    containerHeight: {
      min: "28vh",
      max: "36vh",
    },
    enablePagination: true,
    pageSizes: [20, 30, 50],
    defaultPageSize: 20,
    isCusrsorFocused: true,
    allowRowSelection: false,
    hideFooter: false,
    hideActionBar: true,
  },
  columns: [
    {
      accessor: "SR_NO",
      columnName: "SrNo",
      sequence: 1,
      alignment: "left",
      componentType: "default",
      width: 70,
      minWidth: 40,
      maxWidth: 100,
      isAutoSequence: true,
    },
    {
      accessor: "TRAN_DT",
      columnName: "EntryDate",
      sequence: 2,
      alignment: "center",
      componentType: "date",
      dateFormat: "dd/MM/yyyy",
      width: 140,
      minWidth: 140,
      maxWidth: 200,
    },
    {
      accessor: "BASE_CURRENCY",
      columnName: "BaseCcy",
      sequence: 3,
      alignment: "left",
      componentType: "default",
      width: 100,
      minWidth: 80,
      maxWidth: 120,
    },
    {
      accessor: "CURRENCY_CD",
      columnName: "CCY",
      sequence: 4,
      alignment: "left",
      componentType: "default",
      required: true,
      width: 100,
      minWidth: 80,
      maxWidth: 120,
    },
    {
      accessor: "RATE_TYPE",
      columnName: "RateType",
      sequence: 5,
      alignment: "left",
      componentType: "default",
      required: true,
      width: 130,
      minWidth: 100,
      maxWidth: 150,
    },
    {
      accessor: "TRAN_TYPE",
      columnName: "TranType",
      sequence: 6,
      alignment: "left",
      componentType: "default",
      required: true,
      width: 130,
      minWidth: 100,
      maxWidth: 150,
    },
    {
      accessor: "BUY_RATE",
      columnName: "BuyRate",
      sequence: 7,
      alignment: "right",
      componentType: "default",
      required: true,
      width: 120,
      minWidth: 100,
      maxWidth: 150,
    },
    {
      accessor: "MID_RATE",
      columnName: "MidRate",
      sequence: 8,
      alignment: "right",
      componentType: "default",
      required: true,
      width: 120,
      minWidth: 100,
      maxWidth: 150,
    },
    {
      accessor: "SELL_RATE",
      columnName: "SellRate",
      sequence: 9,
      alignment: "right",
      componentType: "default",
      required: true,
      width: 120,
      minWidth: 100,
      maxWidth: 150,
    },
  ],
};

export const DualCurrencyTrnMetaData = {
  form: {
    name: "dual-currency-MetaData",
    label: " ",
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
      typography: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: {
        componentType: "divider",
        sequence: 20,
      },
      name: "CommissionType",
      label: "CurrencyConversionDetails",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "BRANCH_CD",
      isReadOnly: true,
      defaultValue: (_, authState) => {
        return authState?.user?.branchCode ?? "";
      },
      label: "AccBranch",
      placeholder: "",
      options: GeneralAPI.getBranchCodeList,
      _optionsKey: "getBranchCodeList",
      GridProps: {
        xs: 12,
        sm: 6,
        md: 3,
        lg: 3,
        xl: 3,
      },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "TRX",
      label: "Trx",
      options: [
        {
          label: "Receipt",
          value: "1",
        },
        {
          label: "Payment",
          value: "4",
        },
      ],
      isFieldFocused: true,
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["TrxReqiured"] }],
      },
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (currentField?.value) {
          return {
            TO_CCY: {
              value: "",
            },
            ADD_AMT: {
              value: "",
            },
            CONV_AMT: {
              value: "",
            },
            CONV_RATE: {
              value: "",
            },
            FROM_CCY: {
              value: "",
            },
            RATE_TYPE: {
              value: "",
            },
            TOLERANCE: {
              value: "",
            },
            TRAN_AMT: {
              value: "",
            },
            TRAN_TYPE: {
              value: "",
            },
            TOTAL_AMT: {
              value: "",
            },
          };
        } else if (!currentField?.value) {
          return {
            TO_CCY: {
              value: "",
            },
            ADD_AMT: {
              value: "",
            },
            CONV_AMT: {
              value: "",
            },
            CONV_RATE: {
              value: "",
            },
            FROM_CCY: {
              value: "",
            },
            RATE_TYPE: {
              value: "",
            },
            TOLERANCE: {
              value: "",
            },
            TRAN_AMT: {
              value: "",
            },
            TRAN_TYPE: {
              value: "",
            },
            TOTAL_AMT: {
              value: "",
            },
          };
        }
        return {};
      },
      GridProps: {
        xs: 12,
        sm: 6,
        md: 2.5,
        lg: 2.5,
        xl: 2.5,
      },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "TO_CCY",
      label: "AccCcy",
      options: async (dependentValue, formState, _, authState) => {
        const data = await API.getCurrency({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
        });
        return data;
      },
      _optionsKey: (_, formState, ___, authState) => {
        return [
          "getCurrency",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["AccCcyReqiured"] }],
      },
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (currentField?.value) {
          return {
            ADD_AMT: {
              value: "",
            },
            CONV_AMT: {
              value: "",
            },
            CONV_RATE: {
              value: "",
            },
            FROM_CCY: {
              value: "",
            },
            RATE_TYPE: {
              value: "",
            },
            TOLERANCE: {
              value: "",
            },
            TRAN_AMT: {
              value: "",
            },
            TRAN_TYPE: {
              value: "",
            },
            TOTAL_AMT: {
              value: "",
            },
          };
        } else if (!currentField?.value) {
          return {
            ADD_AMT: {
              value: "",
            },
            CONV_AMT: {
              value: "",
            },
            CONV_RATE: {
              value: "",
            },
            FROM_CCY: {
              value: "",
            },
            RATE_TYPE: {
              value: "",
            },
            TOLERANCE: {
              value: "",
            },
            TRAN_AMT: {
              value: "",
            },
            TRAN_TYPE: {
              value: "",
            },
            TOTAL_AMT: {
              value: "",
            },
          };
        }
        return {};
      },
      GridProps: {
        xs: 12,
        sm: 6,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: { componentType: "autocomplete" },
      name: "RATE_TYPE",
      label: "RateType",
      placeholder: "SelectTypeOfRate",
      options: () => GeneralAPI.getPMISCData("RATE_TYPE_MST"),
      _optionsKey: () => ["getPMISCData-RATE_TYPE_MST"],
      validationRun: "all",
      postValidationSetCrossFieldValues: (currentField) => {
        if (!currentField.value) return {};
        return {
          TRAN_TYPE: {
            value:
              currentField.value === "02"
                ? "RE"
                : currentField.value === "03"
                ? "RP"
                : "",
          },
        };
      },
      type: "text",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["RateTypeReqiured"] }],
      },
      GridProps: {
        xs: 12,
        sm: 6,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: { componentType: "autocomplete" },
      name: "TRAN_TYPE",
      label: "TranscationType",
      placeholder: "SelectTypeOfTranscation",
      options: () => GeneralAPI.getPMISCData("TRAN_TYPE_MST"),
      _optionsKey: () => ["getPMISCData-TRAN_TYPE_MST"],
      type: "text",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["TranscationTypeReqiured"] }],
      },
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (currentField?.value) {
          return {
            CONV_AMT: {
              value: "",
            },
            CONV_RATE: {
              value: "",
            },
            TOLERANCE: {
              value: "",
            },
            TRAN_AMT: {
              value: "",
            },
            TOTAL_AMT: {
              value: "",
            },
            FROM_CCY: {
              value: "",
            },
          };
        } else if (!currentField?.value) {
          return {
            CONV_AMT: {
              value: "",
            },
            CONV_RATE: {
              value: "",
            },
            TOLERANCE: {
              value: "",
            },
            TRAN_AMT: {
              value: "",
            },
            TOTAL_AMT: {
              value: "",
            },
            FROM_CCY: {
              value: "",
            },
          };
        }
        return {};
      },
      GridProps: {
        xs: 12,
        sm: 6,
        md: 2.5,
        lg: 2.5,
        xl: 2.5,
      },
    },
    {
      render: { componentType: "autocomplete" },
      name: "FROM_CCY",
      label: "DepositeCcy",
      placeholder: "SelectTypeOfDepositeCcy",
      dependentFields: ["TRX"],
      setFieldLabel(dependentFieldsValues) {
        if (dependentFieldsValues["TRX"]?.value === "4") {
          return {
            label: "WithdrawalCcy",
            placeholder: "SelectTypeOfWithdrawalCcy",
          };
        }
      },
      options: async (dependentValue, formState, _, authState) => {
        const data = await API.getCurrency({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
        });
        return data;
      },
      _optionsKey: (_, formState, ___, authState) => {
        return [
          "getCurrency",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      type: "text",
      required: true,
      runValidationOnDependentFieldsChange: true,
      validate: (currentField, dependentFieldsValues, ...rest) => {
        if (
          !currentField?.value &&
          dependentFieldsValues["TRX"]?.value === "4"
        ) {
          return "WithdrawalCcyReqiured";
        }
        if (
          !currentField?.value &&
          dependentFieldsValues["TRX"]?.value === "1"
        ) {
          return "DepositeCcyReqiured";
        }
        return "";
      },
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (currentField?.value) {
          return {
            CONV_AMT: {
              value: "",
            },
            CONV_RATE: {
              value: "",
            },
            TOLERANCE: {
              value: "",
            },
            TRAN_AMT: {
              value: "",
            },
            TOTAL_AMT: {
              value: "",
            },
          };
        } else if (!currentField?.value) {
          return {
            CONV_AMT: {
              value: "",
            },
            CONV_RATE: {
              value: "",
            },
            TOLERANCE: {
              value: "",
            },
            TRAN_AMT: {
              value: "",
            },
            TOTAL_AMT: {
              value: "",
            },
          };
        }
        return {};
      },
      GridProps: {
        xs: 12,
        sm: 6,
        md: 2.5,
        lg: 2.5,
        xl: 2.5,
      },
    },
    {
      render: { componentType: "amountField" },
      name: "TRAN_AMT",
      label: "TransactionAmount",
      dependentFields: ["FROM_CCY", "TRX", "TO_CCY", "RATE_TYPE", "TRAN_TYPE"],
      StartAdornment: (dependentFields) => {
        return dependentFields?.FROM_CCY?.optionData?.[0]?.label?.trim() ?? "";
      },
      setFieldLabel(dependentFieldsValues) {
        if (dependentFieldsValues["FROM_CCY"]?.value) {
          return {
            label: t("CurrencyAmount", {
              value:
                dependentFieldsValues[
                  "FROM_CCY"
                ]?.optionData?.[0]?.label?.trim(),
              interpolation: { escapeValue: false },
            }),
          };
        }
      },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (!currentField?.value) return {};

        let reqParameters = {
          A_COMP_CD: authState?.companyID ?? "",
          A_BRANCH_CD: authState?.user?.branchCode ?? "",
          A_TYPE_CD: dependentFieldsValues?.TRX?.value ?? "",
          A_AMOUNT: currentField?.value ?? "",
          A_SOURCE_CCY: dependentFieldsValues?.FROM_CCY?.value ?? "",
          A_TARGET_CCY: dependentFieldsValues?.TO_CCY?.value ?? "",
          A_RATE_TYPE: dependentFieldsValues?.RATE_TYPE?.value ?? "",
          A_TRAN_TYPE: dependentFieldsValues?.TRAN_TYPE?.value ?? "",
          A_LANG: authState?.language ?? "EN",
        };
        const postData = await API.validateNewAmt(reqParameters);
        for (let i = 0; i < postData?.[0]?.MSG?.length; i++) {
          const msgObj = postData?.[0]?.MSG?.[i];
          const status = msgObj?.O_STATUS;

          if (status === "999" || status === "9") {
            await formState.MessageBox({
              messageTitle:
                msgObj?.O_MSG_TITLE ??
                (status === "999" ? "ValidationFailed" : "Alert"),
              message: msgObj?.O_MESSAGE,
              icon: status === "999" ? "ERROR" : "WARNING",
            });

            return {
              TRAN_AMT: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: true,
              },
            };
          }
        }
        if (postData?.length > 0) {
          return {
            CONV_AMT: {
              value: postData?.[0]?.CONVERTED_AMOUNT,
            },
            CONV_RATE: {
              value: postData?.[0]?.CARD_RATE,
            },
            TOTAL_AMT: {
              value: postData?.[0]?.CARD_RATE,
            },
          };
        }
        return {};
      },
      FormatProps: {
        allowNegative: false,
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["PleaseenterTransactionAmount"] }],
      },
      GridProps: {
        xs: 12,
        sm: 6,
        md: 2.5,
        lg: 2.5,
        xl: 2.5,
      },
    },
    {
      render: { componentType: "amountField" },
      name: "CONV_AMT",
      label: "ConvertedAmount",
      dependentFields: ["TO_CCY"],
      StartAdornment: (dependentFields) => {
        return dependentFields?.TO_CCY?.optionData?.[0]?.label?.trim() ?? "";
      },
      setFieldLabel(dependentFieldsValues) {
        if (dependentFieldsValues["TO_CCY"]?.value) {
          return {
            label: t("CurrencyAmount", {
              value:
                dependentFieldsValues["TO_CCY"]?.optionData?.[0]?.label?.trim(),
              interpolation: { escapeValue: false },
            }),
          };
        }
      },
      fullWidth: true,
      FormatProps: {
        allowNegative: false,
      },
      isReadOnly: true,
      GridProps: {
        xs: 12,
        sm: 6,
        md: 2.5,
        lg: 2.5,
        xl: 2.5,
      },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "CONV_RATE",
      label: "Rate",
      placeholder: "",
      type: "text",
      isReadOnly: true,
      FormatProps: {
        allowLeadingZeros: false,
        allowNegative: false,
        isAllowed: (values) => {
          if (values?.value?.length > 6) {
            return false;
          }
          return true;
        },
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["rateRequired"] }],
      },
      GridProps: {
        xs: 12,
        sm: 6,
        md: 1.5,
        lg: 1.5,
        xl: 1.5,
      },
    },

    {
      render: {
        componentType: "divider",
        sequence: 20,
      },
      name: "AddMinusAmount",
      label: "MinusAddAmount",
      DividerProps: {
        sx: { color: "var(--theme-color1)", fontWeight: "500" },
      },
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "TOLERANCE",
      label: "AddMinus",
      options: [
        {
          label: "Add",
          value: "+",
        },
        {
          label: "Minus",
          value: "-",
        },
      ],
      dependentFields: ["CONV_RATE"],
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (currentField?.value) {
          return {
            ADD_AMT: {
              value: "",
            },
            TOTAL_AMT: {
              value: dependentFieldsValues?.CONV_RATE?.value ?? "",
            },
          };
        } else if (!currentField?.value) {
          return {
            ADD_AMT: {
              value: "",
            },
          };
        }
        return {};
      },
      GridProps: {
        xs: 12,
        sm: 6,
        md: 3,
        lg: 3,
        xl: 3,
      },
    },
    {
      render: { componentType: "amountField" },
      name: "ADD_AMT",
      label: "Add/Minus Amount",
      dependentFields: ["TO_CCY", "TOLERANCE", "TOTAL_AMT", "CONV_RATE"],
      StartAdornment: (dependentFields) => {
        return dependentFields?.TO_CCY?.optionData?.[0]?.label?.trim() ?? "";
      },
      setFieldLabel(dependentFieldsValues) {
        if (dependentFieldsValues["TO_CCY"]?.value) {
          return {
            label: t("CurrencyAmount", {
              value:
                dependentFieldsValues["TO_CCY"]?.optionData?.[0]?.label?.trim(),
              interpolation: { escapeValue: false },
            }),
          };
        }
      },
      fullWidth: true,
      FormatProps: {
        allowNegative: false,
      },
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (
          currentField?.value &&
          dependentFieldsValues?.TOLERANCE?.value === "+"
        ) {
          return {
            TOTAL_AMT: {
              value:
                parseFloat(currentField?.value) +
                parseFloat(dependentFieldsValues?.CONV_RATE?.value || "0"),
            },
          };
        } else if (
          currentField?.value &&
          dependentFieldsValues?.TOLERANCE?.value === "-"
        ) {
          return {
            TOTAL_AMT: {
              value:
                parseFloat(currentField?.value) -
                parseFloat(dependentFieldsValues?.CONV_RATE?.value || "0"),
            },
          };
        }
        return {
          TOTAL_AMT: {
            value: dependentFieldsValues?.CONV_RATE?.value ?? "",
          },
        };
      },
      GridProps: {
        xs: 12,
        sm: 6,
        md: 3,
        lg: 3,
        xl: 3,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "TOTAL_AMT",
      label: "Total Amount",
      placeholder: "",
      isReadOnly: true,
      fullWidth: true,
      FormatProps: {
        allowNegative: false,
      },
      dependentFields: ["TO_CCY"],
      StartAdornment: (dependentFields) => {
        return dependentFields?.TO_CCY?.optionData?.[0]?.label?.trim() ?? "";
      },
      setFieldLabel(dependentFieldsValues) {
        if (dependentFieldsValues["TO_CCY"]?.value) {
          return {
            label: t("TotalCurrencyAmount", {
              value:
                dependentFieldsValues["TO_CCY"]?.optionData?.[0]?.label?.trim(),
              interpolation: { escapeValue: false },
            }),
          };
        }
      },
      GridProps: {
        xs: 12,
        sm: 6,
        md: 3,
        lg: 3,
        xl: 3,
      },
    },
  ],
};
