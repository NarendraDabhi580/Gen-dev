import { currencySymbol, utilFunction } from "@acuteinfo/common-base";
import {
  getPadAccountNumber,
  validateHOBranch,
} from "components/utilFunction/function";
import { ETFGeneralAPI } from "pages_audit/pages/EasyTradeFinance/generalAPI";
import { GeneralAPI } from "registry/fns/functions/general";
import { getScfRecoveryPending } from "../api";
import { format, isValid } from "date-fns";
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
        dependentFields: ["BRANCH_CD"],
        validationRun: "all",
        required: true,
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["This field is required."] }],
        },
        isFieldFocused: false,
        options: async (dependentValue, formState, _, authState) => {
          const filertype = await ETFGeneralAPI.getACCTYPEFFILTER({
            A_COMP_CD: authState?.companyID,
            A_BRANCH_CD: authState?.user?.baseBranchCode,
            A_DOC_SUB_TYPE: formState.docSubType,
            A_FUNCTION: formState.functionID,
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
                value: returnVal?.TRAN_BAL ?? "",
              },
              // REF_NO: {
              //   value: returnVal?.REF_NO ?? "",
              // },
              PAYMENT_TYPE: {
                value:
                  dependentValue?.ACCT_TYPE?.optionData?.[0]?.PARENT_TYPE ?? "",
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
      name: "ACCT_NAME",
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
      name: "FUNCTION_TYPE",
      label: "Function Type",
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
      dependentFields: ["BRANCH_CD", "ACCT_TYPE", "ACCT_CD", "ACCT_NAME"],
      options: async (dependentValue, formState, _, authState) => {
        if (
          !dependentValue?.BRANCH_CD?.value ||
          !dependentValue?.ACCT_TYPE?.value ||
          !dependentValue?.ACCT_CD?.value ||
          !dependentValue?.ACCT_NAME?.value
        ) {
          return [];
        }
        const data = await getScfRecoveryPending({
          A_COMP_CD: formState?.authState?.companyID,
          A_BRANCH_CD: formState?.authState?.user?.branchCode,
          A_PARM: formState.docSubType,
          A_ACCT_BRANCH: dependentValue?.BRANCH_CD?.value ?? "",
          A_ACCT_TYPE: dependentValue?.ACCT_TYPE?.value ?? "",
          A_ACCT_CD: dependentValue?.ACCT_CD?.value ?? "",
          A_DATE: formState?.authState?.workingDate,
        });

        let responseData = data;
        if (Array.isArray(responseData)) {
          responseData = responseData.map(({ ...other }) => {
            return {
              value: other?.REF_NO,
              label: other?.REF_NO,
              ...other,
            };
          });
        }
        return responseData;
      },
      _optionsKey: "getScfRecoveryPending",
      disableCaching: true,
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
          columnName: "Customer Name",
          alignment: "left",
          componentType: "default",
          // width: 110,
          // minWidth: 100,
          // maxWidth: 200,
        },
        LAN_NO: {
          sequence: 6,
          columnName: "LAN No",
          alignment: "left",
          componentType: "default",
          // width: 100,
          // minWidth: 100,
          // maxWidth: 200,
        },
        DUE_DATE: {
          sequence: 7,
          columnName: "Due Date",
          componentType: "date",
          dateFormat: "dd/MM/yyyy",
          width: 80,
          minWidth: 100,
          maxWidth: 200,
        },
        BILL_AMOUNT: {
          sequence: 8,
          columnName: "BillAmount",
          alignment: "right",
          componentType: "default",
          width: 200,
          minWidth: 100,
          maxWidth: 200,
        },
        PUR_NEGO_AMT: {
          sequence: 9,
          columnName: "DiscountAmount",
          alignment: "right",
          componentType: "default",
          width: 200,
          minWidth: 100,
          maxWidth: 200,
        },
        RE_AMOUNT: {
          sequence: 10,
          columnName: "RecoveryAmount",
          alignment: "right",
          componentType: "default",
          width: 200,
          minWidth: 100,
          maxWidth: 200,
        },
        RECOVERY_PENDING: {
          sequence: 11,
          columnName: "RecoveryPendingAmount",
          alignment: "right",
          componentType: "default",
          width: 200,
          minWidth: 100,
          maxWidth: 200,
        },
      },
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
      postValidationSetCrossFieldValues: async (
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

        if (item?.CONFIRM === "N") {
          await formState.MessageBox({
            messageTitle: "Alert",
            message: "ConfirmationpendingforthisADBillNo.",
            buttonNames: ["Ok"],
            icon: "WARNING",
          });
          return {
            REF_NO: {
              value: "",
              isFieldFocused: true,
              ignoreUpdate: false,
            },
          };
        }

        if (formState.para88 === "Y" && item?.REC_NO != "1") {
          await formState.MessageBox({
            messageTitle: "ValidationFailed",
            message: "FIFOmethod",
            buttonNames: ["Ok"],
            icon: "ERROR",
          });
          return {
            REF_NO: {
              value: "",
              isFieldFocused: true,
              ignoreUpdate: false,
            },
          };
        }

        let filterRowData = {
          ...formState.formInitialValuesRef.current,
          ...item,
        };
        formState.formInitialValuesRef.current = filterRowData;
        return {};
      },
    },
    // {
    //   render: {
    //     componentType: "textField",
    //   },
    //   name: "REF_NO",
    //   label: "AD Bill No",
    //   placeholder: "Enter AD Bill Number",
    //   type: "text",
    //   autoComplete: "off",
    //   required: true,
    //   schemaValidation: {
    //     type: "string",
    //     rules: [{ name: "required", params: ["This Field is Required"] }],
    //   },
    //   dependentFields: ["BRANCH_CD", "CUSTOMER_ID", "ACCT_CD", "ACCT_TYPE"],
    //   validationRun: "onBlur",
    //   postValidationSetCrossFieldValues: async (
    //     field,
    //     formState,
    //     _,
    //     dependentFieldValues
    //   ) => {
    //     if (!field?.value) return {};

    //     const data = await getScfRecoveryPending({
    //       A_COMP_CD: formState?.authState?.companyID,
    //       A_BRANCH_CD: formState?.authState?.user?.branchCode,
    //       A_PARM: formState.docSubType,
    //       A_ACCT_BRANCH: dependentFieldValues?.BRANCH_CD?.value ?? "",
    //       A_ACCT_TYPE: dependentFieldValues?.ACCT_TYPE?.value ?? "",
    //       A_ACCT_CD: dependentFieldValues?.ACCT_CD?.value ?? "",
    //       A_DATE: formState?.authState?.workingDate,
    //     });

    //     let filterdData: any = data?.filter(
    //       (item) => field?.value?.trim() === item?.REF_NO?.trim()
    //     );

    //     if (!filterdData || filterdData.length === 0) {
    //       const btnOk = await formState.MessageBox({
    //         messageTitle: "Alert",
    //         message: "ADBillNoNotFound",
    //         buttonNames: ["Ok"],
    //         icon: "WARNING",
    //       });
    //       return {
    //         REF_NO: {
    //           value: "",
    //           isFieldFocused: true,
    //           ignoreUpdate: false,
    //         },
    //       };
    //     }

    //     if (filterdData?.[0]?.CONFIRM === "N") {
    //       await formState.MessageBox({
    //         messageTitle: "Alert",
    //         message: "ConfirmationpendingforthisADBillNo.",
    //         buttonNames: ["Ok"],
    //         icon: "WARNING",
    //       });
    //       return {
    //         REF_NO: {
    //           value: "",
    //           isFieldFocused: true,
    //           ignoreUpdate: false,
    //         },
    //       };
    //     }

    //     if (formState.para88 === "Y" && filterdData?.[0]?.REC_NO != "1") {
    //       await formState.MessageBox({
    //         messageTitle: "ValidationFailed",
    //         message: "FIFOmethod",
    //         buttonNames: ["Ok"],
    //         icon: "ERROR",
    //       });
    //       return {
    //         REF_NO: {
    //           value: "",
    //           isFieldFocused: true,
    //           ignoreUpdate: false,
    //         },
    //       };
    //     }

    //     let filterRowData = {
    //       ...formState.formInitialValuesRef.current,
    //       ...filterdData[0],
    //     };
    //     formState.formInitialValuesRef.current = filterRowData;
    //     return {};
    //   },
    //   GridProps: {
    //     xs: 6,
    //     sm: 3,
    //     md: 3,
    //     lg: 3,
    //     xl: 3,
    //   },
    // },
    // {
    //   render: {
    //     componentType: "formbutton",
    //   },
    //   name: "BTN",
    //   label: "Retrieve Pending",
    //   isReadOnly: false,
    //   dependentFields: [
    //     "FUNCTION_TYPE",
    //     "function_id",
    //     "CURR_CD",
    //     "CUSTOMER_ID",
    //     "ACCT_NAME",
    //     "BRANCH_CD",
    //     "ACCT_TYPE",
    //     "ACCT_CD",
    //     "TRAN_BAL",
    //     "CCY_RATE",
    //   ],
    //   placeholder: "",
    //   type: "text",
    //   GridProps: {
    //     xs: 6,
    //     sm: 1,
    //     md: 1,
    //     lg: 1,
    //     xl: 1,
    //   },
    // },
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
        "PAYMENT_TYPE",
      ],
      endsIcon: "YoutubeSearchedFor",
      rotateIcon: "scale(1.5)",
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
  ],
};

export const scfReaMappingForm = {
  form: {
    name: "reaMappingMetaData",
    label: "Recovery Mapping",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: { xs: 6, sm: 3, md: 2, lg: 2, xl: 2 },
        container: { direction: "row", spacing: 1 },
      },
    },
    componentProps: {
      textField: { fullWidth: true },
      select: { fullWidth: true },
      datePicker: { fullWidth: true },
      numberFormat: { fullWidth: true },
      inputMask: { fullWidth: true },
      datetimePicker: { fullWidth: true },
      formbutton: { fullWidth: true },
    },
  },
  fields: [
    {
      render: {
        componentType: "arrayField",
      },
      name: "REA_MAP_DTL",
      fixedRows: true,
      changeRowOrder: true,
      isRemoveButton: true,
      addRowFn: (data) => {
        return false;
      },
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
          render: { componentType: "datePicker" },
          name: "PUR_LODGE_DT",
          label: "Discounting Date",
          type: "text",
          isReadOnly: true,
          GridProps: { xs: 6, sm: 2, md: 1, lg: 1, xl: 1 },
        },
        {
          render: { componentType: "amountField" },
          name: "DISCOUNT_AMT",
          label: "Discount Amount",
          type: "text",
          StartAdornment: (formState) => {
            const currency = formState?.CURR_CD?.value;
            return currency ? currencySymbol[currency] : null;
          },
          isReadOnly: true,
        },
        {
          render: { componentType: "amountField" },
          name: "AMOUNT",
          label: "O/s.Amount",
          type: "text",
          StartAdornment: (formState) => {
            const currency = formState?.CURR_CD?.value;
            return currency ? currencySymbol[currency] : null;
          },
          isReadOnly: true,
        },
        {
          render: { componentType: "datePicker" },
          name: "DUE_DATE",
          label: "Due Date",
          type: "text",
          isReadOnly: true,
          GridProps: { xs: 6, sm: 2, md: 1, lg: 1, xl: 1 },
        },
        {
          render: { componentType: "amountField" },
          name: "UPFRONT_INT",
          label: "Interest Received",
          type: "text",
          isReadOnly: true,
        },
        {
          render: { componentType: "amountField" },
          name: "ORG_MARGIN",
          label: "Original Margin",
          type: "text",
          isReadOnly: true,
        },
        {
          render: { componentType: "datePicker" },
          name: "RECOVERY_DT",
          label: "Recovery Date",
          type: "text",
          GridProps: { xs: 6, sm: 2, md: 2, lg: 2, xl: 2 },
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
            "RE_AMOUNT",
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
            let recoveryDate;
            if (!isValid(currentField?.value)) {
              const btnOk = await formState.MessageBox({
                messageTitle: "ValidationFailed",
                message: "Recovery Date is invalid",
                buttonNames: ["Ok"],
                icon: "ERROR",
              });
              if (btnOk === "Ok") {
                recoveryDate = new Date(authState?.workingDate);
                return {
                  RECOVERY_DT: {
                    value: new Date(authState?.workingDate),
                    isFieldFocused: true,
                    ignoreUpdate: true,
                  },
                };
              }
            } else {
              recoveryDate = new Date(currentField?.value);
              if (
                recoveryDate &&
                recoveryDate > new Date(authState?.workingDate)
              ) {
                const btnOk = await formState.MessageBox({
                  messageTitle: "ValidationFailed",
                  message: "RecoveryDateLEWorkingDate",
                  buttonNames: ["Ok"],
                  icon: "ERROR",
                });
                return {
                  RECOVERY_DT: {
                    value: new Date(authState?.workingDate),
                    isFieldFocused: true,
                    ignoreUpdate: true,
                  },
                };
              }
              if (
                recoveryDate &&
                recoveryDate <
                  new Date(
                    dependentFieldsValues?.["REA_MAP_DTL.PUR_LODGE_DT"]?.value
                  )
              ) {
                const btnOk = await formState.MessageBox({
                  messageTitle: "ValidationFailed",
                  message: "RecoveryDateGreterDiscountDate",
                  buttonNames: ["Ok"],
                  icon: "ERROR",
                });
                return {
                  RECOVERY_DT: {
                    value: new Date(authState?.workingDate),
                    isFieldFocused: true,
                    ignoreUpdate: true,
                  },
                };
              }
            }

            let intDays;
            intDays = await API.getTFIntDays({
              A_FROM_DT: recoveryDate
                ? format(recoveryDate, "dd/MMM/yyyy")
                : "",
              A_TO_DT:
                format(
                  new Date(
                    dependentFieldsValues?.["REA_MAP_DTL.DUE_DATE"]?.value
                  ),
                  "dd/MMM/yyyy"
                ) ?? "",
              A_PARM: formState?.docSubType ?? "",
              A_FUNCTION: formState?.FUNCTION_TYPE?.value ?? "",
              A_INT_TYPE:
                dependentFieldsValues?.["REA_MAP_DTL.DISB_INT_TYPE"]?.value ??
                "",
            });

            let recoveryCal;
            recoveryCal = await API.getSCFRecoveryCal({
              A_COMP_CD: authState?.companyID ?? "",
              A_ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
              A_TRAN_CD:
                dependentFieldsValues?.["REA_MAP_DTL.TRAN_CD"]?.value ?? "",
              A_SR_CD:
                dependentFieldsValues?.["REA_MAP_DTL.REF_SR_CD"]?.value ?? "",
              A_BRANCH_CD: formState?.BRANCH_CD ?? "",
              A_ACCT_TYPE: formState?.ACCT_TYPE ?? "",
              A_ACCT_CD: formState?.ACCT_CD ?? "",
              A_PARM: formState?.docSubType ?? "",
              A_FUNCTION_TYPE: formState?.FUNCTION_TYPE ?? "",
              A_TRAN_DT: authState?.workingDate ?? "",
              A_RE_AMOUNT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.RE_AMOUNT"]?.value ?? 0
              ),
              A_OS_AMT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.AMOUNT"]?.value ?? 0
              ),
              A_MARGIN_AMT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.MARGIN_AMT"]?.value ?? 0
              ),
              A_ORG_MARGIN: Number(
                dependentFieldsValues?.["REA_MAP_DTL.ORG_MARGIN"]?.value ?? 0
              ),
              A_OVERDUE_INT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.OVERDUE_INT"]?.value ?? 0
              ),
              A_LOAN_DT:
                format(
                  new Date(
                    dependentFieldsValues?.["REA_MAP_DTL.PUR_LODGE_DT"]
                      ?.value ?? ""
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
              A_RECOVERY_DT: format(
                new Date(currentField?.value),
                "dd/MMM/yyyy"
              ),
              A_INT_RATE: Number(
                dependentFieldsValues?.["REA_MAP_DTL.INT_RATE"]?.value ?? 0
              ),
              A_PENAL_RATE: Number(
                dependentFieldsValues?.["REA_MAP_DTL.PENAL_INT_RATE"]?.value ??
                  0
              ),
              A_DAYS: Number(intDays?.[0]?.INT_DAYS ?? 0),
              A_INT_TYPE:
                dependentFieldsValues?.["REA_MAP_DTL.DISB_INT_TYPE"]?.value ??
                "",
              A_PART_RECO: formState?.recoveryStateRef.current?.partRecovery,
              A_LANG: authState?.language ?? "EN",
            });
            formState.setisVoucherDtl(true);
            return {
              FR_INT_AMT: { value: recoveryCal?.[0]?.INT_AMT ?? "" },
              REF_PEN_INT: { value: recoveryCal?.[0]?.PENAL_AMT ?? "" },
              DAYS: { value: intDays?.[0]?.INT_DAYS ?? "", ignoreUpdate: true },
              INR_AMOUNT: { value: recoveryCal?.[0]?.INR_AMOUNT ?? "" },
              REFUND_INT_AMT: { value: recoveryCal?.[0]?.REFUND_INT_AMT ?? "" },
              INT_TYPE: { value: recoveryCal?.[0]?.INT_TYPE ?? "" },
            };
          },
        },
        {
          render: { componentType: "amountField" },
          name: "RE_AMOUNT",
          label: "Recovery Amount",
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
              if (values?.value?.length > 15) {
                return false;
              }
              if (values.floatValue === 0) {
                return false;
              }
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
            const pendingAmt = Number(
              dependentFieldsValues?.["REA_MAP_DTL.AMOUNT"]?.value ?? 0
            );
            const currValue = Number(currentField?.value ?? 0);
            if (currValue > pendingAmt) {
              const btnOk = await formState.MessageBox({
                messageTitle: "ValidationFailed",
                message:
                  "Recovery amount : " +
                  currValue +
                  " Should be less than equal to Discount Amount : " +
                  pendingAmt,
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
            let recoveryCal;
            recoveryCal = await API.getSCFRecoveryCal({
              A_COMP_CD: authState?.companyID ?? "",
              A_ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
              A_TRAN_CD:
                dependentFieldsValues?.["REA_MAP_DTL.TRAN_CD"]?.value ?? "",
              A_SR_CD:
                dependentFieldsValues?.["REA_MAP_DTL.REF_SR_CD"]?.value ?? "",
              A_BRANCH_CD: formState?.BRANCH_CD ?? "",
              A_ACCT_TYPE: formState?.ACCT_TYPE ?? "",
              A_ACCT_CD: formState?.ACCT_CD ?? "",
              A_PARM: formState?.docSubType ?? "",
              A_FUNCTION_TYPE: formState?.FUNCTION_TYPE ?? "",
              A_TRAN_DT: authState?.workingDate ?? "",
              A_RE_AMOUNT: currValue,
              A_OS_AMT: pendingAmt,
              A_MARGIN_AMT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.MARGIN_AMT"]?.value ?? 0
              ),
              A_ORG_MARGIN: Number(
                dependentFieldsValues?.["REA_MAP_DTL.ORG_MARGIN"]?.value ?? 0
              ),
              A_OVERDUE_INT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.OVERDUE_INT"]?.value ?? 0
              ),
              A_LOAN_DT:
                format(
                  new Date(
                    dependentFieldsValues?.["REA_MAP_DTL.PUR_LODGE_DT"]
                      ?.value ?? ""
                  ),
                  "dd/MMM/yyyy"
                ) ?? "",
              A_DUE_DT: isValid(
                dependentFieldsValues?.["REA_MAP_DTL.DUE_DATE"]?.value
              )
                ? format(
                    new Date(
                      dependentFieldsValues?.["REA_MAP_DTL.DUE_DATE"]?.value
                    ),
                    "dd/MMM/yyyy"
                  ) ?? ""
                : "",
              A_RECOVERY_DT: isValid(
                dependentFieldsValues?.["REA_MAP_DTL.RECOVERY_DT"]?.value
              )
                ? format(
                    new Date(
                      dependentFieldsValues?.["REA_MAP_DTL.RECOVERY_DT"]?.value
                    ),
                    "dd/MMM/yyyy"
                  ) ?? ""
                : "",
              A_INT_RATE: Number(
                dependentFieldsValues?.["REA_MAP_DTL.INT_RATE"]?.value ?? 0
              ),
              A_PENAL_RATE: Number(
                dependentFieldsValues?.["REA_MAP_DTL.PENAL_INT_RATE"]?.value ??
                  0
              ),
              A_DAYS: Number(
                dependentFieldsValues?.["REA_MAP_DTL.DAYS"]?.value ?? 0
              ),
              A_INT_TYPE:
                dependentFieldsValues?.["REA_MAP_DTL.DISB_INT_TYPE"]?.value ??
                "",
              A_PART_RECO: formState?.recoveryStateRef.current?.partRecovery,
              A_LANG: authState?.language ?? "EN",
            });
            formState.setisVoucherDtl(true);
            return {
              FR_INT_AMT: { value: recoveryCal?.[0]?.INT_AMT ?? "" },
              REF_PEN_INT: { value: recoveryCal?.[0]?.PENAL_AMT ?? "" },
              INR_AMOUNT: { value: recoveryCal?.[0]?.INR_AMOUNT ?? "" },
              REFUND_INT_AMT: { value: recoveryCal?.[0]?.REFUND_INT_AMT ?? "" },
              INT_TYPE: { value: recoveryCal?.[0]?.INT_TYPE ?? "" },
            };
          },
        },
        {
          render: { componentType: "numberFormat" },
          name: "DAYS",
          label: "Days",
          type: "text",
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
          GridProps: { xs: 6, sm: 2, md: 1, lg: 1, xl: 1 },
          validationRun: "onBlur",
          dependentFields: [
            "AMOUNT",
            "TRAN_CD",
            "REF_SR_CD",
            "INT_TYPE",
            "RECOVERY_DT",
            "RE_AMOUNT",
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
            let recoveryCal;

            if (
              !isValid(
                dependentFieldsValues?.["REA_MAP_DTL.RECOVERY_DT"]?.value
              )
            ) {
              const btnOk = await formState.MessageBox({
                messageTitle: "ValidationFailed",
                message: "Recovery Date is inv",
                buttonNames: ["Ok"],
                icon: "ERROR",
              });

              return;
            }

            recoveryCal = await API.getSCFRecoveryCal({
              A_COMP_CD: authState?.companyID ?? "",
              A_ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
              A_TRAN_CD:
                dependentFieldsValues?.["REA_MAP_DTL.TRAN_CD"]?.value ?? "",
              A_SR_CD:
                dependentFieldsValues?.["REA_MAP_DTL.REF_SR_CD"]?.value ?? "",
              A_BRANCH_CD: formState?.BRANCH_CD ?? "",
              A_ACCT_TYPE: formState?.ACCT_TYPE ?? "",
              A_ACCT_CD: formState?.ACCT_CD ?? "",
              A_PARM: formState?.docSubType ?? "",
              A_FUNCTION_TYPE: formState?.FUNCTION_TYPE ?? "",
              A_TRAN_DT: authState?.workingDate ?? "",
              A_RE_AMOUNT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.RE_AMOUNT"]?.value ?? 0
              ),
              A_OS_AMT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.AMOUNT"]?.value ?? 0
              ),
              A_MARGIN_AMT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.MARGIN_AMT"]?.value ?? 0
              ),
              A_ORG_MARGIN: Number(
                dependentFieldsValues?.["REA_MAP_DTL.ORG_MARGIN"]?.value ?? 0
              ),
              A_OVERDUE_INT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.OVERDUE_INT"]?.value ?? 0
              ),
              A_LOAN_DT:
                format(
                  new Date(
                    dependentFieldsValues?.["REA_MAP_DTL.PUR_LODGE_DT"]
                      ?.value ?? ""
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
                format(
                  dependentFieldsValues?.["REA_MAP_DTL.RECOVERY_DT"]?.value,
                  "dd/MMM/yyyy"
                ) ?? "",
              A_INT_RATE: Number(
                dependentFieldsValues?.["REA_MAP_DTL.INT_RATE"]?.value ?? 0
              ),
              A_PENAL_RATE: Number(
                dependentFieldsValues?.["REA_MAP_DTL.PENAL_INT_RATE"]?.value ??
                  0
              ),
              A_DAYS: Number(currentField?.value ?? 0),
              A_INT_TYPE:
                dependentFieldsValues?.["REA_MAP_DTL.DISB_INT_TYPE"]?.value ??
                "",
              A_PART_RECO: formState?.recoveryStateRef.current?.partRecovery,
              A_LANG: authState?.language ?? "EN",
            });
            formState.setisVoucherDtl(true);
            return {
              FR_INT_AMT: { value: recoveryCal?.[0]?.INT_AMT ?? "" },
              REF_PEN_INT: { value: recoveryCal?.[0]?.PENAL_AMT ?? "" },
              INR_AMOUNT: { value: recoveryCal?.[0]?.INR_AMOUNT ?? "" },
              REFUND_INT_AMT: { value: recoveryCal?.[0]?.REFUND_INT_AMT ?? "" },
              INT_TYPE: { value: recoveryCal?.[0]?.INT_TYPE ?? "" },
            };
          },
        },
        {
          render: { componentType: "rateOfInt" },
          name: "INT_RATE",
          label: "Interest Rate",
          type: "text",
          FormatProps: {
            allowNegative: false,
            allowLeadingZeros: false,
          },
          validationRun: "onBlur",
          dependentFields: [
            "AMOUNT",
            "TRAN_CD",
            "REF_SR_CD",
            "INT_TYPE",
            "RECOVERY_DT",
            "RE_AMOUNT",
            "ORG_MARGIN",
            "OVERDUE_INT",
            "DISB_INT_TYPE",
            "PENAL_INT_RATE",
            "DAYS",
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
            let recoveryCal;
            recoveryCal = await API.getSCFRecoveryCal({
              A_COMP_CD: authState?.companyID ?? "",
              A_ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
              A_TRAN_CD:
                dependentFieldsValues?.["REA_MAP_DTL.TRAN_CD"]?.value ?? "",
              A_SR_CD:
                dependentFieldsValues?.["REA_MAP_DTL.REF_SR_CD"]?.value ?? "",
              A_BRANCH_CD: formState?.BRANCH_CD ?? "",
              A_ACCT_TYPE: formState?.ACCT_TYPE ?? "",
              A_ACCT_CD: formState?.ACCT_CD ?? "",
              A_PARM: formState?.docSubType ?? "",
              A_FUNCTION_TYPE: formState?.FUNCTION_TYPE ?? "",
              A_TRAN_DT: authState?.workingDate ?? "",
              A_RE_AMOUNT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.RE_AMOUNT"]?.value ?? 0
              ),
              A_OS_AMT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.AMOUNT"]?.value ?? 0
              ),
              A_MARGIN_AMT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.MARGIN_AMT"]?.value ?? 0
              ),
              A_ORG_MARGIN: Number(
                dependentFieldsValues?.["REA_MAP_DTL.ORG_MARGIN"]?.value ?? 0
              ),
              A_OVERDUE_INT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.OVERDUE_INT"]?.value ?? 0
              ),
              A_LOAN_DT:
                format(
                  new Date(
                    dependentFieldsValues?.["REA_MAP_DTL.PUR_LODGE_DT"]
                      ?.value ?? ""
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
              A_RECOVERY_DT: isValid(
                dependentFieldsValues?.["REA_MAP_DTL.RECOVERY_DT"]?.value
              )
                ? format(
                    new Date(
                      dependentFieldsValues?.["REA_MAP_DTL.RECOVERY_DT"]?.value
                    ),
                    "dd/MMM/yyyy"
                  ) ?? ""
                : "",
              A_INT_RATE: Number(currentField?.value ?? 0),
              A_PENAL_RATE: Number(
                dependentFieldsValues?.["REA_MAP_DTL.PENAL_INT_RATE"]?.value ??
                  0
              ),

              A_DAYS: Number(
                dependentFieldsValues?.["REA_MAP_DTL.DAYS"]?.value ?? 0
              ),
              A_INT_TYPE:
                dependentFieldsValues?.["REA_MAP_DTL.DISB_INT_TYPE"]?.value ??
                "",
              A_PART_RECO: formState?.recoveryStateRef.current?.partRecovery,
              A_LANG: authState?.language ?? "EN",
            });
            formState.setisVoucherDtl(true);
            return {
              FR_INT_AMT: { value: recoveryCal?.[0]?.INT_AMT ?? "" },
              REF_PEN_INT: { value: recoveryCal?.[0]?.PENAL_AMT ?? "" },
              INR_AMOUNT: { value: recoveryCal?.[0]?.INR_AMOUNT ?? "" },
              REFUND_INT_AMT: { value: recoveryCal?.[0]?.REFUND_INT_AMT ?? "" },
              INT_TYPE: { value: recoveryCal?.[0]?.INT_TYPE ?? "" },
            };
          },
        },
        {
          render: { componentType: "amountField" },
          name: "FR_INT_AMT",
          label: "Interest Amount",
          type: "text",
          dependentFields: ["INT_TYPE"],
          shouldExclude(fieldData, dependentFieldsValues, formState) {
            if (
              dependentFieldsValues?.["REA_MAP_DTL.INT_TYPE"]?.value === "P"
            ) {
              return false;
            } else {
              return true;
            }
          },
        },
        {
          render: { componentType: "rateOfInt" },
          name: "PENAL_INT_RATE",
          label: "Penal Rate",
          type: "text",
          dependentFields: [
            "AMOUNT",
            "TRAN_CD",
            "REF_SR_CD",
            "INT_TYPE",
            "RECOVERY_DT",
            "RE_AMOUNT",
            "ORG_MARGIN",
            "OVERDUE_INT",
            "DISB_INT_TYPE",
            "INT_RATE",
            "DAYS",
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
            let recoveryCal;
            recoveryCal = await API.getSCFRecoveryCal({
              A_COMP_CD: authState?.companyID ?? "",
              A_ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
              A_TRAN_CD:
                dependentFieldsValues?.["REA_MAP_DTL.TRAN_CD"]?.value ?? "",
              A_SR_CD:
                dependentFieldsValues?.["REA_MAP_DTL.REF_SR_CD"]?.value ?? "",
              A_BRANCH_CD: formState?.BRANCH_CD ?? "",
              A_ACCT_TYPE: formState?.ACCT_TYPE ?? "",
              A_ACCT_CD: formState?.ACCT_CD ?? "",
              A_PARM: formState?.docSubType ?? "",
              A_FUNCTION_TYPE: formState?.FUNCTION_TYPE ?? "",
              A_TRAN_DT: authState?.workingDate ?? "",
              A_RE_AMOUNT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.RE_AMOUNT"]?.value ?? 0
              ),
              A_OS_AMT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.AMOUNT"]?.value ?? 0
              ),
              A_MARGIN_AMT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.MARGIN_AMT"]?.value ?? 0
              ),
              A_ORG_MARGIN: Number(
                dependentFieldsValues?.["REA_MAP_DTL.ORG_MARGIN"]?.value ?? 0
              ),
              A_OVERDUE_INT: Number(
                dependentFieldsValues?.["REA_MAP_DTL.OVERDUE_INT"]?.value ?? 0
              ),
              A_LOAN_DT:
                format(
                  new Date(
                    dependentFieldsValues?.["REA_MAP_DTL.PUR_LODGE_DT"]
                      ?.value ?? ""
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
              A_RECOVERY_DT: isValid(
                dependentFieldsValues?.["REA_MAP_DTL.RECOVERY_DT"]?.value
              )
                ? format(
                    new Date(
                      dependentFieldsValues?.["REA_MAP_DTL.RECOVERY_DT"]?.value
                    ),
                    "dd/MMM/yyyy"
                  ) ?? ""
                : "",
              A_INT_RATE: Number(
                dependentFieldsValues?.["REA_MAP_DTL.INT_RATE"]?.value ?? 0
              ),
              A_PENAL_RATE: Number(currentField?.value ?? 0),
              A_DAYS: Number(
                dependentFieldsValues?.["REA_MAP_DTL.DAYS"]?.value ?? 0
              ),
              A_INT_TYPE:
                dependentFieldsValues?.["REA_MAP_DTL.DISB_INT_TYPE"]?.value ??
                "",
              A_PART_RECO: formState?.recoveryStateRef.current?.partRecovery,
              A_LANG: authState?.language ?? "EN",
            });

            formState.setisVoucherDtl(true);
            return {
              FR_INT_AMT: { value: recoveryCal?.[0]?.INT_AMT ?? "" },
              REF_PEN_INT: { value: recoveryCal?.[0]?.PENAL_AMT ?? "" },
              INR_AMOUNT: { value: recoveryCal?.[0]?.INR_AMOUNT ?? "" },
              REFUND_INT_AMT: { value: recoveryCal?.[0]?.REFUND_INT_AMT ?? "" },
              INT_TYPE: { value: recoveryCal?.[0]?.INT_TYPE ?? "" },
            };
          },
          shouldExclude(fieldData, dependentFieldsValues, formState) {
            if (
              dependentFieldsValues?.["REA_MAP_DTL.INT_TYPE"]?.value === "P"
            ) {
              return false;
            } else {
              return true;
            }
          },
        },
        {
          render: { componentType: "amountField" },
          name: "REF_PEN_INT",
          label: "Penalty Interest",
          type: "text",
          dependentFields: ["INT_TYPE"],
          shouldExclude(fieldData, dependentFieldsValues, formState) {
            if (
              dependentFieldsValues?.["REA_MAP_DTL.INT_TYPE"]?.value === "P"
            ) {
              return false;
            } else {
              return true;
            }
          },
        },
        {
          render: { componentType: "amountField" },
          name: "REFUND_INT_AMT",
          label: "Refund Interest",
          type: "text",
          dependentFields: ["INT_TYPE"],
          shouldExclude(fieldData, dependentFieldsValues, formState) {
            if (
              dependentFieldsValues?.["REA_MAP_DTL.INT_TYPE"]?.value === "R"
            ) {
              return false;
            } else {
              return true;
            }
          },
        },
        {
          render: { componentType: "amountField" },
          name: "INR_AMOUNT",
          label: "Recovery Cr Amount",
          type: "text",
          isReadOnly: true,
        },
        {
          render: { componentType: "amountField" },
          name: "MARGIN_AMT",
          label: "Margin Amount",
          type: "text",
          dependentFields: ["ORG_MARGIN"],
          shouldExclude(fieldData, dependentFieldsValues, formState) {
            if (
              Number(
                dependentFieldsValues?.["REA_MAP_DTL.ORG_MARGIN"]?.value ?? 0
              ) > 0
            ) {
              return false;
            } else {
              return true;
            }
          },
        },
        {
          render: { componentType: "amountField" },
          name: "OVERDUE_INT",
          label: "Overdue Interest",
          type: "text",
          dependentFields: ["DISB_INT_TYPE"],
          shouldExclude(fieldData, dependentFieldsValues, formState) {
            if (
              dependentFieldsValues?.["REA_MAP_DTL.DISB_INT_TYPE"]?.value ===
              "M"
            ) {
              return false;
            } else {
              return true;
            }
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
          name: "OS_AMOUNT",
          label: "Outstanding Amount",
          type: "text",
        },

        {
          render: { componentType: "textField" },
          name: "REMARK",
          label: "Remark",
          type: "text",
          GridProps: { xs: 12, sm: 6, md: 3, lg: 3, xl: 3 },
        },
      ],
    },
  ],
};

export const recoveryMainForm = {
  form: {
    name: "recoveryMainMetaData",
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
      GridProps: { xs: 6, sm: 3.3, md: 1, lg: 1, xl: 1 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "LAN_NO",
      label: "LAN No",
      type: "text",
      GridProps: {
        xs: 6,
        sm: 4,
        md: 3,
        lg: 2,
        xl: 2,
      },
      isReadOnly: true,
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
      GridProps: { xs: 12, sm: 2, md: 2, lg: 2, xl: 2 },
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
      name: "TRAN_CD",
      label: "TranCd",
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
        xs: 6,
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
        xs: 6,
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
        xs: 6,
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
      label: "RecoveryPendingAmount",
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
        xs: 4,
        sm: 4,
        md: 3,
        lg: 1.5,
        xl: 1.5,
      },
      isReadOnly: true,
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "PART_REALIZE",
      label: "Part Recovery",
      placeholder: "Select Part Recovery",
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
        formState.setDataOnFieldChange("PART_REALIZE", currentField?.value);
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
        xs: 6,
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
      label: "RecoveryAmount",
      type: "text",
      Placeholder: "PleaseEnterRecoveryAmount",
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
            message:
              t("RecoveryAmountShouldNotExceedPendingAmount") + pendingAmt,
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
              t("RecoveryAmountShouldBeEqualToPendingAmount") + pendingAmt,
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
        formState.setisVoucherDtl(true);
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
  ],
};
