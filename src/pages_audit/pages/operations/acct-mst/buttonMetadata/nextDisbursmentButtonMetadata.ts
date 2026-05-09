import {
  getAgGridSRNo,
  updateNodeDataAndFocus,
} from "components/agGridTable/utils/helper";
import { validateDisbAmt, validateDisbDate } from "./ornamentMetaDataHelper";
import { checkDateGlobalPara } from "utils/helper";
import { t } from "i18next";

export const nextDisbursementBtnMetadata = {
  gridConfig: {
    gridLabel: "Multiple Disbursement Detail",
  },
  columns: ({
    authState,
    AcctMSTState,
    otherData,
    effectiveMode,
    setdisableButton,
  }) => {
    return [
      {
        minWidth: 60,
        maxWidth: 60,
        width: 60,
        displayComponentType: getAgGridSRNo,
        accessor: "SR_CD",
        columnName: "SrNo",
        lockVisible: false,
        resizable: false,
        unSortIcon: false,
        filter: false,
        alignment: "left",
        isReadOnly: true,
        sortable: false,
      },
      { accessor: "MANUAL_UPLOAD", isVisible: false, defaultValue: "N" },
      { accessor: "RESCHEDULED", isVisible: false, defaultValue: "N" },
      { accessor: "CM_DISBURSEMENT", isVisible: false, defaultValue: "N" },
      { accessor: "INT_RATE", isVisible: false },
      {
        accessor: "DISBURSEMENT_DT",
        columnName: "DisbursementDate",
        sequence: 2,
        alignment: "center",
        width: 120,
        minWidth: 100,
        maxWidth: 150,
        isReadOnly: (params) => {
          if (params?.data?.ACTIVE_VISIBLE === "Y") return false;

          return (
            effectiveMode === "view" ||
            params?.data?.ACTIVE === "Y" ||
            AcctMSTState?.DISABLE_DISBURSEMENT_DT === "Y"
          );
        },
        componentType: "DatePickerCell",
        singleClickEdit: true,
        displayComponentType: "DisplayDateCell",
        sortable: false,
        headerClass: "required",
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["dateisrequired"] }],
        },
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any,
          field: any,
          onValueChange: any,
          context: any,
          val: any
        ) => {
          await validateDisbDate({
            node,
            api,
            value,
            context,
            authState,
            AcctMSTState,
            field,
            otherData,
            setdisableButton,
            onValueChange,
          });
        },
      },
      {
        accessor: "DISBURSEMENT_AMT",
        columnName: "DisbursementAmount",
        sequence: 3,
        alignment: "right",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        componentType: "amountField",
        displayComponentType: "DisplayCurrencyCell",
        isReadOnly: (params) => {
          if (
            AcctMSTState?.tabsApiResctx?.[0]?.GPARA_155 === "N" &&
            params?.data?.ACTIVE_VISIBLE === "Y"
          ) {
            return false;
          } else {
            return true;
          }
        },
        cellClass: "currency",
        headerClass: "required",
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["amountRequired"] }],
        },
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: true,
          isAllowed: (values) => {
            if (values?.value?.length > 14) {
              return false;
            }
            return true;
          },
        },
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any,
          field: any,
          onValueChange: any,
          context: any,
          val: any
        ) => {
          await validateDisbAmt({
            node,
            api,
            value,
            context,
            authState,
            AcctMSTState,
            field,
            otherData,
            setdisableButton,
          });
        },
      },
      {
        accessor: "INSTALLMENT_TYPE",
        columnName: "InstallmentType",
        sequence: 4,
        alignment: "left",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        componentType: "autocomplete",
        isReadOnly: true,
        options: () => [
          { label: "Daily ", value: "D" },
          { label: "Monthly", value: "M" },
          { label: "Quarterly", value: "Q" },
          { label: "Half-Yearly", value: "H" },
          { label: "Yearly", value: "Y" },
          { label: "On Expiry", value: "E" },
        ],
        displayComponentType: "DisplaySelectCell",
        singleClickEdit: true,
        name: "DISPLAY_INSTALLMENT_TYPE",
      },
      {
        accessor: "INST_NO",
        columnName: "NoOfInst",
        sequence: 5,
        alignment: "right",
        width: 80,
        minWidth: 50,
        maxWidth: 100,
        isReadOnly: true,
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          isAllowed: (values) => {
            if (values?.value?.length > 15) {
              return false;
            }
            return true;
          },
        },
        componentType: "NumberFormat",
        singleClickEdit: true,
        sortable: false,
        displayComponentType: "DisplayCell",
      },
      {
        accessor: "INS_START_DT",
        columnName: "NextInstallmentStartDate",
        headerTooltip: "NextInstallmentStartDate",
        sequence: 6,
        alignment: "center",
        minWidth: 180,
        maxWidth: 250,
        isReadOnly: (params) => {
          if (
            AcctMSTState?.tabsApiResctx?.[0]?.GPARA_155 === "N" &&
            params?.data?.ACTIVE_VISIBLE === "Y"
          ) {
            return false;
          } else {
            return true;
          }
        },
        componentType: "DatePickerCell",
        singleClickEdit: true,
        displayComponentType: "DisplayDateCell",
        sortable: false,
        headerClass: "required",
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["dateisrequired"] }],
        },
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any,
          field: any,
          onValueChange: any,
          context: any,
          val: any
        ) => {
          const colDef = { field: field };
          const errorMessage = await checkDateGlobalPara({
            node,
            api,
            value,
            colDef,
            context,
          });

          if (!value) return;

          if (errorMessage) {
            const btnName = await context.MessageBox({
              messageTitle: t("ValidationFailed"),
              message: errorMessage,
              icon: "ERROR",
              buttonNames: ["Ok"],
            });

            if (btnName === "Ok") {
              updateNodeDataAndFocus(node, { INS_START_DT: "" }, api, {
                isFieldFocused: true,
                focusedAccessor: field,
              });
            }
            return;
          }
        },
      },
      {
        accessor: "INST_RS",
        columnName: "Disburse Inst. Amount",
        sequence: 7,
        alignment: "right",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        componentType: "amountField",
        displayComponentType: "DisplayCurrencyCell",
        isReadOnly: (params) => {
          if (
            AcctMSTState?.tabsApiResctx?.[0]?.GPARA_155 === "N" &&
            params?.data?.ACTIVE_VISIBLE === "Y"
          ) {
            return false;
          } else {
            return true;
          }
        },
        cellClass: "currency",
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: true,
          isAllowed: (values) => {
            if (values?.value?.length > 15) {
              return false;
            }
            return true;
          },
        },
        headerClass: "required",
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["amountRequired"] }],
        },
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any
        ) => {
          let cumulativeSum = 0;

          api.forEachNode((rowNode: any) => {
            // Use updated value for current row
            const rawValue =
              rowNode.rowIndex === node.rowIndex
                ? value
                : rowNode.data?.INST_RS;

            const instRsValue =
              rawValue !== undefined && rawValue !== null && rawValue !== ""
                ? parseFloat(rawValue)
                : undefined;

            if (instRsValue !== undefined) {
              cumulativeSum += instRsValue;
            }
            // Update only required fields (optimized)
            rowNode.setData({
              ...rowNode.data,
              INST_RS: instRsValue,
              COMPOUND_CALCULATION: cumulativeSum,
            });
          });

          // Refresh only affected column
          api.refreshCells({
            columns: ["COMPOUND_CALCULATION"],
            force: true,
          });
        },
      },
      {
        accessor: "COMPOUND_CALCULATION",
        columnName: "InstallmentAmount",
        sequence: 8,
        alignment: "right",
        width: 150,
        minWidth: 120,
        maxWidth: 180,
        componentType: "amountField",
        displayComponentType: "DisplayCurrencyCell",
        cellClass: "currency",
        isReadOnly: true,
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: true,
          isAllowed: (values) => {
            if (values?.value?.length > 13) {
              return false;
            }
            return true;
          },
        },
      },
      {
        accessor: "REMARKS",
        columnName: "Remarks",
        sequence: 9,
        alignment: "left",
        width: 320,
        minWidth: 280,
        maxWidth: 350,
        componentType: "NumberFormat",
        displayComponentType: "DisplayCell",
        FormatProps: {
          preventSpecialChars: sessionStorage.getItem("specialChar") || "",
          uppercase: true,
          allowAlphaNumeric: true,
          isAllowed: (values) => {
            if (values?.value?.length > 300) {
              return false;
            }
            return true;
          },
        },
        isReadOnly: (params) => {
          if (params?.data?.ACTIVE_VISIBLE === "Y") {
            return false;
          } else {
            return true;
          }
        },
      },
      {
        accessor: "RATE_WEF",
        columnName: "EffectiveDate",
        sequence: 10,
        alignment: "center",
        width: 100,
        minWidth: 80,
        maxWidth: 120,
        isReadOnly: true,
        componentType: "DatePickerCell",
        singleClickEdit: true,
        displayComponentType: "DisplayDateCell",
      },
    ];
  },
};
