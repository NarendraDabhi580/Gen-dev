import * as API from "../api";

export const lienExpireMetadata = {
  form: {
    name: "lien-expireMetadata",
    label: "LienExpire",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 3,
          md: 3,
        },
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
      select: {
        fullWidth: true,
      },
      textField: {
        fullWidth: true,
      },
      numberFormat: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: {
        componentType: "textField",
      },
      name: "BRANCH_CD",
      label: "BranchCode",
      isReadOnly: true,
      GridProps: {
        xs: 12,
        sm: 1.5,
        md: 1.5,
        lg: 1.5,
        xl: 1.5,
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_TYPE",
      label: "AccountType",
      isReadOnly: true,
      GridProps: {
        xs: 12,
        sm: 1.5,
        md: 1.5,
        lg: 1.5,
        xl: 1.5,
      },
    },

    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_CD",
      label: "AccountNumber",
      isReadOnly: true,
      GridProps: {
        xs: 12,
        sm: 2,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_NM",
      label: "AccountName",
      isReadOnly: true,
      GridProps: {
        xs: 12,
        sm: 3.5,
        md: 3.5,
        lg: 3.5,
        xl: 3.5,
      },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "LIEN_STATUS",
      label: "LienStatus",
      defaultValue: "E",
      isReadOnly: true,
      options: [
        { value: "A", label: "Active" },
        { value: "E", label: "Expired" },
      ],
      GridProps: {
        xs: 12,
        sm: 1.5,
        md: 1.5,
        lg: 1.5,
        xl: 1.5,
      },
    },
    {
      render: {
        componentType: "amountField",
      },
      name: "LIEN_AMOUNT",
      label: "LienAmount",
      isReadOnly: true,
      ignoreInSubmit: true,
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
        componentType: "autocomplete",
      },
      name: "LIEN_CD",
      label: "LienCode",
      isReadOnly: true,
      dependentFields: ["BRANCH_CD"],
      options: (dependentValue, _, __, authState) => {
        if (dependentValue?.BRANCH_CD?.value) {
          return API.lienCodeDropdown({
            COMP_CD: authState?.companyID,
            BRANCH_CD: dependentValue?.BRANCH_CD?.value,
          });
        }
        return [];
      },
      _optionsKey: (dependentValue, _, __, authState) => {
        return [
          "lienCodeDropdown",
          authState?.companyID,
          dependentValue?.BRANCH_CD?.value,
        ];
      },

      GridProps: {
        xs: 12,
        sm: 2.5,
        md: 2.5,
        lg: 2.5,
        xl: 2.5,
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "LIEN_PARENT",
      label: "ParentCodeName",
      isReadOnly: true,
      GridProps: {
        xs: 12,
        sm: 3.5,
        md: 3.5,
        lg: 3.5,
        xl: 3.5,
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "EFECTIVE_DT",
      isReadOnly: true,
      label: "EffectiveDate",
      GridProps: {
        xs: 12,
        sm: 1.5,
        md: 1.5,
        lg: 1.5,
        xl: 1.5,
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "REMOVAL_DT",
      label: "RemovalDate",
      isWorkingDate: true,
      isReadOnly: true,
      GridProps: {
        xs: 12,
        sm: 1.5,
        md: 1.5,
        lg: 1.5,
        xl: 1.5,
      },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "LIEN_REASON_CD",
      label: "Reason",
      placeholder: "Select Reason",
      dependentFields: ["BRANCH_CD"],
      options: (dependentValue, _, __, authState) => {
        if (dependentValue?.BRANCH_CD?.value) {
          return API.reasonDropdown({
            COMP_CD: authState?.companyID,
            BRANCH_CD: dependentValue?.BRANCH_CD?.value,
          });
        }
        return [];
      },
      _optionsKey: (dependentValue, _, __, authState) => {
        return [
          "reasonDropdown",
          authState?.companyID,
          dependentValue?.BRANCH_CD?.value,
        ];
      },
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
        componentType: "Remark",
      },
      name: "REMARKS",
      label: "Remarks",
      placeholder: "Enter Remarks",
      GridProps: {
        xs: 12,
        sm: 4,
        md: 4,
        lg: 4,
        xl: 4,
      },
    },
    {
      render: {
        componentType: "checkbox",
      },
      name: "CYBER_FRAUD",
      label: "CyberFraud",
      validationRun: "all",
      ignoreInSubmit: true,
      isReadOnly: true,
      GridProps: {
        xs: 3,
        sm: 2,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACKNOWLEDGEMENT_NO",
      label: "AcknowledgementNo",
      placeholder: "EnterAcknowledgementNo",
      ignoreInSubmit: true,
      dependentFields: ["CYBER_FRAUD"],
      isReadOnly: true,
      shouldExclude(fieldData, dependent) {
        if (
          Boolean(dependent?.CYBER_FRAUD?.value) ||
          dependent?.CYBER_FRAUD?.value === "Y"
        ) {
          return false;
        }
        return true;
      },

      GridProps: {
        xs: 12,
        sm: 2,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "TRANSACTION_ID",
      label: "TransactionId",
      placeholder: "EnterTransactionId",
      dependentFields: ["CYBER_FRAUD"],
      ignoreInSubmit: true,
      isReadOnly: true,
      shouldExclude(fieldData, dependent) {
        if (
          Boolean(dependent?.CYBER_FRAUD?.value) ||
          dependent?.CYBER_FRAUD?.value === "Y"
        ) {
          return false;
        }
        return true;
      },
      GridProps: {
        xs: 12,
        sm: 2,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "REPORTING_DATE",
      label: "ReportingDate",
      validationRun: "all",
      placeholder: "DD/MM/YYYY",
      dependentFields: ["CYBER_FRAUD"],
      ignoreInSubmit: true,
      isReadOnly: true,
      shouldExclude(fieldData, dependent) {
        if (
          Boolean(dependent?.CYBER_FRAUD?.value) ||
          dependent?.CYBER_FRAUD?.value === "Y"
        ) {
          return false;
        }
        return true;
      },
      GridProps: {
        xs: 12,
        sm: 2,
        md: 2,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "SR_CD",
    },
  ],
};
