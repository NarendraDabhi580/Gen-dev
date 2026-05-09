import { getAgGridSRNo } from "@acuteinfo/common-base";
import { validateDisburseDetail } from "../api";
import { isEmpty } from "lodash";
import { handleDisplayMessages } from "components/utilFunction/function";
import i18n from "components/multiLanguage/languagesConfiguration";
import { format, isValid } from "date-fns";
import { handleDeleteButtonClick } from "components/agGridTable/utils/helper";
import { getFormattedDate } from "../emiCalcFormMain";

export const disbursmentGridMetadata = {
  GridMetaDataType: {
    gridLabel: "",
  },
  columns: ({ authState, formState, docCD, formData }) => {
    let isValidating = false;

    return [
      {
        accessor: "SCHEDULEDTL",
        isVisible: false,
      },
      {
        accessor: "API_DATA",
        isVisible: false,
      },
      {
        accessor: "IS_MODIFIED",
        isVisible: false,
      },
      {
        columnName: "Sr.",
        alignment: "left",
        width: 50,
        minWidth: 50,
        maxWidth: 50,
        displayComponentType: getAgGridSRNo,
        isReadOnly: true,
        sortable: false,
      },
      {
        accessor: "DISBURSEMENT_DT",
        columnName: "DisburseDate",
        headerTooltip: "Date",
        sequence: 2,
        alignment: "left",
        minWidth: 150,
        maxWidth: 200,
        componentType: "DatePickerCell",
        singleClickEdit: true,
        displayComponentType: "DisplayDateCell",
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any
        ) => {
          if (isValidating || !api) return;
          isValidating = true;

          try {
            api.forEachNode((n: any) => {
              if (n.data?.DISBURSEMENT_DT) {
                n.data.DISBURSEMENT_DT = getFormattedDate(
                  n.data.DISBURSEMENT_DT
                );
              }
            });

            let totalDisbursAmt = 0;
            api.forEachNode((n: any) => {
              totalDisbursAmt += Number(n.data?.LOAN_AMT) || 0;
            });

            const prevNode =
              node.rowIndex > 0
                ? api.getDisplayedRowAtIndex(node.rowIndex - 1)
                : null;

            const prevDisbur = getFormattedDate(
              prevNode?.data?.DISBURSEMENT_DT
            );

            let firstRow: any = null;
            api.forEachNode((n: any) => {
              if (!firstRow) firstRow = n.data;
            });

            const firstDisbur = getFormattedDate(firstRow?.DISBURSEMENT_DT);

            const instStart = getFormattedDate(node?.data?.INST_START_DT);

            const disbursementDate = getFormattedDate(value);

            const postData = await validateDisburseDetail({
              A_FLAG: "DISBURSEMENT_DT",
              A_GD_DATE: authState?.workingDate || "",
              A_SCREEN_REF: docCD,
              A_LANG: i18n.resolvedLanguage,
              A_USER: authState?.user?.id || "",
              A_USER_LEVEL: authState?.role || "",
              A_INST_NO: formData?.INST_NO || "",
              A_INST_TYPE: formData?.INST_TYPE || "",
              A_INT_RATE: formData?.INT_RATE || "",
              A_INST_PERIOD: formData?.INST_PERIOD || "",
              A_INT_SKIP_FLAG: formData?.INT_SKIP_FLAG || "",
              A_PREV_DISBUR_DT: prevDisbur || "",
              A_DISBURSEMENT_DT: disbursementDate || "",
              A_FIRST_DISBUR_DT: firstDisbur || "",
              A_INST_START_DT: instStart || "",
              A_DISBURS_AMT: `${node?.data?.LOAN_AMT ?? 0}`,
              A_TOT_LOAN_AMT: `${totalDisbursAmt}`,
              A_SR_CD: `${node.rowIndex + 1}`,
            });

            if (postData?.status === "999") {
              await formState.MessageBox({
                messageTitle: "ValidationFailed",
                message: postData?.message || "",
                icon: "ERROR",
              });
              return;
            }

            const msg: any = await handleDisplayMessages(
              postData,
              formState?.MessageBox
            );

            if (!isEmpty(msg) && postData) {
              node?.setData({
                ...node.data,
                // DISBURSEMENT_DT: disbursementDate,
                API_DATA: msg,
              });

              formState?.setEmiCalcAppAppState((prev: any) => ({
                ...prev,
                validatedData: {
                  EMI_RS: msg?.EMI_RS,
                  NO_OF_INST: msg?.REM_INST,
                  TO_INST: msg?.TO_INST,
                  FROM_INST: msg?.FROM_INST,
                },
              }));
            } else {
              node?.setData({
                ...node.data,
                DISBURSEMENT_DT: "",
              });

              setTimeout(() => {
                api?.ensureIndexVisible(node.rowIndex);
                api?.ensureColumnVisible("DISBURSEMENT_DT");

                api?.setFocusedCell(node.rowIndex, "DISBURSEMENT_DT");

                setTimeout(() => {
                  api?.startEditingCell({
                    rowIndex: node.rowIndex,
                    colKey: "DISBURSEMENT_DT",
                  });
                }, 10);
              }, 50);
            }
          } catch (e: any) {
            await formState.MessageBox({
              messageTitle: "ValidationFailed",
              message: e?.message || "Something went wrong",
              icon: "ERROR",
            });
          } finally {
            isValidating = false;
          }
        },
      },
      {
        accessor: "INST_START_DT",
        columnName: "InstStartDate",
        headerTooltip: "Date",
        sequence: 3,
        alignment: "left",
        minWidth: 150,
        maxWidth: 200,
        isReadOnly: false,
        componentType: "DatePickerCell",
        singleClickEdit: true,
        displayComponentType: "DisplayDateCell",
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any
        ) => {
          if (isValidating || !api) return;
          isValidating = true;

          try {
            api.forEachNode((n: any) => {
              if (n.data?.DISBURSEMENT_DT) {
                n.data.DISBURSEMENT_DT = getFormattedDate(
                  n.data.DISBURSEMENT_DT
                );
              }
              if (n.data?.INST_START_DT) {
                n.data.INST_START_DT = getFormattedDate(n.data.INST_START_DT);
              }
            });

            let totalDisbursAmt = 0;
            api.forEachNode((n: any) => {
              totalDisbursAmt += Number(n.data?.LOAN_AMT) || 0;
            });

            const prevNode =
              node.rowIndex > 0
                ? api.getDisplayedRowAtIndex(node.rowIndex - 1)
                : null;

            const prevDisbur = getFormattedDate(
              prevNode?.data?.DISBURSEMENT_DT
            );

            let firstRow: any = null;
            api.forEachNode((n: any) => {
              if (!firstRow) firstRow = n.data;
            });

            const firstDisbur = getFormattedDate(firstRow?.DISBURSEMENT_DT);

            const instStart = getFormattedDate(value);
            const disbursDate = getFormattedDate(node?.data?.DISBURSEMENT_DT);

            const postData = await validateDisburseDetail({
              A_FLAG: "INST_START_DT",
              A_GD_DATE: authState?.workingDate || "",
              A_SCREEN_REF: docCD,
              A_LANG: i18n.resolvedLanguage,
              A_USER: authState?.user?.id || "",
              A_USER_LEVEL: authState?.role || "",
              A_INST_NO: formData?.INST_NO || "",
              A_INST_TYPE: formData?.INST_TYPE || "",
              A_INT_RATE: formData?.INT_RATE || "",
              A_INST_PERIOD: formData?.INST_PERIOD || "",
              A_INT_SKIP_FLAG: formData?.INT_SKIP_FLAG || "",
              A_PREV_DISBUR_DT: prevDisbur || "",
              A_INST_START_DT: instStart || "",
              A_FIRST_DISBUR_DT: firstDisbur || "",
              A_DISBURSEMENT_DT: disbursDate || "",
              A_DISBURS_AMT: `${node?.data?.LOAN_AMT ?? 0}`,
              A_TOT_LOAN_AMT: `${totalDisbursAmt}`,
              A_SR_CD: `${node.rowIndex + 1}`,
            });

            if (postData?.status === "999") {
              await formState.MessageBox({
                messageTitle: "ValidationFailed",
                message: postData?.message || "",
                icon: "ERROR",
              });
              return;
            }

            const msg: any = await handleDisplayMessages(
              postData,
              formState?.MessageBox
            );

            if (!isEmpty(msg) && postData) {
              node?.setData({
                ...node.data,
                // INST_START_DT: instStart,
                API_DATA: msg,
              });

              formState?.setEmiCalcAppAppState((prev: any) => ({
                ...prev,
                validatedData: {
                  EMI_RS: msg?.EMI_RS,
                  NO_OF_INST: msg?.REM_INST,
                  TO_INST: msg?.TO_INST,
                  FROM_INST: msg?.FROM_INST,
                },
              }));
            } else {
              node?.setData({
                ...node.data,
                INST_START_DT: "",
              });

              setTimeout(() => {
                api?.ensureIndexVisible(node.rowIndex);
                api?.ensureColumnVisible("INST_START_DT");

                api?.setFocusedCell(node.rowIndex, "INST_START_DT");

                setTimeout(() => {
                  api?.startEditingCell({
                    rowIndex: node.rowIndex,
                    colKey: "INST_START_DT",
                  });
                }, 10);
              }, 50);
            }
          } catch (e: any) {
            await formState.MessageBox({
              messageTitle: "ValidationFailed",
              message: e?.message || "Something went wrong",
              icon: "ERROR",
            });
          } finally {
            isValidating = false;
          }
        },
      },
      {
        accessor: "LOAN_AMT",
        columnName: "LoanAmount",
        sequence: 4,
        alignment: "right",
        headerClass: "required",
        width: 180,
        minWidth: 180,
        maxWidth: 200,
        singleClickEdit: true,
        componentType: "amountField",
        displayComponentType: "DisplayCurrencyCell",
        cellClass: "currency",
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any
        ) => {
          if (isValidating || !api) return;
          isValidating = true;

          try {
            api.forEachNode((n: any) => {
              if (n.data?.DISBURSEMENT_DT) {
                n.data.DISBURSEMENT_DT = getFormattedDate(
                  n.data.DISBURSEMENT_DT
                );
              }
              if (n.data?.INST_START_DT) {
                n.data.INST_START_DT = getFormattedDate(n.data.INST_START_DT);
              }
            });

            let totalDisbursAmt = 0;
            api.forEachNode((n: any) => {
              totalDisbursAmt += Number(n.data?.LOAN_AMT) || 0;
            });

            const prevNode =
              node.rowIndex > 0
                ? api.getDisplayedRowAtIndex(node.rowIndex - 1)
                : null;

            const prevDisbur = getFormattedDate(
              prevNode?.data?.DISBURSEMENT_DT
            );

            let firstRow: any = null;
            api.forEachNode((n: any) => {
              if (!firstRow) firstRow = n.data;
            });

            const firstDisbur = getFormattedDate(firstRow?.DISBURSEMENT_DT);

            const instStart = getFormattedDate(node?.data?.INST_START_DT);

            const disbursDate = getFormattedDate(node?.data?.DISBURSEMENT_DT);

            const postData = await validateDisburseDetail({
              A_FLAG: "LOAN_AMT",
              A_GD_DATE: authState?.workingDate || "",
              A_SCREEN_REF: docCD,
              A_LANG: i18n.resolvedLanguage,
              A_USER: authState?.user?.id || "",
              A_USER_LEVEL: authState?.role || "",
              A_INST_NO: formData?.INST_NO || "",
              A_INST_TYPE: formData?.INST_TYPE || "",
              A_INT_RATE: formData?.INT_RATE || "",
              A_INST_PERIOD: formData?.INST_PERIOD || "",
              A_INT_SKIP_FLAG: formData?.INT_SKIP_FLAG || "",
              A_PREV_DISBUR_DT: prevDisbur || "",
              A_INST_START_DT: instStart || "",
              A_FIRST_DISBUR_DT: firstDisbur || "",
              A_DISBURSEMENT_DT: disbursDate || "",
              A_DISBURS_AMT:
                node.rowIndex > 0
                  ? `${(Number(totalDisbursAmt) || 0) - (Number(value) || 0)}`
                  : `${value}`,
              A_TOT_LOAN_AMT: `${totalDisbursAmt}`,
              A_SR_CD: `${node.rowIndex + 1}`,
            });

            if (postData?.status === "999") {
              await formState.MessageBox({
                messageTitle: "ValidationFailed",
                message: postData?.message || "",
                icon: "ERROR",
              });
              return;
            }

            const msg: any = await handleDisplayMessages(
              postData,
              formState?.MessageBox
            );

            if (!isEmpty(msg) && postData) {
              node?.setData({
                ...node.data,
                API_DATA: msg,
              });

              formState?.setEmiCalcAppAppState((prev: any) => ({
                ...prev,
                validatedData: {
                  EMI_RS: msg?.EMI_RS,
                  NO_OF_INST: msg?.REM_INST,
                  TO_INST: msg?.TO_INST,
                  FROM_INST: msg?.FROM_INST,
                },
              }));
            } else {
              node?.setData({
                ...node.data,
                LOAN_AMT: "",
              });

              setTimeout(() => {
                api?.ensureIndexVisible(node.rowIndex);
                api?.ensureColumnVisible("LOAN_AMT");

                api?.setFocusedCell(node.rowIndex, "LOAN_AMT");

                setTimeout(() => {
                  api?.startEditingCell({
                    rowIndex: node.rowIndex,
                    colKey: "LOAN_AMT",
                  });
                }, 10);
              }, 50);
            }
          } catch (e: any) {
            await formState.MessageBox({
              messageTitle: "ValidationFailed",
              message: e?.message || "Something went wrong",
              icon: "ERROR",
            });
          } finally {
            isValidating = false;
          }
        },
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
        },
      },
      {
        accessor: "DELETE_ROW",
        columnName: "Delete",
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        width: 95,
        minWidth: 100,
        maxWidth: 100,
        sortable: false,
        cellClass: "numeric-cell-text-alignment",
        isReadOnly: true,
        keepOneRowOnDelete: false,
        cellRendererParams: {
          buttonName: "Remove",
          handleButtonClick: async (params: any) => {
            const {
              context,
              node,
              api,
              colDef: { keepOneRowOnDelete = true },
            } = params;

            const rowData: any[] = [];
            api.forEachNode((node) => rowData.push(node.data));

            let res = await context.MessageBox({
              messageTitle: "confirmation",
              message: "Are you sure want to delete row ?",
              buttonNames: ["Yes", "No"],
              defFocusBtnName: "Yes",
              icon: "CONFIRM",
            });

            if (res === "Yes") {
              api.applyTransaction({ remove: [node.data] });

              context.updatePinnedBottomRow();

              setTimeout(() => {
                const rowCount = api.getDisplayedRowCount();

                if (rowCount === 0) return;

                const lastIndex = rowCount - 1;

                api.ensureIndexVisible(lastIndex);

                const rowEl = document.querySelector(
                  `.ag-center-cols-container .ag-row[row-index="${lastIndex}"]`
                );

                if (rowEl instanceof HTMLElement) {
                  rowEl.click(); // ✅ MAIN
                }
              }, 100);
            }
          },
        },
      },
    ];
  },
};
