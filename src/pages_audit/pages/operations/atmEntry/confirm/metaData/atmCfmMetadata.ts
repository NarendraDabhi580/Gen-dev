export const atmCfmMetadata = {
  masterForm: {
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
          componentType: "typography",
        },
        name: "TOTAL",
        label: "",
        fullWidth: true,
        shouldExclude: (field) => {
          if (field?.value) {
            return false;
          }
          return true;
        },
        TypographyProps: { variant: "subtitle2" },
        GridProps: {
          xs: 12,
          sm: 12,
          md: 12,
          lg: 12,
          xl: 12,
          pt: "6px !important",
        },
      },
      {
        render: {
          componentType: "_accountNumber",
        },
        branchCodeMetadata: {
          name: "BRANCH_CD",
          GridProps: {
            xs: 12,
            sm: 4,
            md: 2.5,
            lg: 2.5,
            xl: 2.5,
          },
          placeholder: "",
        },
        accountTypeMetadata: {
          name: "ACCT_TYPE",
          fullWidth: true,
          placeholder: "",
          GridProps: {
            xs: 12,
            sm: 4,
            md: 2.5,
            lg: 2.5,
            xl: 2.5,
          },
        },
        accountCodeMetadata: {
          fullWidth: true,
          placeholder: "",
          GridProps: {
            xs: 12,
            sm: 5,
            md: 3,
            lg: 3,
            xl: 3,
          },
          name: "ACCT_CD",
          render: {
            componentType: "textField",
          },
        },
      },

      {
        render: {
          componentType: "textField",
        },
        name: "ACCOUNT_NAME",
        label: "AccountName",
        fullWidth: true,
        GridProps: {
          xs: 12,
          sm: 7,
          md: 4,
          lg: 4,
          xl: 4,
        },
      },

      {
        render: {
          componentType: "numberFormat",
        },
        name: "CUSTOMER_ID",
        label: "CustomerId",
        placeholder: "",
        fullWidth: true,
        GridProps: {
          xs: 12,
          sm: 3,
          md: 2.5,
          lg: 2.5,
          xl: 2.5,
        },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "ORGINAL_NM",
        label: "AcctOrignalName",

        fullWidth: true,
        GridProps: {
          xs: 12,
          sm: 4.5,
          md: 4.5,
          lg: 4.5,
          xl: 4.5,
        },
      },
      {
        render: {
          componentType: "textField",
        },
        name: "ACCT_NM",
        label: "NameOnCard",
        fullWidth: true,
        GridProps: {
          xs: 12,
          sm: 4.5,
          md: 5,
          lg: 5,
          xl: 5,
        },
      },

      {
        render: {
          componentType: "numberFormat",
        },
        name: "MOBILE_NO",
        fullWidth: true,
        label: "MobileNo",
        GridProps: {
          xs: 12,
          sm: 3,
          md: 2.5,
          lg: 2.5,
          xl: 2.5,
        },
      },
      {
        render: {
          componentType: "checkbox",
        },
        name: "SMS_ALERT",
        label: "SMSAlert",
        fullWidth: true,
        GridProps: {
          xs: 6,
          sm: 3,
          md: 2.5,
          lg: 2.5,
          xl: 2.5,
        },
      },
      {
        render: {
          componentType: "spacer",
        },
        fullWidth: true,
        name: "SPACER",
        GridProps: {
          xs: 0.9,
          sm: 3.5,
          md: 5,
          lg: 5.5,
          xl: 5.5,
        },
      },
      {
        render: {
          componentType: "formbutton",
        },
        name: "CARD_PRINT",
        label: "CardPrinting",
        fullWidth: true,
        ignoreInSubmit: true,
        GridProps: {
          xs: 5,
          sm: 2.5,
          md: 2,
          lg: 1.5,
          xl: 1.5,
        },
      },
    ],
  },

  detailsGrid: {
    gridConfig: {
      dense: true,
      gridLabel: " ",
      rowIdColumn: "ID_SR_NO",
      searchPlaceholder: "Accounts",
      defaultColumnConfig: {
        width: 150,
        maxWidth: 250,
        minWidth: 100,
      },
      allowColumnReordering: true,
      disableSorting: false,
      // hideHeader: false,
      hideFooter: true,
      disableGroupBy: true,
      // hiddenFlag: "_hidden",
      enablePagination: false,
      pageSizes: [10, 20, 30],
      defaultPageSize: 10,
      containerHeight: {
        min: "calc(100vh - 477px)",
        max: "calc(100vh - 477px)",
      },
      allowFilter: false,
      allowColumnHiding: false,
      allowRowSelection: false,
    },
    // filters: [],
    columns: [
      {
        accessor: "SRNO",
        columnName: "SrNo",
        sequence: 1,
        componentType: "default",
        width: 75,
        minWidth: 50,
        maxWidth: 100,
        isAutoSequence: true,
      },
      {
        accessor: "REQ_DT",
        columnName: "RequestDate",
        sequence: 2,
        componentType: "date",
        dateFormat: "dd/MM/yyyy",
        width: 120,
        maxWidth: 200,
        minWidth: 150,
      },
      {
        accessor: "DISPLAY_STATUS",
        columnName: "CardStatus",
        componentType: "default",
        sequence: 2,
        alignment: "left",
        width: 100,
        minWidth: 200,
        maxWidth: 400,
      },

      {
        accessor: "DISPLAY_CARD_ISSUE_TYPE",
        columnName: "IssueTo",
        sequence: 4,
        componentType: "default",
        width: 120,
        alignment: "left",
      },
      {
        accessor: "CUSTOMER_ID",
        columnName: "CustomerId",
        sequence: 5,
        componentType: "default",
        width: 120,
        alignment: "left",
      },
      {
        accessor: "CUSTOMER_NM",
        columnName: "CustomerName",
        sequence: 6,
        componentType: "default",
        width: 130,
        maxWidth: 160,
        minWidth: 90,
        alignment: "left",
      },
      {
        accessor: "ISSUE_DT",
        columnName: "IssueRejectDate",
        sequence: 7,
        componentType: "date",
        width: 120,
        alignment: "center",
      },

      {
        accessor: "CITIZEN_ID",
        columnName: "CitizenId",
        sequence: 8,
        componentType: "default",
        width: 120,
        alignment: "left",
      },
      {
        accessor: "M_CARD_NO",
        columnName: "CardNo",
        sequence: 9,
        componentType: "default",
        width: 160,
        alignment: "left",
        showTooltip: true,
        customTooltipValue: "CARD_NO_UNMASK",
      },
      {
        accessor: "CARD_TYPE_DISP",
        columnName: "CardType",
        sequence: 10,
        componentType: "default",
        alignment: "left",
        width: 120,
      },
      {
        accessor: "CARD_TYPE",
        columnName: "CardType",
        sequence: 10,
        componentType: "default",
        alignment: "left",
        width: 120,
        isVisible: false,
      },
      {
        accessor: "EXPIRE_DT",
        columnName: "ExpireDate",
        sequence: 12,
        componentType: "date",
        alignment: "center",
        // dateFormat: "dd/MM/yyyy",
        width: 120,
      },
      {
        accessor: "REMARKS",
        columnName: "Remarks",
        sequence: 11,
        componentType: "default",
        alignment: "left",
        width: 220,
      },
      {
        accessor: "DEACTIVE_DT",
        columnName: "DeactiveDate",
        sequence: 12,
        componentType: "date",
        alignment: "center",
        // dateFormat: "dd/MM/yyyy",
        width: 155,
      },
      {
        accessor: "_hidden",
        columnName: "delete",
        sequence: 12,
        componentType: "deleteRowCell",
        width: 120,
        isVisible: false,
      },
    ],
  },
};
