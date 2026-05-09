import { lessThanDate, utilFunction } from "@acuteinfo/common-base";
import { getAgGridSRNo } from "components/agGridTable/utils/helper";
import { isAfter, isBefore, isEqual, parse } from "date-fns";
import { GeneralAPI } from "registry/fns/functions/general";
import { handleDisplayMessages } from "components/utilFunction/function";
import { isEmpty } from "lodash";
import { getAcctNo } from "./api";
import { t } from "i18next";

export const shareAppGridMetadata = {
  GridMetaDataType: {
    gridLabel: "",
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
        accessor: "BRANCH_CD",
        columnName: "branch",
        isReadOnly: true,
        alignment: "left",
        sequence: 2,
        minWidth: 80,
        maxWidth: 80,
      },
      {
        accessor: "APP_NO",
        columnName: "appNo",
        alignment: "right",
        isReadOnly: true,
        sequence: 3,
        minWidth: 100,
        maxWidth: 100,
      },
      {
        columnName: "ApplicantName",
        accessor: "ACCT_NM",
        alignment: "left",
        sequence: 4,
        minWidth: 300,
        maxWidth: 300,
        isReadOnly: true,
      },
      {
        name: "APP_TYPE_DISP",
        accessor: "APP_TYPE_DISP",
        columnName: "appType",
        alignment: "left",
        sequence: 5,
        minWidth: 220,
        maxWidth: 220,
        isReadOnly: true,
      },
      {
        accessor: "APP_QUANTITY",
        columnName: "quantitty",
        alignment: "right",
        sequence: 6,
        minWidth: 120,
        maxWidth: 120,
        isReadOnly: true,
      },
      {
        accessor: "APP_AMT",
        columnName: "appAmt",
        alignment: "right",
        minWidth: 160,
        maxWidth: 160,
        sequence: 7,
        componentType: "amountField",
        isReadOnly: true,
        displayComponentType: "DisplayCurrencyCell",
      },
      {
        accessor: "PURPOSE_DISP",
        columnName: "PurposeA",
        alignment: "left",
        sequence: 8,
        minWidth: 350,
        maxWidth: 350,
        isReadOnly: true,
      },
      {
        accessor: "EXISTING_MEM_CD",
        columnName: "existingMemberAc",
        alignment: "left",
        sequence: 9,
        minWidth: 140,
        maxWidth: 140,
        isReadOnly: true,
      },
      {
        accessor: "MEETING_NO",
        columnName: "meetingNo",
        alignment: "left",
        sequence: 10,
        minWidth: 140,
        maxWidth: 140,
        isReadOnly: (params: any) =>
          ["R", "S"].includes(params?.data?.ORG_FLAG),
        onDoubleClick: async ({ api, fieldName, currentValue }) => {
          const btnName = await formState?.MessageBox({
            message: "confirmMeetingNoMsg",
            messageTitle: "Confirmation",
            buttonNames: ["Yes", "No"],
            icon: "CONFIRM",
          });

          if (currentValue && btnName === "Yes") {
            api.forEachNode((node) => {
              if (node.data.ORG_flag !== "R" && node.data.ORG_flag !== "S") {
                node.setDataValue(fieldName, currentValue);
              }
            });
            setTimeout(() => api.resetRowHeights(), 100);
          }
        },
      },
      {
        accessor: "MEETING_DT",
        columnName: "meetingDate",
        alignment: "left",
        sequence: 11,
        minWidth: 150,
        maxWidth: 150,
        displayComponentType: "DisplayDateCell",
        onDoubleClick: async ({ api, fieldName, currentValue }) => {
          const btnName = await formState?.MessageBox({
            message: "confirmMeetingDateMsg",
            messageTitle: "Confirmation",
            buttonNames: ["Yes", "No"],
            icon: "CONFIRM",
          });

          if (btnName === "Yes") {
            api.forEachNode((node) => {
              if (node.data.ORG_flag !== "R" && node.data.ORG_flag !== "S") {
                node.setDataValue(fieldName, currentValue);
              }
            });
            setTimeout(() => api.resetRowHeights(), 100);
          }
        },
        isReadOnly: (params: any) =>
          ["R", "S"].includes(params?.data?.ORG_FLAG),
        validate: ({ value, authState }) => {
          const actualValue = value === "DD/MM/YYYY" || !value ? "" : value;
          const workingDateStr = authState?.workingDate;
          if (actualValue && workingDateStr) {
            const fmt = "dd/MMM/yyyy";
            const selectedDate = parse(
              actualValue.toUpperCase(),
              fmt,
              new Date()
            );
            const workingDate = parse(
              workingDateStr.toUpperCase(),
              fmt,
              new Date()
            );
            if (isAfter(selectedDate, workingDate)) {
              return t("shareAppMeetingDtValidateMsg");
            }
          }

          if (
            lessThanDate(new Date(actualValue), new Date(authState?.minDate))
          ) {
            return t("DateOutOfPeriod");
          }
        },
        validationRunOn: "onChange",
      },
      {
        name: "DISPLAY_PROCESS_FLAG",
        accessor: "PROCESS_FLAG",
        columnName: "status",
        headerClass: "required",
        componentType: "autocomplete",
        alignment: "left",
        sequence: 12,
        minWidth: 150,
        maxWidth: 150,
        singleClickEdit: true,
        displayComponentType: "DisplaySelectCell",
        isOption: true,
        options: async () => {
          const response = await GeneralAPI.getPMISCData("APP_STATUS");
          return response;
        },
        _optionsKey: () => {
          return ["getReportType-APP_STATUSG"];
        },
        color: ({ value }) => {
          if (value === "S") return "green";
          if (value === "R") return "red";
          return "black";
        },
        isReadOnly: (params: any) =>
          ["R", "S"].includes(params?.data?.ORG_FLAG),
        validationRunOn: "onChange",
        postValidationSetCrossFieldValues: async (
          currentField,
          data,
          authState
        ) => {
          if (data?.PROCESS_FLAG === "R" && data?.MODE_PAYMENT === "T") {
            {
              const postData = await getAcctNo({
                BRANCH_CD: authState?.user?.branchCode ?? "",
                COMP_CD: authState?.companyID ?? "",
                TRAN_CD: data.TRAN_CD ?? "",
                TRAN_DT: data.TRAN_DT ?? "",
                SCREEN_REF: formState?.docCD ?? "",
              });
              if (postData?.status === "999") {
                await formState?.MessageBox({
                  messageTitle: t("ValidationFailed"),
                  message: postData?.message ?? "",
                  buttonNames: ["Ok"],
                  icon: "ERROR",
                });
              }
              const msg: any = await handleDisplayMessages(
                postData?.[0]?.MSG,
                formState?.MessageBox
              );
              if (!isEmpty(msg)) {
                return {
                  REJ_ACCT_CD: { value: postData?.[0]?.REJ_ACCT_CD ?? "" },
                  REJ_ACCT_TYPE: { value: postData?.[0]?.REJ_ACCT_TYPE ?? "" },
                  REJ_BRANCH_CD: { value: postData?.[0]?.REJ_BRANCH_CD ?? "" },
                  REJ_ACCT_NM: { value: postData?.[0]?.REJ_ACCT_NM ?? "" },
                };
              } else {
                return {
                  REJ_ACCT_CD: { value: "" },
                  REJ_ACCT_TYPE: { value: "" },
                  REJ_BRANCH_CD: { value: "" },
                  REJ_ACCT_NM: { value: "" },
                };
              }
            }
          }
          if (currentField === "P" || currentField === "S") {
            return {
              REJ_ACCT_CD: { value: "" },
              REJ_ACCT_TYPE: { value: "" },
              REJ_BRANCH_CD: { value: "" },
              REJ_ACCT_NM: { value: "" },
            };
          }
        },
      },
      {
        name: "DISPLAY_REJ_BRANCH_CDG",
        accessor: "REJ_BRANCH_CD",
        columnName: "CrBr",
        alignment: "left",
        sequence: 13,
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
        shouldExclude: ({ data }: any) => data?.PROCESS_FLAG !== "R",
        isReadOnly: (params: any) =>
          ["R", "S"].includes(params?.data?.ORG_FLAG),
      },
      {
        accessor: "REJ_ACCT_TYPE",
        name: "DISPLAY_REJ_ACCT_TYPE",
        columnName: "CrType",
        alignment: "left",
        sequence: 14,
        minWidth: 170,
        maxWidth: 170,
        displayComponentType: "DisplaySelectCell",
        componentType: "autocomplete",
        options: async ({ data, authState }) => {
          const response = await GeneralAPI.get_Account_Type({
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: data?.REJ_BRANCH_CD ?? "",
            USER_NAME: authState?.user?.id ?? "",
            DOC_CD: formState?.docCD ?? "",
          });
          return response;
        },
        _optionsKey: ({ data }) => {
          return [
            "getCrAcType",
            data?.REJ_BRANCH_CD ?? "",
            data?.TRAN_DT ?? "",
            data?.TRAN_CD ?? "",
          ];
        },
        shouldExclude: ({ data }: any) => data?.PROCESS_FLAG !== "R",
        isReadOnly: (params: any) =>
          ["R", "S"].includes(params?.data?.ORG_FLAG),
        postValidationSetCrossFieldValues: async (
          currentField,
          data,
          authState
        ) => {
          if (!currentField) {
            await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "plsSelectCrAcType",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            return {
              REJ_ACCT_CD: { value: "" },
            };
          }
          if (!data?.REJ_BRANCH_CD) {
            await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "plsSelectCrAcBranch",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            return {
              REJ_ACCT_CD: { value: "" },
              REJ_ACCT_TYPE: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: true,
              },
            };
          }
        },
      },
      {
        accessor: "REJ_ACCT_CD",
        columnName: "CrAcNo",
        alignment: "left",
        sequence: 15,
        minWidth: 140,
        maxWidth: 140,
        shouldExclude: ({ data }: any) => data?.PROCESS_FLAG !== "R",
        isReadOnly: (params: any) =>
          ["R", "S"].includes(params?.data?.ORG_FLAG),
        postValidationSetCrossFieldValues: async (
          currentField,
          data,
          authState
        ) => {
          if (!currentField) return { ACCT_NM: { value: "" } };
          if (!data?.REJ_BRANCH_CD) {
            await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "plsSelectCrAcBranch",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            return {
              REJ_ACCT_TYPE: { value: "" },
              REJ_ACCT_CD: { value: "" },
              REJ_BRANCH_CD: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: true,
              },
            };
          } else if (!data?.REJ_ACCT_TYPE) {
            await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "plsSelectCrAcType",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            return {
              REJ_ACCT_CD: { value: "" },
              REJ_ACCT_TYPE: {
                value: "",
                isFieldFocused: true,
              },
            };
          }

          const accNo = utilFunction.getPadAccountNumber(
            currentField,
            data?.REJ_ACCT_TYPE_OPT?.[0] ?? ""
          );
          const postData = await GeneralAPI.getAccNoValidation({
            BRANCH_CD: data.REJ_BRANCH_CD,
            COMP_CD: authState?.companyID ?? "",
            ACCT_TYPE: data.REJ_ACCT_TYPE ?? "",
            ACCT_CD: accNo,
            SCREEN_REF: formState?.docCD ?? "",
            GD_TODAY_DT: authState?.workingDate ?? "",
          });
          const res: any = await handleDisplayMessages(
            postData?.MSG,
            formState?.MessageBox
          );
          if (!isEmpty(res)) {
            return {
              REJ_ACCT_CD: { value: accNo },
              REJ_ACCT_NM: { value: postData?.ACCT_NM ?? "" },
            };
          } else {
            return {
              REJ_ACCT_CD: { value: "", isFieldFocused: true },
              REJ_ACCT_NM: { value: "" },
            };
          }
        },
      },
      {
        accessor: "REJ_ACCT_NM",
        columnName: "crAcName",
        alignment: "left",
        sequence: 16,
        minWidth: 350,
        maxWidth: 350,
        shouldExclude: ({ data }: any) => data?.PROCESS_FLAG !== "R",
        isReadOnly: true,
      },
    ];
  },
};
