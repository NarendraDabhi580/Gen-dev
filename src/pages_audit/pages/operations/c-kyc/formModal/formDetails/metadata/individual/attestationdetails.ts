import { GridMetaDataType } from "@acuteinfo/common-base";
import * as API from "../../../../api";
import { isValid } from "date-fns";
import { GeneralAPI } from "registry/fns/functions";
export const attestation_detail_meta_data = (state) => ({
  form: {
    name: "attestation_details_form",
    label: "",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 6,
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
        componentType: "autocomplete",
      },
      runExternalFunction: true,
      name: "RCV_DOC_TYPE",
      label: "TypeOfDocSubmitted",
      options: async () => await GeneralAPI.getPMISCData("CKYC_RCVDOCTYPE"),
      _optionsKey: () => ["getPMISCData-CKYC_RCVDOCTYPE"],
      required: true,
      validate: (columnValue, dependent, formState) => {
        if (!Boolean(columnValue?.value) && state?.formmodectx !== "view") {
          return "TypesofDocSubmittedIsRequired";
        }
        return "";
      },
      isFieldFocused: true,
      placeholder: "TypeOfDocSubmitted",
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      runExternalFunction: true,
      options: [
        { label: "YES", value: "Y" },
        { label: "NO", value: "N" },
      ],
      name: "IPV_FLAG",
      label: "KYCVerificationFlag",
      required: true,
      validate: (columnValue, dependent, formState) => {
        if (!Boolean(columnValue?.value) && state?.formmodectx !== "view") {
          return "KYCVerificationFlagIsRequired";
        }
        return "";
      },
      placeholder: "KYCVerificationFlag",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      runExternalFunction: true,
      options: async () => await API.getRiskCateg({ CALLFROM: "ATTESTATION" }),
      _optionsKey: () => ["getRiskCateg-ATTESTATION"],
      name: "RISK_CATEG",
      label: "RiskCategory",
      isReadOnly: true,
      placeholder: "SelectRiskCategory",
      defaultOptionLabel: "SelectRiskCategory",
      type: "text",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "autocomplete",
      },
      runExternalFunction: true,
      name: "IPV_EMP_CODE",
      label: "KYCVerificationEmpCode",
      options: API.getEmpCodeList,
      _optionsKey: () => ["getEmpCodeList"],
      enableVirtualized: true,
      placeholder: "KYCVerificationEmpCode",
      runPostValidationHookAlways: true,
      isReadOnly: (current, dependent, formState) => {
        return !Boolean(
          formState?.state?.tabsApiResctx?.[0]?.ENABLE_IPV_EMP_CODE === "Y"
        );
      },
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        ___,
        dependentFieldsValues
      ) => {
        if (formState?.isSubmitting) return {};
        return {
          IPV_NAME: {
            value: field?.optionData?.[0]?.DESCRIPTION ?? "",
            isFieldFocused: false,
            ignoreUpdate: false,
          },
          IPV_EMP_DESIG: {
            value: field?.optionData?.[0]?.GROUP_NAME ?? "",
            isFieldFocused: false,
            ignoreUpdate: false,
          },
        };
      },
      validate: (columnValue, dependent, formState) => {
        if (
          Boolean(
            formState?.state?.tabsApiResctx?.[0]?.ENABLE_IPV_EMP_CODE === "Y"
          ) &&
          columnValue?.value === ""
        ) {
          return "KYCVerificationEmpCodeRequired";
        }
        return "";
      },
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      runExternalFunction: true,
      name: "IPV_NAME",
      label: "KYCVerificationEmpName",
      placeholder: "KYCVerificationEmpName",
      isReadOnly: true,
      txtTransform: "uppercase",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      runExternalFunction: true,
      name: "IPV_EMP_DESIG",
      label: "KYCVerificationEmpDesignation",
      placeholder: "KYCVerificationEmpDesignation",
      isReadOnly: true,
      txtTransform: "uppercase",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      runExternalFunction: true,
      name: "IPV_BRANCH",
      label: "KYCVerificationBranch",
      placeholder: "KYCVerificationBranch",
      isReadOnly: true,
      txtTransform: "uppercase",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      runExternalFunction: true,
      name: "IPV_DATE",
      label: "KYCVerificationDate",
      placeholder: "KYCVerificationDate",
      isReadOnly: true,
      format: "dd/MM/yyyy HH:mm:ss",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      runExternalFunction: true,
      name: "ORG_CODE",
      label: "OrganizationCode",
      placeholder: "OrganizationCode",
      isReadOnly: true,
      txtTransform: "uppercase",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      runExternalFunction: true,
      name: "ORG_NAME",
      label: "OrganizationName",
      placeholder: "OrganizationName",
      isReadOnly: true,
      txtTransform: "uppercase",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      runExternalFunction: true,
      name: "PLACE_OF_DECLARE",
      label: "PlaceOfDeclaration",
      placeholder: "PlaceOfDeclaration",
      isReadOnly: true,
      txtTransform: "uppercase",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
    {
      render: {
        componentType: "datePicker",
      },
      runExternalFunction: true,
      name: "DATE_OF_DECLARE",
      label: "DateOfDeclaration",
      isReadOnly: true,
      placeholder: "DateOfDeclaration",
      format: "dd/MM/yyyy HH:mm:ss",
      GridProps: { xs: 12, sm: 4, md: 3, lg: 2.4, xl: 2 },
    },
  ],
});

export const attest_history_meta_data: GridMetaDataType = {
  gridConfig: {
    dense: true,
    gridLabel: "Attestation History",
    rowIdColumn: "SR_CD",
    defaultColumnConfig: {
      width: 150,
      maxWidth: 250,
      minWidth: 100,
    },
    allowColumnReordering: true,
    disableSorting: false,
    hideHeader: false,
    disableGroupBy: true,
    enablePagination: true,
    pageSizes: [10, 20, 30],
    defaultPageSize: 10,
    allowRowSelection: false,
    containerHeight: {
      min: "42vh",
      max: "65vh",
    },
    allowFilter: false,
    allowColumnHiding: false,
  },
  columns: [
    {
      accessor: "RCV_DOC_TYPE_DISP",
      columnName: "TypeOfDocSubmitted",
      sequence: 1,
      alignment: "left",
      componentType: "default",
      width: 300,
      minWidth: 300,
      maxWidth: 580,
    },
    {
      accessor: "IPV_FLAG_DISP",
      columnName: "KYCVerificationFlag",
      sequence: 2,
      alignment: "left",
      componentType: "default",
      width: 140,
      minWidth: 120,
      maxWidth: 200,
    },
    {
      accessor: "RISK_CATEG_DISP",
      columnName: "RiskCategory",
      sequence: 3,
      alignment: "left",
      componentType: "default",
      width: 100,
      minWidth: 80,
      maxWidth: 150,
    },
    {
      accessor: "IPV_EMP_CODE",
      columnName: "KYCVerificationEmpCode",
      sequence: 4,
      alignment: "left",
      componentType: "default",
      width: 180,
      minWidth: 150,
      maxWidth: 200,
    },
    {
      accessor: "IPV_NAME",
      columnName: "KYCVerificationEmpName",
      sequence: 5,
      alignment: "left",
      componentType: "default",
      width: 180,
      minWidth: 180,
      maxWidth: 250,
    },
    {
      accessor: "IPV_EMP_DESIG",
      columnName: "KYCVerificationEmpDesignation",
      sequence: 6,
      alignment: "left",
      componentType: "default",
      width: 215,
      minWidth: 200,
      maxWidth: 250,
    },
    {
      accessor: "IPV_BRANCH",
      columnName: "BranchName",
      sequence: 7,
      alignment: "left",
      componentType: "default",
      width: 200,
      minWidth: 240,
      maxWidth: 300,
    },
    {
      accessor: "IPV_DATE",
      columnName: "IPVDate",
      sequence: 8,
      alignment: "center",
      componentType: "date",
      dateFormat: "dd/MM/yyyy HH:mm:ss",
      width: 150,
      minWidth: 140,
      maxWidth: 200,
    },
    {
      accessor: "ORG_CODE",
      columnName: "ORGCode",
      sequence: 9,
      alignment: "left",
      componentType: "default",
      width: 140,
      minWidth: 140,
      maxWidth: 180,
    },
    {
      accessor: "ORG_NAME",
      columnName: "ORGName",
      sequence: 10,
      alignment: "left",
      componentType: "default",
      width: 200,
      minWidth: 240,
      maxWidth: 300,
    },
    {
      accessor: "PLACE_OF_DECLARE",
      columnName: "PlaceOfDeclaration",
      sequence: 11,
      alignment: "left",
      componentType: "default",
      width: 200,
      minWidth: 240,
      maxWidth: 300,
    },
    {
      accessor: "DATE_OF_DECLARE",
      columnName: "DateOfDeclaration",
      sequence: 12,
      alignment: "center",
      componentType: "date",
      dateFormat: "dd/MM/yyyy HH:mm:ss",
      width: 150,
      minWidth: 150,
      maxWidth: 200,
    },
  ],
};
