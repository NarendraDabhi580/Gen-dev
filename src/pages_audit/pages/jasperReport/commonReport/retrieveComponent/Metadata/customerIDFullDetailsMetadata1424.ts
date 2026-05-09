import { isValid } from "date-fns";
import { GeneralAPI } from "registry/fns/functions";

export const customerIDFullDetailsMetadata1424 = {
  formConfig: {
    formMetadata: {
      form: {
        name: "customerIDFullDetailsMetadata1424",
        label: "enterRetrivalPara",
        resetFieldOnUnmount: false,
        validationRun: "onBlur",
        render: {
          ordering: "auto",
          renderType: "simple",
          gridConfig: {
            container: {
              direction: "row",
              spacing: 0.5,
            },
          },
        },
        componentProps: {
          datePicker: {
            fullWidth: true,
          },
        },
      },
      fields: [
        {
          render: {
            componentType: "numberFormat",
          },
          name: "CUSTOMER_ID",
          fullWidth: true,
          label: "CustomerId",
          FormatProps: {
            allowNegative: false,
            // allowLeadingZeros: false,
            decimalScale: 0,
            isAllowed: (values) => {
              if (values?.value?.length > 12 || values?.floatValue === 0) {
                return false;
              }
              return true;
            },
          },
          isFieldFocused: true,
          required: true,
          placeholder: "Enter Customer Id",
          postValidationSetCrossFieldValues: async (
            field,
            formState,
            authState
          ) => {
            if (field?.value) {
              let respData = await GeneralAPI?.getCustomerIdValidate({
                COMP_CD: authState?.companyID,
                CUSTOMER_ID: field?.value,
              });
              if (respData?.length) {
                formState?.setIsValidate(true);
                return {
                  CUSTOMER_NM: { value: respData?.[0]?.ACCT_NM },
                };
              } else {
                let buttonName = await formState.MessageBox({
                  messageTitle: "ValidationFailed",
                  message: "CustomerIDnotfound",
                  icon: "ERROR",
                });
                if (buttonName === "Ok") {
                  formState?.setIsValidate(false);
                  return {
                    CUSTOMER_ID: {
                      value: "",
                      isFieldFocused: true,
                    },
                    CUSTOMER_NM: { value: "" },
                  };
                }
              }
            }
            return {};
          },
          runPostValidationHookAlways: true,
          schemaValidation: {
            type: "string",
            rules: [{ name: "required", params: ["CustomerIdisrequired"] }],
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
          name: "CUSTOMER_NM",
          label: "CustomerName",
          fullWidth: true,
          isReadOnly: true,
          GridProps: {
            xs: 12,
            md: 8.5,
            sm: 8.5,
            lg: 8.5,
            xl: 8.5,
          },
        },
        {
          render: { componentType: "datePicker" },
          name: "ASON_DT",
          label: "AsonDate",
          isWorkingDate: true,
          placeholder: "DD/MM/YYYY",
          required: true,
          fullWidth: true,
          validate: (value) => {
            if (Boolean(value?.value) && !isValid(value?.value)) {
              return "Mustbeavaliddate";
            }
            return "";
          },
          schemaValidation: {
            type: "string",
            rules: [{ name: "required", params: ["AsonDateIsRequired"] }],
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
          name: "SKIP_CL_ACCT",
          label: "SkipAccountClosed",
          fullWidth: true,
          defaultValue: "N",
          required: true,
          options: [
            {
              label: "Yes",
              value: "Y",
            },
            {
              label: "No",
              value: "N",
            },
          ],
          schemaValidation: {
            type: "string",
            rules: [
              { name: "required", params: ["SkipAccountClosedIsRequired"] },
            ],
          },

          GridProps: {
            xs: 12,
            md: 3.5,
            sm: 3.5,
            lg: 3.5,
            xl: 3.5,
          },
        },
      ],
    },
  },
};
