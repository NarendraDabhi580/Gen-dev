import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  Fragment,
} from "react";
import { usePopupContext } from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
// import "ace-builds/src-noconflict/mode-mysql";
// import "ace-builds/src-noconflict/theme-github";
// import "ace-builds/src-noconflict/ext-language_tools";
// import "ace-builds/src-noconflict/keybinding-vscode";
import QueryRecordsGrid from "./queryRecodsGrid";
import { QueryState, UpdateQueryState, VerifyQueryProps } from "../types";
import { useMutation } from "react-query";
import { verifyDynRptSqlSyntax } from "../../dynamicReportConfig/api";

export const VerifyQuery = React.memo(
  ({
    isOpenDialogue,
    closeDialogue,
    selectedRow,
    formMode,
    gridApi,
  }: VerifyQueryProps) => {
    const verifiedQuery = useRef<Record<string, any>[]>([]);
    const { MessageBox } = usePopupContext();

    const [queryState, setQueryState] = useState<QueryState>({
      selectedRow: null,
      retrievedData: [],
      gridData: [],
      expandEditor: false,
      currentQuery: "",
    });

    const updateQueryState: UpdateQueryState = useCallback((key, value) => {
      setQueryState((prev) =>
        prev[key] === value ? prev : { ...prev, [key]: value }
      );
    }, []);

    const pushIfNotExists = useCallback((row: any) => {
      if (
        row?.INDEX &&
        !verifiedQuery.current.some((r) => r.INDEX === row.INDEX)
      ) {
        verifiedQuery.current.push(row);
      }
    }, []);

    const verifyQuery = useMutation(verifyDynRptSqlSyntax, {
      onError: async (error: any) => {
        await MessageBox({
          messageTitle: "Error",
          message: error?.error_msg ?? "",
          icon: "ERROR",
        });
      },
      onSuccess: () => {
        MessageBox({
          messageTitle: "Success",
          message: "queryVeifiedMsg",
          icon: "SUCCESS",
        });
        pushIfNotExists(queryState?.selectedRow);
      },
    });

    const handleClose = useCallback(
      (data) => {
        if (
          Array.isArray(verifiedQuery?.current) &&
          verifiedQuery.current.length === 0
        ) {
          pushIfNotExists(data);
        }
        closeDialogue();
        const row = selectedRow;
        const rowId = row ? `${row.TRAN_CD}_${row.SR_CD}_${row.LINE_NO}` : null;
        if (rowId && gridApi.current) {
          const rowNode = gridApi.current.getRowNode(rowId);

          if (rowNode) {
            const oldValue = rowNode.data["FORMULA"] || "";

            const formulaCsv =
              Array.isArray(verifiedQuery?.current) &&
              verifiedQuery.current.length > 0
                ? (() => {
                    const lastFormula =
                      verifiedQuery.current[verifiedQuery.current.length - 1]
                        ?.FORMULA;

                    return lastFormula && !oldValue.includes(lastFormula)
                      ? lastFormula.replace("T", "").trim()
                      : "";
                  })()
                : "";

            if (formulaCsv) {
              const newValue = oldValue
                ? `${oldValue}${formulaCsv}`
                : formulaCsv;
              const finalValue = /^[T]/.test(newValue)
                ? newValue
                : `T${newValue}`;

              rowNode.setDataValue(
                "FORMULA",
                (finalValue || "")
                  .replace(/!!/g, "!")
                  .replace(/_/g, "")
                  .replace(/^,|,$/g, "")
              );
            }
          }
        }
      },
      [closeDialogue, selectedRow, gridApi]
    );

    useEffect(() => {
      if (queryState.selectedRow?.QUERY_DEFINATION) {
        updateQueryState(
          "currentQuery",
          queryState.selectedRow.QUERY_DEFINATION
        );
      }
    }, [queryState.selectedRow, updateQueryState]);

    return (
      <Fragment>
        <Dialog
          open={isOpenDialogue}
          fullWidth
          maxWidth="xl"
          PaperProps={{
            style: { width: "80%", height: "auto", padding: "7px" },
          }}
        >
          <QueryRecordsGrid
            key={selectedRow?.TRAN_CD}
            queryState={queryState}
            updateQueryState={updateQueryState}
            handleClose={handleClose}
            formMode={formMode}
            selectedRow={selectedRow}
            gridApi={gridApi}
            verifyQuery={verifyQuery}
          />
        </Dialog>
      </Fragment>
    );
  }
);
