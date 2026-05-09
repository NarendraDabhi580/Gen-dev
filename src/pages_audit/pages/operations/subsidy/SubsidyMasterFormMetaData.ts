import { utilFunction } from "@acuteinfo/common-base";
import { getAgGridSRNo } from "components/agGridTable/utils/helper";
import {
  handleDisplayMessages,
  validateHOBranch,
} from "components/utilFunction/function";
import {
  format,
  isAfter,
  isBefore,
  isEqual,
  parse,
  startOfDay,
  subDays,
} from "date-fns";
import { isNull } from "lodash";
import { GeneralAPI } from "registry/fns/functions";
import { handleDeleteSubsidyButton } from "./subsidyHelper";

const showAlert = async (
  MessageBox: any,
  messageTitle: string,
  message: string
) => {
  const btn = await MessageBox({
    messageTitle,
    message,
    buttonNames: ["Ok"],
    icon: "WARNING",
  });
  return btn === "Ok";
};

export const SubsidyEntryMasterFormMetaData = {
  form: {
    name: "subsidy-entry",
    label: "",
    validationRun: "onBlur",
    resetFieldOnUnmount: false,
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
          spacing: 1,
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
      datePicker: {
        fullWidth: true,
      },
      numberFormat: {
        fullWidth: true,
      },
      typography: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: { componentType: "_accountNumber" },
      branchCodeMetadata: {
        name: "BRANCH_CD",
        isReadOnly: true,
        runPostValidationHookAlways: true,
        validationRun: "onChange",
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          const isHOBranch = await validateHOBranch(
            currentField,
            formState?.MessageBox,
            authState
          );
          if (isHOBranch) {
            return {
              BRANCH_CD: {
                value: "",
                isFieldFocused: true,
                ignoreUpdate: false,
              },
            };
          }
          return {
            ACCT_NM: { value: "" },
            ACCT_TYPE: { value: "" },
            ACCT_CD: { value: "", ignoreUpdate: false },
          };
        },
        GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
      },
      accountTypeMetadata: {
        name: "ACCT_TYPE",
        runExternalFunction: true,
        runPostValidationHookAlways: true,
        isFieldFocused: true,
        dependentFields: ["BRANCH_CD"],
        options: (dependentValue, formState, _, authState) => {
          return GeneralAPI?.get_Account_Type({
            COMP_CD: authState?.companyID,
            BRANCH_CD: dependentValue?.BRANCH_CD?.value,
            USER_NAME: authState?.user?.id,
            DOC_CD: "SUBSIDYTYPE",
          });
        },
        _optionsKey: (dependentValue, __, ___, authState) => {
          return [
            "get_Account_Type",
            authState?.companyID,
            dependentValue?.BRANCH_CD?.value,
            authState?.user?.id,
            "SUBSIDYTYPE",
          ];
        },
        isReadOnly: (d, o, formState) =>
          formState?.formMode === "edit" || formState?.formMode === "view",
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (formState?.isSubmitting) return {};
          if (currentField?.value && !dependentFieldValues?.BRANCH_CD?.value) {
            let buttonName = await formState?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "enterBranchCode",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            if (buttonName === "Ok") {
              return {
                ACCT_TYPE: {
                  value: "",
                  isFieldFocused: false,
                  ignoreUpdate: true,
                },
                BRANCH_CD: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          }
          return {
            ACCT_CD: { value: "", ignoreUpdate: false },
            ACCT_NM: { value: "" },
          };
        },
        GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
      },
      accountCodeMetadata: {
        name: "ACCT_CD",
        autoComplete: "off",
        dependentFields: ["ACCT_TYPE", "BRANCH_CD"],
        isReadOnly: (d, o, formState) =>
          formState?.formMode === "edit" || formState?.formMode === "view",
        runPostValidationHookAlways: true,
        postValidationSetCrossFieldValues: async (
          currentField,
          formState,
          authState,
          dependentFieldValues
        ) => {
          if (
            currentField?.value &&
            !dependentFieldValues?.ACCT_TYPE?.value?.length
          ) {
            const okPressed = await showAlert(
              formState?.MessageBox,
              "Alert",
              "EnterAccountType"
            );
            if (okPressed) {
              return {
                ACCT_CD: {
                  value: "",
                  isFieldFocused: false,
                  ignoreUpdate: true,
                },
                ACCT_TYPE: {
                  value: "",
                  isFieldFocused: true,
                  ignoreUpdate: true,
                },
              };
            }
          }

          if (
            currentField?.value &&
            dependentFieldValues?.BRANCH_CD?.value &&
            dependentFieldValues?.ACCT_TYPE?.value
          ) {
            const reqParameters = {
              BRANCH_CD: dependentFieldValues?.BRANCH_CD?.value ?? "",
              COMP_CD: authState?.companyID ?? "",
              ACCT_TYPE: dependentFieldValues?.ACCT_TYPE?.value ?? "",
              ACCT_CD: utilFunction?.getPadAccountNumber(
                currentField?.value,
                dependentFieldValues?.ACCT_TYPE?.optionData?.[0] ?? {}
              ),
              SCREEN_REF: formState?.docCD ?? "",
            };

            const postData = await GeneralAPI?.getAccNoValidation(
              reqParameters
            );
            const response: Record<string, any> = await handleDisplayMessages(
              postData?.MSG,
              formState?.MessageBox,
              {
                onYes: () => postData,
                onNo: () => ({}),
              }
            );

            const isValidResponse = Object?.keys(response || {})?.length > 0;
            return {
              ACCT_CD: isValidResponse
                ? {
                    value: utilFunction?.getPadAccountNumber(
                      currentField?.value,
                      dependentFieldValues?.ACCT_TYPE?.optionData?.[0]
                    ),
                    ignoreUpdate: true,
                    isFieldFocused: false,
                  }
                : {
                    value: "",
                    isFieldFocused: true,
                    ignoreUpdate: false,
                  },
              ACCT_NM: { value: isValidResponse ? postData?.ACCT_NM : "" },
            };
          }

          if (!currentField?.value) {
            return { ACCT_NM: { value: "" } };
          }

          return {};
        },
        placeholder: "AccountNum",
        label: "AccountNum",
        fullWidth: true,
        GridProps: { xs: 12, sm: 4, md: 2, lg: 2, xl: 2 },
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "ACCT_NM",
      label: "AccountName",
      placeholder: "AccountName",
      type: "text",
      isReadOnly: true,
      GridProps: { xs: 6, sm: 5, md: 4, lg: 6, xl: 6 },
    },
  ],
};

export const SubsidyEntryAgGridMetadata = {
  GridMetaDataType: {
    gridLabel: "Subsidy Entry Details",
  },
  columns: ({
    authState,
    formState,
    formMode,
    updatedData,
    SetIsDeleteRemark,
  }) => {
    return [
      {
        columnName: "Sr.",
        alignment: "left",
        width: 35,
        minWidth: 35,
        maxWidth: 35,
        displayComponentType: getAgGridSRNo,
        isReadOnly: true,
        sortable: false,
      },

      {
        name: "EFFECTIVE_DT",
        accessor: "EFFECTIVE_DT",
        columnName: "EffectiveDt",
        headerTooltip: "Type",
        componentType: "DatePickerCell",
        alignment: "center",
        minWidth: 120,
        format: "dd/MM/yyyy",
        maxWidth: 150,
        sortable: false,
        singleClickEdit: true,
        displayComponentType: "DisplayDateCell",
        isReadOnly: (params) => {
          const { ACTIVE_FLAG, CR_TO_PARTY, ROW_EXIST } = params?.data ?? {};
          if (params.context?.gridContext?.mode === "new" || ROW_EXIST !== "Y")
            return false;
          return (
            params.context?.gridContext?.mode === "view" ||
            ACTIVE_FLAG === CR_TO_PARTY
          );
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["EffectiveDateisrequired"] }],
        },
        FormatProps: {
          selectTodayDate: false,
        },
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any,
          field: any,
          onValueChange: any,
          context: any
        ) => {
          if (isNull(value)) return;
          const parseDMY = (str) => parse(str, "dd/MM/yyyy", new Date());
          const onlyDate = (d) => startOfDay(new Date(d));
          const workingDate = parseDMY(
            format(new Date(authState?.workingDate), "dd/MM/yyyy")
          );
          const enteredDate = onlyDate(value);
          const expiryDate = onlyDate(parseDMY(node?.data?.EXPIRY_DT));
          if (isBefore(enteredDate, workingDate)) {
            await context?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "EffectiveDateValidation",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            node?.setData({
              ...node.data,
              EFFECTIVE_DT: "", // reset to rowData
            });
            return;
          }
          if (
            isAfter(enteredDate, expiryDate) ||
            isEqual(enteredDate, expiryDate)
          ) {
            await context?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "EffDateGraterthanValid",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            node?.setData({
              ...node.data,
              EFFECTIVE_DT: "", // reset to rowData
            });
            return;
          }
        },
      },
      {
        accessor: "AMOUNT",
        columnName: "Amount",
        alignment: "right",
        headerClass: "required",
        width: 150,
        minWidth: 120,
        sortable: false,
        maxWidth: 160,
        componentType: "amountField",
        displayComponentType: "DisplayCurrencyCell",
        cellClass: "currency",
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: true,
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["amountRequired"] }],
        },
        validate: ({ value, node, context, api }) => {
          if (!(value > 0)) {
            return "AmountShouldGreaterThanZero";
          }
        },
        isReadOnly: (params) => {
          return formMode !== "new" && params?.data?.ROW_EXIST === "Y";
        },
      },
      {
        name: "EXPIRY_DT",
        accessor: "EXPIRY_DT",
        columnName: "ExpiryDt",
        headerTooltip: "Type",
        componentType: "DatePickerCell",
        alignment: "center",
        minWidth: 120,
        // format: "dd/MM/yyyy",
        maxWidth: 150,
        sortable: false,
        singleClickEdit: true,
        displayComponentType: "DisplayDateCell",
        isReadOnly: (params) => {
          const { ACTIVE_FLAG, CR_TO_PARTY, ROW_EXIST } = params?.data ?? {};
          if (params.context?.gridContext?.mode === "new" || ROW_EXIST !== "Y")
            return false;
          return (
            params.context?.gridContext?.mode === "view" ||
            ACTIVE_FLAG === CR_TO_PARTY
          );
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["ExpiryDateisrequired"] }],
        },
        FormatProps: {
          selectTodayDate: false,
        },
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any,
          field: any,
          onValueChange: any,
          context: any
        ) => {
          if (isNull(value)) return;

          const onlyDate = (d) => startOfDay(new Date(d));
          const parseDMY = (str) => parse(str, "dd/MM/yyyy", new Date());
          const effectiveDate = onlyDate(parseDMY(node?.data?.EFFECTIVE_DT));
          const workingDate = parseDMY(
            format(new Date(authState?.workingDate), "dd/MM/yyyy")
          );
          const enteredDate = onlyDate(value);
          if (
            isBefore(enteredDate, effectiveDate) ||
            isEqual(enteredDate, effectiveDate)
          ) {
            await context?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "ExpiryDateValidation",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });
            node?.setData({
              ...node.data,
              EXPIRY_DT: "",
            });
            return;
          }
          if (
            isBefore(enteredDate, workingDate) ||
            isEqual(enteredDate, workingDate)
          ) {
            await context?.MessageBox({
              messageTitle: "ValidationFailed",
              message: "ExpiryDateLessThanWorkingDate",
              buttonNames: ["Ok"],
              icon: "ERROR",
            });

            node?.setData({
              ...node.data,
              EXPIRY_DT: "", // reset to rowData
            });
            return;
          }
        },
      },
      {
        accessor: "REMARKS",
        columnName: "Remarks",
        alignment: "left",
        headerClass: "required",
        width: 200,
        minWidth: 150,
        maxWidth: 200,
        sortable: false,
        isReadOnly: (params) => params.context?.gridContext?.mode === "view",
        componentType: "NumberFormat",
        FormatProps: {
          allowAlphaNumeric: true,
          isAllowed: (values) => {
            if (values?.value?.length > 300) {
              return false;
            }
            return true;
          },
        },
      },
      {
        accessor: "TRF_BRANCH_CD",
        columnName: "Branch",
        alignment: "left",
        headerClass: "required",
        width: 200,
        minWidth: 200,
        maxWidth: 250,
        componentType: "autocomplete",
        sortable: false,
        displayComponentType: "DisplaySelectCell",
        singleClickEdit: true,
        options: async (data) => {
          return GeneralAPI.getBranchCodeList({
            COMP_CD: authState?.companyID || "",
          });
        },
        isReadOnly: (params) => {
          return formMode !== "new" && params?.data?.ROW_EXIST === "Y";
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["BranchCodeIsRequired"] }],
        },
        name: "TRF_BRANCH_CD_ID",
      },
      {
        accessor: "TRF_ACCT_TYPE",
        columnName: "AccountType",
        alignment: "left",
        headerClass: "required",
        width: 200,
        minWidth: 200,
        maxWidth: 250,
        sortable: false,
        componentType: "autocomplete",
        singleClickEdit: true,
        // disableCaching: true,
        // isOption: true,
        displayComponentType: "DisplaySelectCell",
        options: () => {
          return GeneralAPI.get_Account_Type({
            COMP_CD: authState?.companyID,
            BRANCH_CD: authState?.user?.branchCode,
            USER_NAME: authState?.user?.id,
            DOC_CD: authState?.docCD ?? "",
          });
        },
        isReadOnly: (params) => {
          return formMode !== "new" && params?.data?.ROW_EXIST === "Y";
        },
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["AccountTypeReqired"] }],
        },
        name: "TRF_ACCT_TYPE_ID",
      },
      {
        accessor: "TRF_ACCT_CD",
        columnName: "AccountNum",
        alignment: "left",
        headerClass: "required",
        width: 200,
        minWidth: 200,
        maxWidth: 250,
        sortable: false,
        displayComponentType: "DisplayCell",
        singleClickEdit: true,
        componentType: "NumberFormat",
        FormatProps: {
          isAllowed: (values) => {
            if (values?.value?.length > 20) {
              return false;
            }

            return true;
          },
          isNumber: true,
          inputProps: {
            maxLength: 20,
            onInput: (event) => {
              const allowedKeys = ["j", "J"];
              const isSpecialKey =
                allowedKeys?.includes(event?.key) ||
                event?.ctrlKey ||
                event?.shiftKey;
              if (!isSpecialKey) {
                event.target.value = event?.target?.value?.replace(
                  /[^0-9\s]/g,
                  ""
                );
              }
            },
          },
        },
        schemaValidation: {
          type: "string",
          rules: [
            { name: "required", params: ["AccountNumberRequired"] },
            {
              name: "max",
              params: [20, "AcctNoValidationMsg"],
            },
          ],
        },
        name: "TRF_ACCT_CD_ID",
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any,
          field: any,
          onValueChange: any,
          context: any
        ) => {
          const TRF_ACCT_TYPE = node?.data?.TRF_ACCT_TYPE ?? "";
          const TRF_BRANCH_CD = node?.data?.TRF_BRANCH_CD ?? "";
          if (value && !TRF_ACCT_TYPE) {
            const okPressed = await showAlert(
              formState?.MessageBox,
              "Alert",
              "EnterAccountType"
            );
            if (okPressed) {
              node?.setData({
                ...node?.data,
                TRF_ACCT_CD: "",
                TRF_ACCT_TYPE: "",
              });
            }
          }
          if (value && TRF_BRANCH_CD && TRF_ACCT_TYPE) {
            const reqParameters = {
              BRANCH_CD: TRF_BRANCH_CD,
              COMP_CD: authState?.companyID,
              ACCT_TYPE: TRF_ACCT_TYPE,
              ACCT_CD: utilFunction?.getPadAccountNumber(
                value,
                node?.data?.ACCT_TYPE_OPT ?? {}
              ),
              SCREEN_REF: formState?.docCD ?? "",
            };

            const postData = await GeneralAPI?.getAccNoValidation(
              reqParameters
            );
            const response: Record<string, any> = await handleDisplayMessages(
              postData?.MSG,
              formState?.MessageBox,
              {
                onYes: () => postData,
                onNo: () => ({}),
              }
            );
            const isValidResponse = Object?.keys(response || {}).length > 0;
            if (isValidResponse) {
              return {
                TRF_ACCT_CD: {
                  value: utilFunction?.getPadAccountNumber(
                    value,
                    node?.data?.TRF_ACCT_TYPE_OPT
                  ),
                  ignoreUpdate: true,
                },
                TRF_ACCT_CD_COPY: {
                  value: value,
                  ignoreUpdate: true,
                },
                TRF_ACCT_NM: {
                  value: postData?.ACCT_NM ?? "",
                  ignoreUpdate: true,
                },
              };

              // node?.setData({
              //   ...node?.data,
              //   TRF_ACCT_CD: utilFunction?.getPadAccountNumber(
              //     value,
              //     node?.data?.TRF_ACCT_TYPE_OPT
              //   ),
              //   TRF_ACCT_CD_COPY: value,
              //   validated: false,
              //   TRF_ACCT_NM: postData?.ACCT_NM ?? "",
              // });
            } else {
              return {
                TRF_ACCT_CD: {
                  value: "",
                  ignoreUpdate: false,
                  isFieldFocused: true,
                },
                TRF_ACCT_CD_COPY: {
                  value: "",
                },
                TRF_ACCT_NM: {
                  value: "",
                  ignoreUpdate: false,
                },
              };
              // node?.setData({
              //   ...node?.data,
              //   TRF_ACCT_CD: "",
              //   TRF_ACCT_CD_COPY: "",
              //   TRF_ACCT_NM: "",
              //   validated: false,
              // });
              // api?.refreshCells({
              //   force: true,
              //   rowNodes: [node],
              //   columns: ["TRF_ACCT_CD", "TRF_ACCT_NM"],
              // });
              // return false;
            }
          }

          if (!value) {
            return {
              TRF_ACCT_CD: {
                value: "",
                ignoreUpdate: false,
                isFieldFocused: true,
              },
              TRF_ACCT_CD_COPY: {
                value: "",
              },
              TRF_ACCT_NM: {
                value: "",
                ignoreUpdate: false,
              },
            };
          }
        },
        isReadOnly: (params) => {
          return formMode !== "new" && params?.data?.ROW_EXIST === "Y";
        },
      },
      {
        accessor: "TRF_ACCT_NM",
        columnName: "AccountName",
        alignment: "left",
        width: 250,
        minWidth: 250,
        maxWidth: 250,
        sortable: false,
        displayComponentType: "DisplayCell",
        isReadOnly: true,
        componentType: "NumberFormat",
        FormatProps: {
          uppercase: true,
        },
      },
      ...(formMode !== "new"
        ? [
            {
              name: "ENTERED_DATE",
              accessor: "ENTERED_DATE",
              columnName: "EnteredDate",
              headerTooltip: "Type",
              componentType: "DatePickerCell",
              alignment: "center",
              minWidth: 120,
              format: "dd/MM/yyyy",
              maxWidth: 150,
              sortable: false,
              singleClickEdit: true,
              displayComponentType: "DisplayDateCell",
              isReadOnly: (params) => {
                return formMode !== "new";
              },
              FormatProps: {
                selectTodayDate: false,
              },
              shouldExclude: (params: any) => params?.data?.ROW_EXIST !== "Y",
            },
            {
              isCheckBox: true,
              accessor: "ACTIVE_FLAG",
              columnName: "Active",
              alignment: "center",
              minWidth: 120,
              maxWidth: 120,
              singleClickEdit: true,
              componentType: "agCheckboxCellEditor",
              displayComponentType: "agCheckboxCellRenderer",
              isReadOnly: (params: any) => {
                if (params.context?.gridContext?.mode === "view") return true;
                const rowId = params?.data?.SR_CD; // unique key
                const initialRow = updatedData?.find(
                  (r: any) => r?.SR_CD === rowId
                );
                if (!initialRow) return true; // default

                return initialRow?.ACTIVE_FLAG === initialRow?.CR_TO_PARTY;
              },
              postValidationSetCrossAccessorValues: async ({
                value,
                node,
                api,
                field,
                onValueChange,
                context,
                newValue,
              }) => {
                const initialRow = updatedData?.find(
                  (r: any) => r?.SR_CD === node?.data?.SR_CD
                );
                const parseDMY = (str) => parse(str, "dd/MM/yyyy", new Date());
                const onlyDate = (d) => startOfDay(new Date(d));
                const workingDate = parseDMY(
                  format(new Date(authState?.workingDate), "dd/MM/yyyy")
                ); // rowData string → Date
                api?.refreshCells({
                  force: true,
                  rowNodes: [node],
                  columns: ["LAST_ENTERED_BY", "LAST_MODIFIED_DATE"],
                });
                // --- Combined update for CR_TO_PARTY and EXPIRY_DT ---
                if (!newValue) {
                  // ACTIVE_FLAG is false / N
                  const orgExpDt = onlyDate(node?.data?.ORG_EXP_DT);
                  let expiry_dt: any;

                  if (
                    orgExpDt &&
                    (isEqual(orgExpDt, workingDate) ||
                      isAfter(orgExpDt, workingDate))
                  ) {
                    expiry_dt = subDays(workingDate, 1); // WORKING_DATE - 1
                  } else {
                    expiry_dt = orgExpDt; // Keep original
                  }
                  node?.setData({
                    ...node?.data,
                    CR_TO_PARTY: false,
                    EXPIRY_DT:
                      format(new Date(expiry_dt), "yyyy-MM-dd HH:mm:ss") + ".0",
                  });
                  api?.refreshCells({
                    force: true,
                    rowNodes: [node],
                    columns: ["EXPIRY_DT"],
                  });
                } else {
                  node?.setData({
                    ...node?.data,
                    EXPIRY_DT: initialRow?.EXPIRY_DT,
                  });
                  api?.refreshCells({
                    force: true,
                    rowNodes: [node],
                    columns: ["EXPIRY_DT"],
                  });
                }
              },
              shouldExclude: (params: any) => params?.data?.ROW_EXIST !== "Y",
            },
            {
              isCheckBox: true,
              accessor: "CR_TO_PARTY",
              columnName: "CreditToParty",
              alignment: "center",
              minWidth: 120,
              maxWidth: 120,
              singleClickEdit: true,
              componentType: "agCheckboxCellEditor",
              displayComponentType: "agCheckboxCellRenderer",
              isReadOnly: (params: any) => {
                if (params.context?.gridContext?.mode === "view") return true;
                const rowId = params?.data?.SR_CD; // unique key
                const initialRow = updatedData?.find(
                  (r: any) => r?.SR_CD === rowId
                );

                if (!initialRow) return true; // default

                return initialRow?.ACTIVE_FLAG === initialRow?.CR_TO_PARTY;
              },
              postValidationSetCrossAccessorValues: async ({
                value,
                node,
                api,
                field,
                onValueChange,
                context,
                newValue,
              }) => {
                const initialRow = updatedData?.find(
                  (r: any) => r?.SR_CD === node?.data?.SR_CD
                );
                const parseDMY = (str) => parse(str, "dd/MM/yyyy", new Date());
                const onlyDate = (d) => startOfDay(new Date(d));
                const workingDate = parseDMY(
                  format(new Date(authState?.workingDate), "dd/MM/yyyy")
                );
                api?.refreshCells({
                  force: true,
                  rowNodes: [node],
                  columns: ["LAST_ENTERED_BY", "LAST_MODIFIED_DATE"],
                });
                if (newValue) {
                  const orgExpDt = onlyDate(node?.data?.ORG_EXP_DT);
                  let expiry_dt: any;

                  if (
                    orgExpDt &&
                    (isEqual(orgExpDt, workingDate) ||
                      isAfter(orgExpDt, workingDate))
                  ) {
                    expiry_dt = subDays(workingDate, 1); // WORKING_DATE - 1
                  } else {
                    expiry_dt = orgExpDt; // Keep original
                  }
                  node.setData({
                    ...node?.data,
                    ACTIVE_FLAG: true,
                    EXPIRY_DT:
                      format(new Date(expiry_dt), "yyyy-MM-dd HH:mm:ss") + ".0",
                  });
                } else {
                  node.setData({
                    ...node?.data,
                    EXPIRY_DT: initialRow?.EXPIRY_DT,
                  });
                  api?.refreshCells({
                    force: true,
                    rowNodes: [node],
                    columns: ["EXPIRY_DT"],
                  });
                }
              },
              shouldExclude: (params: any) => params?.data?.ROW_EXIST !== "Y",
            },
            {
              accessor: "LAST_ENTERED_BY",
              columnName: "LastEnteredBy",
              alignment: "left",
              width: 250,
              minWidth: 250,
              maxWidth: 250,
              sortable: false,
              displayComponentType: "DisplayCell",
              isReadOnly: true,
              componentType: "NumberFormat",
              FormatProps: {
                uppercase: false,
              },
              shouldExclude: (params: any) => {
                const { ACTIVE_FLAG, CR_TO_PARTY } = params?.node?.data ?? {};
                return ACTIVE_FLAG !== CR_TO_PARTY;
              },
            },
            {
              accessor: "LAST_MODIFIED_DATE",
              columnName: "LastModifiedDate",
              alignment: "left",
              width: 250,
              minWidth: 250,
              maxWidth: 250,
              sortable: false,
              displayComponentType: "DisplayCell",
              isReadOnly: true,
              componentType: "NumberFormat",
              FormatProps: {
                uppercase: false,
              },
              shouldExclude: (params: any) => {
                const { ACTIVE_FLAG, CR_TO_PARTY } = params?.node?.data ?? {};
                return ACTIVE_FLAG !== CR_TO_PARTY;
              },
            },
          ]
        : []),
      {
        accessor: "DELETE_ROW",
        columnName: "Remove",
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        width: 100,
        minWidth: 100,
        maxWidth: 130,
        sortable: false,
        cellClass: "numeric-cell-text-alignment",
        pinned: "right",
        isReadOnly: true,
        keepOneRowOnDelete: formMode !== "edit",
        cellRendererParams: {
          buttonName: "Remove",
          handleButtonClick: (params) =>
            handleDeleteSubsidyButton(params, SetIsDeleteRemark, formMode),
          disabled: (params) => params.context?.gridContext?.mode === "view",
        },
        shouldExclude: (params: any) => {
          const { ROW_EXIST } = params?.node?.data ?? {};
          return ROW_EXIST === "Y";
        },
      },
    ];
  },
};
