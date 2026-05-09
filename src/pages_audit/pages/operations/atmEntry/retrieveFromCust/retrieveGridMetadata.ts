import {
  getAgGridSRNo,
  getGridRowData,
} from "components/agGridTable/utils/helper";

export const atmCustGridMetadata = {
  GridMetaDataType: {
    gridLabel: "",
  },
  columns: ({ parameter, retrieveFromref }) => {
    return [
      {
        columnName: "Sr.",
        alignment: "left",
        minWidth: 50,
        maxWidth: 50,
        displayComponentType: getAgGridSRNo,
        isReadOnly: true,
        sortable: false,
      },
      {
        sortable: false,
        isCheckBox: true,
        accessor: "SELECTED",
        columnName: "Selected",
        headerTooltip: "SELECTED",
        alignment: "center",
        minWidth: 40,
        maxWidth: 160,
        singleClickEdit: true,
        componentType: "agCheckboxCellEditor",
        displayComponentType: "agCheckboxCellRenderer",

        postValidationSetCrossAccessorValues: async ({
          newValue,
          node,
          api,
          context,
        }) => {
          let rowData = getGridRowData(context?.gridContext?.gridApiRef);
          let selected = rowData.filter((item) => item.SELECTED);
          const types = selected.map((item) => item.P_TYP?.trim());
          const isValid = new Set(types).size === types.length;
          let result: any = {};
          selected.forEach((item) => {
            const type = item.P_TYP.trim();
            if (type === "SB" && parameter?.PARA_602 === "N") {
              result.SB_BRANCH_CD = item?.BRANCH_CD;
              result.SB_ACCT_TYPE = item?.ACCT_TYPE;
              result.SB_ACCT_CD = item?.ACCT_CD;
              result.SB_ACCT_NM = item?.ACCT_NM;
            } else if (type === "CC" && parameter?.PARA_602 === "N") {
              result.CC_BRANCH_CD = item?.BRANCH_CD;
              result.CC_ACCT_TYPE = item?.ACCT_TYPE;
              result.CC_ACCT_CD = item?.ACCT_CD;
              result.CC_ACCT_NM = item?.ACCT_NM;
            } else if (type === "CA" && parameter?.PARA_602 === "N") {
              result.CA_BRANCH_CD = item?.BRANCH_CD;
              result.CA_ACCT_TYPE = item?.ACCT_TYPE;
              result.CA_ACCT_CD = item?.ACCT_CD;
              result.CA_ACCT_NM = item?.ACCT_NM;
            } else if (parameter?.PARA_602 === "Y") {
              result = item;
            }
          });
          retrieveFromref.current.result = result;

          if (newValue && node.data?.MSG !== "") {
            const btn = await context?.MessageBox({
              messageTitle: "ValidationFailed",
              icon: "ERROR",
              message: node.data?.MSG,
            });
            if (btn === "Ok") {
              node.setDataValue("SELECTED", false);
            }
          } else if (parameter?.PARA_602 === "Y" && selected?.length > 1) {
            const btn = await context?.MessageBox({
              messageTitle: "ValidationFailed",
              icon: "ERROR",
              message: "You can select only one Account",
            });
            if (btn === "Ok") {
              node.setDataValue("SELECTED", false);
            }
          } else if (!isValid) {
            const btn = await context?.MessageBox({
              messageTitle: "ValidationFailed",
              icon: "ERROR",
              message:
                "Only one Account selection allowed for Same Account Parent Type",
            });
            if (btn === "Ok") {
              node.setDataValue("SELECTED", false);
            }
          }
        },
      },

      {
        accessor: "COMP_CD",
        columnName: "Comp.",
        alignment: "left",
        displayComponentType: "DisplayCell",
        minWidth: 80,
        maxWidth: 100,
      },
      {
        accessor: "BRANCH_CD",
        columnName: "Branch",
        alignment: "left",
        displayComponentType: "DisplayCell",
        minWidth: 80,
        maxWidth: 100,
      },
      {
        accessor: "ACCT_TYPE",
        columnName: "A/C Type",
        alignment: "left",
        displayComponentType: "DisplayCell",
        minWidth: 90,
        maxWidth: 110,
      },
      {
        accessor: "ACCT_CD",
        columnName: "A/C Code",
        alignment: "left",
        displayComponentType: "DisplayCell",
        minWidth: 110,
        maxWidth: 130,
      },
      {
        accessor: "ACCT_NM",
        columnName: "Account Name",
        alignment: "left",
        displayComponentType: "DisplayCell",
        minWidth: 250,
        maxWidth: 400,
      },
      {
        accessor: "OP_DATE",
        columnName: "Open Date",
        alignment: "center",
        displayComponentType: "DisplayDateCell",
        minWidth: 120,
        maxWidth: 150,
      },
      {
        accessor: "DISP_MOBILE_REG",
        columnName: "Mobile Registered",
        alignment: "left",
        displayComponentType: "DisplayCell",
        minWidth: 140,
        maxWidth: 160,
      },
      {
        accessor: "STATUS_NM",
        columnName: "Status",
        alignment: "left",
        displayComponentType: "DisplayCell",
        minWidth: 120,
        maxWidth: 150,
      },
      {
        accessor: "PARENT_TYPE",
        columnName: "Parent Type",
        alignment: "left",
        displayComponentType: "DisplayCell",
        minWidth: 100,
        maxWidth: 120,
      },
      {
        accessor: "DISP_ATM_REGISTER",
        columnName: "ATM Registered",
        alignment: "left",
        displayComponentType: "DisplayCell",
        minWidth: 100,
        maxWidth: 120,
        isReadOnly: true,
      },
    ];
  },
};
