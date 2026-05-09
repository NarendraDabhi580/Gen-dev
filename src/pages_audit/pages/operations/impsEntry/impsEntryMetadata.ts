import { setAgGridRowData } from "components/agGridTable/utils/helper";
import * as API from "./api";

export const impsEntryMetadata = {
  form: {
    name: "atm-Confirm-MetaData",
    label: " ",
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
        isAllowed: (values) => {
          console.log(values);
          if (values?.value?.length > 12 || values?.floatValue === 0) {
            return false;
          }
          return true;
        },
      },
      isFieldFocused: true,
      required: true,
      placeholder: "EnterCustomerId",
      dependentFields: [
        "PARA_602",
        "PARA_946",
        "RETRIEVE_DATA",
        "COPY_CUSTOMER_ID",
      ],
      isReadOnly: (fieldData, dependentFields) => {
        if (dependentFields?.RETRIEVE_DATA?.value === "Y") {
          return true;
        } else {
          return false;
        }
      },
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        authState,
        dependent
      ) => {
        formState?.setIsData((old) => ({
          ...old,
          closeAlert: false,
        }));
        if (
          field?.value &&
          formState?.formMode === "new" &&
          dependent?.COPY_CUSTOMER_ID?.value !== field?.value
        ) {
          let postData = await API.validateCustId({
            SCREEN_REF: formState?.docCD,
            CUST_ID: field?.value,
          });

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
                  formState?.myRef?.current?.handleFormReset({
                    preventDefault: () => {},
                  });
                  setAgGridRowData(formState?.gridApiRef, []);
                  return {
                    CUSTOMER_ID: { value: "", isFieldFocused: true },
                    ORGINAL_NM: { value: "" },
                    UNIQUE_ID: { value: "" },
                    MOB_NO: { value: "" },
                    PAN_NO: { value: "" },
                    COPY_CUSTOMER_ID: { value: "" },
                    CONFIRMED: { value: "" },
                  };
                }
              } else {
                isReturn = true;
              }
            }
          }
          if (Boolean(isReturn)) {
            formState?.myRef?.current?.handleFormReset({
              preventDefault: () => {},
            });
            setAgGridRowData(formState?.gridApiRef, []);
            return {
              CUSTOMER_ID: {
                value: field?.value,
                ignoreUpdate: true,
                isFieldFocused: false,
              },
              ORGINAL_NM: { value: postData?.[0]?.ORIGINAL_NM },
              UNIQUE_ID: { value: postData?.[0]?.UNIQUE_ID },
              MOB_NO: { value: postData?.[0]?.MOB_NO },
              PAN_NO: { value: postData?.[0]?.PAN_NO },
              CONFIRMED: { value: postData?.[0]?.CONFIRMED },
              COMP_CD: { value: authState?.companyID },
              COPY_CUSTOMER_ID: { value: field?.value },
            };
          }
        } else if (!field?.value) {
          formState?.myRef?.current?.handleFormReset({
            preventDefault: () => {},
          });
          setAgGridRowData(formState?.gridApiRef, []);
          return {
            ORGINAL_NM: { value: "" },
            UNIQUE_ID: { value: "" },
            MOB_NO: { value: "" },
            PAN_NO: { value: "" },
            CONFIRMED: { value: "" },
            COPY_CUSTOMER_ID: { value: "" },
          };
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
      name: "ORGINAL_NM",
      label: "AcctOrignalName",
      fullWidth: true,
      isReadOnly: true,
      GridProps: {
        xs: 12,
        md: 4,
        sm: 4,
        lg: 4,
        xl: 4,
      },
    },
    {
      render: {
        componentType: "phoneNumberOptional",
      },
      name: "MOB_NO",
      label: "MobileNo",
      fullWidth: true,
      isReadOnly: true,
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
        componentType: "aadharCard",
      },
      name: "UNIQUE_ID",
      label: "UIDAadhaar",
      fullWidth: true,
      isReadOnly: true,
      GridProps: {
        xs: 12,
        md: 2,
        sm: 2,
        lg: 2,
        xl: 2,
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "", params: [""] }],
      },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "PAN_NO",
      label: "PanNo",
      fullWidth: true,
      isReadOnly: true,
      txtTransform: "uppercase",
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
        componentType: "datetimePicker",
      },
      name: "REG_DATE",
      label: "ActivationDate",
      format: "dd/MM/yyyy HH:mm:ss",
      fullWidth: true,
      isReadOnly: true,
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
        componentType: "checkbox",
      },
      name: "ACTIVE",
      label: "Active",
      fullWidth: true,
      defaultValue: true,
      validationRun: "all",
      dependentFields: ["RETRIEVE_DATA"],
      shouldExclude: (field, dependent) => {
        if (dependent?.RETRIEVE_DATA?.value === "Y") {
          return false;
        }
        return true;
      },

      postValidationSetCrossFieldValues: async (
        field,
        formState,
        authState,
        dependent
      ) => {
        if (field?.value === false) {
          return {
            DEACTIVE_DT: {
              value: authState?.workingDate,
              isFieldFocused: true,
            },
          };
        } else {
          return {
            DEACTIVE_DT: { value: "" },
          };
        }
      },
      GridProps: {
        style: { paddingTop: "35px" },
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
      name: "DEACTIVE_DT",
      fullWidth: true,
      isReadOnly: true,
      label: "DeActiveDateIMPS",
      dependentFields: ["ACTIVE", "RETRIEVE_DATA"],
      shouldExclude: (field, dependent, __) => {
        if (
          (dependent?.RETRIEVE_DATA?.value === "Y" &&
            !Boolean(dependent?.ACTIVE?.value)) ||
          (dependent?.RETRIEVE_DATA?.value === "Y" &&
            dependent?.ACTIVE?.value === "N")
        ) {
          return false;
        }
        return true;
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
        componentType: "formbutton",
      },
      name: "POPULATE",
      label: "Populate",
      ignoreInSubmit: true,
      dependentFields: ["RETRIEVE_DATA", "CUSTOMER_ID", "COPY_CUSTOMER_ID"],
      GridProps: {
        xs: 12,
        sm: 1,
        md: 1,
        lg: 1,
        xl: 1,
      },
    },

    {
      render: {
        componentType: "hidden",
      },
      name: "CONFIRMED",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "ENTERED_COMP_CD",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "ENTERED_BRANCH_CD",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "TRAN_CD",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "RETRIEVE_DATA",
      ignoreInSubmit: true,
    },

    {
      render: {
        componentType: "hidden",
      },
      name: "COPY_CUSTOMER_ID",
      ignoreInSubmit: true,
    },
  ],
};
