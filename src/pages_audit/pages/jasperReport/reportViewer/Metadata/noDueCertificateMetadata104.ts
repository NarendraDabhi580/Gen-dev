import { utilFunction } from "@acuteinfo/common-base";
import { isValid } from "date-fns";
import { GeneralAPI } from "registry/fns/functions";

export const handleDisplayMessages = async (data, formState) => {
  for (const obj of data?.MSG ?? []) {
    if (obj?.O_STATUS === "999") {
      await formState.MessageBox({
        messageTitle: obj?.O_MSG_TITLE?.length
          ? obj?.O_MSG_TITLE
          : "ValidationFailed",
        message: obj?.O_MESSAGE ?? "",
        icon: "ERROR",
      });
      break;
    } else if (obj?.O_STATUS === "9") {
      await formState.MessageBox({
        messageTitle: obj?.O_MSG_TITLE?.length ? obj?.O_MSG_TITLE : "Alert",
        message: obj?.O_MESSAGE ?? "",
        icon: "WARNING",
      });
      continue;
    } else if (obj?.O_STATUS === "99") {
      const buttonName = await formState.MessageBox({
        messageTitle: obj?.O_MSG_TITLE?.length
          ? obj?.O_MSG_TITLE
          : "Confirmation",
        message: obj?.O_MESSAGE ?? "",
        buttonNames: ["Yes", "No"],
        defFocusBtnName: "Yes",
        icon: "CONFIRM",
      });
      if (buttonName === "No") {
        break;
      }
    } else if (obj?.O_STATUS === "0") {
      return data;
    }
  }
};

export const noDueCertificateMetadata104 = {
  formConfig: {
    formMetadata: {
      form: {
        name: "retrieve-compo-retrieve-MetaData-1681",
        label: "enterRetrivalPara",
        resetFieldOnUnmount: false,
        validationRun: "onBlur",
        submitAction: "home",
        render: {
          ordering: "auto",
          renderType: "simple",
          gridConfig: {
            item: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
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
          _accountNumber: {
            fullWidth: true,
          },
        },
      },
      fields: [
        {
          render: {
            componentType: "hidden",
          },
          name: "BRANCH_CD",
          defaultValue: (formState, authState) => {
            return authState?.user?.branchCode ?? "";
          },
        },
        {
          render: {
            componentType: "autocomplete",
          },
          visibleInRetrieval: false,
          name: "ACCT_TYPE",
          runExternalFunction: true,
          fullWidth: true,
          isFieldFocused: true,
          validationRun: "all",
          label: "AccountType",
          placeholder: "AccountTypePlaceHolder",
          required: true,
          schemaValidation: {
            type: "string",
            rules: [{ name: "required", params: ["AccountTypeReqired"] }],
          },
          options: (dependentValue, formState, _, authState) => {
            return GeneralAPI.get_Account_Type({
              COMP_CD: authState?.companyID,
              BRANCH_CD: authState?.user?.branchCode,
              USER_NAME: authState?.user?.id,
              DOC_CD: formState?.docCD,
            });
          },
          _optionsKey: "get_Account_Type",
          postValidationSetCrossFieldValues: async (field, formState) => {
            formState.setDataOnFieldChange("IS_VISIBLE", {
              IS_VISIBLE: false,
            });
            if (field?.value) {
              return {
                ACCT_CD: { value: "" },
                ACCT_TYPE_NAME: { value: field?.optionData?.[0]?.TYPE_NM },
              };
            }
          },
          runPostValidationHookAlways: true,
          GridProps: { xs: 12, md: 6, sm: 6, xl: 4, lg: 4 },
        },
        {
          render: {
            componentType: "textField",
          },
          required: true,
          placeholder: "EnterAccountNumber",
          addHandleKeyDownFromExtendedType: true,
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
          name: "ACCT_CD",
          autoComplete: "off",
          label: "AccountNumber",
          dependentFields: ["ACCT_TYPE", "BRANCH_CD"],
          runPostValidationHookAlways: true,
          validate: (columnValue) => {
            let regex = /^[^!&]*$/;
            if (!regex.test(columnValue.value)) {
              return "Special Characters (!, &) not Allowed";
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
              !Boolean(currentField?.displayValue) &&
              !Boolean(currentField?.value)
            ) {
              return {
                ACCT_NM: { value: "" },
                T: { value: "" },
              };
            } else if (!Boolean(currentField?.displayValue)) {
              return {};
            }
            if (
              currentField.value &&
              !dependentFieldsValues?.ACCT_TYPE?.value
            ) {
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
            } else if (
              currentField?.value &&
              dependentFieldsValues?.ACCT_TYPE?.value
            ) {
              const reqParameters = {
                BRANCH_CD: authState?.user?.branchCode,
                COMP_CD: authState?.companyID ?? "",
                ACCT_TYPE: dependentFieldsValues?.ACCT_TYPE?.value,
                ACCT_CD: utilFunction.getPadAccountNumber(
                  currentField?.value,
                  dependentFieldsValues?.ACCT_TYPE?.optionData?.[0] ?? ""
                ),
                SCREEN_REF: formState?.docCD ?? "",
                GD_TODAY_DT: authState?.workingDate ?? "",
              };
              const postData = await GeneralAPI.getAccNoValidation(
                reqParameters
              );

              const returnValue = await handleDisplayMessages(
                postData,
                formState
              );
              return {
                ACCT_CD: returnValue
                  ? {
                      value: utilFunction.getPadAccountNumber(
                        currentField?.value,
                        dependentFieldsValues?.ACCT_TYPE?.optionData?.[0] ?? ""
                      ),
                      isFieldFocused: false,
                      ignoreUpdate: true,
                    }
                  : {
                      value: "",
                      isFieldFocused: true,
                      ignoreUpdate: false,
                    },
                ACCT_NM: {
                  value: returnValue?.ACCT_NM ?? "",
                },
              };
            } else if (!currentField?.value) {
              return {
                ACCT_NM: { value: "" },
              };
            }
            return {};
          },
          fullWidth: true,
          GridProps: { xs: 12, md: 6, sm: 6, xl: 4, lg: 4 },
        },
        {
          render: {
            componentType: "textField",
          },
          name: "ACCT_NM",
          label: "AccountName",
          fullWidth: true,
          isReadOnly: true,
          GridProps: { xs: 12, md: 6, sm: 6, xl: 4, lg: 4 },
        },
        {
          render: { componentType: "datePicker" },
          name: "TRAN_DATE",
          label: "Date",
          placeholder: "DD/MM/YYYY",
          fullWidth: true,
          isWorkingDate: true,
          schemaValidation: {
            type: "string",
            rules: [{ name: "required", params: ["DateRequired"] }],
          },
          validate: (columnValue) =>
            !columnValue?.value || !isValid(columnValue?.value)
              ? "Mustbeavaliddate"
              : "",
          GridProps: { xs: 12, md: 6, sm: 6, xl: 6, lg: 6 },
        },
        {
          render: {
            componentType: "select",
          },
          name: "PARA_CD",
          label: "noDueOption",
          options: [
            { label: "noDueCertiYes", value: "Y" },
            { label: "noDueCertiNo", value: "N" },
          ],
          fullWidth: true,
          defaultValue: "Y",
          GridProps: { xs: 12, md: 6, sm: 6, xl: 6, lg: 6 },
          shouldExclude(fieldData, dependentFieldsValues, formState) {
            if (formState?.docCD === "RPT/104") {
              return false;
            } else {
              return true;
            }
          },
        },
      ],
    },
  },
};
