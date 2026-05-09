import { GeneralAPI } from "registry/fns/functions";
import {
  handleAccountCodeKeyDown,
  handleCustomerIDCodeKeyDown,
} from "./dialogHandlers";
import { ExtendedFieldMetaDataTypeOptional } from "@acuteinfo/common-base";

export const extendedMetadata = (
  setDialogState
): ExtendedFieldMetaDataTypeOptional => {
  return {
    branchCode: {
      render: { componentType: "autocomplete" },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["BranchCodeReqired"] }],
      },
      required: true,
      name: "BRANCH_CD",
      label: "BranchCode",
      placeholder: "BranchCodePlaceHolder",
      options: GeneralAPI.getBranchCodeList,
      _optionsKey: () => ["getBranchCodeList"],
      GridProps: { xs: 3, md: 3 },
      defaultBranchTrue: true, // note about this property remains here
    },

    accountType: {
      render: { componentType: "autocomplete" },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["AccountTypeReqired"] }],
      },
      name: "ACCT_TYPE",
      label: "AccountType",
      placeholder: "AccountTypePlaceHolder",
      enableVirtualized: true,
      options: (dependentValue, formState, _, authState) =>
        GeneralAPI.get_Account_Type({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          USER_NAME: authState?.user?.id ?? "",
          DOC_CD: formState?.docCD ?? "",
        }),
      _optionsKey: (_, formState, __, authState) => [
        "get_Account_Type",
        authState?.companyID,
        authState?.user?.branchCode,
        authState?.user?.id,
        formState?.docCD ?? "",
      ],
      defaultAcctTypeTrue: true,
      defaultValue: "",
      GridProps: { xs: 3, md: 3 },
    },

    accountCode: {
      render: { componentType: "textField" },
      label: "AccountNumber",
      name: "ACCT_CD",
      placeholder: "EnterAccountNumber",
      required: true,
      dependentFields: ["ACCT_TYPE", "BRANCH_CD"],
      postValidationSetCrossFieldValues: "retrieveStatementDtlAcctCd",
      schemaValidation: {
        type: "string",
        rules: [
          { name: "required", params: ["AccountNumberRequired"] },
          {
            name: "max",
            params: [20, "Account code should not exceed 20 digits"],
          },
        ],
      },
      inputProps: {
        maxLength: 20,
        onInput: (event) => {
          const allowedKeys = ["j", "J"];
          const isSpecialKey =
            allowedKeys.includes(event.key) || event.ctrlKey || event.shiftKey;

          if (!isSpecialKey) {
            event.target.value = event.target.value.replace(/[^0-9\s]/g, "");
          }
        },
      },
      GridProps: { xs: 3, md: 3 },
      handleKeyDown: (e, dependent, authState, formState, setFieldDataFn) =>
        handleAccountCodeKeyDown(
          e,
          dependent,
          authState,
          formState,
          setFieldDataFn,
          setDialogState
        ),
    },

    phoneNumberOptional: {
      render: { componentType: "inputMask" },
      MaskProps: { mask: "0000000000", lazy: true },
    },

    contactNumber: {
      render: { componentType: "textField" },
      autoComplete: "off",
      maxLength: 20,
      type: "text",
      validate: (val) =>
        Boolean(val?.value) && val?.value.length < 11
          ? "PhoneNumberMinimumdigitValidation"
          : "",
    },

    fullAccountNumber: {
      render: { componentType: "textField" },
      name: "FULL_ACCT_NO",
      label: "Full Account Number",
      postValidationSetCrossFieldValues: "retrieveStatementDtlFullAcctNo",
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["Full account No is required"] }],
      },
      GridProps: { xs: 12, md: 12, sm: 12, lg: 12, xl: 12 },
      maxLength: 20,
      FormatProps: {
        allowNegative: false,
        allowLeadingZeros: true,
        isAllowed: (values) => {
          if (values?.value?.length > 20) {
            return false;
          }
          return true;
        },
      },
    },

    Remark: {
      render: { componentType: "textField" },
      maxLength: 100,
    },

    CustomerIDAcct: {
      render: { componentType: "numberFormat" },
      label: "CustomerId",
      name: "CUSTOMER_ID",
      placeholder: "EnterCustomerID",
      maxLength: 12,
      FormatProps: {
        isAllowed: (values) => {
          const value = values?.value;
          if (value === "") return true;
          return Boolean(
            /^[0-9]+$/.test(value) &&
              !value?.startsWith("0") &&
              value?.length <= 12
          );
        },
      },
      GridProps: { xs: 12, sm: 3, md: 2, lg: 2, xl: 2 },
      handleKeyDown: (e, dependent, authState, formState, setFieldDataFn) => {
        console.log({ setFieldDataFn });
        handleCustomerIDCodeKeyDown(
          e,
          dependent,
          authState,
          formState,
          setFieldDataFn,
          setDialogState
        );
      },
    },
  };
};
