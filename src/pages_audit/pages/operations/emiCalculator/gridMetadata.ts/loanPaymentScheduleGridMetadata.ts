import { handleDeleteButtonClick } from "components/agGridTable/utils/helper";
import { getAgGridSRNo } from "components/agGridTable/utils/helper";
import i18n from "components/multiLanguage/languagesConfiguration";
import { handleDisplayMessages } from "components/utilFunction/function";
import { isEmpty } from "lodash";
import { t } from "i18next";

export const loanPaymentScheduleGridMetadata = {
  GridMetaDataType: {
    gridLabel: `${t("loanPymtSchedule")}`,
  },
  columns: ({ authState, formState, valuesCheckMutation }) => {
    return [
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
        accessor: "FROM_INST",
        columnName: "FromInst",
        sequence: 6,
        alignment: "left",
        headerClass: "required",
        width: 120,
        minWidth: 150,
        maxWidth: 220,
        componentType: "NumberFormat",
        FormatProps: {
          isNumber: true,
        },
        sortable: false,
        displayComponentType: "DisplaySelectCell",
        singleClickEdit: true,
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any
        ) => {
          if (!value) return;
          const currentIndex = node.rowIndex;
          const prevNode = api.getDisplayedRowAtIndex(currentIndex - 1);
          if (currentIndex > 0) {
            if (prevNode) {
              prevNode.data.TO_INST = Number(node?.data.FROM_INST) - 1;
              prevNode.data.NO_OF_INST =
                Number(prevNode?.data.TO_INST) -
                Number(prevNode?.data.FROM_INST) +
                1;
              api.refreshCells({
                rowNodes: [prevNode],
                columns: ["TO_INST"],
              });
              api.refreshCells({
                rowNodes: [prevNode],
                columns: ["NO_OF_INST"],
              });
            }
          }

          valuesCheckMutation?.mutate(
            {
              A_FLAG: "FROM_INST",
              A_INST_NO: formState?.formData?.INST_NO,
              A_FROM_INST: `${value}`,
              A_TO_INST: `${node.data.TO_INST}`,
              A_EMI_RS: `${node.data.EMI_RS}`,
              A_PREV_FROM_INST:
                currentIndex > 0 ? `${prevNode?.data.FROM_INST}` : "",
              A_GD_DATE: authState?.workingDate ?? "",
              A_SCREEN_REF: formState?.docCD ?? "",
              A_LANG: i18n.resolvedLanguage,
              A_USER: authState?.user?.id ?? "",
              A_USER_LEVEL: authState?.role ?? "",
            },
            {
              onSuccess: async (postData) => {
                if (postData) {
                  const msg: any = await handleDisplayMessages(
                    postData,
                    formState?.MessageBox
                  );

                  if (isEmpty(msg)) {
                    node?.setData({
                      ...node.data,
                      FROM_INST: "",
                    });
                    setTimeout(() => {
                      api?.ensureIndexVisible(node.rowIndex);
                      api?.ensureColumnVisible("FROM_INST");

                      api?.setFocusedCell(node.rowIndex, "FROM_INST");

                      setTimeout(() => {
                        api?.startEditingCell({
                          rowIndex: node.rowIndex,
                          colKey: "FROM_INST",
                        });
                      }, 10);
                    }, 50);
                  }
                }
              },
            }
          );
        },
      },
      {
        accessor: "TO_INST",
        columnName: "ToInst",
        sequence: 6,
        alignment: "left",
        headerClass: "required",
        width: 120,
        minWidth: 150,
        maxWidth: 220,
        componentType: "NumberFormat",
        FormatProps: {
          isNumber: true,
        },
        sortable: false,
        displayComponentType: "DisplaySelectCell",
        singleClickEdit: true,
        postValidationSetCrossAccessorValues: async (value, node, api) => {
          if (!value) return;

          const from = Number(node.data?.FROM_INST || 0);
          const to = Number(node.data?.TO_INST || 0);

          const rowCount = api.getDisplayedRowCount();
          const isLastRow = node.rowIndex === rowCount - 1;

          node.setData({
            ...node.data,
            NO_OF_INST: Math.abs(Number(to) - Number(from)) + 1,
          });
          const prevNode =
            node.rowIndex > 0
              ? api.getDisplayedRowAtIndex(node.rowIndex - 1)
              : null;
          valuesCheckMutation?.mutate(
            {
              A_FLAG: "TO_INST",
              A_INST_NO: formState?.formData?.INST_NO,
              A_FROM_INST: `${node.data?.FROM_INST}`,
              A_TO_INST: `${value}`,
              A_EMI_RS: `${node.data.EMI_RS}`,
              A_PREV_FROM_INST:
                node.rowIndex > 0 ? `${prevNode?.data.FROM_INST}` : "",
              A_GD_DATE: authState?.workingDate ?? "",
              A_SCREEN_REF: "RPT/1199",
              A_LANG: i18n.resolvedLanguage,
              A_USER: authState?.user?.id ?? "",
              A_USER_LEVEL: authState?.role ?? "",
            },
            {
              onSuccess: async (postData) => {
                if (postData) {
                  const msg: any = await handleDisplayMessages(
                    postData,
                    formState?.MessageBox
                  );

                  if (isEmpty(msg)) {
                    node?.setData({
                      ...node.data,
                      TO_INST: "",
                    });
                    setTimeout(() => {
                      api?.ensureIndexVisible(node.rowIndex);
                      api?.ensureColumnVisible("TO_INST");

                      api?.setFocusedCell(node.rowIndex, "TO_INST");

                      setTimeout(() => {
                        api?.startEditingCell({
                          rowIndex: node.rowIndex,
                          colKey: "TO_INST",
                        });
                      }, 10);
                    }, 50);
                  } else {
                    if (value !== formState?.formData?.INST_NO && isLastRow) {
                      setTimeout(() => {
                        api.applyTransaction({
                          add: [
                            {
                              id: Date.now(),
                              FROM_INST: "",
                              TO_INST: "",
                              NO_OF_INST: "",
                              EMI_RS: "0",
                            },
                          ],
                        });
                        formState?.ensureLoanScheduleSavedToDisburs();
                      }, 0);
                    }
                  }
                }
              },
            }
          );
        },
      },
      {
        accessor: "NO_OF_INST",
        columnName: "NoofInstallment",
        sequence: 6,
        alignment: "left",
        headerClass: "required",
        width: 120,
        minWidth: 150,
        maxWidth: 220,
        componentType: "NumberFormat",
        FormatProps: {
          isNumber: true,
        },
        sortable: false,
        isReadOnly: true,
        displayComponentType: "DisplaySelectCell",
        singleClickEdit: true,
        valueSetter: (params) => {
          params.data.NO_OF_INST = `${
            Number(params?.data?.TO_INST) - Number(params?.data?.FROM_INST) + 1
          }`;
          return true;
        },
      },
      {
        accessor: "EMI_RS",
        columnName: "InstAmount",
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
        FormatProps: {
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
        },
        postValidationSetCrossAccessorValues: async (value, node, api) => {
          if (!value) return;

          const prevNode =
            node.rowIndex > 0
              ? api.getDisplayedRowAtIndex(node.rowIndex - 1)
              : null;
          valuesCheckMutation?.mutate(
            {
              A_FLAG: "EMI_RS",
              A_INST_NO: formState?.formData?.INST_NO,
              A_FROM_INST: `${node?.data?.FROM_INST}`,
              A_TO_INST: `${node.data.TO_INST}`,
              A_EMI_RS: `${value ?? "0"}`,
              A_PREV_FROM_INST:
                node.rowIndex > 0 ? `${prevNode?.data.FROM_INST}` : "",
              A_GD_DATE: authState?.workingDate ?? "",
              A_SCREEN_REF: formState?.docCD,
              A_LANG: i18n.resolvedLanguage,
              A_USER: authState?.user?.id ?? "",
              A_USER_LEVEL: authState?.role ?? "",
            },
            {
              onSuccess: async (postData) => {
                if (postData) {
                  const msg: any = await handleDisplayMessages(
                    postData,
                    formState?.MessageBox
                  );

                  if (isEmpty(msg) && postData) {
                    node?.setData({
                      ...node.data,
                      EMI_RS: "",
                    });
                  }
                }
              },
            }
          );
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
        keepOneRowOnDelete: true,
        cellRendererParams: {
          buttonName: "Remove",
          handleButtonClick: handleDeleteButtonClick,
        },
      },
    ];
  },
};
