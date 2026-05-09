import { lienCodeDropdown, reasonDropdown } from "../api";

export const lienconfirmFormMetaData = {
  form: {
    name: "lien-confirmation-form",
    label: "ConfirmationDetail",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    hideHeader: true,
    render: {
      ordering: "auto",
      // ordering: "sequence",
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
          height: "35vh",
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
        componentType: "textField",
      },
      name: "BRANCH_CD",
      fullWidth: true,
      label: "BranchCode",
      GridProps: {
        xs: 12,
        sm: 2,
        md: 1.5,
        lg: 1,
        xl: 1,
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_TYPE",
      fullWidth: true,
      label: "AccountType",
      GridProps: {
        xs: 12,
        sm: 2,
        md: 1.5,
        lg: 1,
        xl: 1,
      },
    },

    {
      render: {
        componentType: "textField",
      },
      label: "AccountNumber",
      name: "ACCT_CD",
      fullWidth: true,
      GridProps: {
        xs: 12,
        sm: 3.5,
        md: 2.5,
        lg: 2,
        xl: 2,
      },
    },
    {
      render: {
        componentType: "textField",
      },
      label: "AccountName",
      name: "ACCT_NM",
      fullWidth: true,
      GridProps: {
        xs: 12,
        sm: 4.5,
        md: 4.5,
        lg: 4,
        xl: 4,
      },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      name: "LIEN_STATUS",
      label: "LienStatus",
      options: [
        { value: "A", label: "Active" },
        { value: "E", label: "Expired" },
      ],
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
      name: "LIEN_AMOUNT",
      label: "LienAmount",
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
        componentType: "autocomplete",
      },
      name: "LIEN_CD",
      label: "LienCode",
      dependentFields: ["BRANCH_CD"],
      options: (dependentValue, _, __, authState) => {
        if (dependentValue?.BRANCH_CD?.value) {
          return lienCodeDropdown({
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
      name: "PARENT_CD_NM",
      label: "ParentCodeName",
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
        componentType: "datePicker",
      },
      name: "EFECTIVE_DT",
      label: "EffectiveDate",
      placeholder: "DD/MM/YYYY",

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
      name: "REMOVAL_DT",
      label: "RemovalDate",
      placeholder: "DD/MM/YYYY",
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
        componentType: "autocomplete",
      },
      name: "LIEN_REASON_CD",
      label: "Reason",
      dependentFields: ["BRANCH_CD"],
      options: (dependentValue, _, __, authState) => {
        if (dependentValue?.BRANCH_CD?.value) {
          return reasonDropdown({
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
        sm: 4,
        md: 4,
        lg: 4,
        xl: 4,
      },
    },

    {
      render: {
        componentType: "Remark",
      },
      name: "REMARKS",
      label: "Remarks",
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
      ignoreInSubmit: true,
      GridProps: {
        xs: 3,
        sm: 3.5,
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
      ignoreInSubmit: true,
      dependentFields: ["CYBER_FRAUD"],
      shouldExclude: (fieldData, dependent) =>
        dependent?.CYBER_FRAUD?.value !== "Y",
      GridProps: {
        xs: 12,
        sm: 4,
        md: 3.2,
        lg: 3.2,
        xl: 3.2,
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "TRANSACTION_ID",
      label: "TransactionId",
      ignoreInSubmit: true,
      dependentFields: ["CYBER_FRAUD"],
      shouldExclude: (fieldData, dependent) =>
        dependent?.CYBER_FRAUD?.value !== "Y",
      GridProps: {
        xs: 12,
        sm: 4,
        md: 3.2,
        lg: 3.2,
        xl: 3.2,
      },
    },
    {
      render: {
        componentType: "datePicker",
      },
      name: "REPORTING_DATE",
      label: "ReportingDate",
      ignoreInSubmit: true,
      dependentFields: ["CYBER_FRAUD"],
      shouldExclude: (fieldData, dependent) =>
        dependent?.CYBER_FRAUD?.value !== "Y",
      GridProps: {
        xs: 12,
        sm: 3.5,
        md: 2,
        lg: 1.9,
        xl: 1.9,
      },
    },
  ],
};
