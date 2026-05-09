import { t } from "i18next";
import {
  getLockerAccountType,
  getLockerOperationDDWdata,
  getLockerSizeDDWdata,
  getLockerTrxDDWdata,
  validateLockerNo,
  validateLockerOperation,
} from "./api";
import { handleDisplayMessages } from "components/utilFunction/function";
import { isArray, isEmpty } from "lodash";
import { GeneralAPI } from "registry/fns/functions";
import { utilFunction } from "@acuteinfo/common-base";
import { getRelationshipManagerOptions } from "../c-kyc/api";

export const lockerOperationEntry = {
  GridMetaDataType: {
    gridLabel: "-",
    hideHeader: true,
  },
  columns: ({ authState, formState, setState }) => {
    return [
      {
        accessor: "ACCT_TYPE_MAIN",
        name: "ACCT_TYPE_MAIN",
        columnName: "Type",
        alignment: "left",
        sequence: 14,
        minWidth: 170,
        maxWidth: 170,
        displayComponentType: "DisplaySelectCell",
        componentType: "autocomplete",
        validationRunOn: "onChange",
        options: async ({ data, authState, node }) => {
          const response: any = await getLockerAccountType({
            COMP_CD: authState?.companyID,
            BRANCH_CD: authState?.user?.branchCode,
            USER_NAME: authState?.user?.id,
            DOC_CD: formState?.docCD,
          });
          if (isArray(response)) {
            node.setDataValue("ACCT_TYPE_MAIN", response?.[0]?.value);
          }
          return response;
        },
        _optionsKey: ({ data }) => {
          return [
            "getLockerAccountType",
            authState?.user?.branchCode,
            authState?.user?.id,
            authState?.companyID,
            formState?.docCD,
            formState?.refreshCount,
          ];
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          data,
          authState
        ) => {
          formState?.setUiState((prevState) => ({
            ...prevState,
            lockerType: currentField,
          }));
          if (currentField) {
            return {
              LOCKER_NO: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: false,
              },
            };
          }
        },
        validate: ({ value, data }) => {
          if (!Boolean(value)) {
            return t("AccountTypeReqired");
          }
          return "";
        },
      },
      {
        accessor: "LOCKER_NO",
        columnName: "lockerNumber",
        alignment: "left",
        sequence: 10,
        minWidth: 140,
        maxWidth: 140,
        isFieldFocused: true,
        displayComponentType: "numberFormat",
        FormatProps: {
          isAllowed: (values) => {
            if (values?.value?.length > 9) {
              return false;
            }

            return true;
          },
        },
        onKeyDown: ({ e }) => {
          if (e.key === "F9" && e.target?.value) {
            e.preventDefault();
            formState?.setUiState((p) => ({ ...p, isPhotoSignOpen: true }));
          }

          if (e.key === "F5") {
            e.preventDefault();
            formState?.setUiState((p) => ({
              ...p,
              searchLockerNoGrid: true,
            }));
          }
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          data,
          authState
        ) => {
          if (!currentField || !data?.ACCT_TYPE_MAIN?.length) {
            return {
              LOC_SIZE_CD: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
            };
          }
          const postData = await validateLockerNo({
            ACCT_TYPE: data.ACCT_TYPE_MAIN,
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: authState?.user?.branchCode ?? "",
            LOCKER_NO: currentField,
            DOC_CD: formState?.docCD,
          });
          const messageResult = await handleDisplayMessages(
            postData ?? [],
            formState.MessageBox
          );
          if (isEmpty(messageResult)) {
            return {
              LOCKER_NO: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: false,
              },
              ACCT_TYPE_FETCH_DATA: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
              LST_ACCT_CD_FETCH_DATA: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
            };
          } else {
            return {
              REMARKS: {
                value: postData[0]?.ACCT_NM ?? "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
              LOC_SIZE_CD: {
                value: postData[0]?.LOC_SIZE_CD,
                isFieldFocused: true,
                ignoreUpdate: false,
              },
              OPER_STATUS: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: false,
              },
            };
          }
        },
      },
      {
        accessor: "LST_ACCT_CD_FETCH_DATA",
        displayComponentType: "hidden",
      },
      {
        accessor: "ACCT_TYPE_FETCH_DATA",
        displayComponentType: "hidden",
      },
      {
        accessor: "TAX_RATE",
        displayComponentType: "hidden",
      },
      {
        accessor: "GST_ROUND",
        displayComponentType: "hidden",
      },
      {
        accessor: "TYPE_CD",
        displayComponentType: "hidden",
      },
      {
        accessor: "ENABLE_DISABLE",
        displayComponentType: "hidden",
      },
      {
        accessor: "LOC_SIZE_CD",
        name: "LOC_SIZE_CD",
        columnName: "lockerSize",
        validationRunOn: "onChange",
        alignment: "left",
        sequence: 14,
        minWidth: 170,
        maxWidth: 170,
        displayComponentType: "DisplaySelectCell",
        componentType: "autocomplete",
        options: async ({ data, authState }) => {
          if (data?.LOCKER_NO && data?.ACCT_TYPE_MAIN) {
            const response = await getLockerSizeDDWdata({
              COMP_CD: authState?.companyID,
              BRANCH_CD: authState?.user?.branchCode,
              ALLOTED: "Y",
              LOCKER_NO: data?.LOCKER_NO ?? "",
              DEFAULT_VAL: "",
              ACCT_TYPE: data?.ACCT_TYPE_MAIN ?? "",
            });
            return response;
          } else return [];
        },
        _optionsKey: ({ data }) => [data?.LOCKER_NO, data?.ACCT_TYPE_MAIN],
        postValidationSetCrossFieldValues: async (
          currentField,
          data,
          authState
        ) => {
          if (
            data?.LOC_SIZE_CD_OPT?.ACCT_TYPE &&
            data?.LOC_SIZE_CD_OPT?.LST_ACCT_CD &&
            currentField
          ) {
            const postData = await GeneralAPI.getAccNoValidation({
              BRANCH_CD: authState?.user?.branchCode,
              COMP_CD: authState?.companyID,
              ACCT_TYPE: data?.LOC_SIZE_CD_OPT?.ACCT_TYPE,
              ACCT_CD: data?.LOC_SIZE_CD_OPT?.LST_ACCT_CD,
              SCREEN_REF: formState?.docCD,
            });
            if (postData?.status === "999") {
              await formState.MessageBox({
                messageTitle: "ValidationFailed",
                message: postData?.messageDetails?.length
                  ? postData.messageDetails
                  : "Somethingwenttowrong",
                icon: "ERROR",
              });
              return {
                ACCT_CD: {
                  value: "",
                  ignoreUpdate: false,
                  isFieldFocused: true,
                },
                ACCT_NM: { value: "" },
              };
            }
            const messageResult = await handleDisplayMessages(
              postData?.MSG,
              formState.MessageBox,
              {
                onNo: () => {
                  return {};
                },
                onYes: async (obj) => {
                  if (obj?.O_COLUMN_NM === "FREEZE_AC") {
                    const freezeResponse = await GeneralAPI.doAccountFreeze({
                      ENT_COMP_CD: authState?.companyID ?? "",
                      ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
                      BRANCH_CD: authState?.user?.branchCode ?? "",
                      COMP_CD: authState?.companyID ?? "",
                      ACCT_TYPE: data?.LOC_SIZE_CD_OPT?.ACCT_TYPE,
                      ACCT_CD: data?.LOC_SIZE_CD_OPT?.LST_ACCT_CD,
                    });

                    if (freezeResponse?.error) {
                      await formState.MessageBox({
                        messageTitle: "Error",
                        message:
                          freezeResponse?.errorMessage ?? "Unknownerroroccured",
                        icon: "ERROR",
                        buttonNames: ["OK"],
                      });
                      return "";
                    }
                  }

                  return obj;
                },
              }
            );
            if (isEmpty(messageResult)) {
              setState((p) => ({
                ...p,
                payload: {},
              }));
              return {
                LOC_SIZE_CD: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
                ACCT_TYPE_FETCH_DATA: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
                LST_ACCT_CD_FETCH_DATA: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            } else {
              const payload = {
                ACCT_TYPE: data?.LOC_SIZE_CD_OPT?.ACCT_TYPE,
                ACCT_CD: data?.LOC_SIZE_CD_OPT?.LST_ACCT_CD,
                LOCKER_NO: data?.LOCKER_NO,
                ACCT_NM: postData?.ACCT_NM,
              };
              setState((p) => ({
                ...p,
                payload: payload,
              }));
              return {
                ACCT_TYPE_FETCH_DATA: {
                  value: data?.LOC_SIZE_CD_OPT?.ACCT_TYPE ?? "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
                LST_ACCT_CD_FETCH_DATA: {
                  value: data?.LOC_SIZE_CD_OPT?.LST_ACCT_CD ?? "",
                  isFieldFocused: true,
                  ignoreUpdate: false,
                },
              };
            }
          }
        },
        validate: ({ value, authState }) => {
          if (!Boolean(value)) {
            return t("selectLockerSize");
          }
          return "";
        },
      },
      {
        accessor: "OPER_STATUS",
        name: "OPER_STATUS",
        columnName: "Operation",
        alignment: "left",
        sequence: 14,
        minWidth: 170,
        maxWidth: 170,
        displayComponentType: "DisplaySelectCell",
        componentType: "autocomplete",
        validationRunOn: "onChange",
        options: async ({ data, authState }) => {
          const response = await getLockerOperationDDWdata();
          return response;
        },
        _optionsKey: ({ data }) => {
          return ["getLockerOperationDDWdata"];
        },
        // validationRun: "onChange",
        validate: ({ value, authState }) => {
          if (!Boolean(value)) {
            return t("selectOperation");
          }
          return "";
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          data,
          authState
        ) => {
          if (currentField) {
            const response = await validateLockerOperation({
              BRANCH_CD: authState?.user?.branchCode ?? "",
              COMP_CD: authState?.companyID ?? "",
              ACCT_TYPE: data?.ACCT_TYPE_FETCH_DATA ?? "",
              ACCT_CD: data?.LST_ACCT_CD_FETCH_DATA ?? "",
              OPER_STATUS: currentField ?? "",
              WORKING_DT: authState?.workingDate ?? "",
            });
            const postData = response?.[0];

            const messageResult: any = await handleDisplayMessages(
              postData?.MSG,
              formState.MessageBox,
              {
                onNo: () => "",
              }
            );

            if (messageResult?.O_STATUS === "0") {
              return {
                ST_TIME: {
                  value: postData?.ST_TIME ?? "",
                  ignoreUpdate: false,
                },
                CL_TIME: {
                  value: postData?.CL_TIME ?? "",
                  ignoreUpdate: false,
                },
                GST_ROUND: {
                  value: postData?.GST_ROUND ?? "",
                  ignoreUpdate: false,
                },
                TAX_RATE: {
                  value: postData?.TAX_RATE ?? "",
                  ignoreUpdate: false,
                },
                OPER_STATUS: {
                  value: postData?.OPER_STATUS ?? "",
                  ignoreUpdate: false,
                },
                CHRG_AMT: {
                  value: postData?.CHRG_AMT ?? "",
                  ignoreUpdate: true,
                },
                SERVICE_CHRGE_AUTO: {
                  value: postData?.SERVICE_TAX ?? "",
                  ignoreUpdate: true,
                },
                ENABLE_DISABLE: {
                  value: postData?.ENABLE_DISABLE ?? "",
                  ignoreUpdate: true,
                },
              };
            } else {
              return {
                ST_TIME: { value: "" },
                CL_TIME: { value: "" },
                GST_ROUND: { value: "" },
                TAX_RATE: { value: "" },
                OPER_STATUS: { value: "", ignoreUpdate: false },
                CHRG_AMT: { value: "" },
                SERVICE_CHRGE_AUTO: { value: "" },
                ENABLE_DISABLE: {
                  value: "",
                },
              };
            }
          }
        },
      },
      {
        accessor: "REMARKS",
        columnName: "Remarks",
        alignment: "left",
        sequence: 27,
        minWidth: 350,
        maxWidth: 350,
        validate: ({ value, authState }) => {
          if (!Boolean(value)) {
            return t("PleaseEnterRemarks");
          }
          return "";
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          data,
          authState
        ) => {
          if (
            data?.OPER_STATUS === "O" &&
            formState?.handleSave &&
            currentField
          ) {
            formState?.handleSave();
          }
        },
      },
      {
        accessor: "ST_TIME",
        columnName: "timeIn",
        alignment: "left",
        sequence: 11,
        minWidth: 150,
        showTime: true,
        maxWidth: 150,
        displayComponentType: "DisplayDateCell",
        validationRunOn: "onChange",
        isReadOnly: true,
        format: "HH:mm:ss",
      },
      {
        accessor: "CL_TIME",
        columnName: "timeOut",
        alignment: "left",
        showTime: true,
        sequence: 11,
        minWidth: 150,
        maxWidth: 150,
        displayComponentType: "DisplayDateCell",
        validationRunOn: "onChange",
        isReadOnly: true,
        format: "HH:mm:ss",
      },
      {
        accessor: "TRX_CD",
        name: "DISPLAY_TRX_CD",
        columnName: "Type",
        alignment: "left",
        sequence: 14,
        minWidth: 170,
        maxWidth: 170,
        displayComponentType: "DisplaySelectCell",
        componentType: "autocomplete",
        options: async ({ data, authState }) => {
          const response = await getLockerTrxDDWdata();
          return response;
        },
        _optionsKey: ({ data }) => {
          return ["getLockerTrxDDWdata"];
        },
        validationRun: "onChange",
        shouldExclude: ({ data }: any) => data?.OPER_STATUS !== "B",
        validate: ({ value, authState }) => {
          if (!Boolean(value)) {
            return t("AccountTypeReqired");
          }
          return "";
        },
      },
      {
        accessor: "CHRG_AMT",
        columnName: "Charge",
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
        displayComponentType: "DisplayCurrencyCell",
        postValidationSetCrossFieldValues: async (
          currentField,
          data,
          authState
        ) => {
          return {
            SERVICE_CHRGE_AUTO: {
              value:
                data?.GST_ROUND === "3"
                  ? Math.floor(
                      (parseInt(currentField) * parseInt(data?.TAX_RATE)) / 100
                    ) ?? ""
                  : data?.GST_ROUND === "2"
                  ? Math.ceil(
                      (parseInt(currentField) * parseInt(data?.TAX_RATE)) / 100
                    ) ?? ""
                  : data?.GST_ROUND?.value === "1"
                  ? Math.round(
                      (parseInt(currentField) * parseInt(data?.TAX_RATE)) / 100
                    ) ?? ""
                  : (parseInt(currentField) * parseInt(data?.TAX_RATE)) / 100,
            },
          };
        },

        shouldExclude: ({ data }: any) => data?.OPER_STATUS !== "B",
      },
      {
        accessor: "SERVICE_CHRGE_AUTO",
        columnName: "GST",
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
        displayComponentType: "DisplayCurrencyCell",
        isReadOnly: ({ data }) => {
          return data?.ENABLE_DISABLE?.value === "Y";
        },
        shouldExclude: ({ data }: any) => data?.OPER_STATUS !== "B",
      },
      {
        name: "TRF_BRANCH_CD",
        accessor: "TRF_BRANCH_CD",
        columnName: "transferBranchCd",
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
        shouldExclude: ({ data }) => {
          if (data?.TRX_CD === "3" && data?.OPER_STATUS === "B") {
            return false;
          }
          return true;
        },
      },
      {
        accessor: "TRF_ACCT_TYPE",
        name: "TRF_ACCT_TYPE",
        columnName: "transferAcctType",
        alignment: "left",
        sequence: 14,
        minWidth: 170,
        maxWidth: 170,
        displayComponentType: "DisplaySelectCell",
        componentType: "autocomplete",
        options: async ({ data, authState }) => {
          const response = await GeneralAPI.get_Account_Type({
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: data?.TRF_BRANCH_CD ?? "",
            USER_NAME: authState?.user?.id ?? "",
            DOC_CD: "LOC_DR",
          });
          return response;
        },
        _optionsKey: ({ data }) => {
          return ["get_Account_Type", data?.TRF_BRANCH_CD];
        },
        shouldExclude: ({ data }) => {
          if (data?.TRX_CD === "3" && data?.OPER_STATUS === "B") {
            return false;
          }
          return true;
        },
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
              TRF_ACCT_CD: { value: "" },
            };
          }
          if (!data?.TRF_BRANCH_CD) {
            await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "plsSelectCrAcBranch",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            return {
              TRF_ACCT_CD: { value: "" },
              TRF_ACCT_TYPE: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: true,
              },
            };
          }
        },
      },
      {
        accessor: "TRF_ACCT_CD",
        columnName: "transferBranchCd",
        alignment: "left",
        sequence: 15,
        minWidth: 140,
        maxWidth: 140,
        shouldExclude: ({ data }) => {
          if (data?.TRX_CD === "3" && data?.OPER_STATUS === "B") {
            return false;
          }
          return true;
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          data,
          authState
        ) => {
          if (!currentField) return { ACCT_NM: { value: "" } };
          if (!data?.TRF_BRANCH_CD) {
            await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "plsSelectCrAcBranch",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            return {
              TRF_ACCT_TYPE: { value: "" },
              TRF_ACCT_CD: { value: "" },
              TRF_BRANCH_CD: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: true,
              },
            };
          } else if (!data?.TRF_ACCT_TYPE) {
            await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "plsSelectCrAcType",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            return {
              TRF_ACCT_CD: { value: "" },
              TRF_ACCT_TYPE: {
                value: "",
                isFieldFocused: true,
              },
            };
          }

          const accNo = utilFunction.getPadAccountNumber(
            currentField,
            data?.TRF_ACCT_TYPE_OPT ?? ""
          );

          const postData = await GeneralAPI.getAccNoValidation({
            BRANCH_CD: data.TRF_BRANCH_CD,
            COMP_CD: authState?.companyID ?? "",
            ACCT_TYPE: data.TRF_ACCT_TYPE ?? "",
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
              TRF_ACCT_CD: { value: accNo },
              ACCT_NM: { value: postData?.ACCT_NM ?? "" },
            };
          } else {
            return {
              TRF_ACCT_CD: { value: "", isFieldFocused: true },
              ACCT_NM: { value: "" },
            };
          }
        },
      },
      {
        accessor: "CHEQUE_NO",
        columnName: "chequeNo",
        alignment: "left",
        sequence: 10,
        minWidth: 140,
        maxWidth: 140,
        displayComponentType: "numberFormat",
        FormatProps: {
          allowNegative: false,
          allowLeadingZeros: true,
          isAllowed: (values) => {
            if (values?.value?.length > 6) {
              return false;
            }

            return true;
          },
        },
        shouldExclude: ({ data }) => {
          if (data?.TRX_CD === "3" && data?.OPER_STATUS === "B") {
            return false;
          }
          return true;
        },

        postValidationSetCrossFieldValues: async (
          currentField,
          data,
          authState
        ) => {
          const trfAcctCd = data?.TRF_ACCT_CD;
          if (currentField && (!trfAcctCd || trfAcctCd.length === 0)) {
            await formState?.MessageBox({
              messageTitle: "Error",
              message: "Enter Account Information",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });
            return {
              CHEQUE_NO: {
                value: "",
                isFieldFocused: false,
                ignoreUpdate: true,
              },
              TRF_ACCT_TYPE: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: true,
              },
            };
          }

          if (!currentField || formState?.isSubmitting) return {};

          const paddedAcct = utilFunction.getPadAccountNumber(
            trfAcctCd,
            data?.TRF_ACCT_TYPE_OPT?.[0] ?? {}
          );

          const postData = await GeneralAPI.getChequeNoValidation({
            BRANCH_CD: data?.TRF_BRANCH_CD,
            ACCT_TYPE: data?.TRF_ACCT_TYPE,
            ACCT_CD: paddedAcct,
            CHEQUE_NO: currentField,
            TYPE_CD: data?.TRX_CD,
            SCREEN_REF: formState?.docCD,
          });

          const messageResult = await handleDisplayMessages(
            postData,
            formState.MessageBox
          );

          const isValid = !isEmpty(messageResult);

          return {
            CHEQUE_NO: isValid
              ? {
                  value: currentField,
                  isFieldFocused: false,
                  ignoreUpdate: true,
                }
              : { value: "", isFieldFocused: true, ignoreUpdate: false },
          };
        },
        validate: ({ value, data }) => {
          if (!Boolean(value)) {
            return t("ChequeNoisrequired");
          }
          return "";
        },
      },
      {
        accessor: "ACCT_NM",
        columnName: "accountName",
        alignment: "left",
        sequence: 16,
        minWidth: 350,
        maxWidth: 350,
        shouldExclude: ({ data }) => {
          if (data?.TRX_CD === "3" && data?.OPER_STATUS === "B") {
            return false;
          }
          return true;
        },
        isReadOnly: true,
      },
      {
        name: "EMP_ID",
        accessor: "EMP_ID",
        columnName: "accompanyEmployeeName",
        alignment: "left",
        sequence: 13,
        minWidth: 320,
        maxWidth: 320,
        displayComponentType: "DisplaySelectCell",
        componentType: "autocomplete",
        validationRunOn: "onChange",
        options: async () => {
          const response = await getRelationshipManagerOptions(
            authState?.companyID
          );
          return response;
        },
        _optionsKey: () => {
          return ["getRelationshipManagerOptions"];
        },
        shouldExclude: ({ data }) => {
          if (data?.OPER_STATUS === "I" || data?.OPER_STATUS === "B") {
            return false;
          }
          return true;
        },
        postValidationSetCrossFieldValues: async (
          currentField,
          data,
          authState
        ) => {
          if (formState?.handleSave && currentField) {
            formState?.handleSave();
          }
        },
      },
    ];
  },
};
