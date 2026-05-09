import { format, isValid } from "date-fns";
import { getFDdetailBRD, getLimitExpDate, getSecurityListData } from "../api";

export const securityDetailMetaData = {
  form: {
    name: "security-detail-form",
    label: "SecurityDetail",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    hideHeader: true,
    render: {
      ordering: "auto",
      // ordering: "sequence",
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
          height: "35vh",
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
      name: "SECURITY_CD",
      label: "SecurityType",
      isReadOnly: true,
      fullWidth: true,
      options: (_, formState, __, authState) => {
        if (formState?.reqData?.PARENT_TYPE && formState?.reqData?.BRANCH_CD) {
          let apiReq = {
            COMP_CD: authState?.companyID,
            BRANCH_CD: formState?.reqData?.BRANCH_CD,
            A_PARENT_TYPE: formState?.reqData?.PARENT_TYPE,
          };
          return getSecurityListData(apiReq);
        }
        return [];
      },
      _optionsKey: (dependentValue, formState, ___, authState) => {
        return [
          "getSecurityListData",
          authState?.companyID,
          formState?.reqData?.PARENT_TYPE,
        ];
      },
      GridProps: {
        xs: 12,
        md: 3.5,
        sm: 3.5,
        lg: 3.5,
        xl: 3.5,
      },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "FD_ACCT_CD",
      label: "CertificateNumber",
      isFieldFocused: true,
      placeholder: "EnterCertiNo",
      inputProps: {
        maxLength: 20,
      },
      preventSpecialChars: () => sessionStorage.getItem("specialChar") || "",
      dependentFields: ["SECURITY_CD", "TRAN_DT"],
      required: true,
      validate: (columnValue, allField, flag) => {
        if (!columnValue.value) {
          return "PleaseEnterCertificateNo";
        }
        return "";
      },
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        authState,
        dependentValue
      ) => {
        if (field?.value) {
          if (
            field?.value &&
            formState?.reqData?.SECURITY_TYPE &&
            dependentValue?.SECURITY_CD?.value &&
            formState?.reqData?.PANEL_FLAG
          ) {
            let ApiReq = {
              FD_COMP_CD: "",
              FD_BRANCH_CD: "",
              FD_ACCT_TYPE: "",
              FD_ACCT_CD: field?.value,
              SECURITY_TYPE: formState?.reqData?.SECURITY_TYPE,
              SECURITY_CD: dependentValue?.SECURITY_CD?.value,
              SCREEN_REF: formState?.docCD,
              PANEL_FLAG: formState?.reqData?.PANEL_FLAG,
            };

            let postData = await getFDdetailBRD(ApiReq);

            let responseData: any = [];
            // const messagebox = async (msgTitle, msg, buttonNames, icon) => {
            //   let buttonName = await formState.MessageBox({
            //     messageTitle: msgTitle,
            //     message: msg,
            //     buttonNames: buttonNames,
            //     icon: icon,
            //   });
            //   return buttonName;
            // };
            if (postData?.length) {
              for (let i = 0; i < postData?.length; i++) {
                if (postData[i]?.O_STATUS === "0") {
                  responseData.push(postData[i]);
                }

                // else {
                //   let msgTitle;
                //   if (postData[i]?.O_MSG_TITLE) {
                //     msgTitle = postData[i]?.O_MSG_TITLE;
                //   } else if (postData[i]?.O_STATUS === "999") {
                //     msgTitle = "ValidationFailed";
                //   } else if (postData[i]?.O_STATUS === "99") {
                //     msgTitle = "confirmation";
                //   } else {
                //     msgTitle = "ALert";
                //   }

                //   let icon;
                //   if (postData[i]?.O_STATUS === "999") {
                //     icon = "ERROR";
                //   } else if (postData[i]?.O_STATUS === "99") {
                //     icon = "CONFIRM";
                //   } else {
                //     icon = "WARNING";
                //   }

                //   let btnName = await messagebox(
                //     msgTitle,
                //     postData[i]?.O_MESSAGE,
                //     postData[i]?.O_STATUS === "99" ? ["Yes", "No"] : ["Ok"],
                //     icon
                //   );
                //   if (btnName === "No" || postData[i]?.O_STATUS === "999") {
                //     return {
                //       FD_ACCT_CD: { value: "", isFieldFocused: true },
                //       FD_NO: { value: "" },
                //       COLLATERAL_NAME: { value: "" },
                //       SECURITY_VALUE: { value: "" },
                //       EXPIRY_DT: { value: "" },
                //       TRAN_DT: { value: "" },
                //       INT_RATE: { value: "" },
                //       INT_AMT: { value: "" },
                //       PENAL_RATE: { value: "" },
                //     };
                //   }
                // }
              }
            }
            if (responseData?.length) {
              return {
                FD_ACCT_CD: {
                  value: field?.value,
                  ignoreUpdate: true,
                },

                EXPIRY_DT: {
                  value:
                    responseData?.[0]?.EXPIRY_DT ??
                    formState?.reqData?.EXPIRY_DT,
                },
                TRAN_DT: {
                  value:
                    responseData?.[0]?.TRAN_DT ?? formState?.reqData?.TRAN_DT,
                },
                COLLATERAL_NAME: {
                  value: responseData?.[0]?.ACCT_NM,
                },
              };
            }
          }
        } else if (!field?.value) {
          return {
            COLLATERAL_NAME: { value: "" },
            EXPIRY_DT: { value: formState?.reqData?.EXPIRY_DT },
            TRAN_DT: { value: formState?.reqData?.TRAN_DT },
          };
        }
      },
      fullWidth: true,
      GridProps: {
        xs: 12,
        md: 3,
        sm: 3,
        lg: 3,
        xl: 3,
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "COLLATERAL_NAME",
      label: "CollateralName",
      required: true,
      preventSpecialChars: () => sessionStorage.getItem("specialChar") || "",
      fullWidth: true,
      placeholder: "EnterCollateralName",
      validate: (columnValue) => {
        if (!columnValue.value) {
          return "PleaseEnterCollateralName";
        }
        return "";
      },
      GridProps: {
        xs: 12,
        md: 3.5,
        sm: 3.5,
        lg: 3.5,
        xl: 3.5,
      },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "LIEN_YEN_NO",
      label: "LienYesNo",
      required: true,
      defaultValue: "Y",
      validate: (columnValue, allField, flag) => {
        if (!columnValue.value) {
          return "PleaseSelectValue";
        }
        return "";
      },
      options: [
        { label: "Yes", value: "Y" },
        { label: "No", value: "N" },
      ],
      fullWidth: true,
      GridProps: {
        xs: 12,
        md: 2,
        sm: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "ISSUE_DATE",
      fullWidth: true,
      required: true,
      placeholder: "DD/MM/YYYY",
      validate: (columnValue) => {
        if (!columnValue.value) {
          return "PleaseEnterIssueDate";
        } else if (
          Boolean(columnValue?.value) &&
          !isValid(columnValue?.value)
        ) {
          return "Mustbeavaliddate";
        }
        return "";
      },
      postValidationSetCrossFieldValues: (field) => {
        return {
          PERIOD_CD: { value: "" },
          PERIOD_NO: { value: "" },
          EXPIRY_DT: { value: "" },
        };
      },
      label: "IssueDate",
      GridProps: {
        xs: 12,
        md: 2,
        sm: 2,
        lg: 2,
        xl: 2,
      },
    },

    {
      render: {
        componentType: "autocomplete",
      },
      name: "PERIOD_CD",
      label: "Period",
      required: true,
      defaultOptionLabel: "SelectPeriod",
      validate: (columnValue, allField, flag) => {
        if (!columnValue.value) {
          return "PleaseSelectPeriod";
        }
        return "";
      },
      options: [
        { label: "DAY(S)", value: "D" },
        { label: "MONTH(S)", value: "M" },
        { label: "YEAR(S)", value: "Y" },
      ],
      fullWidth: true,
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: (field) => {
        return {
          EXPIRY_DT: { value: "" },
          PERIOD_NO: { value: "" },
        };
      },
      GridProps: {
        xs: 12,
        md: 2,
        sm: 2,
        lg: 2,
        xl: 2,
      },
    },

    {
      render: {
        componentType: "numberFormat",
      },
      name: "PERIOD_NO",
      label: "PeriodNumber",
      fullWidth: true,
      dependentFields: ["PERIOD_CD", "ISSUE_DATE"],
      placeholder: "EnterPeriodNo",
      required: true,
      FormatProps: {
        allowNegative: false,
        decimalScale: 0,
        isAllowed: (values) => {
          if (values?.value?.length > 5 || values.floatValue === 0) {
            return false;
          }
          return true;
        },
      },
      validate: (columnValue, allField, flag) => {
        if (!columnValue.value) {
          return "PleaseEnterPeriodNo";
        }
        return "";
      },
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: (
        field,
        formState,
        auth,
        dependentValue
      ) => {
        let date1 = new Date(dependentValue?.ISSUE_DATE?.value);
        let flag = dependentValue?.PERIOD_CD?.value;
        let value = Number(field?.value);

        if (value && date1 && flag) {
          // Function to calculate the new date
          function calculateNewDate(date, flag, value) {
            let newDate = new Date(date);

            switch (flag) {
              case "D":
                newDate.setDate(date.getDate() + value);
                break;
              case "M":
                newDate.setMonth(date.getMonth() + value);
                break;
              case "Y":
                newDate.setFullYear(date.getFullYear() + value);
                break;
              default:
                throw new Error("Invalid flag");
            }
            return newDate;
          }

          let date2 = calculateNewDate(date1, flag, value);

          return {
            EXPIRY_DT: { value: date2 },
          };
        } else if (!field?.value) {
          return {
            EXPIRY_DT: { value: "" },
          };
        }
      },
      GridProps: {
        xs: 12,
        md: 2,
        sm: 2,
        lg: 2,
        xl: 2,
      },
    },

    {
      render: {
        componentType: "datePicker",
      },
      name: "EXPIRY_DT",
      label: "ExpiryDate",
      fullWidth: true,
      dependentFields: ["EXP_DT_DISABLE"],
      isReadOnly: true,
      validate: (value) => {
        if (Boolean(value?.value) && !isValid(value?.value)) {
          return "Mustbeavaliddate";
        }
        return "";
      },

      GridProps: {
        xs: 12,
        md: 2,
        sm: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "COLLATERAL_AMT",
      label: "CollateralAmount",
      required: true,
      fullWidth: true,
      validate: (columnValue) => {
        if (!columnValue.value) {
          return "PleaseEnterCollateralAmt";
        }
        return "";
      },
      GridProps: {
        xs: 12,
        md: 2,
        sm: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "MATURED_AMT",
      label: "MaturityAmount",
      fullWidth: true,
      GridProps: {
        xs: 12,
        md: 2,
        sm: 2,
        lg: 2,
        xl: 2,
      },
    },

    {
      render: {
        componentType: "rateOfInt",
      },
      name: "COLLATERAL_RATE",
      label: "CollateralRate",
      validate: (columnValue) => {
        if (!columnValue.value) {
          return "PleaseEnterCollateralRate";
        }
        return "";
      },
      FormatProps: { placeholder: "0.00%" },
      fullWidth: true,
      required: true,
      GridProps: {
        xs: 12,
        md: 2,
        sm: 2,
        lg: 2,
        xl: 2,
      },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "ISSUE_COMPANY",
      label: "IssuedBy",
      fullWidth: true,
      preventSpecialChars: () => sessionStorage.getItem("specialChar") || "",
      placeholder: "EnterIssueBy",
      GridProps: {
        xs: 12,
        md: 2,
        sm: 2,
        lg: 2,
        xl: 2,
      },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "REGISTRATION_NO",
      label: "RegistrationNumber",
      placeholder: "EnterRegistrationNumber",
      preventSpecialChars: () => sessionStorage.getItem("specialChar") || "",
      fullWidth: true,
      GridProps: {
        xs: 12,
        md: 2,
        sm: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "Remark",
      },
      name: "COLLATERAL_REMARKS",
      fullWidth: true,
      preventSpecialChars: () => sessionStorage.getItem("specialChar") || "",
      placeholder: "EnterRemarks",
      label: "CollateralRemarks",
      GridProps: {
        xs: 12,
        md: 6,
        sm: 6,
        lg: 6,
        xl: 6,
      },
    },

    {
      render: {
        componentType: "hidden",
      },
      name: "TRAN_DT",
    },

    {
      render: {
        componentType: "hidden",
      },
      name: "EXP_DT_DISABLE",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "SECURITY_VALUE",
      dependentFields: ["COLLATERAL_AMT"],
      setValueOnDependentFieldsChange: (dependentFields) =>
        dependentFields?.COLLATERAL_AMT?.value,
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "INT_RATE",
      dependentFields: ["COLLATERAL_RATE"],
      setValueOnDependentFieldsChange: (dependentFields) =>
        dependentFields?.COLLATERAL_RATE?.value,
    },
  ],
};
