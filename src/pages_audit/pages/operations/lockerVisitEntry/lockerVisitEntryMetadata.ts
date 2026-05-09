import { getPersonDetails, getPersonList, getProMiscData } from "./api";
import { format } from "date-fns";

export const lockerVisitEntry = {
  form: {
    name: "lockerVisitEntry",
    label: "",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    hideHeader: true,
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
      textField: { fullWidth: true },
      select: { fullWidth: true },
      datePicker: { fullWidth: true },
      numberFormat: { fullWidth: true },
      inputMask: { fullWidth: true },
      datetimePicker: { fullWidth: true },
    },
  },
  fields: [
    {
      render: {
        componentType: "datePicker",
      },
      name: "TRAN_DT",
      label: "TranDt",
      placeholder: "",
      format: "dd/MM/yyyy",
      isReadOnly: true,
      GridProps: { xs: 12, sm: 12, md: 3, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "OLDREMARKS",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "OLDOPERSTATUS",
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "TRAN_CD",
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "OPER_STATUS",
      label: "operationStatus",
      isFieldFocused: true,
      options: () => getProMiscData("LOCOPERATION"),
      _optionsKey: "getProMiscData-LOCOPERATION",
      required: true,
      validationRun: "onChange",
      defaultValue: "I",
      postValidationSetCrossFieldValues: async (currentField, formState) => {
        if (formState?.isSubmitting) return {};
        const currentTime = format(new Date(), "HH:mm:ss");

        const statusMessages: Record<string, string> = {
          I: "chekedIn",
          O: "chekedOut",
        };

        const messageKey = statusMessages[currentField?.value ?? ""];

        if (messageKey) {
          await formState?.MessageBox({
            messageTitle: "operstatustitle",
            message: messageKey,
            icon: "INFO",
          });
        }

        return {
          CL_TIME: { value: currentTime },
          ST_TIME: { value: currentTime },
          PERSON_NAME: { value: "" },
          PERSON_LIST: { value: "" },
          REMARKS: { value: "" },
        };
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ThisFieldisrequired"] }],
      },
      GridProps: { xs: 12, sm: 6, md: 3, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "PERSON_LIST",
      label: "personList",
      defaultValue: "",
      fullWidth: true,
      options: () => getPersonList(),
      disableCaching: true,
      required: true,
      validationRun: "onChange",
      dependentFields: ["OPER_STATUS"],
      shouldExclude(fieldData, dependentFieldsValues, formState) {
        if (dependentFieldsValues?.OPER_STATUS?.displayValue != "O") {
          return true;
        } else {
          return false;
        }
      },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authState,
        dependentFieldValues
      ) => {
        if (formState?.isSubmitting) return {};
        let selectedList = currentField?.optionData?.find(
          (item) => item.value === currentField.value
        );
        let personDetails = await getPersonDetails({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode ?? "",
          TRAN_CD: selectedList?.value ?? "",
        });
        return {
          PERSON_NAME: { value: personDetails?.PERSON_NAME || "" },
          REMARKS: { value: personDetails?.REMARKS || "" },
          OLDREMARKS: { value: personDetails?.REMARKS || "" },
          OLDOPERSTATUS: { value: personDetails?.OPER_STATUS || "" },
          TRAN_CD: { value: personDetails?.TRAN_CD || "" },
        };
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["personListIsRequired"] }],
      },
      GridProps: { xs: 12, sm: 6, md: 3, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "PERSON_NAME",
      fullWidth: true,
      dependentFields: ["OPER_STATUS"],
      label: "PersonName",
      required: true,
      placeholder: "PersonName",
      isReadOnly(fieldData, dependentFieldsValues, formState) {
        if (dependentFieldsValues?.OPER_STATUS?.value === "O") {
          return true;
        } else {
          return false;
        }
      },
      validate: (currentField, dependentField) => {
        if (
          dependentField?.OPER_STATUS?.value === "I" &&
          !currentField?.value
        ) {
          return "personNameIsRequired";
        }
        return "";
      },
      GridProps: { xs: 12, sm: 3, md: 3, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "SIGNATURE",
      label: "Signature",
      dependentFields: ["OPER_STATUS"],
      shouldExclude(fieldData, dependentFields, fs) {
        if (fs?.flag === "Y" && dependentFields?.OPER_STATUS?.value === "I") {
          return false;
        }
        return true;
      },
      GridProps: {
        xs: 12,
        sm: 3,
        md: 1.8,
        lg: 1.5,
        xl: 1.5,
      },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "REMARKS",
      label: "Remark",
      placeholder: "EnterRemarks",
      maxLength: 300,
      preventSpecialChars: () => {
        return sessionStorage.getItem("specialChar") || "";
      },
      GridProps: { xs: 12, sm: 6, md: 3, lg: 3, xl: 3 },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "ST_TIME",
      label: "timeIn",
      placeholder: "",
      autoComplete: "off",
      isReadOnly: true,
      dependentFields: ["OPER_STATUS"],
      shouldExclude: (_, dependentFieldsValues, __) => {
        if (dependentFieldsValues?.OPER_STATUS?.displayValue === "O") {
          return true;
        } else {
          return false;
        }
      },
      GridProps: { xs: 12, sm: 6, md: 3, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "CL_TIME",
      label: "timeOut",
      dependentFields: ["OPER_STATUS"],
      placeholder: "",
      autoComplete: "off",
      isReadOnly: true,
      shouldExclude: (_, dependentFieldsValues, __) => {
        if (dependentFieldsValues?.OPER_STATUS?.displayValue != "O") {
          return true;
        } else {
          return false;
        }
      },
      GridProps: { xs: 12, sm: 6, md: 3, lg: 3, xl: 3 },
    },
  ],
};
