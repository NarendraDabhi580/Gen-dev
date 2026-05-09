import { shouldExcludeFnType, utilFunction } from "@acuteinfo/common-base";
import {
  getPadAccountNumber,
  validateHOBranch,
} from "components/utilFunction/function";
import { ETFGeneralAPI } from "pages_audit/pages/EasyTradeFinance/generalAPI";
import { GeneralAPI } from "registry/fns/functions";

export const tradeParaMetaData = {
  form: {
    name: "SCFBillUploadParaMetaData",
    label: "",
    showUserCode: true,
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    // allowColumnHiding: true,
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 4,
          sm: 4,
          md: 4,
          lg: 6,
          xl: 5,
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
      formbutton: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: {
        componentType: "autocomplete",
      },
      name: "FUNCTION_TYPE",
      label: "Function",
      placeholder: "Select Function",
      type: "text",
      isFieldFocused: true,
      required: true,
      GridProps: {
        xs: 6,
        sm: 4,
        md: 2.5,
        lg: 2,
        xl: 2.5,
      },
      options: async (data) => {
        const apiOptions = await ETFGeneralAPI.getTFFunctionType({
          CATEG_CD: "CHNF",
        });

        const filteredData = apiOptions.filter(
          (item) => item.value === "BLU" || item.value === "V"
        );
        return filteredData;
      },
      _optionsKey: "functionId",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["This field is required."] }],
      },
    },
    {
      render: {
        componentType: "_accountNumber",
      },
      branchCodeMetadata: {
        required: true,
        name: "BRANCH_CD",
        dependentFields: ["FUNCTION_TYPE"],
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["This field is required."] }],
        },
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
                isFieldFocused: true,
                ignoreUpdate: false,
              },
            };
          }
          if (field.value) {
            return {
              ACCT_TYPE: { value: "" },
              ACCT_CD: { value: "" },
              CUSTOMER_ID: { value: "" },
              ACCT_NAME: { value: "" },
              TRAN_BAL: { value: "" },
            };
          } else if (!field.value) {
            return {
              ACCT_TYPE: { value: "" },
              ACCT_CD: { value: "" },
              CUSTOMER_ID: { value: "" },
              ACCT_NAME: { value: "" },
              TRAN_BAL: { value: "" },
            };
          }
        },
        GridProps: { xs: 4, sm: 4, md: 4, lg: 1.5, xl: 1.5 },
        runPostValidationHookAlways: true,
        isReadOnly: (_, dependentFields, formState) => {
          return Boolean(dependentFields?.FUNCTION_TYPE?.value === "V");
        },
      },
      accountTypeMetadata: {
        dependentFields: ["BRANCH_CD", "FUNCTION_TYPE"],
        validationRun: "all",
        name: "ACCT_TYPE",
        required: true,
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["This field is required."] }],
        },

        isFieldFocused: false,
        postValidationSetCrossFieldValues: (
          field,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          return {
            ACCT_CD: { value: "" },
            CUSTOMER_ID: { value: "" },
            ACCT_NAME: { value: "" },
            TRAN_BAL: { value: "" },
          };
        },
        options: async (dependentValue, formState, _, authState) => {
          const filertype = await ETFGeneralAPI.getACCTYPEFFILTER({
            A_COMP_CD: authState?.companyID,
            A_BRANCH_CD: authState?.user?.baseBranchCode,
            A_DOC_SUB_TYPE: "CHNF",
            A_FUNCTION: "BLU",
          });
          const acctType = await GeneralAPI.get_Account_Type({
            COMP_CD: authState?.companyID,
            BRANCH_CD: dependentValue?.BRANCH_CD?.value,
            USER_NAME: authState?.user?.id,
            DOC_CD: formState?.docCD,
          });
          let result = acctType.filter((a2) =>
            filertype.some((a1) => a1.ACCT_TYPE === a2.value)
          );
          return result;
        },

        runPostValidationHookAlways: true,
        GridProps: { xs: 12, sm: 4, md: 4, lg: 1.5, xl: 1.5 },
        isReadOnly: (_, dependentFields, formState) => {
          return Boolean(dependentFields?.FUNCTION_TYPE?.value === "V");
        },
      },
      accountCodeMetadata: {
        render: {
          componentType: "textField",
        },
        name: "ACCT_CD",
        required: (_, dependentFields, formState) => {
          return Boolean(dependentFields?.FUNCTION_TYPE?.value === "V");
        },
        // validationRun: "all",
        schemaValidation: {
          type: "string",
          rules: [
            { name: "required", params: ["This field is required."] },
            { name: "max", params: [20, "AcctNoValidationMsg"] },
          ],
        },
        validate: (columnValue) => {
          let regex = /^[^!&]*$/;
          if (!regex.test(columnValue.value)) {
            return "Special Characters (!, &) not Allowed";
          }
          return "";
        },
        dependentFields: ["BRANCH_CD", "ACCT_TYPE", "FUNCTION_TYPE"],
        isReadOnly: (_, dependentFields, formState) => {
          return Boolean(dependentFields?.FUNCTION_TYPE?.value === "V");
        },
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          authState,
          dependentValue
        ) => {
          if (formState?.isSubmitting) return {};

          const ACCT_TYPE = dependentValue?.ACCT_TYPE?.value;
          const BRANCH_CD = dependentValue?.BRANCH_CD?.value;

          let btn99, returnVal;
          if (
            field?.value &&
            dependentValue?.BRANCH_CD?.value &&
            dependentValue?.ACCT_TYPE?.value
          ) {
            let apiRequest = {
              ACCT_CD: getPadAccountNumber(
                field?.value,
                dependentValue?.ACCT_TYPE?.optionData?.[0]
              ),
              ACCT_TYPE: dependentValue?.ACCT_TYPE?.value,
              BRANCH_CD: dependentValue?.BRANCH_CD?.value,
              SCREEN_REF: formState.docCD,
            };

            let postData = await GeneralAPI.getAccNoValidation(apiRequest);
            // returnVal = postData;
            let apiRespMSGdata = postData?.MSG;
            const messagebox = async (msgTitle, msg, buttonNames, status) => {
              let buttonName = await formState.MessageBox({
                messageTitle: msgTitle,
                message: msg,
                buttonNames: buttonNames,
                icon:
                  status === "9"
                    ? "WARNING"
                    : status === "99"
                    ? "CONFIRM"
                    : status === "999"
                    ? "ERROR"
                    : status === "0" && "SUCCESS",
              });
              return { buttonName, status };
            };
            if (apiRespMSGdata?.length) {
              for (let i = 0; i < apiRespMSGdata?.length; i++) {
                if (apiRespMSGdata[i]?.O_STATUS !== "0") {
                  //formState?.setDisplayGridData(false);
                  let btnName = await messagebox(
                    apiRespMSGdata[i]?.O_STATUS === "999"
                      ? "ValidationFailed"
                      : apiRespMSGdata[i]?.O_STATUS === "999"
                      ? "Confirmation"
                      : "Alert",
                    apiRespMSGdata[i]?.O_MESSAGE,
                    apiRespMSGdata[i]?.O_STATUS === "99"
                      ? ["Yes", "No"]
                      : ["Ok"],
                    apiRespMSGdata[i]?.O_STATUS
                  );
                  if (
                    btnName?.status === "999" ||
                    btnName?.buttonName === "No"
                  ) {
                    return {
                      ACCT_CD: {
                        value: "",
                        isFieldFocused: true,
                        ignoreUpdate: false,
                      },
                      CUSTOMER_ID: { value: "" },
                    };
                  }
                } else if (apiRespMSGdata[i]?.O_STATUS === "0") {
                  returnVal = postData;
                } else {
                  formState.setDataOnFieldChange("BUTTON_CLICK_ACCTCD", {
                    ACCT_TYPE: ACCT_TYPE,
                    BRANCH_CD: BRANCH_CD,
                    ACCT_CD: field?.value,
                    PADDINGNUMBER:
                      dependentValue?.ACCT_TYPE?.optionData?.[0] ?? "",
                  });
                  return {
                    CUSTOMER_ID: { value: "" },
                    ACCT_NAME: { value: "" },
                    TRAN_BAL: { value: "" },
                  };
                }
              }
            }
            return {
              ACCT_CD:
                returnVal !== ""
                  ? {
                      value: utilFunction.getPadAccountNumber(
                        field?.value,
                        dependentValue?.ACCT_TYPE?.optionData
                      ),
                      isFieldFocused: false,
                      ignoreUpdate: true,
                    }
                  : {
                      value: "",
                      isFieldFocused: true,
                      ignoreUpdate: true,
                    },
              ACCT_NAME: {
                value: returnVal?.ACCT_NM ?? "",
              },
              CUSTOMER_ID: {
                value: returnVal?.CUSTOMER_ID ?? "",
              },
              TRAN_BAL: {
                value: returnVal?.WIDTH_BAL ?? "",
              },
              REMITTANCE_CCY: {
                value:
                  dependentValue?.ACCT_TYPE?.optionData?.[0]?.CURRENCY_CD ?? "",
              },
              PAYMENT_TYPE: {
                value:
                  dependentValue?.ACCT_TYPE?.optionData?.[0]?.PARENT_TYPE ?? "",
              },
            };
          } else {
            return {
              CUSTOMER_ID: { value: "" },
              ACCT_NAME: { value: "" },
              TRAN_BAL: { value: "" },
            };
          }
        },
        autoComplete: "off",
        runPostValidationHookAlways: true,
        GridProps: { xs: 12, sm: 2, md: 2, lg: 2, xl: 1.5 },
      },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "PADDINGNUMBER",
      dependentFields: ["ACCT_TYPE"],
      setValueOnDependentFieldsChange: (dependentFields) => {
        const optionData = dependentFields.ACCT_TYPE.optionData;
        if (optionData && optionData.length > 0) {
          return optionData[0]?.PADDING_NUMBER;
        } else return "";
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_NAME",
      label: "Account Name",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 3.3, md: 3.3, lg: 3.3, xl: 2.3 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "REMITTANCE_CCY",
      label: "Currency",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      shouldExclude() {
        return true;
      },
      GridProps: { xs: 12, sm: 3.3, md: 3.3, lg: 3.3, xl: 2.3 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "PAYMENT_TYPE",
      label: "",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      shouldExclude() {
        return true;
      },
      GridProps: { xs: 12, sm: 3.3, md: 3.3, lg: 3.3, xl: 2.3 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "CUSTOMER_ID",
      label: "Customer ID",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 3.3, md: 3.3, lg: 3.3, xl: 1 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "TRAN_BAL",
      label: "Available Balance",
      placeholder: "",
      type: "text",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2.1, md: 2.1, lg: 2.1, xl: 2 },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "GO_BTN",
      label: "Go",
      dependentFields: [
        "FUNCTION_TYPE",
        "CUSTOMER_ID",
        "ACCT_NAME",
        "BRANCH_CD",
        "ACCT_TYPE",
        "ACCT_CD",
        "TRAN_BAL",
        "REMITTANCE_CCY",
        "PAYMENT_TYPE",
      ],
      endsIcon: "YoutubeSearchedFor",
      rotateIcon: "scale(1.5)",
      placeholder: "",
      type: "text",
      isReadOnly: (_, dependentFields, formState) => {
        return Boolean(dependentFields?.FUNCTION_TYPE?.value === "V");
      },
      GridProps: {
        xs: 12,
        sm: 6,
        md: 1.5,
        lg: 1,
        xl: 1,
      },
    },
  ],
};

export const tradeMainMetadata = {
  form: {
    name: "tradeParaMetaData",
    label: "",
    showUserCode: true,
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 4,
          sm: 4,
          md: 4,
          lg: 6,
          xl: 5,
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
      formbutton: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: {
        componentType: "autocomplete",
      },
      name: "FUNCTION_ID",
      label: "Function",
      type: "text",
      GridProps: {
        xs: 6,
        sm: 2,
        md: 2,
        lg: 2,
        xl: 2,
      },
      isReadOnly: true,
      options: [
        { label: "BILL AT USANCE", value: "BLS" },
        { label: "BILL AT USANCE", value: "BLU" },
        { label: "VIEW", value: "VIEW" },
      ],
    },
    {
      render: {
        componentType: "textField",
      },
      name: "CUSTOMER_ID",
      label: "customerId",
      type: "text",
      GridProps: {
        xs: 6,
        sm: 1,
        md: 1,
        lg: 1,
        xl: 1,
      },
      isReadOnly: true,
    },
    {
      render: {
        componentType: "textField",
      },
      name: "REMITTANCE_CCY",
      label: "CCY",
      type: "text",
      GridProps: {
        xs: 4,
        sm: 1,
        md: 1,
        lg: 1,
        xl: 1,
      },
      isReadOnly: true,
      shouldExclude(fieldData, dependentFields, formState) {
        return true;
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "BRANCH_CODE",
      label: "Branch Code",
      type: "text",
      GridProps: {
        xs: 3,
        sm: 2,
        md: 2,
        lg: 1,
        xl: 1,
      },
      isReadOnly: true,
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCOUNT_TYPE",
      label: "Account Type",
      type: "text",
      GridProps: {
        xs: 3,
        sm: 2,
        md: 2,
        lg: 1,
        xl: 1,
      },
      isReadOnly: true,
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCOUNT_CODE",
      label: "Account Code",
      type: "text",
      GridProps: {
        xs: 3,
        sm: 2,
        md: 2,
        lg: 1,
        xl: 1,
      },
      isReadOnly: true,
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCOUNT_NAME",
      label: "Name",
      type: "text",
      GridProps: {
        xs: 5,
        sm: 3,
        lg: 3,
        xl: 3,
      },
      isReadOnly: true,
    },
    {
      render: {
        componentType: "checkbox",
      },
      name: "ACTIVE",
      label: "Active",
      GridProps: { xs: 12, sm: 6, md: 3, lg: 2.5, xl: 2 },
      runPostValidationHookAlways: true,
      validationRun: "onChange",
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        if (!currentField?.value) {
          const finalConfirm = await formState?.MessageBox({
            messageTitle: "Confirmation",
            message: "AreYouSureToReject",
            icon: "CONFIRM",
            buttonNames: ["Yes", "No"],
          });

          if (finalConfirm === "Yes") {
            const reject = await formState?.reject();
            if (reject === "No") {
              return {
                ACTIVE: {
                  value: true,
                  isFieldFocused: false,
                  ignoreUpdate: true,
                },
              };
            }
          } else {
            return {
              ACTIVE: {
                value: true,
                isFieldFocused: false,
                ignoreUpdate: true,
              },
            };
          }
        }
      },
      isReadOnly: (fil, de, formState) => {
        if (formState?.formMode === "view" || formState?.formMode === "edit") {
          return false;
        }
        return true;
      },
      shouldExclude(fieldData, dependentFields, formState) {
        if (formState?.formMode === "view" || formState?.formMode === "edit") {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      render: {
        componentType: "spacer",
      },
      name: "SPACER",
      label: "Spacer",
      type: "text",
      GridProps: {
        xs: 3,
        sm: 3,
        md: 1,
        lg: 1,
        xl: 1,
      },
      isReadOnly: true,
      shouldExclude(fieldData, dependentFields, formState) {
        if (formState?.formMode === "view" || formState?.formMode === "edit") {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "WORKING_DATE",
      label: "Tran Date",
      type: "text",
      GridProps: {
        xs: 4,
        sm: 4,
        md: 3,
        lg: 2,
        xl: 2,
      },
      isReadOnly: true,
    },
    {
      render: {
        componentType: "textField",
      },
      name: "BILL_NO",
      label: "Bill No",
      type: "text",
      GridProps: {
        xs: 6,
        sm: 4,
        md: 3,
        lg: 2,
        xl: 2,
      },
      isReadOnly: true,
      shouldExclude(fieldData, dependentFields, formState) {
        if (formState?.formMode === "view") {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "TRAN_CD",
      label: "Tran.Code",
      type: "text",
      GridProps: {
        xs: 4,
        sm: 3,
        md: 2.5,
        lg: 1,
        xl: 1,
      },
      isReadOnly: true,
      shouldExclude(fieldData, dependentFields, formState) {
        if (formState?.formMode === "view") {
          return false;
        } else {
          return true;
        }
      },
    },
  ],
};
