import { GeneralAPI } from "registry/fns/functions";
import { getEmpUsrLevelList } from "./api";
import { t } from "i18next";
import { getsecmstgrpdrpdwn } from "../usersecurity/stepper/api/api";
import { isAfter, isBefore, isValid, parse } from "date-fns";
import { lessThanDate } from "@acuteinfo/common-base";
import { getProMiscData } from "pages_audit/pages/configuration/dynamicGridConfig/api";

export const TempUserLevelRightsFormMetadata = {
  GridMetaDataType: {
    gridLabel: "-",
    hideHeader: true,
  },
  columns: ({ authState, formState }) => {
    return [
      {
        columnName: "Sr.",
        accessor: "SR_NO",
        alignment: "left",
        width: 50,
        minWidth: 50,
        maxWidth: 50,
        isReadOnly: true,
        sortable: false,
        sequence: 1,
      },
      {
        accessor: "ENTERED_DATE",
        columnName: "EntryDate",
        alignment: "left",
        sequence: 2,
        minWidth: 150,
        maxWidth: 150,
        displayComponentType: "DisplayDateCell",
        isReadOnly: true,
      },
      {
        accessor: "BRANCH_NM",
        columnName: "originalBranch",
        alignment: "left",
        sequence: 3,
        minWidth: 250,
        maxWidth: 250,
        isReadOnly: true,
      },
      {
        accessor: "USER_ORG_LEVEL",
        name: "DISPLAY_USER_ORG_LEVELL",
        columnName: "originalLevel",
        alignment: "left",
        sequence: 4,
        maxWidth: 160,
        minWidth: 160,
        displayComponentType: "DisplaySelectCell",
        componentType: "autocomplete",
        options: async () => {
          const response = await getEmpUsrLevelList({
            COMP_CD: authState?.companyID ?? "",
          });
          return response;
        },
        validate: ({ value, authState }) => {
          if (!Boolean(value)) {
            return t("requiredAssignLevel");
          }
          return "";
        },
        _optionsKey: () => {
          return ["getEmpUsrLevelList"];
        },
        isReadOnly: true,
      },
      {
        accessor: "ORG_GROUP_NAME",
        columnName: "originalGroup",
        alignment: "left",
        sequence: 5,
        maxWidth: 200,
        minWidth: 200,
        isReadOnly: true,
      },
      {
        accessor: "ORG_DR_CASH_LIMIT",
        columnName: "originalDrCashLimit",
        alignment: "right",
        minWidth: 160,
        maxWidth: 160,
        sequence: 6,
        componentType: "amountField",
        maxLength: 14,
        FormatProps: {
          allowNegative: false,
          allowLeadingZeros: true,
          decimalScale: 2,
        },
        isReadOnly: true,
        displayComponentType: "DisplayCurrencyCell",
      },
      {
        accessor: "ORG_CR_CASH_LIMIT",
        columnName: "originalCrCashLimit",
        alignment: "right",
        minWidth: 160,
        maxWidth: 160,
        sequence: 7,
        componentType: "amountField",
        maxLength: 14,
        FormatProps: {
          allowNegative: false,
          allowLeadingZeros: true,
          decimalScale: 2,
        },
        isReadOnly: true,
        displayComponentType: "DisplayCurrencyCell",
      },
      {
        accessor: "ORG_CR_CLG_CASH_LIMIT",
        columnName: "originalCrClgLimit",
        alignment: "right",
        minWidth: 160,
        maxWidth: 160,
        sequence: 8,
        componentType: "amountField",
        maxLength: 14,
        FormatProps: {
          allowNegative: false,
          allowLeadingZeros: true,
          decimalScale: 2,
        },
        isReadOnly: true,
        displayComponentType: "DisplayCurrencyCell",
      },
      {
        accessor: "ORG_DR_CLG_CASH_LIMIT",
        columnName: "originalDrClgLimit",
        alignment: "right",
        minWidth: 160,
        maxWidth: 160,
        sequence: 9,
        componentType: "amountField",
        maxLength: 14,
        FormatProps: {
          allowNegative: false,
          allowLeadingZeros: true,
          decimalScale: 2,
        },
        isReadOnly: true,
        displayComponentType: "DisplayCurrencyCell",
      },
      {
        accessor: "ORG_CR_TRF_LIMIT",
        columnName: "originalCrTrfLimit",
        alignment: "right",
        minWidth: 160,
        maxWidth: 160,
        sequence: 10,
        componentType: "amountField",
        maxLength: 14,
        FormatProps: {
          allowNegative: false,
          allowLeadingZeros: true,
          decimalScale: 2,
        },
        isReadOnly: true,
        displayComponentType: "DisplayCurrencyCell",
      },
      {
        accessor: "ORG_DR_TRF_LIMIT",
        columnName: "originalDrTrfLimit",
        alignment: "right",
        minWidth: 160,
        maxWidth: 160,
        sequence: 11,
        componentType: "amountField",
        maxLength: 14,
        FormatProps: {
          allowNegative: false,
          allowLeadingZeros: true,
          decimalScale: 2,
        },
        isReadOnly: true,
        displayComponentType: "DisplayCurrencyCell",
      },
      {
        accessor: "ORG_SIGN_VIEW",
        columnName: "orgSign",
        alignment: "left",
        sequence: 12,
        maxWidth: 60,
        minWidth: 60,
        isReadOnly: true,
      },
      {
        accessor: "SIGN_VIEW",
        columnName: "ViewSignature",
        alignment: "left",
        sequence: 13,
        minWidth: 100,
        maxWidth: 100,
        displayComponentType: "DisplayCheckboxCell",
        isReadOnly: ({ data }: any) =>
          data?.isNewRow || data?.ACTIVE_FLAG !== "Y",
      },
      {
        name: "DISPLAY_TEMP_BRANCH_CD",
        accessor: "TEMP_BRANCH_CD",
        columnName: "assignBranch",
        alignment: "left",
        sequence: 14,
        minWidth: 200,
        maxWidth: 200,
        displayComponentType: "DisplaySelectCell",
        componentType: "autocomplete",
        options: async () => {
          const response = await GeneralAPI.getBranchCodeList({
            COMP_CD: authState?.companyID ?? "",
          });
          return response;
        },
        _optionsKey: () => {
          return ["getBranchCodeList"];
        },
        isReadOnly: ({ data }: any) => !data?.isNewRow,
      },
      {
        name: "USER_LEVEL",
        accessor: "USER_LEVEL",
        columnName: "assignLevel",
        alignment: "left",
        sequence: 15,
        minWidth: 180,
        maxWidth: 180,
        displayComponentType: "DisplaySelectCell",
        componentType: "autocomplete",
        options: async () => {
          const response = await getEmpUsrLevelList({
            COMP_CD: authState?.companyID ?? "",
          });
          return response;
        },
        validate: ({ value, authState }) => {
          if (!Boolean(value)) {
            return t("requiredAssignLevel");
          }
          return "";
        },
        _optionsKey: () => {
          return ["getEmpUsrLevelList"];
        },
        isReadOnly: ({ data }: any) => !data?.isNewRow,
      },
      {
        name: "GROUP_NAME",
        accessor: "GROUP_NAME",
        columnName: "assignGroup",
        alignment: "left",
        sequence: 16,
        minWidth: 200,
        maxWidth: 200,
        displayComponentType: "DisplaySelectCell",
        componentType: "autocomplete",
        options: async () => {
          const response = await getsecmstgrpdrpdwn();
          return response;
        },
        validate: ({ value, authState }) => {
          if (!Boolean(value)) {
            return t("requiredAssignGroup");
          }
          return "";
        },
        _optionsKey: () => {
          return ["getsecmstgrpdrpdwn"];
        },
        isReadOnly: ({ data }: any) => !data?.isNewRow,
      },
      {
        accessor: "DR_CASH_LIMIT",
        columnName: "assignDrCashLimit",
        alignment: "right",
        minWidth: 200,
        maxWidth: 200,
        sequence: 17,
        componentType: "amountField",
        maxLength: 14,
        FormatProps: {
          allowNegative: false,
          allowLeadingZeros: true,
          decimalScale: 2,
        },
        displayComponentType: "DisplayCurrencyCell",
        validate: ({ value, authState }) => {
          const numValue = Number(value);
          if (!value || isNaN(numValue) || numValue <= 0) {
            return t("assigndebitCashLimitGreaterThanZero");
          }

          return "";
        },
        isReadOnly: ({ data }: any) => !data?.isNewRow,
      },
      {
        accessor: "CR_CASH_LIMIT",
        columnName: "assignCrCashLimit",
        alignment: "right",
        minWidth: 200,
        maxWidth: 200,
        sequence: 18,
        componentType: "amountField",
        maxLength: 14,
        FormatProps: {
          allowNegative: false,
          allowLeadingZeros: true,
          decimalScale: 2,
        },
        displayComponentType: "DisplayCurrencyCell",
        validate: ({ value, authState }) => {
          const numValue = Number(value);
          if (!value || isNaN(numValue) || numValue <= 0) {
            return t("assignCreditCashLimitGreaterThanZero");
          }

          return "";
        },
        isReadOnly: ({ data }: any) => !data?.isNewRow,
      },
      {
        accessor: "CR_CLG_LIMIT",
        columnName: "assignCrClgLimit",
        alignment: "right",
        minWidth: 200,
        maxWidth: 200,
        sequence: 19,
        componentType: "amountField",
        maxLength: 14,
        FormatProps: {
          allowNegative: false,
          allowLeadingZeros: true,
          decimalScale: 2,
        },
        displayComponentType: "DisplayCurrencyCell",
        validate: ({ value, authState }) => {
          const numValue = Number(value);
          if (!value || isNaN(numValue) || numValue <= 0) {
            return t("assignCreditClearingLimitGreaterThanZero");
          }

          return "";
        },
        isReadOnly: ({ data }: any) => !data?.isNewRow,
      },
      {
        accessor: "DR_CLG_LIMIT",
        columnName: "assignDrClgLimit",
        alignment: "right",
        minWidth: 200,
        maxWidth: 200,
        sequence: 20,
        componentType: "amountField",
        maxLength: 14,
        FormatProps: {
          allowNegative: false,
          allowLeadingZeros: true,
          decimalScale: 2,
        },
        displayComponentType: "DisplayCurrencyCell",
        validate: ({ value, authState }) => {
          const numValue = Number(value);
          if (!value || isNaN(numValue) || numValue <= 0) {
            return t("assignDebitClearingLimitGreaterThanZero");
          }

          return "";
        },
        isReadOnly: ({ data }: any) => !data?.isNewRow,
      },
      {
        accessor: "CR_TRF_LIMIT",
        columnName: "assignCrTrfLimit",
        alignment: "right",
        minWidth: 200,
        maxWidth: 200,
        sequence: 21,
        componentType: "amountField",
        maxLength: 14,
        FormatProps: {
          allowNegative: false,
          allowLeadingZeros: true,
          decimalScale: 2,
        },
        displayComponentType: "DisplayCurrencyCell",
        validate: ({ value, authState }) => {
          const numValue = Number(value);
          if (!value || isNaN(numValue) || numValue <= 0) {
            return t("assignCreditTransferLimitGreaterThanZero");
          }

          return "";
        },
        isReadOnly: ({ data }: any) => !data?.isNewRow,
      },
      {
        accessor: "DR_TRF_LIMIT",
        columnName: "assignDrTrfLimit",
        alignment: "right",
        minWidth: 200,
        maxWidth: 200,
        sequence: 22,
        componentType: "amountField",
        maxLength: 14,
        FormatProps: {
          allowNegative: false,
          allowLeadingZeros: true,
          decimalScale: 2,
        },
        displayComponentType: "DisplayCurrencyCell",
        isReadOnly: ({ data }: any) => !data?.isNewRow,
        validate: ({ value, authState }) => {
          const numValue = Number(value);
          if (!value || isNaN(numValue) || numValue <= 0) {
            return t("assignDebitTransferLimitGreaterThanZero");
          }

          return "";
        },
      },
      {
        accessor: "FROM_DT",
        columnName: "FromDates",
        alignment: "left",
        sequence: 23,
        minWidth: 150,
        maxWidth: 150,
        displayComponentType: "DisplayDateCell",
        validate: ({ value, data, authState }) => {
          const actualValue = value === "DD/MM/YYYY" || !value ? "" : value;
          if (actualValue && !isValid(new Date(actualValue))) {
            return t("Mustbeavaliddate");
          }
          const fmt = "dd/MMM/yyyy";
          if (actualValue && data?.TO_DT) {
            const fromDate = parse(actualValue.toUpperCase(), fmt, new Date());
            const toDate = parse(data.TO_DT.toUpperCase(), fmt, new Date());

            if (isAfter(fromDate, toDate)) {
              return t("fromDtValidateMsge");
            }
          }
          if (
            actualValue &&
            authState?.minDate &&
            lessThanDate(
              parse(actualValue.toUpperCase(), fmt, new Date()),
              new Date(authState.minDate)
            )
          ) {
            return t("DateOutOfPeriod");
          }

          return "";
        },
        isReadOnly: ({ data }: any) => !data?.isNewRow,
      },
      {
        accessor: "TO_DT",
        columnName: "ToDates",
        alignment: "left",
        sequence: 24,
        minWidth: 150,
        maxWidth: 150,
        displayComponentType: "DisplayDateCell",
        validate: ({ value, data, authState }) => {
          const actualValue = value === "DD/MM/YYYY" || !value ? "" : value;

          if (actualValue && !isValid(new Date(actualValue))) {
            return t("Mustbeavaliddate");
          }

          const fmt = "dd/MMM/yyyy";

          if (actualValue && data?.FROM_DT) {
            const toDate = parse(actualValue.toUpperCase(), fmt, new Date());
            const fromDate = parse(data.FROM_DT.toUpperCase(), fmt, new Date());

            if (isBefore(toDate, fromDate)) {
              return t("ToDateshouldbegreaterthanorequaltoFromDate");
            }
          }

          if (
            actualValue &&
            authState?.minDate &&
            lessThanDate(
              parse(actualValue.toUpperCase(), fmt, new Date()),
              new Date(authState.minDate)
            )
          ) {
            return t("DateOutOfPeriod");
          }

          return "";
        },
        isReadOnly: ({ data }: any) => !data?.isNewRow,
      },
      {
        name: "DISPLAY_ACTIVE_FLAGL",
        accessor: "ACTIVE_FLAG",
        columnName: "Active",
        alignment: "left",
        sequence: 15,
        minWidth: 180,
        maxWidth: 180,
        displayComponentType: "DisplaySelectCell",
        componentType: "autocomplete",
        isReadOnly: ({ data }: any) => {
          return data?.ACTIVE_FLAG === "N" || data?.isNewRow;
        },
        options: async () => {
          const response = await getProMiscData("ACTIVE_FLAG");
          return response;
        },
        validationRunOn: "onChange",
        postValidationSetCrossFieldValues: async (
          currentField,
          data,
          authState
        ) => {
          const original: string = data?.ORG_ACTIVE_FLAG ?? "";
          if (currentField === "Y" && (original === "P" || original === "N")) {
            await formState?.MessageBox({
              messageTitle: "notAllowed",
              message: "cannotChangeToActive",
              icon: "ERROR",
            });
            return {
              ACTIVE_FLAG: { value: original ?? "" },
            };
          }

          if (currentField === "P" && original === "Y") {
            await formState?.MessageBox({
              messageTitle: "notAllowed",
              message: "cannotChangeToPending",
              icon: "ERROR",
            });
            return {
              ACTIVE_FLAG: { value: original ?? "" },
            };
          }
        },
        _optionsKey: () => {
          return ["getProMiscData"];
        },
      },
      {
        accessor: "REMARKS",
        columnName: "Remarks",
        alignment: "left",
        sequence: 27,
        minWidth: 350,
        maxWidth: 350,
        isReadOnly: ({ data }: any) => {
          if (data?.isNewRow) return false;

          if (data?.ACTIVE_FLAG === "N") {
            return false;
          }

          return true;
        },
        validate: ({ value, authState }) => {
          if (!Boolean(value)) {
            return t("PleaseEnterRemarks");
          }
          return "";
        },
      },
    ];
  },
};
