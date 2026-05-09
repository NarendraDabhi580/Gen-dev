import {
  getPadAccountNumber,
  validateHOBranch,
} from "components/utilFunction/function";
import { GeneralAPI } from "registry/fns/functions";
import {
  PostValidationSetCrossFieldValuesFnType,
  utilFunction,
} from "@acuteinfo/common-base";
import { isValid } from "date-fns";
import { getScfDispdiscount } from "./api";
import { faTruckMedical } from "@fortawesome/free-solid-svg-icons";

export const tradeParaMetaData = {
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
        componentType: "_accountNumber",
      },
      branchCodeMetadata: {
        required: true,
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
            };
          } else if (!field.value) {
            return {
              ACCT_TYPE: { value: "" },
              ACCT_CD: { value: "" },
              CUSTOMER_ID: { value: "" },
            };
          }
        },
        GridProps: { xs: 12, sm: 2, md: 2, lg: 2, xl: 2 },
        runPostValidationHookAlways: true,
      },
      accountTypeMetadata: {
        dependentFields: ["BRANCH_CD", "FUNCTION_TYPE"],
        validationRun: "all",
        required: true,
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["This field is required."] }],
        },
        isFieldFocused: false,
        options: async (dependentValue, formState, _, authState) => {
          const data = await GeneralAPI.get_Account_Filter({
            A_COMP_CD: authState?.companyID ?? "",
            COMP_CD: authState?.companyID ?? "",
            A_BRANCH_CD: authState?.user?.branchCode ?? "",
            BRANCH_CD: authState?.user?.branchCode ?? "",
            A_DOC_SUB_TYPE: formState?.doc_sub_type ?? "",
            A_FUNCTION: formState?.function_ID ?? "",
          });

          const displayData = await GeneralAPI.get_Account_Type({
            COMP_CD: authState?.companyID,
            BRANCH_CD: authState?.user?.branchCode,
            USER_NAME: authState?.user?.id,
            DOC_CD: "",
          });

          const filterValues = Array.isArray(data)
            ? data.map((item) => item.value)
            : [];

          const filterData = Array.isArray(displayData)
            ? displayData.filter((item) => filterValues.includes(item.value))
            : [];

          return Array.isArray(filterData) ? filterData : [];
        },
        postValidationSetCrossFieldValues: (
          field,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          return {
            ACCT_CD: { value: "" },
            ACCT_NAME: { value: "" },
            CUSTOMER_ID: { value: "" },
            REF_NO: { value: "" },
          };
        },
        runPostValidationHookAlways: true,
        GridProps: { xs: 12, sm: 2, md: 2, lg: 2, xl: 2 },
      },
      accountCodeMetadata: {
        render: {
          componentType: "textField",
        },
        required: true,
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
              REF_NO: {
                value: returnVal?.REF_NO ?? "",
              },
            };
          }
        },
        autoComplete: "off",
        runPostValidationHookAlways: true,
        GridProps: { xs: 12, sm: 2, md: 2, lg: 2, xl: 2 },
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
      GridProps: { xs: 12, sm: 6, md: 4, lg: 6, xl: 6 },
    },
    {
      render: {
        componentType: "hidden",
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
        componentType: "hidden",
      },
      name: "FUNCTION_TYPE",
      label: "Function Type",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 3.3, md: 3.3, lg: 3.3, xl: 1 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "REF_NO",
      label: "AD Bill No",
      placeholder: "Enter AD Bill Number",
      type: "text",
      autoComplete: "off",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["This Field is Required"] }],
      },
      required: true,
      dependentFields: ["BRANCH_CD", "CUSTOMER_ID", "ACCT_CD", "ACCT_TYPE"],
      GridProps: {
        xs: 6,
        sm: 3,
        md: 3,
        lg: 3,
        xl: 3,
      },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "BTN",
      label: "...",
      isReadOnly: (fieldData, dependentFieldsValues, formState) => {
        const branch = dependentFieldsValues?.BRANCH_CD?.value ?? "";
        const acctType = dependentFieldsValues?.ACCT_TYPE?.value ?? "";
        const acctCd = dependentFieldsValues?.ACCT_CD?.value ?? "";
        const acctNm = dependentFieldsValues?.ACCT_NAME?.value ?? "";
        // If any of branch, acctType or acctCd is blank, make button read-only
        return !(branch && acctType && acctCd && acctNm);
      },
      dependentFields: [
        "FUNCTION_TYPE",
        "function_id",
        "CURR_CD",
        "CUSTOMER_ID",
        "ACCT_NAME",
        "BRANCH_CD",
        "ACCT_TYPE",
        "ACCT_CD",
        "TRAN_BAL",
      ],
      placeholder: "",
      type: "text",
      GridProps: {
        xs: 6,
        sm: 1,
        md: 1,
        lg: 1,
        xl: 1,
      },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "GO_BTN",
      label: "Go",
      isReadOnly: false,
      dependentFields: [
        "FUNCTION_TYPE",
        "function_id",
        "CURR_CD",
        "CUSTOMER_ID",
        "ACCT_NAME",
        "BRANCH_CD",
        "ACCT_TYPE",
        "ACCT_CD",
        "TRAN_BAL",
        "CCY_RATE",
        "REF_NO",
      ],
      endsIcon: "YoutubeSearchedFor",
      rotateIcon: "scale(1.5)",
      placeholder: "",
      type: "text",
      GridProps: {
        xs: 6,
        sm: 2,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
  ],
};

export const RetrieveFormConfigMetaData = {
  form: {
    name: "RetrieveFormConfigMetaData",
    label: "Retrival Para",
    resetFieldOnUnmount: false,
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
        componentType: "radio",
      },
      name: "PARA_TYPE",
      label: "",
      RadioGroupProps: { row: true },
      defaultValue: "D",
      options: [
        {
          label: "Date",
          value: "D",
        },
        { label: "AD Bill No.", value: "N" },
      ],
      runPostValidationHookAlways: true,
      GridProps: {
        xs: 12,
        md: 11,
        sm: 11,
        lg: 11,
        xl: 11,
      },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "DISABLE_TRAN_DATE",
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "FROM_TRAN_DT",
      label: "GeneralFromDate",
      placeholder: "",
      fullWidth: true,
      format: "dd/MM/yyyy",
      GridProps: { xs: 12, sm: 4, md: 4, lg: 4, xl: 4 },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["FromDateRequired"] }],
      },
      validate: (value) => {
        if (Boolean(value?.value) && !isValid(value?.value)) {
          return "Mustbeavaliddate";
        }
        return "";
      },
      onFocus: (date) => {
        date.target.select();
      },
      dependentFields: ["DISABLE_TRAN_DATE", "PARA_TYPE"],
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (dependentFieldsValues?.PARA_TYPE?.value === "D") {
          return false;
        } else {
          return true;
        }
      },
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        if (dependentFieldsValues?.DISABLE_TRAN_DATE?.value === "Y") {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "TO_TRAN_DT",
      label: "GeneralToDate",
      placeholder: "",
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 4, lg: 4, xl: 4 },
      format: "dd/MM/yyyy",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["To Date is required."] }],
      },
      validate: (currentField, dependentField) => {
        if (Boolean(currentField?.value) && !isValid(currentField?.value)) {
          return "Mustbeavaliddate";
        }
        if (
          new Date(currentField?.value) <
          new Date(dependentField?.FROM_TRAN_DT?.value)
        ) {
          return "ToDateshouldbegreaterthanorequaltoFromDate";
        }
        return "";
      },
      onFocus: (date) => {
        date.target.select();
      },
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        if (dependentFieldsValues?.DISABLE_TRAN_DATE?.value === "Y") {
          return true;
        } else {
          return false;
        }
      },
      dependentFields: ["FROM_TRAN_DT", "DISABLE_TRAN_DATE", "PARA_TYPE"],
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (dependentFieldsValues?.PARA_TYPE?.value === "D") {
          return false;
        } else {
          return true;
        }
      },
      runValidationOnDependentFieldsChange: true,
    },
    {
      render: {
        componentType: "textField",
      },
      name: "REF_NO",
      label: "BILL No.",
      placeholder: "",
      fullWidth: true,
      GridProps: { xs: 12, sm: 4, md: 4, lg: 4, xl: 4 },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["AD Bill No is required."] }],
      },
      dependentFields: ["PARA_TYPE"],
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (dependentFieldsValues?.PARA_TYPE?.value === "N") {
          return false;
        } else {
          return true;
        }
      },
      runValidationOnDependentFieldsChange: true,
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "RETRIEVE",
      label: "Retrieve",
      endsIcon: "YoutubeSearchedFor",
      rotateIcon: "scale(1.5)",
      placeholder: "",
      type: "text",
      GridProps: { xs: 1.2, sm: 1.2, md: 1.2, lg: 2, xl: 3 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "DISABLE_BATCH_ID",
    },
  ],
};
