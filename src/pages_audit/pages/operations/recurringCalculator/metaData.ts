import * as API from "./api";
import { GeneralAPI } from "registry/fns/functions";
import { format, isValid } from "date-fns";
import {
  GridMetaDataType,
  formatCurrency,
  getCurrencySymbol,
} from "@acuteinfo/common-base";
import { t } from "i18next";

export const RecurringCalculatotMetaData = {
  form: {
    name: "",
    label: "",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    // allowColumnHiding: true,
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
      select: {
        fullWidth: true,
      },
      textField: {
        fullWidth: true,
      },
      datePicker: {
        fullWidth: true,
      },
      numberFormat: {
        fullWidth: true,
      },
      _accountNumber: {
        fullWidth: true,
      },
      arrayField: {
        fullWidth: true,
      },
      amountField: {
        fullWidth: true,
      },
      formbutton: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: { componentType: "autocomplete" },
      name: "ACCT_TYPE",
      label: "AccountType",
      validationRun: "onChange",
      placeholder: "AccountTypePlaceHolder",
      options: (dependentValue, formState, _, authState) =>
        GeneralAPI.get_Account_Type({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
          USER_NAME: authState?.user?.id,
          DOC_CD: formState?.docCd ?? "",
        }),
      _optionsKey: "getaccttype",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: [t("AccountTypeReqired")] }],
      },
      postValidationSetCrossFieldValues: (field) => {
        if (field?.value) {
          return {
            CATEG_CD: { value: "" },
            INST_NO: { value: "" },
            INST_AMT: { value: "" },
            INT_RATE: { value: "" },
            INSTALLMENT_TYPE: { value: "" },
          };
        }
      },
      GridProps: { xs: 6, sm: 4, md: 4, lg: 4, xl: 4 },
    },
    {
      render: { componentType: "autocomplete" },
      name: "CATEG_CD",
      label: "Category",
      placeholder: "SelectCategoryPlaceHolder",
      validationRun: "onChange",
      options: (dependentValue, formState, _, authState) =>
        API.getCategoryType({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: "getcategory",
      postValidationSetCrossFieldValues: (field) => {
        if (field?.value) {
          return {
            INST_NO: { value: "" },
            INST_AMT: { value: "" },
            INT_RATE: { value: "" },
            INSTALLMENT_TYPE: { value: "" },
          };
        }
      },
      GridProps: { xs: 6, sm: 3, md: 4, lg: 4, xl: 4 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "START_DT",
      label: "StartDate",
      placeholder: "DD/MM/YYYY",
      fullWidth: true,
      required: true,
      validate: (columnValue, dependentFields) => {
        if (Boolean(columnValue?.value) && !isValid(columnValue?.value)) {
          return "Mustbeavaliddate";
        } else {
          return "";
        }
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["StartDateisrequired"] }],
      },
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "DATA_VAL",
      label: "IntType",
      placeholder: "IntType",
      defaultValueKey: "defaultValue",
      isReadOnly: true,
      disableAdornment: true,
      options: (dependentValue, formState, _, authState) =>
        API.getIntType({
          ENT_COMP_CD: authState?.companyID,
          ENT_BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: "getIntType",
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: { componentType: "autocomplete" },
      name: "INST_NO",
      label: "InstallmentType",
      placeholder: "SelectInstallmentTypePlaceHolder",
      options: (dependentValue, formState, _, authState) =>
        API.getInstallmentPeriodData({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
        }),
      _optionsKey: "getInstallPeriod",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["InstallmentTypeisrequired"] }],
      },
      dependentFields: ["START_DT", "DATA_VAL"],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        formState?.handleButtonDisable(true);
        try {
          if (currentField?.value) {
            const reqParameters = {
              START_DATE: format(
                new Date(dependentFieldValues?.START_DT?.value),
                "dd/MMM/yyyy"
              ),
              INSTALLMENT_TYPE:
                currentField?.optionData?.[0]?.INSTALLMENT_TYPE ?? "",
              INSTALLMENT: currentField?.value,
            };

            const postData = await API.getDueDate(reqParameters);
            return {
              DUE_DATE: {
                value: postData[0].DUE_DATE ?? "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
            };
          }
        } catch (error: any) {
          const btn = await formState.MessageBox({
            messageTitle: "Error",
            message: error?.error_msg ?? "Unknownerroroccured",
            icon: "ERROR",
            buttonNames: ["Ok"],
          });
          if (btn === "Ok") {
            return {
              INST_NO: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: true,
              },
              DUE_DATE: { value: "" },
            };
          }
        } finally {
          formState?.handleButtonDisable(false);
          return {
            INST_AMT: { value: "" },
            INT_RATE: { value: "" },
          };
        }
      },
      GridProps: { xs: 6, sm: 4, md: 4, lg: 4, xl: 4 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "INSTALLMENT_TYPE",
      label: "Int Type.",
      dependentFields: ["INST_NO"],
      setValueOnDependentFieldsChange: (dependentFields) => {
        return dependentFields["INST_NO"]?.optionData?.[0]?.INSTALLMENT_TYPE;
      },
      GridProps: { xs: 6, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "INST_AMT",
      label: "InstAmount",
      type: "text",
      fullWidth: true,
      maxLength: 9,
      GridProps: { xs: 6, sm: 3, md: 2, lg: 2, xl: 2 },
      dependentFields: [
        "ACCT_TYPE",
        "CATEG_CD",
        "START_DT",
        "INST_NO",
        "INSTALLMENT_TYPE",
      ],
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "thousand",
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
        dependent
      ) => {
        if (formState?.isSubmitting) return {};
        formState.handleButtonDisable(true);
        const req = {
          ENT_COMP_CD: authState?.companyID,
          ENT_BRANCH_CD: authState?.user?.branchCode,
          ACCT_TYPE: dependent?.ACCT_TYPE?.value?.trim(),
          START_DT: dependent?.START_DT?.value
            ? format(new Date(dependent?.START_DT?.value), "dd/MMM/yyyy")
            : "",
          CATAG_CD: dependent?.CATEG_CD?.value.trim(),
          INSTALLMENT_TYPE: dependent?.INSTALLMENT_TYPE?.value,
          INST_NO: dependent?.INST_NO?.value,
          INST_AMT: currentField?.value,
        };

        const required = [
          "ENT_COMP_CD",
          "ENT_BRANCH_CD",
          "ACCT_TYPE",
          "START_DT",
          "CATAG_CD",
          "INSTALLMENT_TYPE",
          "INST_NO",
          "INST_AMT",
        ];

        const isMissing = required.some((key) => !req[key]);
        if (isMissing) {
          formState.handleButtonDisable(false);
          return {
            INT_RATE: {
              value: "",
              isFieldFocused: false,
              ignoreUpdate: false,
            },
          };
        }

        const postData = await API.getIntRate(req);

        formState.handleButtonDisable(false);

        return {
          INT_RATE: {
            value: postData?.[0]?.INT_RATE ?? "",
            isFieldFocused: true,
            ignoreUpdate: false,
          },
        };
      },
    },
    {
      render: {
        componentType: "rateOfInt",
      },
      name: "INT_RATE",
      label: "IntRate",
      placeholder: "0.00",
      type: "text",
      fullWidth: true,
      className: "textInputFromRight",
      dependentFields: [
        "INST_NO",
        "DATA_VAL",
        "INST_AMT",
        "INT_RATE",
        "START_DT",
      ],

      GridProps: { xs: 4, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "DUE_DATE",
      label: "DueDate",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 4, sm: 4, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "DUE_AMT",
      label: "DueAmount",
      placeholder: "DueAmount",
      isReadOnly: true,
      type: "text",
      dependentFields: ["DUE_DATE"],
      setValueOnDependentFieldsChange: (dependentFields, fs, current) => {
        return fs?.amount;
      },
      GridProps: { xs: 4, sm: 3, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "ENT_COMP_CD",
      label: "",
      type: "text",
      GridProps: { xs: 6, sm: 3, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "ENT_BRANCH_CD",
      label: "",
      type: "text",
      GridProps: { xs: 6, sm: 3, md: 2, lg: 2, xl: 2 },
    },
  ],
};

export const RecurringGridMetaData: GridMetaDataType = {
  gridConfig: {
    dense: true,
    gridLabel: "",
    rowIdColumn: "INST_DT",
    defaultColumnConfig: {
      width: 200,
      maxWidth: 450,
      minWidth: 100,
    },
    allowColumnReordering: true,
    disableSorting: false,
    hideHeader: false,
    disableGroupBy: true,
    disableGlobalFilter: true,
    enablePagination: false,
    defaultPageSize: 20,
    containerHeight: {
      min: "35vh",
      max: "35vh",
    },
    allowFilter: false,
    allowColumnHiding: false,
    allowRowSelection: false,
    isCusrsorFocused: true,
  },
  columns: [
    {
      accessor: "SR_NO",
      columnName: "SrNo",
      sequence: 2,
      isAutoSequence: true,
      alignment: "left",
      componentType: "default",
      width: 80,
      minWidth: 50,
      maxWidth: 100,
    },
    {
      accessor: "INST_DT",
      columnName: "Period",
      sequence: 4,
      alignment: "center",
      componentType: "date",
      width: 100,
      minWidth: 80,
      maxWidth: 120,
    },
    {
      accessor: "INST_AMT",
      columnName: "InstallmentAmount",
      sequence: 4,
      alignment: "right",
      componentType: "currency",
      width: 150,
      minWidth: 100,
      maxWidth: 180,
      isTotalWithCurrency: true,
      totalDecimalCount: 2,
    },
    {
      accessor: "BALANCE_AMT",
      columnName: "Balance",
      sequence: 4,
      alignment: "right",
      componentType: "currency",
      width: 200,
      minWidth: 180,
      maxWidth: 220,
      footerIsMultivalue: true,
      isTotalWithCurrency: true,
      footerLabel: "{0}",
      setFooterValue: (_, rows, CustomProperties) => {
        let Balance = formatCurrency(
          parseFloat(rows?.[0]?.original?.DUE_AMT ?? "0").toFixed(2),
          getCurrencySymbol(CustomProperties?.dynamicAmountSymbol),
          CustomProperties?.currencyFormat,
          CustomProperties?.decimalCount
        );
        return [`${Balance}` || ""];
      },
    },
    {
      accessor: "MONTH_INT",
      columnName: "InterestAmount",
      sequence: 4,
      alignment: "right",
      componentType: "currency",
      width: 200,
      minWidth: 100,
      maxWidth: 300,
      isTotalWithCurrency: true,
      totalDecimalCount: 2,
    },
    {
      accessor: "CUM_INT",
      columnName: "RunningIntAmt",
      sequence: 4,
      alignment: "right",
      componentType: "currency",
      width: 150,
      minWidth: 100,
      maxWidth: 180,
    },
  ],
};
