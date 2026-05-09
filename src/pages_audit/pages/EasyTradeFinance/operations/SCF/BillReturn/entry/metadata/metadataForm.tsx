import { currencySymbol, utilFunction } from "@acuteinfo/common-base";
import {
  getPadAccountNumber,
  validateHOBranch,
} from "components/utilFunction/function";
import { GeneralAPI } from "registry/fns/functions/general";
import { format } from "date-fns";
import { t } from "i18next";
import * as API from "../api";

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
              CUST_NM: { value: "" },
            };
          } else if (!field.value) {
            return {
              ACCT_TYPE: { value: "" },
              ACCT_CD: { value: "" },
              CUSTOMER_ID: { value: "" },
              CUST_NM: { value: "" },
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
            A_DOC_SUB_TYPE: formState?.docSubType ?? "",
            A_FUNCTION: formState?.functionID ?? "",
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
            CUSTOMER_ID: { value: "" },
            REF_NO: { value: "" },
            CUST_NM: { value: "" },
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
              CUST_NM: {
                value: returnVal?.ACCT_NM ?? "",
              },
              CUSTOMER_ID: {
                value: returnVal?.CUSTOMER_ID ?? "",
              },
              TRAN_BAL: {
                value: returnVal?.TRAN_BAL ?? "",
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
      name: "CUST_NM",
      label: "Account Name",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2, md: 2, lg: 2, xl: 2 },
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
      name: "TRAN_CD",
      label: "Tran ID",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 3.3, md: 3.3, lg: 3.3, xl: 1 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "TRAN_DT",
      label: "Tran DT",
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
        componentType: "hidden",
      },
      name: "DUE_DATE",
      label: "Due Date",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 3.3, md: 3.3, lg: 3.3, xl: 1 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "CUST_NM",
      label: "Cust Name",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 3.3, md: 3.3, lg: 3.3, xl: 1 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "RECOVERY_PENDING",
      label: "Disb Amount",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 3.3, md: 3.3, lg: 3.3, xl: 1 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "BILL_AMOUNT",
      label: "Bill Amount",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 3.3, md: 3.3, lg: 3.3, xl: 1 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "DISBURSED_AMT",
      label: "Disbursed Amount",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 3.3, md: 3.3, lg: 3.3, xl: 1 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "RE_PENDING",
      label: "Re Pending",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 3.3, md: 3.3, lg: 3.3, xl: 1 },
    },

    {
      render: {
        componentType: "spacer",
      },
      name: "SPACER",
      GridProps: {
        xs: 12,
        sm: 3,
        md: 3,
        lg: 3,
        xl: 3,
      },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "REF_NO",
      label: "AD Bill No",
      sequence: 3,
      placeholder: "Select AD Bill No",
      type: "text",
      dependentFields: ["BRANCH_CD", "ACCT_TYPE", "ACCT_CD", "CUST_NM"],
      options: async (dependentValue, formState, _, authState) => {
        const branch = dependentValue?.BRANCH_CD?.value;
        const acctType = dependentValue?.ACCT_TYPE?.value;
        const acctCd = dependentValue?.ACCT_CD?.value;
        const acctName = dependentValue?.CUST_NM?.value;

        if (!branch || !acctType || !acctName) {
          return [];
        }
        const data = await API.getreturnreachnfPending({
          A_COMP_CD: authState?.companyID ?? "",
          A_BRANCH_CD: authState?.user?.branchCode ?? "",
          A_PARM: formState?.docSubType ?? "",
          A_ACCT_BRANCH: branch,
          A_ACCT_TYPE: acctType,
          A_ACCT_CD: acctCd,
          A_DATE: authState?.workingDate ?? "",
        });

        return Array.isArray(data) ? data : [];
      },
      _optionsKey: "getreturnreachnfPending",

      optionsGridColDef: {
        label: {
          isVisible: false,
        },
        value: {
          isVisible: false,
        },
        R_NOTIONAL_RATE: { isVisible: false },
        REALIZE: { isVisible: false },
        TRAN_CD: { isVisible: false },
        FUNCTION_TYPE: { isVisible: false },
        REC_NO: { isVisible: false },
        DISB_DUE_DATE: { isVisible: false },
        CONFIRMED: { isVisible: false },
        REMITTANCE_CCY: { isVisible: false },
        DOC_SUB_TYPE: { isVisible: false },
        CONFIRM: { isVisible: false },
        PUR_NEGO_AMT: { isVisible: false },
        REF_NO: { sequence: 2, columnName: "ADBillNo" },
        TRAN_DT: {
          sequence: 3,
          columnName: "Bill Upload Date",
          componentType: "date",
          dateFormat: "dd/MM/yyyy",
        },
        CUSTOMER_ID: {
          sequence: 4,
          columnName: "Customer Id",
          alignment: "left",
          componentType: "default",
          width: 110,
          minWidth: 100,
          maxWidth: 150,
        },
        CUST_NM: {
          sequence: 5,
          columnName: "Account Name",
          alignment: "left",
          componentType: "default",
          width: 110,
          minWidth: 100,
          maxWidth: 150,
        },
        DUE_DATE: {
          sequence: 6,
          columnName: "Due Date",
          alignment: "left",
          componentType: "date",
          dateFormat: "dd/MM/yyyy",
          width: 110,
          minWidth: 100,
          maxWidth: 150,
        },
        RE_AMOUNT: {
          sequence: 7,
          columnName: "Return Amount",
          alignment: "right",
          componentType: "default",
          width: 110,
          minWidth: 100,
          maxWidth: 150,
        },
        BILL_AMOUNT: {
          sequence: 8,
          columnName: "Bill Amount",
          alignment: "right",
          componentType: "default",
          width: 110,
          minWidth: 100,
          maxWidth: 150,
        },
        RECOVERY_PENDING: {
          sequence: 9,
          columnName: "Pending Amount",
          alignment: "right",
          componentType: "default",
          width: 110,
          minWidth: 100,
          maxWidth: 150,
        },
        LAN_NO: {
          sequence: 10,
          columnName: "LAN No.",
          alignment: "left",
          componentType: "default",
          width: 110,
          minWidth: 100,
          maxWidth: 150,
        },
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

      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: (
        field,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        const options = field?.optionData ?? [];
        const selectedValue = field?.value;
        const item =
          Array.isArray(options) &&
          (options.find((e) => e?.value === selectedValue) ||
            options.find((e) => e?.REF_NO === selectedValue) ||
            options.find((e) => (e?.REF_NO ?? e?.value) == selectedValue));
        if (!item) {
          return {};
        }
        return {
          FUNCTION_TYPE: { value: item?.FUNCTION_TYPE ?? item?.FUNCTION ?? "" },
          DUE_DATE: { value: item?.DUE_DATE ?? item?.DUE_DT ?? "" },
          CUSTOMER_ID: { value: item?.CUSTOMER_ID ?? item?.CUST_ID ?? "" },
          RE_AMOUNT: { value: item?.RE_AMOUNT ?? "" },
          TRAN_DT: { value: authState?.workingDate ?? "" },
          CUST_NM: { value: dependentFieldValues?.CUST_NM?.value ?? "" },
          RECOVERY_PENDING: { value: item?.RECOVERY_PENDING ?? "" },
          BILL_AMOUNT: { value: item?.BILL_AMOUNT ?? "" },
          BRANCH_CD: { value: dependentFieldValues?.BRANCH_CD?.value ?? "" },
        };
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
        "DUE_DATE",
        "CUSTOMER_ID",
        "CUST_NM",
        "REF_NO",
        "RECOVERY_PENDING",
        "ACCT_TYPE",
        "ACCT_CD",
        "BILL_AMOUNT",
        "BRANCH_CD",
        "RE_PENDING",
        "REALIZE",
        "DISBURSED_AMT",
        "TRAN_DT",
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

export const scfReturnMappingForm = {
  form: {
    name: "ScfReturnDtl",
    label: "",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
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
        componentType: "arrayField",
      },
      fixedRows: true,
      isRemoveButton: true,
      name: "REA_MAP_DTL",
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
      addRowFn: (data) => {
        return false;
      },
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
          render: { componentType: "hidden" },
          name: "TRAN_CD",
          label: "Transaction Code",
          type: "text",
          isReadOnly: true,
        },
        {
          render: { componentType: "hidden" },
          name: "TRAN_DT",
          label: "Transaction Date",
          type: "text",
          defaultValue: new Date(),
          isReadOnly: true,
        },
        {
          render: { componentType: "hidden" },
          name: "RECOVERY_DT",
          label: "Recovery Date",
          type: "text",
          defaultValue: new Date(),
          isReadOnly: true,
        },

        {
          render: { componentType: "hidden" },
          name: "TRAN_TYPE",
          label: "Transaction Type",
          type: "text",
          isReadOnly: true,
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
          isReadOnly: true,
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
          GridProps: {
            xs: 6,
            md: 3,
            sm: 3,
            lg: 2,
            xl: 2,
          },
          required: true,
        },
        {
          render: {
            componentType: "hidden",
          },
          name: "PUR_LODGE_DT",
          label: "Lodge Date",
          placeholder: "DD/MM/YYYY",
          defaultValue: new Date(),
          isReadOnly: true,
          GridProps: {
            xs: 6,
            sm: 3,
            md: 3,
            lg: 2,
            xl: 2,
          },
        },
        {
          render: { componentType: "hidden" },
          name: "INT_TYPE",
          label: "Interest Type",
          type: "text",
          GridProps: { xs: 6, sm: 1, md: 1, lg: 1, xl: 1 },
        },
        {
          render: { componentType: "hidden" },
          name: "DISB_INT_TYPE",
          label: "Disb.Interest Type",
          type: "text",
          GridProps: { xs: 6, sm: 1, md: 1, lg: 1, xl: 1 },
        },
        {
          render: { componentType: "hidden" },
          name: "REF_SR_CD",
          label: "Reference SR Code",
          type: "text",
        },
        {
          render: { componentType: "hidden" },
          name: "A_PENAL_RATE",
          label: "Panel Rate",
          type: "text",
        },
        {
          render: { componentType: "hidden" },
          name: "PENAL_INT_RATE",
          label: "Panel Int Rate",
          type: "text",
        },
        {
          render: {
            componentType: "datePicker",
          },
          name: "TRAN_DT",
          label: "Disbursed Date",
          placeholder: "DD/MM/YYYY",
          defaultValue: new Date(),
          isReadOnly: true,
          GridProps: {
            xs: 6,
            sm: 3,
            md: 3,
            lg: 2,
            xl: 2,
          },
        },
        {
          render: { componentType: "amountField" },
          name: "RE_AMOUNT",
          label: "Return Amount",
          type: "text",
          StartAdornment: (formState) => {
            const currency = formState?.CURR_CD?.value;
            return currency ? currencySymbol[currency] : null;
          },
          FormatProps: {
            thousandSeparator: true,
            thousandsGroupStyle: "lakh",
            allowNegative: false,
            decimalScale: 2,
            fixedDecimalScale: true,
            allowLeadingZeros: false,
            isAllowed: (values) => {
              if (values?.value?.length > 15) return false;
              if (values.floatValue === 0) return false;
              return true;
            },
          },
          schemaValidation: {
            type: "string",
            rules: [{ name: "required", params: ["This field is required."] }],
          },
          validationRun: "onBlur",
          dependentFields: [
            "AMOUNT",
            "TRAN_CD",
            "REF_SR_CD",
            "INT_TYPE",
            "DAYS",
            "RECOVERY_DT",
            "ORG_MARGIN",
            "OVERDUE_INT",
            "DISB_INT_TYPE",
            "PENAL_INT_RATE",
            "INT_RATE",
            "PUR_LODGE_DT",
            "DUE_DATE",
            "MARGIN_AMT",
          ],

          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFieldsValues
          ) => {
            if (formState?.isSubmitting) return {};

            const enteredValue = Number(currentField?.value ?? 0);
            const disbursedAmt = Number(
              dependentFieldsValues?.["REA_MAP_DTL.AMOUNT"]?.value ?? 0
            );

            if (enteredValue > disbursedAmt) {
              await formState.MessageBox({
                messageTitle: "Validation Failed",
                message: `Return amount ${enteredValue} cannot be greater than Amount ${disbursedAmt}.`,
                buttonNames: ["OK"],
                icon: "ERROR",
              });
              return { RE_AMOUNT: { value: "", isFieldFocused: true } };
            }

            try {
              const response = await API.getSCFReturnCal({
                A_PART_RECO: "",
                A_COMP_CD: authState?.companyID ?? "",
                A_ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
                A_TRAN_CD:
                  dependentFieldsValues?.["REA_MAP_DTL.TRAN_CD"]?.value ?? "",
                A_SR_CD:
                  dependentFieldsValues?.["REA_MAP_DTL.REF_SR_CD"]?.value ?? "",
                A_BRANCH_CD: formState?.BRANCH_CD?.value ?? "",
                A_ACCT_TYPE: formState?.ACCT_TYPE?.value ?? "",
                A_ACCT_CD: formState?.ACCT_CD?.value ?? "",
                A_PARM: formState?.docSubType ?? "",
                A_FUNCTION_TYPE: formState?.FUNCTION_TYPE?.value ?? "",
                A_TRAN_DT: format(
                  new Date(authState?.workingDate),
                  "dd/MMM/yyyy"
                ),
                A_RE_AMOUNT: String(enteredValue) ?? 0,
                A_OS_AMT: String(disbursedAmt) ?? 0,
                A_MARGIN_AMT: 0,
                A_ORG_MARGIN: 0,
                A_OVERDUE_INT: 0,
                A_LOAN_DT:
                  format(
                    new Date(
                      dependentFieldsValues?.["REA_MAP_DTL.PUR_LODGE_DT"]?.value
                    ),
                    "dd/MMM/yyyy"
                  ) ?? "",
                A_DUE_DT:
                  format(
                    new Date(
                      dependentFieldsValues?.["REA_MAP_DTL.DUE_DATE"]?.value
                    ),
                    "dd/MMM/yyyy"
                  ) ?? "",
                A_RECOVERY_DT:
                  format(new Date(authState?.workingDate), "dd/MMM/yyyy") ?? "",
                A_INT_RATE:
                  dependentFieldsValues?.["REA_MAP_DTL.INT_RATE"]?.value ?? "",
                A_PENAL_RATE: 0,
                A_DAYS: Number(
                  dependentFieldsValues?.["REA_MAP_DTL.DAYS"]?.value ?? 0
                ),
                A_INT_TYPE:
                  dependentFieldsValues?.["REA_MAP_DTL.DISB_INT_TYPE"]?.value ??
                  "",
                A_LANG: authState?.language ?? "EN",
              });

              return {
                REFUND_INT_AMT: { value: response?.[0]?.REFUND_INT_AMT ?? "" },
              };
            } catch (error) {
              await formState.MessageBox({
                messageTitle: "Error",
                message:
                  "Unable to calculate recovery details. Please try again.",
                buttonNames: ["OK"],
                icon: "ERROR",
              });
              return {};
            }
          },
        },

        {
          render: { componentType: "numberFormat" },
          name: "DAYS",
          label: "Days",
          type: "text",
          isReadOnly: true,
          FormatProps: {
            allowNegative: false,
            allowLeadingZeros: false,
            isAllowed: (values) => {
              if (values?.value?.length > 5) {
                return false;
              }
              return true;
            },
          },
          GridProps: {
            xs: 6,
            sm: 3,
            md: 3,
            lg: 2,
            xl: 2,
          },
          validationRun: "onBlur",
        },
        {
          render: {
            componentType: "amountField",
          },
          name: "UPFRONT_INT",
          label: "Upfront Int.",
          sequence: 10,
          type: "text",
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
          isReadOnly: true,
          GridProps: {
            xs: 6,
            sm: 3,
            md: 3,
            lg: 2,
            xl: 2,
          },
        },

        {
          render: {
            componentType: "datePicker",
          },
          name: "DUE_DATE",
          label: "Due Date",
          placeholder: "DD/MM/YYYY",
          defaultValue: new Date(),
          isReadOnly: true,
          GridProps: {
            xs: 6,
            sm: 3,
            md: 3,
            lg: 2,
            xl: 2,
          },
        },
        {
          render: {
            componentType: "rateOfInt",
          },
          name: "INT_RATE",
          label: "Int.Rate",
          type: "text",
          FormatProps: {
            placeholder: "0.00",
            allowNegative: false,
            allowLeadingZeros: false,
          },
          isReadOnly: true,
          GridProps: {
            xs: 6,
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
          name: "REFUND_INT_AMT",
          label: "Return INT.",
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
          GridProps: {
            xs: 6,
            sm: 3,
            md: 3,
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
          sequence: 21,
          placeholder: "Enter Remarks",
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
    },
  ],
};

export const returnMainForm = {
  form: {
    name: "recoveryMainMetaData",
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
        componentType: "textField",
      },
      name: "CUSTOMER_ID",
      label: "Customer ID",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "BRANCH_CD",
      label: "BRANCH CODE",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "ACCT_TYPE",
      label: "ACCT TYPE",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "ACCT_CD",
      label: "ACCT CODE",
    },
    {
      render: {
        componentType: "textField",
      },
      name: "CUST_NM",
      label: "Account Name",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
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
      GridProps: { xs: 12, sm: 3, md: 3, lg: 3, xl: 1 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "TRAN_CD",
      label: "TranCd",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 3, md: 3, lg: 3, xl: 1 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "REF_NO",
      label: "AD Bill No",
      type: "text",
      autoComplete: "off",
      required: false,
      isReadOnly: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["This Field is Required"] }],
      },
      dependentFields: ["BRANCH_CD", "CUSTOMER_ID", "ACCT_CD", "ACCT_TYPE"],
      GridProps: {
        xs: 12,
        sm: 3,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "R_AMOUNT",
      label: "Bill Amount",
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
        xs: 12,
        md: 2,
        sm: 4,
        lg: 2,
        xl: 2,
      },
      required: true,
      isReadOnly: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["This field is required."] }],
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "PENDING_AMT",
      label: "Return Pending Amount",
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
        xs: 12,
        md: 2,
        sm: 3,
        lg: 2,
        xl: 2,
      },
      required: true,
      isReadOnly: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["This field is required."] }],
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "TRAN_DT",
      label: "TranDate",
      type: "text",
      GridProps: {
        xs: 12,
        sm: 4,
        md: 4,
        lg: 2,
        xl: 2,
      },
      isReadOnly: true,
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "PART_REALIZE",
      label: "Part Return",
      placeholder: "Select Part Return",
      type: "text",
      options: [
        { label: "Yes", value: "Y" },
        { label: "No", value: "N" },
      ],
      dependentFields: ["RE_AMOUNT"],
      validationRun: "onChange",
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        // formState.setDataOnFieldChange("PART_REALIZE", currentField?.value);
        return {
          RE_AMOUNT: {
            value: "",
            isFieldFocused: false,
            ignoreUpdate: false,
          },
        };
      },
      disableCaching: true,
      GridProps: {
        xs: 12,
        sm: 2,
        md: 1,
        lg: 1,
        xl: 1,
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["This field is required."] }],
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "RE_AMOUNT",
      label: "Return Amount",
      type: "text",
      Placeholder: "Please Enter Return Amount",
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
      dependentFields: ["PENDING_AMT", "DISCOUNT_AMT", "PART_REALIZE"],
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        let pendingAmt = dependentFieldsValues?.PENDING_AMT?.value ?? 0;
        let reAmt = currentField?.value ?? 0;
        if (Number(reAmt) > Number(pendingAmt)) {
          const btnOk = await formState.MessageBox({
            messageTitle: "ValidationFailed",
            message: t("ReturnAmountShouldBeEqualToPendingAmount") + pendingAmt,
            buttonNames: ["Ok"],
            icon: "ERROR",
          });
          return {
            RE_AMOUNT: {
              value: "",
              isFieldFocused: true,
              ignoreUpdate: false,
            },
          };
        }
        if (
          dependentFieldsValues?.PART_REALIZE?.value === "N" &&
          Number(reAmt) !== Number(pendingAmt)
        ) {
          const btnOk = await formState.MessageBox({
            messageTitle: "ValidationFailed",
            message:
              t("Return Amount Should Be Equal To Pending Amount") + pendingAmt,
            buttonNames: ["Ok"],
            icon: "ERROR",
          });
          return {
            RE_AMOUNT: {
              value: "",
              isFieldFocused: true,
              ignoreUpdate: false,
            },
          };
        }
        formState.setBillAmt(Number(reAmt));
        return {};
      },
      validationRun: "onBlur",
      autoComplete: "off",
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
        componentType: "amountField",
      },
      name: "DISCOUNT_AMT",
      label: "DiscountAmount",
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
        xs: 12,
        md: 2,
        sm: 4,
        lg: 2,
        xl: 2,
      },
      required: true,
      isReadOnly: true,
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
      type: "text",
      GridProps: {
        xs: 12,
        sm: 6,
        md: 6,
        lg: 6,
        xl: 6,
      },
    },
  ],
};
