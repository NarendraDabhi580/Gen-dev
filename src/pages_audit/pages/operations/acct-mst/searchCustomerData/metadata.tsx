import { GridMetaDataType } from "@acuteinfo/common-base";
import { getProMiscData } from "pages_audit/pages/configuration/dynamicGridConfig/api";

export const searchCustomeDataFormMetaData = {
  form: {
    name: "searchCustomerDataForm",
    label: " ",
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
        componentType: "autocomplete",
      },
      name: "COL_NM",
      label: "Search",
      defaultValue: "ACCT_NM",
      options: () => getProMiscData("F5_CUST"),
      _optionsKey: "getProMiscData-F5_CUST",
      fullWidth: true,
      defaultOptionLabel: "Select Search",
      required: true,
      validationRun: "onChange",
      postValidationSetCrossFieldValues: async (_, formState) => {
        if (formState?.isSubmitting) return {};
        return {
          COL_VAL: { value: "" },
        };
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ThisFieldisrequired"] }],
      },
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2.5, xl: 2.5 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "COL_VAL",
      label: "Name",
      autoComplete: "off",
      required: true,
      dependentFields: ["COL_NM"],
      //@ts-ignore
      isFieldFocused: true,
      setFieldLabel(dependentFieldsValues) {
        const label =
          dependentFieldsValues["COL_NM"]?.optionData?.[0]?.label ?? "Name";
        return {
          label: label,
          placeholder: "Enter " + label,
        };
      },
      fullWidth: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ThisFieldisrequired"] }],
      },
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2.5, xl: 2.5 },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "COMP_CD",
      defaultValue: (formState, auth) => {
        return formState?.authState?.companyID ?? "";
      },
    },
    {
      render: {
        componentType: "formbutton",
      },
      name: "SEARCH",
      label: "Search",
      endsIcon: "YoutubeSearchedFor",
      rotateIcon: "scale(1.5)",
      placeholder: "",
      ignoreInSubmit: true,
      type: "text",
      isReadOnly: (val, dep, form) => {
        return form?.mutation?.isLoading ? true : false;
      },
      GridProps: {
        xs: 12,
        sm: 3,
        md: 1,
        lg: 1,
        xl: 1,
      },
    },
  ],
};

export const gridMetadata: GridMetaDataType = {
  gridConfig: {
    dense: true,
    gridLabel: " ",
    rowIdColumn: "INDEX",
    defaultColumnConfig: {
      width: 400,
      maxWidth: 450,
      minWidth: 300,
    },
    allowColumnReordering: true,
    disableSorting: false,
    hideHeader: false,
    disableGroupBy: true,
    enablePagination: true,
    pageSizes: [20, 30, 50],
    defaultPageSize: 20,
    containerHeight: {
      min: "100vh",
      max: "100vh",
    },
    occupiedHeight: {
      min: "350px",
      max: "350px",
    },
    allowColumnHiding: false,
    disableGlobalFilter: false,
    allowRowSelection: false,
    isCusrsorFocused: true,
  },
  columns: [
    {
      accessor: "CUSTOMER_ID",
      columnName: "CustomerId",
      sequence: 1,
      alignment: "left",
      componentType: "default",
      width: 100,
      minWidth: 100,
      maxWidth: 200,
    },
    {
      accessor: "ACCT_NM",
      columnName: "CustomerName",
      sequence: 2,
      alignment: "left",
      componentType: "default",
      width: 350,
      minWidth: 100,
      maxWidth: 500,
    },
    {
      accessor: "ADD1",
      columnName: "Address1",
      sequence: 3,
      alignment: "left",
      componentType: "default",
      width: 250,
      minWidth: 100,
      maxWidth: 500,
    },
    {
      accessor: "UNIQUE_ID",
      columnName: "UniqueIDAAdhar",
      sequence: 4,
      alignment: "left",
      componentType: "default",
      width: 120,
      minWidth: 100,
      maxWidth: 300,
    },
    {
      accessor: "DRIVING_LICENSE_NO",
      columnName: "drivingLiceneceNo",
      sequence: 5,
      alignment: "left",
      componentType: "default",
      width: 160,
      minWidth: 100,
      maxWidth: 300,
    },
    {
      accessor: "PASSPORT_NO",
      columnName: "PassportNo",
      sequence: 6,
      alignment: "left",
      componentType: "default",
      width: 120,
      minWidth: 100,
      maxWidth: 300,
    },
    {
      accessor: "PAN_NO",
      columnName: "PAN_NO",
      sequence: 7,
      alignment: "left",
      componentType: "default",
      width: 120,
      minWidth: 100,
      maxWidth: 300,
    },
    {
      accessor: "CONTACT2",
      columnName: "MobileNo",
      sequence: 8,
      alignment: "left",
      componentType: "default",
      width: 120,
      minWidth: 100,
      maxWidth: 300,
    },
    {
      accessor: "ELECTION_CARD_NO",
      columnName: "ElectionCard",
      sequence: 9,
      alignment: "left",
      componentType: "default",
      width: 160,
      minWidth: 100,
      maxWidth: 300,
    },
  ],
};
