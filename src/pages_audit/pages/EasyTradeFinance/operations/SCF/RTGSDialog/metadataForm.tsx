import * as API from "./api";

export const commonTextFieldStyle = {
  "& .MuiInputAdornment-root": {
    WebkitTextFillColor: "rgb(255, 255, 255) !important",
  },
  "& .MuiInputBase-root": {
    background: "var(--theme-color5)",
  },
  "& .MuiInputBase-input": {
    WebkitTextFillColor: "rgb(255, 255, 255) !important",
  },
};

export const rtgsAccountFormDetailMetadata = {
  form: {
    name: "PurchasaeAccountDetail",
    label: "RTGS Account Detail",
    validationRun: "onBlur",
    submitAction: "home",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 12,
          md: 12,
          xl: 12,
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
      autocomplete: {
        fullWidth: true,
      },
      numberFormat: {
        fullWidth: true,
      },
      amountField: {
        fullWidth: true,
      },
      checkbox: {
        fullWidth: true,
      },
    },
  },

  fields: [
    {
      render: {
        componentType: "spacer",
      },
      name: "SPACER",
      GridProps: {
        xs: 12,
        sm: 3,
        md: 7.2,
        lg: 8.2,
        xl: 8.8,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "PAYMENT_AMOUNT",
      label: "Payment Amount",
      placeholder: "",
      isReadOnly: true,
      textFieldStyle: commonTextFieldStyle,
      dependentFields: ["RTGSNEFTDETAILS"],
      setValueOnDependentFieldsChange: (dependentFieldsValues, formState) => {
        if (formState?.formMode === "view") {
          const amount = (
            Array.isArray(dependentFieldsValues?.["RTGSNEFTDETAILS"])
              ? dependentFieldsValues?.["RTGSNEFTDETAILS"]
              : []
          ).reduce((accum, obj) => accum + Number(obj?.AMOUNT?.value ?? 0), 0);
          const formattedAmount = amount?.toFixed(2);
          return formattedAmount ?? "0";
        }
      },
      GridProps: { xs: 6, sm: 4.4, md: 2.4, lg: 1.9, xl: 1.6 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "FINAL_TOTAL",
      label: "TotalAmount",
      placeholder: "",
      isReadOnly: true,
      dependentFields: ["RTGSNEFTDETAILS"],
      setValueOnDependentFieldsChange: (dependentFieldsValues) => {
        const amount = (
          Array.isArray(dependentFieldsValues?.["RTGSNEFTDETAILS"])
            ? dependentFieldsValues?.["RTGSNEFTDETAILS"]
            : []
        ).reduce((accum, obj) => accum + Number(obj?.AMOUNT?.value ?? 0), 0);
        const formattedAmount = amount?.toFixed(2);
        return formattedAmount ?? "0";
      },

      textFieldStyle: commonTextFieldStyle,
      GridProps: { xs: 6, sm: 4.4, md: 2.4, lg: 1.9, xl: 1.6 },
    },
    {
      render: {
        componentType: "arrayField",
      },
      displayCountName: "Beneficiary A/c Details",
      name: "RTGSNEFTDETAILS",
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
      addRowFn: (data) => {
        const dataArray = Array.isArray(data?.RTGSNEFTDETAILS)
          ? data.RTGSNEFTDETAILS
          : [];
        for (let i = 0; i < dataArray.length; i++) {
          const item = dataArray[i];
          if (!item.TO_ACCT_NO?.trim())
            return { reason: "Please Select A/C. No." };
          if (!item.AMOUNT?.trim()) return { reason: "Please Enter Amount" };

          for (let j = 0; j < i; j++) {
            if (item.TO_ACCT_NO === dataArray[j].TO_ACCT_NO) {
              return { reason: `This Account Already Added in Row ${j + 1}` };
            }
          }
        }

        return true;
      },

      _fields: [
        {
          render: {
            componentType: "divider",
            sequence: 20,
          },
          name: "CommissionType",
          label: "Bank Account Details",
          DividerProps: {
            sx: { color: "var(--theme-color1)", fontWeight: "500" },
          },
          GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
        },
        {
          render: {
            componentType: "autocomplete",
          },
          name: "ORD_ACC_NO",
          label: "Bank A/C",
          sequence: 3,
          placeholder: "Select Bank A/C",
          type: "text",
          options: async (dependentValue, formState, _, authState) => {
            const data = await API.getRtgsIfscCodeAcWise({
              A_COMP_CD: authState?.companyID,
              A_BRANCH_CD: authState?.user?.branchCode,
            });

            let filtered: any[] = [];
            if (Array.isArray(data) && formState.formMode === "new") {
              filtered = data.filter(
                (item) =>
                  item.ACCT_TYPE === formState.rtgsNeftAccount.ACCT_TYPE &&
                  item.ACCT_CD === formState.rtgsNeftAccount.ACCT_CD
              );
            }
            filtered = formState.formMode === "new" ? filtered : data;
            return filtered;
          },
          _optionsKey: "getRtgsIfscCodeAcWise",
          optionsGridColDef: {
            label: {
              isVisible: false,
            },
            value: {
              isVisible: false,
            },
          },
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFieldValues
          ) => {
            if (formState?.isSubmitting) return {};

            const updates = {};
            const voucherDetails = formState?.gridData?.[0]?.VOUCHERDETAILS;
            let targetVoucher: any = null;
            if (Array.isArray(voucherDetails)) {
              targetVoucher = voucherDetails.find(
                (v) => v?.AMT_TYPE === "16" || v?.AMT_TYPE === "18"
              );
            }

            if (currentField?.value) {
              updates["FROM_IFSC"] = {
                value: currentField?.optionData?.[0]?.IFSC_CODE || "",
              };
              updates["SPN_ACCT_NO"] = {
                value: currentField?.optionData?.[0]?.ACCT_NO || "",
              };
              updates["ENTRY_TYPE"] = {
                value:
                  formState?.rtgsNeftAccount?.AMT_TYPE === "16"
                    ? "RTGS"
                    : "NEFT",
              };
            }
            return updates;
          },
          disableCaching: true,
          runValidationOnDependentFieldsChange: true,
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
            componentType: "hidden",
          },
          name: "SPN_ACCT_NO",
          label: "A/c Type",
          sequence: 20,
          placeholder: "",
          type: "text",
        },
        {
          render: {
            componentType: "hidden",
          },
          name: "ENTRY_TYPE",
          label: "Entry Type",
          sequence: 20,
          placeholder: "",
          type: "text",
        },
        {
          render: {
            componentType: "hidden",
          },
          name: "ORDER_NM",
          label: "Order Name",
          sequence: 20,
          placeholder: "",
          type: "text",
        },
        {
          render: {
            componentType: "hidden",
          },
          name: "FROM_IFSC",
          label: "A/c Type",
          sequence: 20,
          placeholder: "",
          type: "text",
        },
        {
          render: {
            componentType: "textField",
          },
          name: "ACCT_NM",
          label: "Ord. A/c Name",
          defaultValue: (formState) => formState?.ACCTTYPE?.ACCOUNT_NAME || "",
          sequence: 20,
          placeholder: "",
          type: "text",
          GridProps: {
            xs: 12,
            sm: 12,
            md: 4,
            lg: 3,
            xl: 3,
          },
        },
        {
          render: {
            componentType: "divider",
            sequence: 20,
          },
          name: "BeneficiaryAcDetails",
          label: "Beneficiary A/c Details",
          DividerProps: {
            sx: { color: "var(--theme-color1)", fontWeight: "500" },
          },
          GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
        },
        {
          render: {
            componentType: "autocomplete",
          },
          name: "TO_ACCT_NO",
          label: "A/c No",
          sequence: 3,
          placeholder: "Select A/c No",
          type: "text",
          isReadOnly: false,
          options: async (dependentValue, formState, _, authState) => {
            const data = await API.getScfDispBenEac({
              COMP_CD: authState?.companyID,
              BRANCH_CD: authState?.user?.branchCode,
              ACCT_TYPE: formState?.ACCTTYPE?.ACCT_TYPE,
              ACCT_CD: formState?.ACCTTYPE?.ACCT_CD,
            });
            return data;
          },
          _optionsKey: "getScfDispBenEac",
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFieldValues
          ) => {
            if (formState?.isSubmitting) return {};
            if (currentField?.value) {
              return {
                TO_ACCT_TYPE: {
                  value: currentField?.optionData[0]?.TO_ACCT_TYPE,
                },
                TO_ACCT_NM: { value: currentField?.optionData[0]?.TO_ACCT_NM },
                B_ADD1: { value: currentField?.optionData[0]?.ADD1 },
                TO_CONTACT_NO: {
                  value: currentField?.optionData[0]?.TO_CONTACT_NO,
                },
                TO_ADD1: { value: currentField?.optionData[0]?.TO_ADD1 },
                TO_EMAIL_ID: {
                  value: currentField?.optionData[0]?.TO_EMAIL_ID,
                },
                TO_IFSCCODE: {
                  value: currentField?.optionData[0]?.TO_IFSCCODE,
                },
                ADD1: { value: currentField?.optionData[0]?.ADD1 },
                BANK_NM: { value: currentField?.optionData[0]?.BANK_NM },
                BRANCH_NM: { value: currentField?.optionData[0]?.BRANCH_NM },
                CENTRE_NM: { value: currentField?.optionData[0]?.CENTRE_NM },
                CONTACT_DTL: {
                  value: currentField?.optionData[0]?.CONTACT_DTL,
                },
                DISTRICT_NM: {
                  value: currentField?.optionData[0]?.DISTRICT_NM,
                },
                STATE_NM: { value: currentField?.optionData[0]?.STATE_NM },
              };
            }
          },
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
            componentType: "textField",
          },
          name: "TO_ACCT_TYPE",
          label: "A/c Type",
          sequence: 20,
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: {
            xs: 12,
            sm: 12,
            md: 2,
            lg: 2,
            xl: 2,
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "TO_ACCT_NM",
          label: "A/c Name",
          sequence: 20,
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: {
            xs: 12,
            sm: 12,
            md: 2,
            lg: 2,
            xl: 2,
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "CONTACT_NO",
          label: "Mobile NO",
          sequence: 20,
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: {
            xs: 12,
            sm: 12,
            md: 2,
            lg: 2,
            xl: 2,
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "TO_ADD1",
          label: "Address",
          sequence: 20,
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: {
            xs: 12,
            sm: 12,
            md: 2,
            lg: 2,
            xl: 2,
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "TO_EMAIL_ID",
          label: "Email ID",
          sequence: 20,
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: {
            xs: 12,
            sm: 12,
            md: 2,
            lg: 2,
            xl: 2,
          },
        },
        {
          render: {
            componentType: "amountField",
          },
          name: "AMOUNT",
          label: "Amount",
          sequence: 4,
          placeholder: "Enter Amount",
          type: "text",
          isReadOnly: false,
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
          dependentFields: ["PAYMENT_AMOUNT", "FINAL_TOTAL"],
          postValidationSetCrossFieldValues: async (
            field,
            formState,
            authState,
            dependentFieldValues,
            setFieldValue
          ) => {
            if (!field?.value) return {};
            if (
              Number(dependentFieldValues?.FINAL_TOTAL?.value ?? 0) >
              Number(dependentFieldValues?.PAYMENT_AMOUNT?.value ?? 0)
            ) {
              const btn = await formState.MessageBox({
                messageTitle: "DataValidationFailed",
                message: "TotalAmtLEPaymentAmt",
                icon: "ERROR",
                buttonNames: ["Ok"],
              });

              return {
                AMOUNT: {
                  value: "",
                  ignoreUpdate: false,
                  isFieldFocused: true,
                },
              };
            }
          },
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
            componentType: "textField",
          },
          name: "REMARKS",
          label: "Remarks",
          sequence: 21,
          placeholder: "Enter Remarks",
          type: "text",
          isReadOnly: false,
          GridProps: {
            xs: 12,
            sm: 12,
            md: 6,
            lg: 6,
            xl: 6,
          },
        },

        {
          render: {
            componentType: "divider",
            sequence: 20,
          },
          name: "IFSCBankDetail",
          label: "IFSC Bank Detail",
          DividerProps: {
            sx: { color: "var(--theme-color1)", fontWeight: "500" },
          },
          GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "TO_IFSCCODE",
          label: "IFSC Code",
          sequence: 20,
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: {
            xs: 12,
            sm: 12,
            md: 2,
            lg: 2,
            xl: 2,
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "BANK_NM",
          label: "Bank",
          sequence: 20,
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: {
            xs: 12,
            sm: 12,
            md: 2,
            lg: 2,
            xl: 2,
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "BRANCH_NM",
          label: "Branch",
          sequence: 20,
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: {
            xs: 12,
            sm: 12,
            md: 2,
            lg: 2,
            xl: 2,
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "CONTACT_DTL",
          label: "Contact",
          sequence: 20,
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: {
            xs: 12,
            sm: 12,
            md: 2,
            lg: 2,
            xl: 2,
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "CENTRE_NM",
          label: "Centre",
          sequence: 20,
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: {
            xs: 12,
            sm: 12,
            md: 2,
            lg: 2,
            xl: 2,
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "ADD1",
          label: "Address",
          sequence: 20,
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: {
            xs: 12,
            sm: 12,
            md: 6,
            lg: 6,
            xl: 6,
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "DISTRICT_NM",
          label: "District",
          sequence: 20,
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: {
            xs: 12,
            sm: 12,
            md: 2,
            lg: 2,
            xl: 2,
          },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "STATE_NM",
          label: "State",
          sequence: 20,
          placeholder: "",
          type: "text",
          isReadOnly: true,
          GridProps: {
            xs: 12,
            sm: 12,
            md: 2,
            lg: 2,
            xl: 2,
          },
        },
      ],
    },
  ],
};
