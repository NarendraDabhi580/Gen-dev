import {
  GridMetaDataType,
  lessThanDate,
  MetaDataType,
} from "@acuteinfo/common-base";
import { isValid } from "date-fns";

export const AgentRetrieveFormMetadata: MetaDataType = {
  form: {
    name: "agentRetrievalForm",
    label: "",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 12,
          md: 12,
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
        componentType: "datePicker",
      },
      name: "SELECTED_DATE",
      label: "GeneralFromDate",
      format: "dd/MM/yyyy",
      placeholder: "DD/MM/YYYY",
      fullWidth: true,
      validate: (field, _, formState) => {
        if (Boolean(field?.value) && !isValid(field?.value)) {
          return "Mustbeavaliddate";
        }
        if (
          lessThanDate(new Date(formState?.workingDate), field?.value, {
            ignoreTime: true,
          })
        ) {
          return "TransactionDateCannotGreaterThanTodayDate";
        }
        return "";
      },
      GridProps: {
        xs: 12,
        sm: 6,
        md: 3,
        lg: 3,
        xl: 3,
      },
    },
  ],
};

export const AgentRetrieveGridMetaData: GridMetaDataType = {
  gridConfig: {
    dense: true,
    gridLabel: "SelectAgent",
    rowIdColumn: "AGENT_CD",
    defaultColumnConfig: {
      width: 200,
      maxWidth: 300,
      minWidth: 120,
    },
    allowColumnReordering: false,
    hideHeader: false,
    disableGroupBy: true,
    enablePagination: false,
    containerHeight: {
      min: "70vh",
      max: "70vh",
    },
    occupiedHeight: {
      min: "185px",
      max: "185px",
    },
    isCusrsorFocused: true,
    allowRowSelection: false,
    footerNote: "DoubleClickToSelectAgent",
  },

  columns: [
    {
      accessor: "SR_NO",
      columnName: "SrNo",
      sequence: 1,
      alignment: "left",
      componentType: "default",
      width: 80,
      minWidth: 60,
      maxWidth: 100,
      isAutoSequence: true,
    },
    {
      accessor: "AGENT_CD",
      columnName: "Agent Code",
      sequence: 2,
      alignment: "left",
      componentType: "default",
      width: 150,
      minWidth: 120,
      maxWidth: 200,
    },
    {
      accessor: "AGENT_NM",
      columnName: "Agent Name",
      sequence: 3,
      alignment: "left",
      componentType: "default",
      width: 300,
      minWidth: 200,
      maxWidth: 800,
    },
  ],
};
