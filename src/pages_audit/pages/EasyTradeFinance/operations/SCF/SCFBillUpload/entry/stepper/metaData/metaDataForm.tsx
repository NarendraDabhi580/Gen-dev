import * as API from ".././api/api";
import { currencySymbol } from "@acuteinfo/common-base";
import { GeneralAPI } from "registry/fns/functions";
import { ETFGeneralAPI } from "../../../../../../generalAPI/general";
import { isValid } from "date-fns/esm";

export const SCFGeneralDTLMetadata = {
  form: {
    name: "AddBillDetails",
    label: "",
    resetFieldOnUnmount: false,
    readonly: true,
    validationRun: "onBlur",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 12,
          md: 12,
          lg: 12,
          xl: 12,
        },
        container: {
          direction: "row",
          spacing: 0.5,
        },
      },
    },
    componentProps: {
      datePicker: {
        fullWidth: true,
      },
      select: {
        fullWidth: true,
      },
      textField: {
        fullWidth: true,
      },
      numberFormat: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: {
        componentType: "autocomplete",
      },
      name: "PAYMENT_METHOD",
      label: "FinanceMethod",
      sequence: 5,
      placeholder: "Select Finance Method",
      type: "text",
      options: () => ETFGeneralAPI.GetFPMiscValue({ CATEG_CD: "CHNF_PAYMENT" }),
      _optionsKey: "paymentmethod",
      disableCaching: true,
      GridProps: {
        xs: 12,
        sm: 2,
        md: 2,
        lg: 2,
        xl: 2,
      },
      isReadOnly: true,
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "INVOICE_AMT",
      label: "Available Limit",
      sequence: 4,
      type: "text",
      StartAdornment: (formState) => {
        const currency = formState?.REMITTANCE_CCY?.value;
        return currency ? currencySymbol[currency] : null;
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
        isAllowed: (values) => {
          if (values?.value?.length > 15) {
            return false;
          }
          if (values.floatValue === 0) {
            return false;
          }
          return true;
        },
      },
      enableNumWords: false,
      GridProps: {
        xs: 6,
        md: 2,
        sm: 4,
        lg: 2,
        xl: 2,
      },
      required: false,
      isReadOnly: true,
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "TENOR",
      label: "Tenor of Discounting",
      sequence: 18,
      placeholder: "0",
      type: "text",
      className: "textInputFromRight",
      GridProps: {
        xs: 3,
        md: 1,
        sm: 1,
        lg: 1,
        xl: 1,
      },
      FormatProps: {
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 0,
        isAllowed: (values) => {
          if (values?.value?.length > 5) {
            return false;
          }
          if (values.floatValue === 0) {
            return false;
          }
          return true;
        },
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["This field is required."] }],
      },

      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};

        let loanData;
        if (Number(currentField?.value ?? 0) != 0) {
          const reqParameters = {
            A_COMP_CD: authState?.companyID ?? "",
            A_CUST_ID: formState?.CUSTOMER_ID ?? "",
            ASON_DT: authState?.workingDate ?? "",
            A_FLAG: "T",
          };
          const acctLoanData = await ETFGeneralAPI.getSCFKYCDTL(reqParameters);
          loanData = acctLoanData;
          if (Number(loanData?.[0]?.KYC_DTL ?? 0) === 0) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "ConfigureTenorMaxDays",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });
            if (buttonName === "Ok") {
              return {
                TENOR: {
                  value: "",
                },
              };
            }
          }
          if (
            Number(currentField?.value ?? 0) >
            Number(loanData?.[0]?.KYC_DTL ?? 0)
          ) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: `Tenor of Discounting : ${Number(
                currentField?.value ?? 0
              )} should be less than or equal to : ${Number(
                loanData?.[0]?.KYC_DTL ?? 0
              )} Days.`,
              buttonNames: ["Ok"],
              icon: "ERROR",
            });
            if (buttonName === "Ok") {
              return {
                TENOR: {
                  value: "",
                },
              };
            }
          }
        }
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "R_AMOUNT",
      label: "Bill Amount",
      sequence: 4,
      placeholder: "Enter Bill Amount",
      type: "text",
      StartAdornment: (formState) => {
        const currency = formState?.REMITTANCE_CCY?.value;
        return currency ? currencySymbol[currency] : null;
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
        isAllowed: (values) => {
          if (values?.value?.length > 15) {
            return false;
          }
          if (values.floatValue === 0) {
            return false;
          }
          return true;
        },
      },
      enableNumWords: false,
      GridProps: {
        xs: 6,
        md: 2,
        sm: 4,
        lg: 2,
        xl: 2,
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["This field is required."] }],
      },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "REMITTANCE_TYPE",
      label: "Due Date From",
      sequence: 5,
      placeholder: "Select Due Date From",
      type: "text",
      options: [
        { label: "AFTER ACCEPTANCE", value: "A" },
        { label: "BILL UPLOAD DATE", value: "B" },
        { label: "INVOICE DATE", value: "I" },
      ],
      disableCaching: true,
      GridProps: {
        xs: 12,
        sm: 2,
        md: 2,
        lg: 2,
        xl: 2,
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["This field is required."] }],
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "R_ISSUE_DT",
      label: "Loan Disb.Req.Date",
      sequence: 19,
      placeholder: "",
      type: "text",
      format: "dd/MM/yyyy",
      validationRun: "onChange",
      validate: (value, ...rest) => {
        if (Boolean(value?.value) && !isValid(value?.value)) {
          return "Mustbeavaliddate";
        }
        return "";
      },
      GridProps: {
        xs: 6,
        md: 2,
        sm: 4,
        lg: 2,
        xl: 1,
      },
      required: false,
    },
  ],
};

export const SCFBillDTLMetadata = {
  form: {
    name: "SCFBILLDTL_ADD",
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
        componentType: "amountField",
      },
      name: "BILL_AMT",
      label: "BillAmount",
      placeholder: "",
      isReadOnly: true,
      type: "text",
      textFieldStyle: {
        "& .MuiInputAdornment-root": {
          WebkitTextFillColor: "rgb(255, 255, 255) !important",
        },
        "& .MuiInputBase-root": {
          background: "var(--theme-color5)",
        },
        "& .MuiInputBase-input": {
          WebkitTextFillColor: "rgb(255, 255, 255) !important",
        },
      },
      __VIEW__: { render: { componentType: "hidden" } },
      GridProps: { xs: 6, sm: 4.4, md: 2.4, lg: 1.9, xl: 1.6 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "TOTAL_AMOUNT",
      label: "TotalInvoiceAmount",
      placeholder: "",
      isReadOnly: true,
      type: "text",
      dependentFields: ["INVOICE_DTL"],
      setValueOnDependentFieldsChange: (dependentFieldsValues) => {
        const amount = (
          Array.isArray(dependentFieldsValues?.["INVOICE_DTL"])
            ? dependentFieldsValues?.["INVOICE_DTL"]
            : []
        ).reduce(
          (accum, obj) => accum + Number(obj?.INVOICE_AMT?.value ?? 0),
          0
        );
        const formattedAmount = amount?.toFixed(2);
        return formattedAmount ?? "0";
      },
      textFieldStyle: {
        "& .MuiInputAdornment-root": {
          WebkitTextFillColor: "rgb(255, 255, 255) !important",
        },
        "& .MuiInputBase-root": {
          background: "var(--theme-color5)",
        },
        "& .MuiInputBase-input": {
          WebkitTextFillColor: "rgb(255, 255, 255) !important",
        },
      },
      __VIEW__: { render: { componentType: "hidden" } },
      GridProps: { xs: 6, sm: 4.4, md: 2.4, lg: 1.9, xl: 1.6 },
    },
    {
      render: {
        componentType: "arrayField",
      },
      name: "INVOICE_DTL",
      // fixedRows: 1,
      changeRowOrder: true,
      hideRemoveIconOnSingleRecord: true,
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
      _fields: [
        {
          render: {
            componentType: "hidden",
          },
          name: "SR_CD",
          ignoreInSubmit: false,
          __NEW__: {
            ignoreInSubmit: true,
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "INVOICE_NO",
          label: "Invoice No",
          maxLength: 50,
          placeholder: "EnterInvoiceNo",
          type: "text",
          txtTransform: "uppercase",
          autoComplete: "off",
          required: true,
          schemaValidation: {
            type: "string",
            rules: [{ name: "required", params: ["Invoice No is Required"] }],
          },
          GridProps: { xs: 12, sm: 6, md: 4, lg: 3.2, xl: 3.3 },
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFieldsValues
          ) => {
            if (formState?.isSubmitting) return {};
            // if (currentField?.value) {
            const reqData = await API.validateSCFINVNo({
              A_COMP_CD: authState?.companyID,
              A_BRANCH_CD: authState?.user?.branchCode,
              A_CUST_ID: formState?.CUSTOMER_ID,
              A_INV_NO: currentField?.value ?? "",
              A_DOC_TYPE: formState?.A_PARM ?? "",
              A_ACCT_BRANCH_CD: formState?.ACCT_BRANCH ?? "",
              A_ACCT_TYPE: formState?.ACCT_TYPE ?? "",
              A_ACCT_CD: formState?.ACCT_CD ?? "",
            });

            if (reqData?.[0]?.MESSAGE != "PASS") {
              let buttonName = await formState?.MessageBox({
                messageTitle: "ValidationFailed",
                message: reqData?.[0]?.MESSAGE,
                buttonNames: ["Ok"],
                icon: "ERROR",
              });
              if (buttonName === "Ok") {
                return {
                  INVOICE_NO: {
                    value: "",
                    ignoreUpdate: false,
                    isFieldFocused: true,
                  },
                };
              }
            }
            // }
          },
        },
        {
          render: {
            componentType: "datePicker",
          },
          name: "INVOICE_DATE",
          label: "Invoice Date",
          format: "dd/MM/yyyy",
          placeholder: "SelectInvoiceDate",
          type: "text",
          required: true,
          schemaValidation: {
            type: "string",
            rules: [{ name: "required", params: ["Invoice Date is Required"] }],
          },
          GridProps: { xs: 12, sm: 4, md: 2.4, lg: 2.4, xl: 2 },
        },
        {
          render: {
            componentType: "amountField",
          },
          name: "INVOICE_AMT",
          label: "Invoice Amount",
          sequence: 4,
          placeholder: "Enter Invoice Amount",
          type: "text",
          dependentFields: ["TOTAL_AMOUNT", "BILL_AMT"],
          StartAdornment: (formState) => {
            const currency = formState?.REMITTANCE_CCY?.value;
            return currency ? currencySymbol[currency] : null;
          },
          FormatProps: {
            thousandSeparator: true,
            thousandsGroupStyle: "lakh",
            allowNegative: false,
            allowLeadingZeros: false,
            decimalScale: 2,
            fixedDecimalScale: true,
            placeholder: "00.00",
            isAllowed: (values) => {
              if (values?.value?.length > 15) {
                return false;
              }
              if (values.floatValue === 0) {
                return false;
              }
              return true;
            },
          },
          enableNumWords: false,
          GridProps: {
            xs: 6,
            md: 2,
            sm: 4,
            lg: 2,
            xl: 2,
          },
          required: true,
          schemaValidation: {
            type: "string",
            rules: [
              { name: "required", params: ["Invoice Amount is Required."] },
            ],
          },
          validate: (currentField, dependentField) => {
            if (Number(currentField?.value) <= 0) {
              return "AmountShouldGreaterThanZero";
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
            if (
              Number(dependentFieldsValues?.TOTAL_AMOUNT?.value ?? 0) >
              Number(dependentFieldsValues?.BILL_AMT?.value ?? 0)
            ) {
              const btn = await formState.MessageBox({
                messageTitle: "DataValidationFailed",
                message: "InvoiceAmtLEBillAmt",
                icon: "ERROR",
                buttonNames: ["Ok"],
              });

              return {
                INVOICE_AMT: {
                  value: "",
                  ignoreUpdate: false,
                  isFieldFocused: true,
                },
              };
            }
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "DELIVERY_PLACE",
          label: "Bill To",
          maxLength: 50,
          placeholder: "Enter Bill To",
          type: "text",
          txtTransform: "uppercase",
          autoComplete: "off",
          dependentFields: ["SAME_AS", "S_PORT_LOADING"],
          GridProps: { xs: 12, sm: 6, md: 4, lg: 3.2, xl: 3.3 },
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFieldsValues
          ) => {
            if (formState?.isSubmitting) return {};
            if (currentField?.value) {
              if (dependentFieldsValues?.["INVOICE_DTL.SAME_AS"]?.value) {
                return {
                  SAME_AS: {
                    value: false,
                  },
                };
              }
            } else {
              return {
                SAME_AS: {
                  value: false,
                },
              };
            }
            if (
              currentField?.value ===
              (dependentFieldsValues?.["INVOICE_DTL.S_PORT_LOADING"]?.value ??
                "x")
            ) {
              return {
                SAME_AS: {
                  value: true,
                },
              };
            } else {
              return {
                SAME_AS: {
                  value: false,
                },
              };
            }
          },
        },
        {
          render: {
            componentType: "checkbox",
          },
          name: "SAME_AS",
          label: "Same As Bill To",
          dependentFields: ["DELIVERY_PLACE", "S_PORT_LOADING"],
          GridProps: { xs: 12, sm: 6, md: 3, lg: 2.5, xl: 2 },
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFieldsValues
          ) => {
            if (formState?.isSubmitting) return {};
            if (currentField?.value) {
              return {
                S_PORT_LOADING: {
                  value:
                    dependentFieldsValues?.["INVOICE_DTL.DELIVERY_PLACE"]
                      ?.value ?? "",
                },
              };
            } else {
              return {
                S_PORT_LOADING: {
                  value: "",
                },
              };
            }
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "S_PORT_LOADING",
          label: "Shipped To",
          maxLength: 50,
          placeholder: "Enter Shipped To",
          type: "text",
          dependentFields: ["SAME_AS", "DELIVERY_PLACE"],
          txtTransform: "uppercase",
          autoComplete: "off",
          GridProps: { xs: 12, sm: 6, md: 4, lg: 3.2, xl: 3.3 },
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFieldsValues
          ) => {
            if (formState?.isSubmitting) return {};
            if (currentField?.value) {
              if (
                currentField?.value ===
                dependentFieldsValues?.["INVOICE_DTL.DELIVERY_PLACE"]?.value
              ) {
                return {
                  SAME_AS: {
                    value: true,
                  },
                };
              } else {
                return {
                  SAME_AS: {
                    value: false,
                  },
                };
              }
            } else {
              return {
                SAME_AS: {
                  value: false,
                },
              };
            }
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "VESSEL_NM",
          label: "Transport Name",
          maxLength: 50,
          placeholder: "Enter Transport Name",
          type: "text",
          txtTransform: "uppercase",
          autoComplete: "off",
          GridProps: { xs: 12, sm: 6, md: 4, lg: 3.2, xl: 3.3 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "S_SHIPMENT_DTL",
          label: "L/R No/ Airway/E-Way bill",
          maxLength: 50,
          placeholder: "Enter L/R No/ Airway/E-Way bill",
          type: "text",
          txtTransform: "uppercase",
          autoComplete: "off",
          GridProps: { xs: 12, sm: 6, md: 4, lg: 3.2, xl: 3.3 },
        },
      ],
    },
  ],
};
