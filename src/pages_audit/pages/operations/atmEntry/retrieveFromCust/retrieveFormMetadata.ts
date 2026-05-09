import { setAgGridRowData } from "components/agGridTable/utils/helper";
import { validateAcctAndCustId } from "../api";

export const retrieveFormMetaData = {
  form: {
    name: "atm-retrieve-cust-metadata",
    label: "CustomerAccountSelection",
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
    },
  },
  fields: [
    {
      render: {
        componentType: "spacer",
      },
      name: "SPACER",
      GridProps: {
        xs: 2,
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
      name: "CUSTOMER_ID",
      label: "CustomerId",
      fullWidth: true,
      isFieldFocused: true,
      placeholder: "EnterCustomerId",
      FormatProps: {
        decimalScale: 0,
        allowLeadingZeros: true,
        isAllowed: (values) => {
          const numericLength = values?.value?.replace(/[^0-9]/g, "").length;
          if (numericLength > 12) {
            return false;
          }
          if (values.floatValue === 0) {
            return false;
          }
          return true;
        },
      },
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["CustomerIDisrequired"] }],
      },
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        authState,
        dependentValue
      ) => {
        if (formState?.isSubmitting) return {};
        if (field?.value) {
          let apiRequest = {
            ACCT_CD: "",
            ACCT_TYPE: "",
            BRANCH_CD: "",
            PARA_602: formState?.parameter?.PARA_602,
            PARA_946: formState?.parameter?.PARA_946,
            SCREEN_REF: formState?.docCD,
            CUSTOMER_ID: field?.value,
          };

          let postData = await validateAcctAndCustId(apiRequest);
          let apiRespMSGdata = postData?.[0]?.MSG;
          let isReturn;
          const messagebox = async (
            msgTitle,
            msg,
            buttonNames,
            status,
            icon
          ) => {
            let buttonName = await formState.MessageBox({
              messageTitle: msgTitle,
              message: msg,
              buttonNames: buttonNames,
              icon: icon,
            });
            return { buttonName, status };
          };

          if (apiRespMSGdata?.length) {
            for (let i = 0; i < apiRespMSGdata?.length; i++) {
              if (apiRespMSGdata[i]?.O_STATUS !== "0") {
                let btnName = await messagebox(
                  apiRespMSGdata[i]?.O_MSG_TITLE
                    ? apiRespMSGdata[i]?.O_MSG_TITLE
                    : apiRespMSGdata[i]?.O_STATUS === "999"
                    ? "ValidationFailed"
                    : apiRespMSGdata[i]?.O_STATUS === "99"
                    ? "confirmation"
                    : "ALert",
                  apiRespMSGdata[i]?.O_MESSAGE,
                  apiRespMSGdata[i]?.O_STATUS === "99" ? ["Yes", "No"] : ["Ok"],
                  apiRespMSGdata[i]?.O_STATUS,
                  apiRespMSGdata[i]?.O_STATUS === "999"
                    ? "ERROR"
                    : apiRespMSGdata[i]?.O_STATUS === "99"
                    ? "CONFIRM"
                    : "WARNING"
                );
                if (btnName.buttonName === "No" || btnName.status === "999") {
                  setAgGridRowData(formState?.gridApiRef, []);
                  formState.setDataOnFieldChange("VALIDATE", {});

                  return {
                    CUSTOMER_ID: { value: "", isFieldFocused: true },
                    MOBILE_NO: { value: "" },
                    ACCT_NM: { value: "" },
                  };
                } else {
                  formState.setDataOnFieldChange("VALIDATE", {
                    ...postData?.[0],
                  });

                  isReturn = true;
                }
              } else {
                formState.setDataOnFieldChange("VALIDATE", {
                  ...postData?.[0],
                });
                isReturn = true;
              }
            }
          }
          if (Boolean(isReturn)) {
            return {
              ACCT_NM: { value: postData?.[0]?.ACCT_NM },
              MOBILE_NO: { value: postData?.[0]?.MOBILE_NO },
            };
          }
        } else if (!field?.value) {
          setAgGridRowData(formState?.gridApiRef, []);
          formState.setDataOnFieldChange("VALIDATE", {});
          return {
            ACCT_NM: { value: "" },
            MOBILE_NO: { value: "" },
          };
        }
        return {};
      },
      runPostValidationHookAlways: true,

      GridProps: {
        xs: 12,
        sm: 4,
        md: 2.5,
        lg: 1.7,
        xl: 1.7,
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_NM",
      label: "CustomerName",
      isReadOnly: true,
      fullWidth: true,
      GridProps: {
        xs: 12,
        sm: 8,
        md: 3.5,
        lg: 2.8,
        xl: 2.8,
      },
    },
    {
      render: {
        componentType: "numberFormat",
      },
      name: "MOBILE_NO",
      fullWidth: true,
      isReadOnly: true,
      label: "MobileNo",
      GridProps: {
        style: { paddingTop: "40px !important" },
        xs: 12,
        sm: 4,
        md: 2.5,
        lg: 1.7,
        xl: 1.7,
      },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "POPULATE",
      label: "Populate",
      dependentFields: ["A_RET_FLAG", "ACCT_CD"],
      isReadOnly: (fieldData, dependentFields, formState) => {
        return false;
      },
      GridProps: { xs: 1, sm: 1, md: 1, lg: 1, xl: 1 },
    },
  ],
};
