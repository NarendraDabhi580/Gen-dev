import { MasterDetailsMetaData } from "@acuteinfo/common-base";
import { getClearingCentreDDW } from "../chequeReturnAuto/api";

export const masterDtlFormMetadata: MasterDetailsMetaData = {
  masterForm: {
    form: {
      name: "InwardClearingAutoForm",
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
      },
    },
    fields: [
      {
        render: { componentType: "autocomplete" },
        name: "TRAN_CD",
        placeholder: "clearingCentre",
        label: "clearingCentre",
        runExternalFunction: true,
        validationRun: "onChange",
        isFieldFocused: true,
        options: (dependentValue, formState, _, authState) => {
          return getClearingCentreDDW({
            COMP_CD: authState?.companyID,
            BRANCH_CD: authState?.user?.branchCode,
          });
        },
        _optionsKey: (_, __, ___, authState) => {
          return [
            "getClearingCenterDDW",
            authState?.companyID,
            authState?.user?.branchCode,
          ];
        },
        shouldExclude: (val1, dependentFields, formState) => {
          return formState?.refId?.current;
        },
        fullWidth: true,
        GridProps: { xs: 2, sm: 2, md: 2, lg: 3, xl: 3 },
      },
      {
        render: {
          componentType: "formbutton",
        },
        name: "FETCH",
        label: "fetchInward",
        GridProps: { lg: 1, xl: 1 },
        dependentFields: ["TRAN_CD"],
        shouldExclude: (val1, dependentFields, formState) => {
          if (!dependentFields?.TRAN_CD?.value) {
            return true;
          } else if (dependentFields?.TRAN_CD?.optionData[0]?.CTS_APP === "N") {
            return true;
          } else if (formState?.refId?.current) {
            return true;
          } else return false;
        },
      },
      {
        render: {
          componentType: "formbutton",
        },
        name: "OPEN",
        label: "Open",
        GridProps: { lg: 1, xl: 1 },
        dependentFields: ["TRAN_CD"],
        shouldExclude: (val1, dependentFields, formState) => {
          if (dependentFields?.TRAN_CD?.optionData[0]?.CTS_APP === "Y") {
            return true;
          } else if (formState?.refId?.current) {
            return true;
          } else return false;
        },
      },
      {
        render: {
          componentType: "formbutton",
        },
        name: "IMPORT",
        label: "Import",
        GridProps: { lg: 1, xl: 1 },
        dependentFields: ["TRAN_CD"],
        shouldExclude: (val1, dependentFields, formState) => {
          return formState?.refId?.current;
        },
      },
      {
        render: {
          componentType: "spacer",
        },
        name: "SPACER1",
        GridProps: { lg: 1, xl: 1 },
      },
      {
        render: {
          componentType: "formbutton",
        },
        name: "PROCESS",
        label: "process",
        GridProps: { lg: 1, xl: 1 },
        shouldExclude: (val1, dependentFields, formState) => {
          return formState?.refId?.current === false;
        },
      },
      {
        render: {
          componentType: "formbutton",
        },
        name: "REVERTBACK",
        label: "revertBack",
        GridProps: { lg: 1, xl: 1 },
        isReadOnly(fieldData, dependentFieldsValues, formState) {
          return formState?.refId?.current;
        },
      },
      {
        render: {
          componentType: "numberFormat",
        },
        name: "COMPRESSION_RATIO",
        label: "CompressionRatio",
        placeholder: "CompressionRatio",
        defaultValue: "25",
        fullWidth: true,
        GridProps: {
          xs: 1,
          sm: 1,
          md: 1,
          lg: 1,
          xl: 1,
        },
        dependentFields: ["TRAN_CD"],
        maxLength: 3,
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          formState.setDataOnFieldChange("RATIO", {
            COMPRESSION_RATIO: currentField?.value,
          });
        },
        shouldExclude: (val1, dependentFields) => {
          if (dependentFields?.TRAN_CD?.optionData?.[0]?.CTS_APP === "Y") {
            return false;
          }
          return true;
        },
      },
    ],
  },
  detailsGrid: {
    gridConfig: {
      dense: true,
      gridLabel: "",
      rowIdColumn: "TRAN_CD",
      defaultColumnConfig: { width: 350, minWidth: 300, maxWidth: 400 },
      allowColumnReordering: true,
      hideHeader: false,
      disableGroupBy: true,
      enablePagination: false,
      containerHeight: { min: "50vh", max: "50vh" },
      allowRowSelection: false,
      disableGlobalFilter: true,
      hiddenFlag: "_hidden",
      disableLoader: true,
    },
    columns: [
      {
        accessor: "SR_CD",
        columnName: "SrNo",
        componentType: "default",
        sequence: 1,
        alignment: "right",
        width: 60,
        minWidth: 50,
        maxWidth: 120,
        isAutoSequence: true,
      },
      {
        accessor: "TOTAL_RECORD",
        columnName: "record",
        sequence: 3,
        alignment: "right",
        componentType: "default",
        footerIsMultivalue: false,
        isTotalWithCurrency: true,
        footerLabel: "Total Records: ",
        width: 150,
        minWidth: 150,
        maxWidth: 150,
      },
      {
        accessor: "ACT_FLAG",
        columnName: "",
        sequence: 3,
        alignment: "center",
        componentType: "editableCheckbox",
        width: 110,
        minWidth: 100,
        maxWidth: 200,
      },
      {
        accessor: "FILE_NM",
        columnName: "File",
        sequence: 1,
        alignment: "left",
        componentType: "default",
        width: 300,
        minWidth: 300,
        maxWidth: 320,
      },

      {
        accessor: "PATH",
        columnName: "path",
        sequence: 5,
        alignment: "left",
        componentType: "default",
        width: 300,
        minWidth: 300,
        maxWidth: 320,
      },
    ],
  },
};
