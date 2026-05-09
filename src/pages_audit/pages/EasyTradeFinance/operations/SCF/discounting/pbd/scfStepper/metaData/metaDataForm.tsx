import { currencySymbol } from "@acuteinfo/common-base";
import { ETFGeneralAPI } from "pages_audit/pages/EasyTradeFinance/generalAPI";
import { getIntrestAmount, getMarginAmount } from "../../api";
import * as API from "../../api";
import { isValid } from "date-fns/esm";

// export const ScfRTGSDetailMetadata = {
//   form: {
//     name: "ScfRTGSDtl",
//     label: "",
//     resetFieldOnUnmount: false,
//     validationRun: "onBlur",
//     submitAction: "home",
//     render: {
//       ordering: "auto",
//       renderType: "simple",
//       gridConfig: {
//         item: {
//           xs: 12,
//           sm: 4,
//           md: 4,
//         },
//         container: {
//           direction: "row",
//           spacing: 1,
//         },
//       },
//     },
//     componentProps: {
//       textField: {
//         fullWidth: true,
//       },
//       amountField: {
//         fullWidth: true,
//       },
//     },
//   },
//   fields: [
//     {
//       render: {
//         componentType: "amountField",
//       },
//       name: "FINAL_TOTAL",
//       label: "Total : Amount",
//       placeholder: "",
//       isReadOnly: true,
//       type: "text",
//       // validationRun: "all",
//       dependentFields: ["RTGSNEFTDETAILS", "AMOUNT"],
//       runPostValidationHookAlways: true,
//       GridProps: { xs: 12, sm: 6, md: 2.2, lg: 2, xl: 1.5 },
//       setValueOnDependentFieldsChange: (dependentFields, rest, abc) => {
//         let totalAmount = 0;

//         if (dependentFields && dependentFields.RTGSNEFTDETAILS) {
//           dependentFields.RTGSNEFTDETAILS.forEach((item) => {
//             if (item && item.AMOUNT && item.AMOUNT.value) {
//               totalAmount += parseFloat(item.AMOUNT.value);
//             }
//           });
//         }
//         return totalAmount;
//       },
//     },
//     {
//       render: {
//         componentType: "amountField",
//       },
//       name: "DISB_AMOUNT",
//       label: "Disbursed Amount",
//       type: "text",
//       isReadOnly: true,
//       StartAdornment: (formState) => {
//         const currency = formState?.currency?.value;
//         return currency ? currencySymbol[currency] : null;
//       },
//       FormatProps: {
//         thousandSeparator: true,
//         thousandsGroupStyle: "lakh",
//         allowNegative: false,
//         allowLeadingZeros: false,
//         decimalScale: 2,
//         fixedDecimalScale: true,
//         placeholder: "00.00",
//         isAllowed: (values) => {
//           if (values?.value?.length > 15) {
//             return false;
//           }
//           if (values.floatValue === 0) {
//             return false;
//           }
//           return true;
//         },
//       },
//       setValueOnDependentFieldsChange: (dependentFields, rest, abc) => {
//         let totalAmount = rest?.gridData?.ScfDiscountDtl?.DISB_AMOUNT;
//         return totalAmount;
//       },
//       postValidationSetCrossFieldValues: async (
//         field,
//         formState,
//         auth,
//         dependentFields
//       ) => {
//         const disbursedAmount =
//           formState?.gridData?.ScfDiscountDtl?.DISB_AMOUNT;
//         const currentValue = dependentFields?.FINAL_TOTAL?.value;
//         return {
//           DISB_AMOUNT: {
//             value: disbursedAmount,
//           },
//         };
//       },
//       GridProps: {
//         xs: 3,
//         sm: 3,
//         md: 3,
//         lg: 2,
//         xl: 2,
//       },
//       // isReadOnly: true,
//     },
//     {
//       render: {
//         componentType: "hidden",
//       },
//       name: "TEMP",
//       dependentFields: ["FINAL_TOTAL"],

//       validationRun: "all",
//       postValidationSetCrossFieldValues: async (
//         field,
//         formState,
//         auth,
//         dependentFields
//       ) => {
//         const disbursedAmount =
//           formState?.gridData?.ScfDiscountDtl?.DISB_AMOUNT;
//         const currentValue = dependentFields?.FINAL_TOTAL?.value;
//         if (disbursedAmount && currentValue > disbursedAmount) {
//           let buttonName = await formState?.MessageBox({
//             messageTitle: "Warning",
//             message: `Total Amount ${currentValue} cannot be greater than Disbursed Amount ${disbursedAmount}.`,
//             buttonNames: ["OK"],
//             icon: "ERROR",
//           });
//           if (buttonName === "Ok") {
//             return {};
//           }
//         }
//       },
//     },
//     {
//       render: {
//         componentType: "arrayField",
//       },
//       displayCountName: "Beneficiary A/c Details",
//       name: "RTGSNEFTDETAILS",
//       GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
//       addRowFn: (data) => {
//         const dataArray = Array.isArray(data?.RTGSNEFTDETAILS)
//           ? data.RTGSNEFTDETAILS
//           : [];
//         for (let i = 0; i < dataArray.length; i++) {
//           const item = dataArray[i];
//           if (!item.ACC_NO?.trim()) return { reason: "Please Select A/C. No." };
//           if (!item.AMOUNT?.trim()) return { reason: "Please Enter Amount" };

//           for (let j = 0; j < i; j++) {
//             if (item.ACC_NO === dataArray[j].ACC_NO) {
//               return { reason: `This Account Already Added in Row ${j + 1}` };
//             }
//           }
//         }

//         return true;
//       },

//       _fields: [
//         {
//           render: {
//             componentType: "divider",
//             sequence: 20,
//           },
//           name: "BeneficiaryAcDetails",
//           label: "Beneficiary A/c Details",
//           DividerProps: {
//             sx: { color: "var(--theme-color1)", fontWeight: "500" },
//           },
//           GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
//         },
//         {
//           render: {
//             componentType: "autocomplete",
//           },
//           name: "ACC_NO",
//           label: "A/c No",
//           sequence: 3,
//           placeholder: "Select A/C.No",
//           type: "text",
//           options: async (dependentValue, formState, _, authState) => {
//             const data = await API.getScfDispBenEac({
//               COMP_CD: authState?.companyID,
//               BRANCH_CD: authState?.user?.branchCode,
//               ACCT_TYPE: formState?.ACCTTYPE?.ACCT_TYPE,
//               ACCT_CD: formState?.ACCTTYPE?.ACCT_CD,
//             });
//             return data;
//           },
//           _optionsKey: "getScfDispBenEac",
//           postValidationSetCrossFieldValues: async (
//             currentField,
//             formState,
//             authState,
//             dependentFieldValues
//           ) => {
//             if (formState?.isSubmitting) return {};
//             if (currentField?.value) {
//               return {
//                 TO_ACCT_TYPE: {
//                   value: currentField?.optionData[0]?.TO_ACCT_TYPE,
//                 },
//                 TO_ACCT_NM: { value: currentField?.optionData[0]?.TO_ACCT_NM },
//                 B_ADD1: { value: currentField?.optionData[0]?.ADD1 },
//                 TO_CONTACT_NO: {
//                   value: currentField?.optionData[0]?.TO_CONTACT_NO,
//                 },
//                 TO_ADD1: { value: currentField?.optionData[0]?.TO_ADD1 },
//                 TO_EMAIL_ID: {
//                   value: currentField?.optionData[0]?.TO_EMAIL_ID,
//                 },
//                 TO_IFSCCODE: {
//                   value: currentField?.optionData[0]?.TO_IFSCCODE,
//                 },
//                 ADD1: { value: currentField?.optionData[0]?.ADD1 },
//                 BANK_NM: { value: currentField?.optionData[0]?.BANK_NM },
//                 BRANCH_NM: { value: currentField?.optionData[0]?.BRANCH_NM },
//                 CENTRE_NM: { value: currentField?.optionData[0]?.CENTRE_NM },
//                 CONTACT_DTL: {
//                   value: currentField?.optionData[0]?.CONTACT_DTL,
//                 },
//                 DISTRICT_NM: {
//                   value: currentField?.optionData[0]?.DISTRICT_NM,
//                 },
//                 STATE_NM: { value: currentField?.optionData[0]?.STATE_NM },
//               };
//             }
//           },
//           disableCaching: true,
//           GridProps: {
//             xs: 12,
//             sm: 2,
//             md: 2,
//             lg: 2,
//             xl: 2,
//           },
//           required: true,
//           schemaValidation: {
//             type: "string",
//             rules: [{ name: "required", params: ["This field is required."] }],
//           },
//         },
//         {
//           render: {
//             componentType: "textField",
//           },
//           name: "TO_ACCT_TYPE",
//           label: "A/c Type",
//           sequence: 20,
//           placeholder: "",
//           type: "text",
//           isReadOnly: true,
//           GridProps: {
//             xs: 12,
//             sm: 12,
//             md: 2,
//             lg: 2,
//             xl: 2,
//           },
//         },
//         {
//           render: {
//             componentType: "textField",
//           },
//           name: "TO_ACCT_NM",
//           label: "A/c Name",
//           sequence: 20,
//           placeholder: "",
//           type: "text",
//           isReadOnly: true,
//           GridProps: {
//             xs: 12,
//             sm: 12,
//             md: 2,
//             lg: 2,
//             xl: 2,
//           },
//         },
//         {
//           render: {
//             componentType: "textField",
//           },
//           name: "TO_CONTACT_NO",
//           label: "Mobile NO",
//           sequence: 20,
//           placeholder: "",
//           type: "text",
//           isReadOnly: true,
//           GridProps: {
//             xs: 12,
//             sm: 12,
//             md: 2,
//             lg: 2,
//             xl: 2,
//           },
//         },
//         {
//           render: {
//             componentType: "textField",
//           },
//           name: "TO_ADD1",
//           label: "Address",
//           sequence: 20,
//           placeholder: "",
//           type: "text",
//           isReadOnly: true,
//           GridProps: {
//             xs: 12,
//             sm: 12,
//             md: 2,
//             lg: 2,
//             xl: 2,
//           },
//         },
//         {
//           render: {
//             componentType: "textField",
//           },
//           name: "TO_EMAIL_ID",
//           label: "Email ID",
//           sequence: 20,
//           placeholder: "",
//           type: "text",
//           isReadOnly: true,
//           GridProps: {
//             xs: 12,
//             sm: 12,
//             md: 2,
//             lg: 2,
//             xl: 2,
//           },
//         },
//         {
//           render: {
//             componentType: "amountField",
//           },
//           name: "AMOUNT",
//           label: "Amount",
//           sequence: 4,
//           placeholder: "Enter Amount",
//           type: "text",
//           FormatProps: {
//             thousandSeparator: true,
//             thousandsGroupStyle: "lakh",
//             allowNegative: false,
//             allowLeadingZeros: false,
//             decimalScale: 2,
//             fixedDecimalScale: true,
//             placeholder: "00.00",
//             isAllowed: (values) => {
//               if (values?.value?.length > 15) {
//                 return false;
//               }
//               if (values.floatValue === 0) {
//                 return false;
//               }
//               return true;
//             },
//           },
//           postValidationSetCrossFieldValues: async (
//             field,
//             formState,
//             authState,
//             dependentFieldValues,
//             setFieldValue
//           ) => {
//             if (!field?.value) return {};
//             const disbursedAmount =
//               formState?.gridData?.ScfDiscountDtl?.DISB_AMOUNT;
//             const currentValue = Number(field?.value);

//             if (disbursedAmount && currentValue > disbursedAmount) {
//               let buttonName = await formState?.MessageBox({
//                 messageTitle: "Warning",
//                 message: `${currentValue} cannot be greater than Disbursed Amount ${disbursedAmount}.`,
//                 buttonNames: ["OK"],
//                 icon: "ERROR",
//               });
//               if (buttonName === "OK") {
//                 return {
//                   AMOUNT: {
//                     value: "",
//                     isFieldFocused: true,
//                   },
//                 };
//               }
//             }
//             return {
//               TEMP: {
//                 value: new Date(),
//               },
//             };
//           },
//           GridProps: {
//             xs: 6,
//             md: 2,
//             sm: 4,
//             lg: 2,
//             xl: 2,
//           },
//           required: true,
//           schemaValidation: {
//             type: "string",
//             rules: [{ name: "required", params: ["This field is required."] }],
//           },
//         },
//         {
//           render: {
//             componentType: "textField",
//           },
//           name: "REMARKS",
//           label: "Remarks",
//           sequence: 21,
//           placeholder: "Enter Remarks",
//           type: "text",
//           isReadOnly: true,
//           GridProps: {
//             xs: 12,
//             sm: 12,
//             md: 6,
//             lg: 6,
//             xl: 6,
//           },
//         },

//         {
//           render: {
//             componentType: "divider",
//             sequence: 20,
//           },
//           name: "IFSCBankDetail",
//           label: "IFSC Bank Detail",
//           DividerProps: {
//             sx: { color: "var(--theme-color1)", fontWeight: "500" },
//           },
//           GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
//         },
//         {
//           render: {
//             componentType: "textField",
//           },
//           name: "TO_IFSCCODE",
//           label: "IFSC Code",
//           sequence: 20,
//           placeholder: "",
//           type: "text",
//           isReadOnly: true,
//           GridProps: {
//             xs: 12,
//             sm: 12,
//             md: 2,
//             lg: 2,
//             xl: 2,
//           },
//         },
//         {
//           render: {
//             componentType: "textField",
//           },
//           name: "BANK_NM",
//           label: "Bank",
//           sequence: 20,
//           placeholder: "",
//           type: "text",
//           isReadOnly: true,
//           GridProps: {
//             xs: 12,
//             sm: 12,
//             md: 2,
//             lg: 2,
//             xl: 2,
//           },
//         },
//         {
//           render: {
//             componentType: "textField",
//           },
//           name: "BRANCH_NM",
//           label: "Branch",
//           sequence: 20,
//           placeholder: "",
//           type: "text",
//           isReadOnly: true,
//           GridProps: {
//             xs: 12,
//             sm: 12,
//             md: 2,
//             lg: 2,
//             xl: 2,
//           },
//         },
//         {
//           render: {
//             componentType: "textField",
//           },
//           name: "CONTACT_DTL",
//           label: "Contact",
//           sequence: 20,
//           placeholder: "",
//           type: "text",
//           isReadOnly: true,
//           GridProps: {
//             xs: 12,
//             sm: 12,
//             md: 2,
//             lg: 2,
//             xl: 2,
//           },
//         },
//         {
//           render: {
//             componentType: "textField",
//           },
//           name: "CENTRE_NM",
//           label: "Centre",
//           sequence: 20,
//           placeholder: "",
//           type: "text",
//           isReadOnly: true,
//           GridProps: {
//             xs: 12,
//             sm: 12,
//             md: 2,
//             lg: 2,
//             xl: 2,
//           },
//         },
//         {
//           render: {
//             componentType: "textField",
//           },
//           name: "ADD1",
//           label: "Address",
//           sequence: 20,
//           placeholder: "",
//           type: "text",
//           isReadOnly: true,
//           GridProps: {
//             xs: 12,
//             sm: 12,
//             md: 2,
//             lg: 2,
//             xl: 2,
//           },
//         },
//         {
//           render: {
//             componentType: "textField",
//           },
//           name: "DISTRICT_NM",
//           label: "District",
//           sequence: 20,
//           placeholder: "",
//           type: "text",
//           isReadOnly: true,
//           GridProps: {
//             xs: 12,
//             sm: 12,
//             md: 2,
//             lg: 2,
//             xl: 2,
//           },
//         },
//         {
//           render: {
//             componentType: "textField",
//           },
//           name: "STATE_NM",
//           label: "State",
//           sequence: 20,
//           placeholder: "",
//           type: "text",
//           isReadOnly: true,
//           GridProps: {
//             xs: 12,
//             sm: 12,
//             md: 2,
//             lg: 2,
//             xl: 2,
//           },
//         },
//       ],
//     },
//   ],
// };

export const scfDiscountingDtl = {
  form: {
    name: "scfDiscounting",
    label: "Discounting Details",
    showUserCode: false,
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
          spacing: 2,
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
        componentType: "amountField",
      },
      name: "DISB_AMOUNT",
      label: "Disbursed Amount",
      type: "text",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["This field is required."] }],
      },
      StartAdornment: (formState) => {
        const currency = formState?.currency?.value;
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

      dependentFields: ["MARGIN_RATE", "DAYS", "MARGIN_AMT", "INT_RATE"],
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (!field?.value) return {};

        const pendingAmount = formState?.MARGIN_RATE?.RE_PENDING;
        const currentValue = Number(field?.value);

        if (pendingAmount && currentValue > pendingAmount) {
          let buttonName = await formState?.MessageBox({
            messageTitle: "Warning",
            message: `${currentValue} cannot be greater than Pending Amount ${pendingAmount}.`,
            buttonNames: ["OK"],
            icon: "ERROR",
          });
          if (buttonName === "OK") {
            return {
              DISB_AMOUNT: {
                value: "",
                isFieldFocused: true,
              },
            };
          }
        }

        try {
          const apiResp = await getMarginAmount({
            A_FINAL_AMT: String(currentValue),
            A_MARGIN_PER: dependentFieldValues?.MARGIN_RATE?.value || 0,
          });

          const apiResp1 = await getIntrestAmount({
            A_FINAL_AMT: String(currentValue),
            A_MARGIN_AMT: dependentFieldValues?.MARGIN_AMT?.value || 0,
            A_INT_RATE: dependentFieldValues?.INT_RATE?.value || 0,
            A_DAYS: dependentFieldValues?.DAYS?.value || 0,
          });
          formState.setDiscountAmt(currentValue);
          return {
            MARGIN_AMT: {
              value: apiResp?.[0]?.MESSAGE ?? "",
            },
            INTEREST_AMT: {
              value: apiResp1?.[0]?.MESSAGE ?? "",
            },
            TEMP: {
              value: new Date(),
            },
          };
        } catch (err) {
          console.error("Margin API error:", err);
        }
      },
      GridProps: {
        xs: 3,
        sm: 3,
        md: 3,
        lg: 2,
        xl: 2,
      },
      // isReadOnly: true,
    },

    {
      render: {
        componentType: "autocomplete",
      },
      name: "INT_TYPE",
      label: "Interest Type",
      placeholder: "Select Int Type",
      type: "text",
      GridProps: {
        xs: 6,
        sm: 2,
        md: 2,
        lg: 2,
        xl: 2,
      },
      // isReadOnly: true,
      options: () => ETFGeneralAPI.GetFPMiscValue({ CATEG_CD: "CF_INT_TYPE" }),
      // disableCaching: true,
      _optionsKey: "cfIntType",
    },

    {
      render: {
        componentType: "hidden",
      },
      name: "TEMP",
      dependentFields: ["DAYS", "DUE_DATE"],

      validationRun: "all",
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        authState,
        dependentFieldValues
      ) => {
        const worklogDate = new Date(formState?.MARGIN_RATE?.LODGE_DATE);
        const dueDate = new Date(dependentFieldValues?.DUE_DATE?.value);
        const diffTime = dueDate.getTime() - worklogDate.getTime();
        let diffDays: any = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (!field?.value) return {};

        return {
          DAYS: {
            value: String(diffDays),
          },
        };
      },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "DAYS",
      label: "Days",
      type: "text",
      GridProps: {
        xs: 3,
        sm: 3,
        md: 3,
        lg: 2,
        xl: 2,
      },
      dependentFields: [
        "DISB_AMOUNT",
        "MARGIN_AMT",
        "INT_RATE",
        "DAYS",
        "MARGIN_RATE",
        "DUE_DATE",
      ],
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        authState,
        dependentFieldValues
      ) => {
        const disbursedAmt = dependentFieldValues?.DISB_AMOUNT?.value || 0;
        const marginRate = Number(field?.value || 0);

        if (!disbursedAmt || !marginRate) return {};

        try {
          const apiResp1 = await getIntrestAmount({
            A_FINAL_AMT: String(disbursedAmt),
            A_MARGIN_AMT: dependentFieldValues?.MARGIN_AMT?.value || 0,
            A_INT_RATE: dependentFieldValues?.INT_RATE?.value || 0,
            A_DAYS: field?.value || 0,
          });

          return {
            INTEREST_AMT: {
              value: apiResp1?.[0]?.MESSAGE ?? "",
            },
          };
        } catch (err) {
          console.error("Error in MarginRate recalculation:", err);
        }
      },
      isReadOnly: true,
    },
    {
      render: {
        componentType: "checkbox",
      },
      name: "ADV_INT",
      label: "Advance",
      defaultValue: false,
      dependentFields: [
        "ADV_INTREST_AMT , ADV_PF_AMOUNT , ADV_CHARGES , ADV_CERSAI_CHRG , ADV_SECURITY_DEPOSIT , ADV_ANNUAL_CHARGES , ADV_DOC_CHARGES , ADV_VISIT_CHARGE ",
      ],
      validationRun: "onChange",
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (!Boolean(currentField?.value) || currentField?.value === "N") {
          return {
            ADV_INTREST_AMT: { value: "" },
            ADV_PF_AMOUNT: { value: "" },
            ADV_CHARGES: { value: "" },
            ADV_CERSAI_CHRG: { value: "" },
            ADV_SECURITY_DEPOSIT: { value: "" },
            ADV_ANNUAL_CHARGES: { value: "" },
            ADV_DOC_CHARGES: { value: "" },
            ADV_VISIT_CHARGE: { value: "" },
          };
        }
      },
      GridProps: { xs: 6, sm: 2, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "DUE_DATE",
      label: "Bill Due Date",
      type: "text",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["This field is required."] }],
      },
      dependentFields: ["DAYS"],
      validationRun: "onChange",
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        authState,
        dependentFieldValues
      ) => {
        return {
          TEMP: {
            value: new Date(),
          },
        };
      },
      validate: (value, ...rest) => {
        if (Boolean(value?.value) && !isValid(value?.value)) {
          return "Mustbeavaliddate";
        }
        if (
          new Date(value?.value) <= new Date(rest?.[1]?.authState?.workingDate)
        ) {
          return "Bill Due Date Should be greather then Value Date";
        }
        return "";
      },

      GridProps: {
        xs: 3,
        sm: 3,
        md: 3,
        lg: 2,
        xl: 2,
      },
      // isReadOnly: true,
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "TRAN_DT",
      label: "Tran Date",
      type: "text",
    },

    {
      render: {
        componentType: "hidden",
      },
      name: "AD_BILLNO",
      label: "Ad Bill No",
      type: "text",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "FUNCTION_TYPE",
      label: "Function Type",
      type: "text",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "PUR_BRANCH_CD",
      label: "Pur Branch Cd",
      type: "text",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "PUR_ACCT_TYPE",
      label: "Pur Acct Type",
      type: "text",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "PUR_ACCT_CD",
      label: "Pur Acct CD",
      type: "text",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "CUSTOMER_ID",
      label: "Customer ID",
      type: "text",
    },

    {
      render: {
        componentType: "hidden",
      },
      name: "TRAN_CD",
      label: "Tran Cd",
      type: "text",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["This field is required."] }],
      },
    },

    {
      render: {
        componentType: "rateOfInt",
      },
      name: "INT_RATE",
      label: "Interest[%]",
      type: "text",
      FormatProps: {
        placeholder: "0.00",
        allowNegative: false,
        allowLeadingZeros: false,
      },
      GridProps: {
        xs: 3,
        sm: 3,
        md: 3,
        lg: 2,
        xl: 2,
      },
      isReadOnly: true,
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "INTEREST_AMT",
      label: "Interest Amount",
      sequence: 10,
      type: "text",
      isReadOnly: true,
      StartAdornment: (formState) => {
        const currency = formState?.currency?.value;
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
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "ADV_INTREST_AMT",
      label: "Adv.Interest. Amt",
      sequence: 10,
      type: "text",
      dependentFields: ["ADV_INT"],
      isReadOnly: (data, dependentField) => {
        if (
          !Boolean(dependentField?.ADV_INT?.value) ||
          dependentField?.ADV_INT?.value === "Y"
        ) {
          return true;
        } else {
          return false;
        }
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "rateOfInt",
      },
      name: "MARGIN_RATE",
      label: "Margin[%]",
      type: "text",
      FormatProps: {
        placeholder: "0.00",
        allowNegative: false,
        allowLeadingZeros: false,
      },
      dependentFields: ["DISB_AMOUNT", "MARGIN_AMT", "INT_RATE", "DAYS"],
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        authState,
        dependentFieldValues
      ) => {
        const disbursedAmt = dependentFieldValues?.DISB_AMOUNT?.value || 0;
        const marginRate = Number(field?.value || 0);

        if (!disbursedAmt) return {};

        try {
          const apiResp = await getMarginAmount({
            A_FINAL_AMT: String(disbursedAmt),
            A_MARGIN_PER: field?.value,
          });

          const apiResp1 = await getIntrestAmount({
            A_FINAL_AMT: String(disbursedAmt),
            A_MARGIN_AMT: apiResp?.[0]?.MESSAGE || 0,
            A_INT_RATE: dependentFieldValues?.INT_RATE?.value || 0,
            A_DAYS: dependentFieldValues?.DAYS?.value || 0,
          });

          return {
            MARGIN_AMT: {
              value: apiResp?.[0]?.MESSAGE ?? "",
            },
            INTEREST_AMT: {
              value: apiResp1?.[0]?.MESSAGE ?? "",
            },
          };
        } catch (err) {
          console.error("Error in MarginRate recalculation:", err);
        }
      },

      GridProps: {
        xs: 3,
        sm: 3,
        md: 3,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "MARGIN_AMT",
      label: "Margin Amount",
      sequence: 10,
      type: "text",
      isReadOnly: true,
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },

    {
      render: {
        componentType: "rateOfInt",
      },
      name: "PF_RATE",
      label: "PF. Rate",
      type: "text",
      FormatProps: {
        placeholder: "0.00",
        allowNegative: false,
        allowLeadingZeros: false,
      },
      GridProps: {
        xs: 6,
        sm: 3,
        lg: 2,
        xl: 2,
      },
      // isReadOnly: true,
    },

    {
      render: {
        componentType: "amountField",
      },
      name: "PF_AMT",
      label: "PF. Amount",
      sequence: 10,
      type: "text",
      // isReadOnly: true,
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "ADV_PF_AMOUNT",
      label: "Adv.PF.Amount",
      sequence: 10,
      type: "text",
      dependentFields: ["ADV_INT"],
      isReadOnly: (data, dependentField) => {
        if (
          !Boolean(dependentField?.ADV_INT?.value) ||
          dependentField?.ADV_INT?.value === "Y"
        ) {
          return true;
        } else {
          return false;
        }
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "CHARGES",
      label: "Charges",
      sequence: 10,
      type: "text",
      // isReadOnly: true,
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "ADV_CHARGES",
      label: "Adv.Charges",
      sequence: 10,
      type: "text",
      dependentFields: ["ADV_INT"],
      isReadOnly: (data, dependentField) => {
        if (
          !Boolean(dependentField?.ADV_INT?.value) ||
          dependentField?.ADV_INT?.value === "Y"
        ) {
          return true;
        } else {
          return false;
        }
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "CERSAI_CHRG",
      label: "Cersai CHRG.",
      sequence: 10,
      type: "text",
      // isReadOnly: true,
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "ADV_CERSAI_CHRG",
      label: "Adv. Cersai CHRG.",
      sequence: 10,
      type: "text",
      dependentFields: ["ADV_INT"],
      isReadOnly: (data, dependentField) => {
        if (
          !Boolean(dependentField?.ADV_INT?.value) ||
          dependentField?.ADV_INT?.value === "Y"
        ) {
          return true;
        } else {
          return false;
        }
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "SECURITY_DEPOSIT",
      label: "Security Deposit",
      sequence: 10,
      type: "text",
      // isReadOnly: true,
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "ADV_SECURITY_DEPOSIT",
      label: "Adv.Security Deposit",
      sequence: 10,
      type: "text",
      dependentFields: ["ADV_INT"],
      isReadOnly: (data, dependentField) => {
        if (
          !Boolean(dependentField?.ADV_INT?.value) ||
          dependentField?.ADV_INT?.value === "Y"
        ) {
          return true;
        } else {
          return false;
        }
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "ANNUAL_CHARGES",
      label: "Annual Charges",
      sequence: 10,
      type: "text",
      // isReadOnly: true,
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "ADV_ANNUAL_CHARGES",
      label: "Adv. Annual Charges",
      sequence: 10,
      type: "text",
      dependentFields: ["ADV_INT"],
      isReadOnly: (data, dependentField) => {
        if (
          !Boolean(dependentField?.ADV_INT?.value) ||
          dependentField?.ADV_INT?.value === "Y"
        ) {
          return true;
        } else {
          return false;
        }
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },

    {
      render: {
        componentType: "amountField",
      },
      name: "DOC_CHARGES",
      label: "Doc. Charges",
      sequence: 10,
      type: "text",
      // isReadOnly: true,
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "ADV_DOC_CHARGES",
      label: "Adv. Doc. Charges",
      sequence: 10,
      type: "text",
      dependentFields: ["ADV_INT"],
      isReadOnly: (data, dependentField) => {
        if (
          !Boolean(dependentField?.ADV_INT?.value) ||
          dependentField?.ADV_INT?.value === "Y"
        ) {
          return true;
        } else {
          return false;
        }
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "VISIT_CHARGE",
      label: "Visit Charges",
      sequence: 10,
      type: "text",
      // isReadOnly: true,
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "ADV_VISIT_CHARGE",
      label: "Adv. Visit Charges",
      sequence: 10,
      type: "text",
      dependentFields: ["ADV_INT"],
      isReadOnly: (data, dependentField) => {
        if (
          !Boolean(dependentField?.ADV_INT?.value) ||
          dependentField?.ADV_INT?.value === "Y"
        ) {
          return true;
        } else {
          return false;
        }
      },
      FormatProps: {
        thousandSeparator: true,
        thousandsGroupStyle: "lakh",
        allowNegative: false,
        allowLeadingZeros: false,
        decimalScale: 2,
        fixedDecimalScale: true,
        placeholder: "00.00",
      },
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "REMARKS",
      label: "Remarks",
      type: "text",
      GridProps: {
        xs: 6,
        sm: 6,
        md: 6,
        lg: 6,
        xl: 6,
      },
    },
  ],
};
