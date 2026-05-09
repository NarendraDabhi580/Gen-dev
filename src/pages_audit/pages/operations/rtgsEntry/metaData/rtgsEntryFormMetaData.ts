import { getAccountDetail, getCalcGstAmt, getJointDetailsList } from "../api";
import { utilFunction } from "@acuteinfo/common-base";
import { format, isValid } from "date-fns";
import * as API from "../api";
import { GeneralAPI } from "registry/fns/functions";
import {
  handleDisplayMessages,
  validateHOBranch,
} from "components/utilFunction/function";
import { isEmpty } from "lodash";

export const RtgsEntryFormMetaData = {
  form: {
    name: "rtgsEntry",
    label: "",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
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
      name: "ENTRY_TYPE",
      label: "RTGSNEFT",
      defaultValueKey: "entryTypeDefaultVal",
      defaultOptionLabel: "SelectRTGSNEFTTransactionType",
      options: API.getEntryType,
      _optionsKey: () => ["getEntryType"],
      required: true,
      placeholder: "SelectEntryType",
      schemaValidation: {
        type: "string",
        rules: [
          {
            name: "required",
            params: ["PleaseSelectOrderingTransaction"],
          },
        ],
      },
      runPostValidationHookAlways: true,
      validationRun: "all",
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        auth,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        formState?.setDataOnFieldChange("RTGS/NEFT", field?.value);
        return {
          TRAN_TYPE: { value: "", ignoreUpdate: false },
          DEF_TRAN_CD: { value: "", ignoreUpdate: false },
          AMOUNT: { value: "", ignoreUpdate: false },
          COMM_AMT: { value: "", ignoreUpdate: false },
          SER_CHRG_AMT: { value: "", ignoreUpdate: false },
        };
      },
      GridProps: { xs: 12, sm: 6, md: 2.8, lg: 2.3, xl: 2 },
      __EDIT__: { isReadOnly: true },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "TRAN_DT",
      label: "Date",
      placeholder: "",
      isReadOnly: true,
      isWorkingDate: true,
      validate: (value) => {
        if (Boolean(value?.value) && !isValid(value?.value)) {
          return "Mustbeavaliddate";
        }
        return "";
      },
      GridProps: { xs: 12, sm: 6, md: 1.7, lg: 1.2, xl: 1.2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "TRAN_TYPE",
      label: "TransactionType",
      defaultValueKey: "RtgsTransactionTypeDefaultVal",
      required: true,
      placeholder: "SelectTheTransactionType",
      GridProps: { xs: 12, sm: 6, md: 5.5, lg: 4.1, xl: 3.6 },
      // skipDefaultOption: true,
      dependentFields: ["ENTRY_TYPE"],
      options: async (dependentValue, formState, _, authState) => {
        if (dependentValue?.ENTRY_TYPE?.value) {
          return await API.getRtgsTransactionTypeList({
            MSG_FLOW: "O",
            COMP_CD: authState?.companyID ?? "",
            BASE_BRANCH_CD: authState?.user?.baseBranchCode ?? "",
            ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
            MSG_TYPE: "0",
            ENTRY_TYPE: dependentValue?.ENTRY_TYPE?.value ?? "",
          });
        }
        return [];
      },
      _optionsKey: (dependentValue, formState, ___, authState) => {
        return [
          "getRtgsTransactionTypeList",
          "O",
          authState?.companyID,
          authState?.user?.baseBranchCode,
          authState?.user?.branchCode,
          "0",
          dependentValue?.ENTRY_TYPE?.value,
        ];
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["PleaseSelectTransactionType"] }],
      },
      __EDIT__: { isReadOnly: true },
    },

    {
      render: {
        componentType: "hidden",
      },
      name: "BR_CONFIRMED",
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "SLIP_NO",
      label: "SlipNo",
      placeholder: "SlipNo",
      type: "text",
      FormatProps: {
        allowNegative: false,
        isAllowed: (values) => {
          if (values?.value?.length > 10) {
            return false;
          }
          return true;
        },
      },
      validate: (columnValue, allField, flag) => {
        let regex = /^[a-zA-Z0-9 ]*$/;
        // special-character not allowed
        if (columnValue.value) {
          if (!regex.test(columnValue.value)) {
            return "PleaseEnterAlphabeticValueSlipNumber";
          }
        }
        return "";
      },
      __EDIT__: {
        isFieldFocused: true,
        dependentFields: ["BR_CONFIRMED"],
        isReadOnly(fieldData, dependentFieldsValues, formState) {
          if (dependentFieldsValues?.BR_CONFIRMED?.value === "0") {
            return false;
          } else {
            return true;
          }
        },
        FormatProps: {
          allowNegative: false,
          isAllowed: (values) => {
            if (values?.value?.length > 10) {
              return false;
            }
            return true;
          },
        },
        validate: (columnValue, allField, flag) => {
          let regex = /^[a-zA-Z0-9 ]*$/;
          // special-character not allowed
          if (columnValue.value) {
            if (!regex.test(columnValue.value)) {
              return "PleaseEnterAlphabeticValueSlipNumber";
            }
          }
          return "";
        },
      },
      GridProps: { xs: 12, sm: 6, md: 2, lg: 1.3, xl: 1 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "DEF_TRAN_CD",
      label: "CommType",
      defaultValueKey: "defaultCommType",
      required: true,
      placeholder: "SelectCommType",
      dependentFields: [
        "ENTRY_TYPE",
        "BR_IFSCCODE",
        "AMOUNT",
        "ACCT_CD",
        "ACCT_TYPE",
        "BRANCH_CD",
      ],
      GridProps: { xs: 12, sm: 6, md: 4, lg: 3.1, xl: 2.6 },
      options: (dependentValue, formState, _, authState) => {
        if (dependentValue?.ENTRY_TYPE?.value) {
          return GeneralAPI.getCommTypeList({
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: authState?.user?.branchCode ?? "",
            CODE:
              dependentValue?.ENTRY_TYPE?.value === "RTGS" ? "RTGSO" : "NEFTO",
          });
        }
        return [];
      },
      _optionsKey: (dependentValue, formState, ___, authState) => {
        return [
          "getCommTypeList",
          authState?.companyID,
          authState?.user?.branchCode,
          dependentValue?.ENTRY_TYPE?.value,
        ];
      },
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        return Boolean(
          dependentFieldsValues?.BR_IFSCCODE?.optionData?.[0]
            ?.ALLOW_EDIT_DEFTRAN_CD === "N"
        );
      },
      __EDIT__: { isReadOnly: true },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["PleaseSelectCommDefinition"] }],
      },
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        auth,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        formState?.setDisableBtn(true);
        try {
          if (field.value) {
            let postData = await API.getRtgsAmountChargeValidation({
              COMP_CD: auth?.companyID ?? "",
              BRANCH_CD: dependentFieldsValues?.BRANCH_CD?.value ?? "",
              ACCT_TYPE: dependentFieldsValues?.ACCT_TYPE?.value ?? "",
              ACCT_CD:
                dependentFieldsValues?.ACCT_TYPE?.value &&
                dependentFieldsValues?.ACCT_CD?.value
                  ? utilFunction.getPadAccountNumber(
                      dependentFieldsValues?.ACCT_CD?.value,
                      dependentFieldsValues?.ACCT_TYPE?.optionData?.[0] ?? {}
                    )
                  : "",
              DEF_TRAN_CD: field.value ?? "",
              ENTRY_TYPE: dependentFieldsValues?.ENTRY_TYPE?.value ?? "",
              AMOUNT: dependentFieldsValues?.AMOUNT?.value ?? "0",
              WORKING_DATE: auth?.workingDate ?? "",
              BASE_BRANCH_CD: auth?.user?.baseBranchCode ?? "",
              ENT_BRANCH: auth?.user?.branchCode ?? "",
              FLAG: "H",
            });
            return {
              COMM_AMT: {
                value:
                  postData?.[0]?.CHRG_AMT !== undefined &&
                  postData?.[0]?.CHRG_AMT !== null &&
                  postData?.[0]?.CHRG_AMT !== ""
                    ? String(Number(postData?.[0]?.CHRG_AMT).toFixed(2))
                    : "",
                ignoreUpdate: true,
              },
              SER_CHRG_AMT: { value: postData?.[0]?.GST_AMT ?? "" },
              ENABLE_DISABLE: {
                value: postData?.[0]?.ENABLE_DISABLE ?? "",
              },
            };
          }
        } catch (error: any) {
          await formState.MessageBox({
            messageTitle: "Error",
            message: error?.error_msg ?? "Unknownerroroccured",
            icon: "ERROR",
            buttonNames: ["Ok"],
          });
        } finally {
          formState?.setDisableBtn(false);
        }
        return {};
      },
    },

    {
      render: {
        componentType: "autocomplete",
      },
      name: "BR_IFSCCODE",
      label: "IFSC",
      defaultValueKey: "getIfscCodeDefaultVal",
      placeholder: "SelectIFSC",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 1.9, xl: 1.6 },
      skipInitialDefaultValueKeyValidation: true,
      options: async (dependentValue, formState, _, authState) => {
        const data = await API.getIfscCodeList({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
        });
        formState.setDataOnFieldChange("IFSC_DATA", data);
        return data;
      },
      _optionsKey: (_, formState, ___, authState) => {
        return [
          "getIfscCodeList",
          authState?.companyID,
          authState?.user?.branchCode,
        ];
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [
          {
            name: "required",
            params: ["PleaseEnterOrderingBranchIFSCode"],
          },
        ],
      },
      runPostValidationHookAlways: true,
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        auth,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};

        if (field?.value) {
          return {
            SPN_ACCT_NO: {
              value: field?.optionData?.[0]?.ACCT_NO ?? "",
            },
            NEW_SPN_ACCT_NO: {
              value: field?.optionData?.[0]?.SPN_ACCT_NO ?? "",
            },
            DEF_TRAN_CD: {
              value:
                dependentFieldsValues?.ENTRY_TYPE?.value?.trim() === "NEFT"
                  ? field?.optionData?.[0]?.NEFT_COMM_TRAN_CD ?? ""
                  : field?.optionData?.[0]?.RTGS_COMM_TRAN_CD ?? "",
              ignoreUpdate: false,
            },
          };
        }
        return {
          NEW_SPN_ACCT_NO: { value: "" },
          SPN_ACCT_NO: { value: "" },
        };
      },
      dependentFields: ["BR_CONFIRMED", "ENTRY_TYPE"],
      __EDIT__: {
        isReadOnly(fieldData, dependentFieldsValues, formState) {
          if (dependentFieldsValues?.BR_CONFIRMED?.value === "0") {
            return false;
          } else {
            return true;
          }
        },
      },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "SPN_ACCT_NO",
    },

    {
      render: {
        componentType: "autocomplete",
      },
      name: "NEW_SPN_ACCT_NO",
      label: "BankAC",
      placeholder: "SelectBankAccount",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2.9, xl: 2.1 },
      dependentFields: ["BR_IFSCCODE"],
      options: (dependentValue, formState, _, authState) => {
        if (
          dependentValue?.BR_IFSCCODE?.value &&
          dependentValue?.BR_IFSCCODE?.optionData?.length > 0
        ) {
          const selectedIfscData = dependentValue.BR_IFSCCODE.optionData[0];
          return [
            {
              value: selectedIfscData?.SPN_ACCT_NO || "",
              label: selectedIfscData?.BANK_ACCT_NO || "",
            },
          ];
        }
        return [];
      },
      _optionsKey: (dependentValue, formState, ___, authState) => {
        return [
          dependentValue?.BR_IFSCCODE?.optionData[0]?.SPN_ACCT_NO,
          dependentValue?.BR_IFSCCODE?.optionData[0]?.BANK_ACCT_NO,
        ];
      },
    },

    {
      render: {
        componentType: "_accountNumber",
      },

      __NEW__: {
        branchCodeMetadata: {
          GridProps: { xs: 12, sm: 6, md: 2.5, lg: 1.4, xl: 1.3 },
          schemaValidation: {
            type: "string",
            rules: [
              {
                name: "required",
                params: ["PleaseEnterOrderingAcBranch"],
              },
            ],
          },
          runPostValidationHookAlways: true,
          postValidationSetCrossFieldValues: async (
            currentField,
            formState,
            authState,
            dependentFieldValues
          ) => {
            if (formState?.isSubmitting) return {};
            const isHOBranch = await validateHOBranch(
              currentField,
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
            formState.setDataOnFieldChange("ACCT_CD_BLANK");
            return {
              ACCT_NM: { value: "" },
              LIMIT_AMOUNT: { value: "" },
              ACCT_NAME: { value: "" },
              CONTACT_INFO: { value: "" },
              ACCT_MODE: { value: "" },
              ADD1: { value: "" },
              TRAN_BAL: { value: "" },
              ACCT_CD: { value: "" },
              ACCT_TYPE: { value: "" },
              SER_CHRG_AMT: { value: "" },
              COMM_AMT: { value: "" },
              CHEQUE_NO: { value: "" },
              AMOUNT: { value: "" },
              TOTAL: { value: "" },
            };
          },
        },
        accountTypeMetadata: {
          GridProps: { xs: 12, sm: 6, md: 2.5, lg: 1.4, xl: 1.3 },
          isFieldFocused: true,
          validationRun: "onChange",
          runPostValidationHookAlways: true,
          dependentFields: ["BRANCH_CD"],
          schemaValidation: {
            type: "string",
            rules: [
              {
                name: "required",
                params: ["PleaseEnterOrderingAcType"],
              },
            ],
          },
          postValidationSetCrossFieldValues: async (
            field,
            formState,
            auth,
            dependentFieldsValues
          ) => {
            if (formState?.isSubmitting) return {};
            if (field?.value && !dependentFieldsValues?.BRANCH_CD?.value) {
              let buttonName = await formState?.MessageBox({
                messageTitle: "ValidationFailed",
                message: "enterBranchCode",
                buttonNames: ["Ok"],
                icon: "ERROR",
              });

              if (buttonName === "Ok") {
                return {
                  ACCT_TYPE: {
                    value: "",
                    isFieldFocused: false,
                    ignoreUpdate: true,
                  },
                  BRANCH_CD: {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: true,
                  },
                };
              }
            }
            if (field?.value) {
              formState.setDataOnFieldChange("ACSHRTCTKEY_REQ", {
                ACCT_TYPE: field?.value,
                BRANCH_CD: dependentFieldsValues?.BRANCH_CD?.value,
                COMP_CD: auth?.companyID ?? "",
              });
            }
            return {
              ACCT_CD: { value: "" },
              LIMIT_AMOUNT: { value: "" },
              ACCT_NM: { value: "" },
              ACCT_NAME: { value: "" },
              CONTACT_INFO: { value: "" },
              ACCT_MODE: { value: "" },
              ADD1: { value: "" },
              TRAN_BAL: { value: "" },
              PARA_BNFCRY: { value: "" },
              TYPE_CD: { value: "" },
              CHEQUE_NO: { value: "" },
              SER_CHRG_AMT: { value: "" },
              COMM_AMT: { value: "" },
              AMOUNT: { value: "" },
              TOTAL: { value: "" },
            };
          },
        },
        accountCodeMetadata: {
          fullWidth: true,
          FormatProps: {
            allowNegative: false,
            isAllowed: (values) => {
              if (values?.value?.length > 6) {
                return false;
              }
              return true;
            },
          },
          schemaValidation: {
            type: "string",
            rules: [
              {
                name: "required",
                params: ["PleaseEnterOrderingAcNumber"],
              },
            ],
          },
          postValidationSetCrossFieldValues: async (
            field,
            formState,
            auth,
            dependentFieldsValues
          ) => {
            if (formState?.isSubmitting) return {};
            if (formState?.isBackButton) return {};
            formState?.setDisableBtn(true);
            try {
              if (field.value && !dependentFieldsValues?.ACCT_TYPE?.value) {
                let buttonName = await formState?.MessageBox({
                  messageTitle: "ValidationFailed",
                  message: "enterAccountType",
                  buttonNames: ["Ok"],
                  icon: "ERROR",
                });

                if (buttonName === "Ok") {
                  return {
                    ACCT_CD: {
                      value: "",
                      isFieldFocused: false,
                      ignoreUpdate: false,
                    },
                    ACCT_TYPE: {
                      value: "",
                      isFieldFocused: true,
                      ignoreUpdate: true,
                    },
                  };
                }
              }
              if (
                field.value &&
                dependentFieldsValues?.["ACCT_TYPE"]?.value &&
                dependentFieldsValues?.["BRANCH_CD"]?.value
              ) {
                let Apireq = {
                  COMP_CD: auth?.companyID ?? "",
                  ACCT_CD:
                    utilFunction.getPadAccountNumber(
                      field?.value,
                      dependentFieldsValues?.["ACCT_TYPE"]?.optionData?.[0] ??
                        {}
                    ) ?? "",
                  ACCT_TYPE: dependentFieldsValues?.["ACCT_TYPE"]?.value ?? "",
                  BRANCH_CD: dependentFieldsValues?.["BRANCH_CD"]?.value ?? "",
                  AMOUNT: "",
                  SCREEN_REF: formState?.docCD ?? "",
                  WORKING_DATE: auth?.workingDate ?? "",
                  USERNAME: auth?.user?.id ?? "",
                  USERROLE: auth?.role ?? "",
                };
                formState.setDataOnFieldChange("API_REQ", Apireq);
                let postData = await getAccountDetail(Apireq);

                let btn99, returnVal;

                const getButtonName = async (obj) => {
                  let btnName = await formState.MessageBox(obj);
                  return { btnName, obj };
                };
                for (let i = 0; i < postData.length; i++) {
                  if (postData[i]?.O_STATUS === "999") {
                    const { btnName, obj } = await getButtonName({
                      messageTitle: postData[i]?.O_MSG_TITLE,
                      message: postData[i]?.O_MESSAGE,
                      icon: "ERROR",
                    });
                    returnVal = "";
                  } else if (postData[i]?.O_STATUS === "9") {
                    if (btn99 !== "No") {
                      const { btnName, obj } = await getButtonName({
                        messageTitle: postData[i]?.O_MSG_TITLE,
                        message: postData[i]?.O_MESSAGE,
                        icon: "WARNING",
                      });
                    }
                    returnVal = "";
                  } else if (postData[i]?.O_STATUS === "99") {
                    const { btnName, obj } = await getButtonName({
                      messageTitle: postData[i]?.O_MSG_TITLE,
                      message: postData[i]?.O_MESSAGE,
                      buttonNames: ["Yes", "No"],
                      icon: "CONFIRM",
                    });

                    btn99 = btnName;
                    if (btnName === "No") {
                      returnVal = "";
                    }
                  } else if (postData[i]?.O_STATUS === "0") {
                    formState.setDataOnFieldChange("ACSHRTCTKEY_REQ", Apireq);
                    if (btn99 !== "No") {
                      returnVal = postData[i];
                      // Trigger account detail response capture including PARA_COMM
                      formState?.setDataOnFieldChange(
                        "ACCOUNT_DETAIL_RESPONSE",
                        returnVal
                      );
                    } else {
                      returnVal = "";
                    }
                    let jointDetail = await getJointDetailsList({
                      COMP_CD: auth?.companyID,
                      BRANCH_CD: dependentFieldsValues?.["BRANCH_CD"]?.value,
                      ACCT_CD: utilFunction.getPadAccountNumber(
                        field?.value,
                        dependentFieldsValues?.ACCT_TYPE?.optionData?.[0] ?? {}
                      ),
                      ACCT_TYPE: dependentFieldsValues?.["ACCT_TYPE"]?.value,
                    });
                    formState.setDataOnFieldChange("JOINT_DETAIL", jointDetail);
                  }
                }
                btn99 = 0;
                return {
                  ACCT_CD:
                    returnVal !== ""
                      ? {
                          value: utilFunction.getPadAccountNumber(
                            field?.value,
                            dependentFieldsValues?.ACCT_TYPE?.optionData?.[0] ??
                              {}
                          ),

                          ignoreUpdate: true,
                          isFieldFocused: false,
                        }
                      : {
                          value: "",
                          isFieldFocused: true,
                          ignoreUpdate: true,
                        },
                  TRAN_BAL: {
                    value: returnVal?.TRAN_BAL ?? "",
                  },
                  ACCT_NM: {
                    value: returnVal?.ACCT_NM ?? "",
                  },
                  ACCT_NAME: {
                    value: returnVal?.ACCT_NAME ?? "",
                  },
                  ADD1: {
                    value: returnVal?.ADD1 ?? "",
                  },
                  LIMIT_AMOUNT: {
                    value: returnVal?.LIMIT_AMOUNT ?? "",
                  },
                  CONTACT_INFO: {
                    value: returnVal?.CONTACT_INFO ?? "",
                  },
                  ACCT_MODE: {
                    value: returnVal?.ACCT_MODE ?? "",
                  },
                  PARA_BNFCRY: {
                    value: returnVal?.PARA_BNFCRY ?? "",
                  },
                  TYPE_CD: {
                    value: returnVal?.TYPE_CD ?? "",
                  },
                  PARA_UTR: {
                    value: returnVal?.PARA_UTR ?? "",
                  },
                  SER_CHRG_AMT: { value: "" },
                  COMM_AMT: { value: "" },
                  AMOUNT: { value: "" },
                  CHEQUE_NO: { value: "" },
                  TOTAL: { value: "" },
                };
              } else if (!field?.value) {
                formState.setDataOnFieldChange("JOINT_DETAIL", "");
                return {
                  ACCT_NM: { value: "" },
                  LIMIT_AMOUNT: { value: "" },
                  ACCT_NAME: { value: "" },
                  CONTACT_INFO: { value: "" },
                  ACCT_MODE: { value: "" },
                  ADD1: { value: "" },
                  TRAN_BAL: { value: "" },
                  PARA_BNFCRY: { value: "" },
                  TYPE_CD: { value: "" },
                  PARA_UTR: { value: "" },
                  SER_CHRG_AMT: { value: "" },
                  COMM_AMT: { value: "" },
                  CHEQUE_NO: { value: "" },
                  AMOUNT: { value: "" },
                  TOTAL: { value: "" },
                };
              }
            } catch (error: any) {
              const Msg = await formState.MessageBox({
                messageTitle: "Error",
                message: error?.error_msg ?? "Unknownerroroccured",
                icon: "ERROR",
                buttonNames: ["Ok"],
              });
              if (Msg === "Ok") {
                return {
                  ACCT_CD: {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
                };
              }
            } finally {
              formState?.setDisableBtn(false);
            }
            return {};
          },
          runPostValidationHookAlways: true,
          GridProps: { xs: 12, sm: 6, md: 3, lg: 2, xl: 1.5 },
        },
      },
      __VIEW__: {
        branchCodeMetadata: {
          GridProps: { xs: 12, sm: 6, md: 2.5, lg: 1.4, xl: 1.3 },
        },
        accountTypeMetadata: {
          GridProps: { xs: 12, sm: 6, md: 2.5, lg: 1.4, xl: 1.3 },
        },
        accountCodeMetadata: {
          GridProps: { xs: 12, sm: 6, md: 3, lg: 2, xl: 1.5 },
          postValidationSetCrossFieldValues: () => {},
        },
      },
      __EDIT__: {
        branchCodeMetadata: {
          isReadOnly: true,
          GridProps: { xs: 12, sm: 6, md: 2.5, lg: 1.4, xl: 1.3 },
        },
        accountTypeMetadata: {
          isReadOnly: true,
          GridProps: { xs: 12, sm: 6, md: 2.5, lg: 1.4, xl: 1.3 },
        },
        accountCodeMetadata: {
          isReadOnly: true,
          GridProps: { xs: 12, sm: 6, md: 3, lg: 2, xl: 1.5 },
          postValidationSetCrossFieldValues: () => {},
        },
      },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "PARA_BNFCRY",
      label: "",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "PARA_UTR",
      label: "",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "TYPE_CD",
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_NAME",
      label: "Account_Name",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2.4, xl: 2.6 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "TRAN_BAL",
      label: "ShadowBalance",
      placeholder: "",
      type: "text",
      isReadOnly: true,
      FormatProps: {
        allowNegative: true,
        decimalScale: 2,
      },
      GridProps: { xs: 12, sm: 6, md: 2.5, lg: 1.7, xl: 1.6 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "LIMIT_AMOUNT",
      label: "Limit",
      placeholder: "",
      type: "text",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 2.5, lg: 1.7, xl: 1.6 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_MODE",
      label: "ACMode",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 3, lg: 2.1, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_NM",
      label: "OrdACName",
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      type: "text",
      fullWidth: true,
      placeholder: "EnterOrderingAcName",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2.8, xl: 2.8 },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [
          {
            name: "required",
            params: ["PleaseEnterOrderingAcName"],
          },
        ],
      },
      __EDIT__: {
        dependentFields: ["BR_CONFIRMED"],
        isReadOnly(fieldData, dependentFieldsValues, formState) {
          if (dependentFieldsValues?.BR_CONFIRMED?.value === "0") {
            return false;
          } else {
            return true;
          }
        },
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ADD1",
      label: "ACAddress",
      type: "text",
      placeholder: "EnterOrderingAcAddress",
      fullWidth: true,
      __EDIT__: {
        dependentFields: ["BR_CONFIRMED"],
        isReadOnly(fieldData, dependentFieldsValues, formState) {
          if (dependentFieldsValues?.BR_CONFIRMED?.value === "0") {
            return false;
          } else {
            return true;
          }
        },
      },
      GridProps: { xs: 12, sm: 12, md: 8, lg: 3.7, xl: 3.7 },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [
          {
            name: "required",
            params: ["PleaseEnterOrderingAcAddress"],
          },
        ],
      },
    },

    {
      render: {
        componentType: "phoneNumberOptional",
      },
      name: "CONTACT_INFO",
      label: "ContactNo",
      placeholder: "MobileNo",
      type: "string",
      startsIcon: "PhoneAndroidSharp",
      iconStyle: {
        color: "var(--theme-color3)",
        height: 20,
        width: 20,
      },
      fullWidth: true,
      GridProps: { xs: 12, sm: 6, md: 2, lg: 1.6, xl: 1.2 },
      required: true,
      maxLength: 10,
      schemaValidation: {
        type: "string",
        rules: [
          {
            name: "required",
            params: ["PleaseEnterOrderingAcContactInformation"],
          },
        ],
      },
      validate: (columnValue, allField, flag) => {
        if (columnValue.value.length <= 0) {
          return "";
        } else if (columnValue.value.length >= 11) {
          return "MobileNumberGreaterThanValidation";
        } else if (columnValue.value.length <= 9) {
          return "MobileNumberLessThanValidation";
        }
        return "";
      },
      __EDIT__: {
        dependentFields: ["BR_CONFIRMED"],
        isReadOnly(fieldData, dependentFieldsValues, formState) {
          if (dependentFieldsValues?.BR_CONFIRMED?.value === "0") {
            return false;
          } else {
            return true;
          }
        },
      },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "CHEQUE_NO",
      label: "ChequeNo",
      placeholder: "ChequeNo",
      className: "textInputFromRight",
      type: "text",
      autoComplete: "off",
      fullWidth: true,
      __EDIT__: { isReadOnly: true },
      __NEW__: {
        FormatProps: {
          allowNegative: false,
          allowLeadingZeros: true,
          isAllowed: (values) => {
            if (values?.value?.length > 10) {
              return false;
            }

            return true;
          },
        },
        schemaValidation: {
          type: "string",
          rules: [
            {
              name: "required",
              params: ["PleaseEnterChequeNumber"],
            },
          ],
        },
        dependentFields: ["ACCT_CD", "ACCT_TYPE", "BRANCH_CD", "TYPE_CD"],
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          auth,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          formState?.setDisableBtn(true);
          try {
            if (
              field.value &&
              dependentFieldsValues?.["ACCT_CD"]?.value.length === 0
            ) {
              let buttonName = await formState?.MessageBox({
                messageTitle: "Information",
                message: "Enter Account Information",
                buttonNames: ["Ok"],
              });

              if (buttonName === "Ok") {
                return {
                  CHEQUE_NO: {
                    value: "",
                    isFieldFocused: false,
                    ignoreUpdate: true,
                  },
                  ACCT_TYPE: {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: true,
                  },
                };
              }
            } else if (
              field.value &&
              dependentFieldsValues?.["ACCT_CD"]?.value?.length
            ) {
              let postData = await API.getRtgsChequeNoValidation({
                COMP_CD: auth?.companyID,
                BRANCH_CD: dependentFieldsValues?.["BRANCH_CD"]?.value,
                ACCT_TYPE: dependentFieldsValues?.["ACCT_TYPE"]?.value,
                ACCT_CD: utilFunction.getPadAccountNumber(
                  dependentFieldsValues?.["ACCT_CD"]?.value,
                  dependentFieldsValues?.["ACCT_TYPE"]?.optionData
                ),
                CHEQUE_NO: field.value,
                TYPE_CD: dependentFieldsValues?.["TYPE_CD"]?.value,
                SCREEN_REF: formState?.docCD,
              });

              let returnVal;
              for (const obj of postData) {
                if (
                  obj?.O_STATUS === "999" ||
                  obj?.O_STATUS === "99" ||
                  obj?.O_STATUS === "9"
                ) {
                  const buttonName = await formState?.MessageBox({
                    messageTitle: obj?.O_MSG_TITLE?.length
                      ? obj?.O_MSG_TITLE
                      : obj?.O_STATUS === "9"
                      ? "Alert"
                      : obj?.O_STATUS === "99"
                      ? "Confirmation"
                      : "ValidationFailed",
                    message: obj?.O_MESSAGE ?? "",
                    buttonNames:
                      obj?.O_STATUS === "99" ? ["Yes", "No"] : ["Ok"],
                    loadingBtnName: ["Yes"],
                    icon:
                      obj?.O_STATUS === "999"
                        ? "ERROR"
                        : obj?.O_STATUS === "99"
                        ? "CONFIRM"
                        : obj?.O_STATUS === "9"
                        ? "WARNING"
                        : "INFO",
                  });
                  if (
                    obj?.O_STATUS === "999" ||
                    (obj?.O_STATUS === "99" && buttonName === "No")
                  ) {
                    break;
                  }
                } else if (obj?.O_STATUS === "0") {
                  returnVal = postData[0];
                }
              }
              return {
                CHEQUE_NO: returnVal
                  ? {
                      value: field?.value,
                      isFieldFocused: false,
                      ignoreUpdate: true,
                    }
                  : {
                      value: "",
                      isFieldFocused: true,
                      ignoreUpdate: false,
                    },
              };
            } else if (!field?.value) {
              return {
                CHEQUE_DT: { value: "" },
              };
            }
          } catch (error: any) {
            const Msg = await formState.MessageBox({
              messageTitle: "Error",
              message: error?.error_msg ?? "Unknownerroroccured",
              icon: "ERROR",
              buttonNames: ["Ok"],
            });
            if (Msg === "Ok") {
              return {
                CHEQUE_NO: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            }
          } finally {
            formState?.setDisableBtn(false);
          }
          return {};
        },
      },
      GridProps: { xs: 6, sm: 6, md: 2, lg: 1.6, xl: 1.1 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "CHEQUE_DT",
      label: "ChequeDate",
      placeholder: "DD/MM/YYYY",
      format: "dd/MM/yyyy",
      type: "text",
      fullWidth: true,
      dependentFields: ["BR_CONFIRMED", "CHEQUE_NO", "BRANCH_CD", "TYPE_CD"],
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        authState,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        formState?.setDisableBtn(true);
        try {
          if (field.value) {
            if (formState?.isSubmitting) return {};
            let postData = await API.getChqDateValidation({
              BRANCH_CD: dependentFieldsValues?.["BRANCH_CD"]?.value,
              CHEQUE_NO: dependentFieldsValues?.["CHEQUE_NO"]?.value?.length
                ? dependentFieldsValues?.["CHEQUE_NO"]?.value
                : "",
              CHEQUE_DT: format(new Date(field.value), "dd/MMM/yyyy"),
              TYPE_CD: "6",
              COMP_CD: authState?.companyID ?? "",
              SCREEN_REF: formState?.docCD ?? "",
              TRAN_DT: "",
            });
            const response = await handleDisplayMessages(
              postData,
              formState?.MessageBox
            );
            if (!isEmpty(response)) {
              return {
                CHEQUE_DT: {
                  value: field?.value,
                  isFieldFocused: false,
                  ignoreUpdate: true,
                },
              };
            } else {
              return {
                CHEQUE_DT: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
                REMARKS: {
                  value: "",
                  isFieldFocused: false,
                },
              };
            }
          }
        } catch (error: any) {
          const Msg = await formState.MessageBox({
            messageTitle: "Error",
            message: error?.error_msg ?? "Unknownerroroccured",
            icon: "ERROR",
            buttonNames: ["Ok"],
          });
          if (Msg === "Ok") {
            return {
              CHEQUE_DT: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: false,
              },
              REMARKS: { value: "" },
            };
          }
        } finally {
          formState?.setDisableBtn(false);
        }
        return {};
      },
      validate: (currentField, dependentField) => {
        if (Boolean(currentField?.value) && !isValid(currentField?.value)) {
          return "Mustbeavaliddate";
        }
      },
      __EDIT__: {
        isReadOnly(fieldData, dependentFieldsValues, formState) {
          if (dependentFieldsValues?.BR_CONFIRMED?.value === "0") {
            return false;
          } else {
            return true;
          }
        },
      },
      GridProps: { xs: 12, sm: 6, md: 2, lg: 1.6, xl: 1.2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "REMARKS",
      label: "Remarks",
      type: "text",
      fullWidth: true,
      placeholder: "EnterRemarks",
      __EDIT__: {
        dependentFields: ["BR_CONFIRMED"],
        isReadOnly(fieldData, dependentFieldsValues, formState) {
          if (dependentFieldsValues?.BR_CONFIRMED?.value === "0") {
            return false;
          } else {
            return true;
          }
        },
      },
      GridProps: { xs: 12, sm: 12, md: 7, lg: 7.2, xl: 4.6 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "AMOUNT",
      label: "Amount",
      placeholder: "",
      type: "text",
      required: true,
      __EDIT__: { isReadOnly: true },
      __NEW__: {
        FormatProps: {
          allowNegative: false,
        },
        dependentFields: [
          "ACCT_CD",
          "ACCT_TYPE",
          "BRANCH_CD",
          "ENTRY_TYPE",
          "DEF_TRAN_CD",
        ],
        schemaValidation: {
          type: "string",
          rules: [
            {
              name: "required",
              params: ["PleaseEnterRTGSNEFTOrderingAmount"],
            },
          ],
        },
        runPostValidationHookAlways: true,
        postValidationSetCrossFieldValues: async (
          field,
          formState,
          auth,
          dependentFieldsValues
        ) => {
          if (formState?.isSubmitting) return {};
          formState?.setDisableBtn(true);
          try {
            if (
              field.value &&
              dependentFieldsValues?.["ACCT_CD"]?.value.length === 0
            ) {
              let buttonName = await formState?.MessageBox({
                messageTitle: "Information",
                message: "EnterAccountInformation",
                buttonNames: ["Ok"],
              });

              if (buttonName === "Ok") {
                return {
                  AMOUNT: {
                    value: "",
                    isFieldFocused: false,
                    ignoreUpdate: true,
                  },
                  ACCT_TYPE: {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: true,
                  },
                };
              }
            } else if (
              field.value &&
              dependentFieldsValues?.["ACCT_CD"]?.value &&
              dependentFieldsValues?.["ACCT_TYPE"]?.value &&
              dependentFieldsValues?.["BRANCH_CD"]?.value &&
              dependentFieldsValues?.["ENTRY_TYPE"]?.value &&
              dependentFieldsValues?.["DEF_TRAN_CD"]?.value
            ) {
              let Validate = await API.validateAmount({
                COMP_CD: auth?.companyID ?? "",
                BRANCH_CD: dependentFieldsValues?.["BRANCH_CD"]?.value,
                ACCT_TYPE: dependentFieldsValues?.["ACCT_TYPE"]?.value,
                ACCT_CD:
                  utilFunction.getPadAccountNumber(
                    dependentFieldsValues?.["ACCT_CD"]?.value,
                    dependentFieldsValues?.["ACCT_TYPE"]?.optionData?.[0] ?? ""
                  ) ?? "",
                AMOUNT: field.value,
                SCREEN_REF: formState?.docCD ?? "",
                WORKING_DATE: auth?.workingDate ?? "",
                USERNAME: auth?.user?.id ?? "",
                USERROLE: auth?.role ?? "",
                ENTRY_TYPE: dependentFieldsValues?.["ENTRY_TYPE"]?.value ?? "",
              });
              let btn99;

              const getButtonName = async (obj) => {
                let btnName = await formState.MessageBox(obj);
                return { btnName, obj };
              };
              for (let i = 0; i < Validate.length; i++) {
                if (Validate[i]?.O_STATUS === "999") {
                  const { btnName, obj } = await getButtonName({
                    messageTitle: Validate[i]?.O_MSG_TITLE,
                    message: Validate[i]?.O_MESSAGE,
                    icon: "ERROR",
                  });
                  if (btnName === "Ok") {
                    return {
                      AMOUNT: {
                        value: "",
                        isFieldFocused: true,
                        ignoreUpdate: false,
                      },
                      COMM_AMT: {
                        value: "",
                        isFieldFocused: false,
                        ignoreUpdate: true,
                      },
                    };
                  }
                } else if (Validate[i]?.O_STATUS === "9") {
                  if (btn99 !== "No") {
                    const { btnName, obj } = await getButtonName({
                      messageTitle: Validate[i]?.O_MSG_TITLE,
                      message: Validate[i]?.O_MESSAGE,
                      icon: "WARNING",
                    });
                  }
                } else if (Validate[i]?.O_STATUS === "99") {
                  const { btnName, obj } = await getButtonName({
                    messageTitle: Validate[i]?.O_MSG_TITLE,
                    message: Validate[i]?.O_MESSAGE,
                    buttonNames: ["Yes", "No"],
                    icon: "CONFIRM",
                  });

                  btn99 = btnName;
                  if (btnName === "No") {
                    return {
                      COMM_AMT: {
                        value: "",
                        isFieldFocused: false,
                        ignoreUpdate: true,
                      },
                      AMOUNT: {
                        value: "",
                        isFieldFocused: true,
                        ignoreUpdate: true,
                      },
                    };
                  }
                } else if (Validate[i]?.O_STATUS === "0") {
                  let postData = await API.getRtgsAmountChargeValidation({
                    COMP_CD: auth?.companyID ?? "",
                    BRANCH_CD:
                      dependentFieldsValues?.["BRANCH_CD"]?.value ?? "",
                    ACCT_TYPE:
                      dependentFieldsValues?.["ACCT_TYPE"]?.value ?? "",
                    ACCT_CD:
                      utilFunction.getPadAccountNumber(
                        dependentFieldsValues?.["ACCT_CD"]?.value,
                        dependentFieldsValues?.["ACCT_TYPE"]?.optionData?.[0] ??
                          {}
                      ) ?? "",
                    DEF_TRAN_CD:
                      dependentFieldsValues?.["DEF_TRAN_CD"]?.value ?? "",
                    ENTRY_TYPE:
                      dependentFieldsValues?.["ENTRY_TYPE"]?.value ?? "",
                    AMOUNT: field.value ?? "",
                    WORKING_DATE: auth?.workingDate ?? "",
                    BASE_BRANCH_CD: auth?.user?.baseBranchCode ?? "",
                    ENT_BRANCH: auth?.user?.branchCode ?? "",
                    FLAG: "H",
                  });
                  formState?.setDataOnFieldChange("AMOUNT_API_CHARGE_BASE", {
                    COMM_AMT: postData?.[0]?.CHRG_AMT ?? "",
                    AMOUNT: field?.value ?? "",
                  });
                  return {
                    COMM_AMT: {
                      value:
                        postData?.[0]?.CHRG_AMT !== undefined &&
                        postData?.[0]?.CHRG_AMT !== null &&
                        postData?.[0]?.CHRG_AMT !== ""
                          ? String(Number(postData?.[0]?.CHRG_AMT).toFixed(2))
                          : "",
                      ignoreUpdate: true,
                    },
                    SER_CHRG_AMT: { value: postData?.[0]?.GST_AMT ?? "" },
                    ENABLE_DISABLE: {
                      value: postData?.[0]?.ENABLE_DISABLE ?? "",
                    },
                  };
                }
              }
            } else if (!field?.value) {
              return {
                SER_CHRG_AMT: { value: "" },
                COMM_AMT: { value: "" },
                ENABLE_DISABLE: { value: "" },
              };
            }
          } catch (error: any) {
            const Msg = await formState.MessageBox({
              messageTitle: "Error",
              message: error?.error_msg ?? "Unknownerroroccured",
              icon: "ERROR",
              buttonNames: ["Ok"],
            });
            if (Msg === "Ok") {
              return {
                AMOUNT: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
                COMM_AMT: { value: "" },
                SER_CHRG_AMT: { value: "" },
              };
            }
          } finally {
            formState?.setDisableBtn(false);
          }
          return {};
        },
      },
      GridProps: { xs: 12, sm: 6, md: 3, lg: 3, xl: 1.8 },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "COMM_AMT",
      label: "CommAmount",
      placeholder: "",
      type: "text",
      __EDIT__: { isReadOnly: true },
      GridProps: {
        xs: 12,
        sm: 6,
        md: 4,
        lg: 3,
        xl: 1.8,
      },
      dependentFields: [
        "ENABLE_DISABLE",
        "ACCT_CD",
        "ACCT_TYPE",
        "BRANCH_CD",
        "ENTRY_TYPE",
      ],
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        auth,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        formState?.setDisableBtn(true);
        // Detect manual edit of COMM_AMT
        formState?.setDataOnFieldChange("COMM_SER_MANUAL_EDIT", {
          COMM_AMT: field?.value,
        });

        try {
          if (Number(field?.value) > 0) {
            const postData = await getCalcGstAmt({
              COMP_CD: auth?.companyID ?? "",
              BRANCH_CD: dependentFieldsValues?.BRANCH_CD?.value ?? "",
              ACCT_TYPE: dependentFieldsValues?.ACCT_TYPE?.value ?? "",
              ACCT_CD: dependentFieldsValues?.ACCT_CD?.value ?? "",
              AMOUNT: field?.value ?? "",
              ENT_BRANCH_CD: auth?.user?.branchCode ?? "",
              MODULE: `${String(
                dependentFieldsValues?.ENTRY_TYPE?.value ?? ""
              ).trim()}O`,
              ASON_DT: auth?.workingDate ?? "",
            });

            return {
              SER_CHRG_AMT: {
                value: postData?.[0]?.TAX_AMOUNT ?? "",
              },
            };
          }

          return {
            SER_CHRG_AMT: {
              value: "",
            },
          };
        } catch (error: any) {
          const Msg = await formState.MessageBox({
            messageTitle: "Error",
            message: error?.error_msg ?? "Unknownerroroccured",
            icon: "ERROR",
            buttonNames: ["Ok"],
          });
          if (Msg === "Ok") {
            return {
              SER_CHRG_AMT: {
                value: "",
              },
            };
          }
        } finally {
          formState?.setDisableBtn(false);
        }
      },
      isReadOnly: (fieldValue, dependentFields, formState) => {
        if (dependentFields?.ENABLE_DISABLE?.value === "Y") {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "ENABLE_DISABLE",
      label: "",
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "SER_CHRG_AMT",
      label: "GST",
      placeholder: "",
      type: "text",
      isReadOnly: true,
      GridProps: {
        xs: 12,
        sm: 6,
        md: 4,
        lg: 3,
        xl: 1.8,
      },
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        auth,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        return {};
      },
    },

    {
      render: {
        componentType: "amountField",
      },
      name: "TOTAL",
      label: "TotalAmount",
      placeholder: "",
      type: "text",
      FormatProps: {
        allowNegative: false,
      },
      isReadOnly: true,
      GridProps: { xs: 12, sm: 6, md: 4, lg: 3, xl: 2 },
      dependentFields: ["AMOUNT", "SER_CHRG_AMT", "COMM_AMT"],
      setValueOnDependentFieldsChange: (dependentFields) => {
        const amount = parseFloat(dependentFields?.AMOUNT?.value) || 0;
        const serviceCharge =
          parseFloat(dependentFields?.SER_CHRG_AMT?.value) || 0;
        const commission = parseFloat(dependentFields?.COMM_AMT?.value) || 0;
        return amount + serviceCharge + commission;
      },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "ENTERED_BY",
      label: "Maker",
      placeholder: "",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      __VIEW__: { render: { componentType: "textField" } },
      __EDIT__: { render: { componentType: "textField" } },
      GridProps: { xs: 12, sm: 1.2, md: 1.2, lg: 1.2, xl: 1.2 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "ENTERED_DATE",
      label: "MakerTime",
      placeholder: "",
      type: "text",
      format: "dd/MM/yyyy HH:mm:ss",
      __VIEW__: { render: { componentType: "datetimePicker" } },
      __EDIT__: { render: { componentType: "datetimePicker" } },
      fullWidth: true,
      isReadOnly: true,
      GridProps: { xs: 12, sm: 2, md: 2, lg: 2, xl: 2 },
    },

    {
      render: {
        componentType: "hidden",
      },
      name: "CONF_STATUS",
      label: "ConfirmStatus",
      placeholder: "",
      type: "text",
      fullWidth: true,
      isReadOnly: true,
      __VIEW__: { render: { componentType: "textField" } },
      __EDIT__: { render: { componentType: "textField" } },
      GridProps: { xs: 12, sm: 3, md: 3, lg: 3, xl: 3 },
    },
  ],
};
