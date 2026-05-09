export const rtgsNeftTrnsRetrievalMetadata: any = {
  bottomGridConfig: {
    isBottomVisible: true,
    isHideColumnHeader: false,
    reqParameters: [
      {
        displayValue: "BRANCH_CD",
        displayLabel: "BranchCode",
        accessorName: "BRANCH_CD",
        dataValue: "BRANCH_CD",
      },
    ],
    apiUrl: "GETBRANCHDDDW",

    bottomColumns: [
      {
        minWidth: "50",
        id: "COMP_CD",
        label: "Company Code",
      },
      {
        minWidth: "50",
        id: "BRANCH_CD",
        label: "Branch Code",
      },
      {
        minWidth: "150",
        id: "BRANCH_NM",
        label: "Branch Name",
      },
      {
        minWidth: "50",
        id: "STATUS",
        label: "Status",
      },
    ],
    isSelctionRequiredB: true,
    buttonStyle: {
      display: "flex",
      justifyContent: "flex-end",
    },
    tableStyle: {
      "& .MuiTableContainer-root": {
        maxHeight: "40vh",
      },
    },
    bottomMessageData: {
      icon: "WARNING",
      messageTitle: "Alert",
      message: "Please Select a Branch.",
    },
    isHideHeader: true,
  },
  formConfig: {
    hideHeader: false,
    formMetadata: {
      form: {
        resetFieldOnUnmount: false,
        name: "retrieve-rpt-metadata",
        submitAction: "home",
        validationRun: "onBlur",
        componentProps: {
          datetimePicker: {
            fullWidth: true,
          },
          select: {
            fullWidth: true,
          },
          numberFormat: {
            fullWidth: true,
          },
          datePicker: {
            fullWidth: true,
          },
          inputMask: {
            fullWidth: true,
          },
          textField: {
            fullWidth: true,
          },
        },
        label: "RetrieveInformation",
        render: {
          ordering: "auto",
          renderType: "simple",
          gridConfig: {
            container: {
              spacing: "10px",
              direction: "row",
            },
            item: {
              md: "4",
              sm: "4",
              xs: "12",
            },
          },
        },
      },
      fields: [
        {
          fullWidth: true,
          isWorkingDate: true,
          name: "FROM_DT",
          format: "dd/MM/yyyy",
          GridProps: {
            xl: "4",
            md: "4",
            sm: "4",
            xs: "12",
            lg: "4",
          },
          dependentFields: ["A_RET_FLAG"],
          label: "GeneralFromDate",
          placeholder: "DD/MM/YYYY",
          isFieldFocused: true,
          render: {
            componentType: "datePicker",
          },
          required: true,
          schemaValidation: {
            type: "string",
            rules: [
              {
                name: "required",
                params: ["This Field is required."],
              },
            ],
          },
        },
        {
          fullWidth: true,
          isWorkingDate: true,
          name: "TO_DT",
          format: "dd/MM/yyyy",
          runValidationOnDependentFieldsChange: true,
          GridProps: {
            xl: "4",
            md: "4",
            sm: "4",
            xs: "12",
            lg: "4",
          },
          dependentFields: ["FROM_DT", "A_RET_FLAG"],
          label: "GeneralToDate",
          placeholder: "DD/MM/YYYY",
          render: {
            componentType: "datePicker",
          },
          required: true,
          schemaValidation: {
            type: "string",
            rules: [
              {
                name: "required",
                params: ["This Field is required."],
              },
            ],
          },
        },
      ],
    },
    formVisible: true,
    buttonVisible: false,
  },
};
