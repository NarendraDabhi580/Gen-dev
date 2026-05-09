import { GeneralAPI } from "registry/fns/functions";
import {
  getAgGridSRNo,
  handleDeleteButtonClick,
} from "components/agGridTable/utils/helper";
import { ETFGeneralAPI } from "pages_audit/pages/EasyTradeFinance/generalAPI";
import { t } from "i18next";
import { width } from "@mui/system";

export const TradeKycFormMetadata = {
  form: {
    name: "trade-in-kyc-entry",
    label: "",
    validationRun: "onBlur",
    resetFieldOnUnmount: false,
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 6,
          md: 6,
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
    },
  },
  fields: [
    {
      render: {
        componentType: "numberFormat",
      },
      name: "CUSTOMER_ID",
      fullWidth: true,
      label: "CustomerId",
      placeholder: "EnterCustomerId",
      required: true,
      FormatProps: {
        allowNegative: false,
        decimalScale: 0,
        isAllowed: (values) => {
          if (values?.value?.length > 12 || values?.floatValue === 0) {
            return false;
          }
          return true;
        },
      },
      postValidationSetCrossFieldValues: async (
        field,
        formState,
        authState
      ) => {
        if (field?.value && formState?.formMode === "new") {
          let resData = await GeneralAPI?.kycCustomerIdValidate({
            A_LANG: authState?.language ?? "EN",
            COMP_CD: authState?.companyID,
            customerId: field?.value,
          });
          let returnVal;
          let apiRespMSGdata = resData?.MSG;
          const messagebox = async (msgTitle, msg, buttonNames, status) => {
            let buttonName = await formState.MessageBox({
              messageTitle: msgTitle,
              message: msg,
              buttonNames: buttonNames,
              icon:
                status === "9"
                  ? "WARNING"
                  : status === "99"
                  ? "CONFIRM"
                  : status === "999"
                  ? "ERROR"
                  : status === "0" && "SUCCESS",
            });
            return { buttonName, status };
          };
          if (apiRespMSGdata?.length) {
            for (let i = 0; i < apiRespMSGdata?.length; i++) {
              if (apiRespMSGdata[i]?.O_STATUS !== "0") {
                let btnName = await messagebox(
                  apiRespMSGdata[i]?.O_STATUS === "999"
                    ? "ValidationFailed"
                    : apiRespMSGdata[i]?.O_STATUS === "999"
                    ? "Confirmation"
                    : "Alert",
                  apiRespMSGdata[i]?.O_MESSAGE,
                  apiRespMSGdata[i]?.O_STATUS === "99" ? ["Yes", "No"] : ["Ok"],
                  apiRespMSGdata[i]?.O_STATUS
                );
                if (btnName?.status === "999" || btnName?.buttonName === "No") {
                  return {
                    CUSTOMER_ID: {
                      value: "",
                      isFieldFocused: true,
                      ignoreUpdate: false,
                    },
                    CUSTOMER_NM: { value: "" },
                  };
                }
              } else if (apiRespMSGdata[i]?.O_STATUS === "0") {
                returnVal = resData;
              }
            }
          }
          if (returnVal?.MSG?.length) {
            return {
              CUSTOMER_NM: { value: returnVal?.CUST_NM },
              BRANCH_CD: { value: returnVal?.BRANCH_CD },
            };
          }
        }
      },
      runPostValidationHookAlways: true,
      __EDIT__: { isReadOnly: true },
      __NEW__: { isReadOnly: false },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["CustomerIdisrequired"] }],
      },
      GridProps: {
        xs: 12,
        md: 3,
        sm: 3,
        lg: 3,
        xl: 3,
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "CUST_NM",
      label: "CustomerName",
      fullWidth: true,
      isReadOnly: true,
      GridProps: {
        xs: 12,
        md: 4,
        sm: 4,
        lg: 4,
        xl: 4,
      },
    },
    {
      render: {
        componentType: "hidden",
      },
      name: "BRANCH_CD",
      label: "Branch Cd",
      fullWidth: true,
      isReadOnly: true,

      GridProps: {
        xs: 12,
        md: 4,
        sm: 4,
        lg: 4,
        xl: 4,
      },
    },
  ],
};

export const EffectiveDateAgGridMetadata = {
  GridMetaDataType: {
    gridLabel: "",
  },
  columns: ({ authState, formState, formMode }) => {
    return [
      {
        columnName: "SrNo",
        alignment: "left",
        width: 100,
        minWidth: 100,
        maxWidth: 100,
        displayComponentType: getAgGridSRNo,
        isReadOnly: true,
        sortable: false,
      },
      {
        accessor: "EFFECTIVE_DT",
        columnName: "EffectiveDates",
        sequence: 1,
        alignment: "left",
        minWidth: 150,
        maxWidth: 200,
        componentType: "DatePickerCell",
        singleClickEdit: true,
        headerClass: "required",
        displayComponentType: "DisplayDateCell",
        isReadOnly: (params) => {
          if (formMode === "new") return false;
          if (formMode === "edit" || formMode === "view") {
            return !params?.data?.__isNew;
          }
          return false;
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["EffectiveDateisrequired"] }],
        },
        validate: ({ value, node, api }) => {
          if (!value) return "EffectiveDateisrequired";
          const parseDate = (dateStr: string) => {
            const [day, month, year] = dateStr.split("/");
            return new Date(Number(year), Number(month) - 1, Number(day));
          };

          const newDate = parseDate(value);

          let isInvalid = false;
          let duplicateCount = 0;
          api.forEachNode((rowNode: any) => {
            const existingDate = parseDate(rowNode.data.EFFECTIVE_DT);

            if (newDate < existingDate) {
              isInvalid = true;
            }
            if (
              rowNode.data?.EFFECTIVE_DT === value &&
              rowNode.id !== node.id
            ) {
              duplicateCount++;
            }
          });

          if (isInvalid) {
            return "EffectiveDateMustBeGreaterThanPreviousDates";
          }
          if (duplicateCount > 0) {
            return "DuplicateEffectiveDateNotAllowed";
          }
        },
      },
      {
        accessor: "COMMERCIAL_RATE",
        columnName: "marginrate",
        headerClass: "required",
        sequence: 2,
        alignment: "left",
        width: 350,
        minWidth: 350,
        maxWidth: 350,
        sortable: false,
        componentType: "amountField",
        displayComponentType: "DisplayCurrencyCell",
        cellClass: "currency",
        validate: ({ value, node, context, api }) => {
          if (value === undefined || value === null || value === "") {
            return "MarginRateisrequired";
          }
          return "";
        },
        FormatProps: {
          isCurrencySymbol: false,
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          fixedDecimalScale: true,
          isSuffix: true,
          isAllowed: (values) => {
            if (values?.floatValue > 100) {
              return false;
            }
            if (values.value.startsWith("0")) {
              return false;
            }
            return true;
          },
        },
        isReadOnly: (params) => {
          if (formMode === "view") return true;

          return false;
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["MarginRateisrequired"] }],
        },
      },
      {
        accessor: "DISB_DAYS",
        columnName: "refundDays",
        sequence: 3,
        alignment: "left",
        width: 350,
        minWidth: 350,
        maxWidth: 350,
        sortable: false,
        componentType: "NumberFormat",
        placeholder: "0",
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          allowDecimal: false,
          isAllowed: (values) => {
            if (values?.value?.length > 3) {
              return false;
            }
            return true;
          },
        },
        isReadOnly: (params) => {
          if (formMode === "view") return true;

          return false;
        },
      },
      {
        accessor: "TENOR_DAYS",
        columnName: "tenorMaxDays",
        sequence: 4,
        alignment: "left",
        width: 350,
        minWidth: 250,
        maxWidth: 300,
        sortable: false,
        placeholder: "0",
        componentType: "NumberFormat",
        displayComponentType: "DisplayCell",
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          allowDecimal: false,
          isAllowed: (values) => {
            if (values?.value?.length > 3) {
              return false;
            }
            return true;
          },
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["tenorMaxDaysisrequired"] }],
        },
        isReadOnly: (params) => {
          if (formMode === "view") return true;

          return false;
        },
      },
      {
        name: "DISPLAY_INT_TYPE",
        accessor: "INT_TYPE",
        columnName: "intType",
        sequence: 5,
        componentType: "autocomplete",
        alignment: "left",
        displayComponentType: "DisplaySelectCell",
        minWidth: 300,
        maxWidth: 300,
        singleClickEdit: true,
        isOption: true,
        enableVirtualized: true,
        options: async () =>
          await ETFGeneralAPI.GetFPMiscValue({
            CATEG_CD: "CF_INT_TYPE",
          }),
        _optionsKey: () => {
          return ["getIntType-CF_TRAN_CD"];
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["Please Select Int type"] }],
        },
        isReadOnly: (params) => {
          if (formMode === "view") return true;

          return false;
        },
      },
      {
        sortable: false,
        accessor: "DELETE_ROW",
        columnName: "Delete",
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        width: 100,
        minWidth: 80,
        maxWidth: 200,
        cellClass: "numeric-cell-text-alignment",
        isReadOnly: true,
        cellRendererParams: {
          buttonName: t("Remove"),
          handleButtonClick: async (params) => {
            handleDeleteButtonClick(params);
          },
          disabled: (params) => {
            if (formMode === "view") return true;
            if (formMode === "edit") {
              const rowCount = params?.api?.getDisplayedRowCount?.() ?? 0;
              const rowIndex = params?.node?.rowIndex ?? -1;
              return rowIndex !== rowCount - 1;
            }

            return false;
          },
        },
      },
    ];
  },
};
