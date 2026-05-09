import {
  ActionTypes,
  ClearCacheProvider,
  GradientButton,
  GridWrapper,
  queryClient,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Box, CircularProgress } from "@mui/material";
import { useQuery } from "react-query";
import { AuthContext } from "pages_audit/auth";
import { getQueryRecords } from "../api";
import { QueryRecordsGridProps } from "../types";
import { queryRecordsGridMetadata } from "./queryRecodsGridMetadata";
import { t } from "i18next";
import { SQLJsonEditor } from "./sqlEditor";
import { ALLOWED_SDT_KEYS } from "../allowedkeys";
const actions: ActionTypes[] = [
  {
    actionName: "addNewRow",
    actionLabel: "Add",
    alwaysAvailable: true,
    multiple: undefined,
    shortcut: "alt",
    eventKey: "n",
  },
];

export const QueryRecordsGrid: React.FC<QueryRecordsGridProps> = ({
  queryState,
  updateQueryState,
  formMode,
  selectedRow,
  gridApi,
  handleClose,
  verifyQuery,
}) => {
  const { authState }: any = useContext(AuthContext);
  const gridRef = useRef<any>(null);
  const [queries, setQueries] = useState<any[]>([]);
  const isFirstRender = useRef(true);
  const queryStateRef = useRef(queryState);
  const { MessageBox } = usePopupContext();
  const queriesRef = useRef(queries);
  const mainDataRef = useRef(queries);
  const currentQueryRef = useRef(queryState?.currentQuery);
  const rowNodeRef = useRef<any>(null);

  useEffect(() => {
    queriesRef.current = queries;
    currentQueryRef.current = queryState?.currentQuery;

    const rowId = selectedRow
      ? `${selectedRow.TRAN_CD}_${selectedRow.SR_CD}_${selectedRow.LINE_NO}`
      : null;
    rowNodeRef.current = rowId ? gridApi.current?.getRowNode(rowId) : null;
  }, [queries, queryState?.currentQuery, selectedRow, gridApi]);

  useEffect(() => {
    queryStateRef.current = queryState;
  }, [queryState]);

  const { data, isLoading, refetch } = useQuery(
    [
      "getQueryRecords",
      authState?.companyID,
      authState?.user?.branchCode,
      selectedRow?.TRAN_CD,
      selectedRow?.SR_CD,
    ],
    () =>
      getQueryRecords({
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: authState?.user?.branchCode ?? "",
        TRAN_CD: selectedRow?.TRAN_CD,
        SR_CD: selectedRow?.SR_CD,
      }),
    {
      enabled:
        !!selectedRow?.SR_CD && !!selectedRow?.TRAN_CD && formMode !== "new",
      onSuccess: (response) => {
        const result = Array.isArray(response) ? response : [];
        mainDataRef.current = response;
        if (!selectedRow?.IS_MODIFIED) setQueries(result);
      },
    }
  );

  useEffect(() => {
    if (!selectedRow) return;
    const initial = selectedRow?.IS_MODIFIED ? selectedRow?.SDT : data;
    setQueries(initial ?? []);
  }, [selectedRow, data]);

  useEffect(() => {
    if (isFirstRender.current && queries?.length > 0) {
      isFirstRender.current = false;
      const firstRow = queries?.[0];

      updateQueryState("selectedRow", firstRow);
      updateQueryState("currentQuery", firstRow?.QUERY_DEFINATION ?? "");
    }
  }, [queries?.length, updateQueryState]);

  const scrollAndHighlightLastRow = useCallback(() => {
    requestAnimationFrame(() => {
      const rows = document.querySelectorAll(
        'div[role="row"]'
      ) as NodeListOf<HTMLElement>;
      if (!rows.length) return;

      rows.forEach((r) => r.removeAttribute("data-selected"));
      const lastRow = rows[rows.length - 1];
      if (lastRow) {
        lastRow.setAttribute("data-selected", "true");
        lastRow.click();
        lastRow.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }, []);

  const getDynamicFormula = (lineNo: number) => {
    const comp = authState?.companyID?.trim();
    const branch = authState?.user?.branchCode?.trim() ?? "";
    const tran = selectedRow?.TRAN_CD;
    const sr = selectedRow?.SR_CD;
    if (!comp || !tran || !sr) return "";
    return `!Q${comp}${branch}${tran}${sr}${lineNo}!`;
  };
  const updateFirstRowQueryIfSelected = () => {
    setQueries((prev) =>
      prev.map((row) => {
        const isPrevious =
          Number(row.INDEX) === queryStateRef?.current?.selectedRow?.INDEX;
        console.log(
          "queryStateRef?.current?.selectedRow?.INDEX: ",
          queryStateRef?.current?.selectedRow?.INDEX
        );

        return {
          ...row,
          QUERY_DEFINATION: isPrevious
            ? currentQueryRef?.current
            : row.QUERY_DEFINATION,
          isNewRow: false,
        };
      })
    );
  };

  const addMultipleRows = useCallback(
    (count: number, callback?: () => void) => {
      setQueries((prev) => {
        const startIndex = prev.length;

        const clearedPrev = prev.map((r, idx) => ({
          ...r,
          _rowColor: "",
          ...(r.isNewRow && idx === prev.length - 1
            ? {
                QUERY_DEFINATION: currentQueryRef.current,
                isNewRow: false,
              }
            : {}),
        }));

        const lastRow = clearedPrev[clearedPrev.length - 1];
        const lastLineCd = Number(lastRow?.LINE_ID ?? 0) + 1;
        const newRows = Array.from({ length: count }, (_, i) => {
          const lineNo = lastLineCd + i;
          return {
            INDEX: startIndex + i + 1,
            FORMULA: getDynamicFormula(lineNo),
            isNewRow: true,
            _rowColor: "#b6cdff",
            QUERY_DEFINATION: "",
            LINE_ID: lastLineCd,
            TRAN_CD: selectedRow?.TRAN_CD,
            SR_CD: selectedRow?.SR_CD,
          };
        });

        updateQueryState("selectedRow", newRows[0]);
        return [...clearedPrev, ...newRows];
      });

      scrollAndHighlightLastRow();
      if (callback) callback();
    },
    [authState, selectedRow, updateQueryState, scrollAndHighlightLastRow]
  );
  const selectedIndex = Number(queryState?.selectedRow?.INDEX);
  const setCurrentAction = useCallback(
    async (action) => {
      const actionKey = action?.actionName ?? action?.name;
      if (actionKey === "addNewRow") {
        updateFirstRowQueryIfSelected();
        await addMultipleRows(1, () => {
          updateQueryState("currentQuery", "");
        });
      }
    },
    [addMultipleRows, updateQueryState, selectedIndex]
  );

  const handleClickAction = useCallback(
    (_e: unknown, clicked: { data?: any }) => {
      if (!clicked?.data) return;
      const rows = document.querySelectorAll(
        'div[role="row"]'
      ) as NodeListOf<HTMLElement>;
      if (!rows.length) return;

      rows.forEach((r) => r.removeAttribute("data-selected"));
      const clickedIdx = Number(clicked.data.INDEX);
      const prevSelectedIndex = Number(queryState?.selectedRow?.INDEX);

      setQueries((prev) =>
        prev.map((row) => {
          const isTarget = Number(row.INDEX) === clickedIdx;
          const isPrevious = Number(row.INDEX) === prevSelectedIndex;

          return {
            ...row,
            QUERY_DEFINATION: isPrevious
              ? queryState.currentQuery
              : row.QUERY_DEFINATION,
            _rowColor: isTarget ? "#b6cdff" : "",
            isNewRow: isTarget ? "visited" : row.isNewRow,
          };
        })
      );

      updateQueryState("selectedRow", clicked.data);
      updateQueryState("currentQuery", clicked.data.QUERY_DEFINATION || "");
    },
    [queryState.currentQuery, queryState?.selectedRow?.INDEX, updateQueryState]
  );

  useEffect(() => {
    return () => {
      const latestQueryState = queryStateRef.current;
      const q = queriesRef.current;
      const node = rowNodeRef.current;
      if (!q.length || !node) return;
      const finalData = q.map((query, index) => ({
        ...query,
        _rowColor: index === 0 ? "#b6cdff" : "",
        QUERY_DEFINATION:
          Number(query?.INDEX) === latestQueryState?.selectedRow?.INDEX
            ? currentQueryRef.current
            : query.QUERY_DEFINATION,
      }));
      if (node.setDataValue) {
        const filterKeys = (arr) =>
          (arr ?? []).map((item) =>
            Object.fromEntries(
              Object.entries(item).filter(([key]) =>
                ALLOWED_SDT_KEYS.includes(key)
              )
            )
          );

        const modifiedOldData = filterKeys(mainDataRef?.current);
        const modifiedNewData = filterKeys(finalData);
        const updPara1 = utilFunction.transformDetailDataForDML(
          modifiedOldData,
          modifiedNewData,
          ["LINE_ID"]
        );

        node.setDataValue("SDT", finalData);
        node.setDataValue("REQ", updPara1);
        node.setDataValue("IS_MODIFIED", true);
      }
      setQueries([]);
      updateQueryState("currentQuery", "");
      updateQueryState("selectedRow", {});
      queryClient.removeQueries(["getQueryRecords"]);
    };
  }, [updateQueryState]);

  return (
    <>
      <ClearCacheProvider>
        <Box
          sx={{
            '& div[role="row"][data-selected="true"]': {
              backgroundColor: "#b6cdff !important",
            },
          }}
        >
          <GridWrapper
            key="queryRecords"
            finalMetaData={queryRecordsGridMetadata}
            data={queries}
            setData={setQueries}
            actions={actions}
            hideFooter={false}
            loading={isLoading}
            setAction={setCurrentAction}
            handleClickAction={handleClickAction}
            refetchData={refetch}
            onClickActionEvent={async (index, id, row) => {
              if (id === "DELETE") {
                const res = await MessageBox({
                  messageTitle: "confirmation",
                  message: "AreyouSureyouwanttodeletethisrecord",
                  buttonNames: ["Yes", "No"],
                  defFocusBtnName: "Yes",
                  icon: "CONFIRM",
                });
                if (res === "Yes") {
                  setQueries((prev) => {
                    const updated = prev
                      .filter((item) => item.INDEX !== row.INDEX)
                      .map((item, i, arr) =>
                        i === arr.length - 1
                          ? { ...item, _rowColor: "#b6cdff" }
                          : item
                      );

                    updateQueryState("selectedRow", updated.at(-1) || null);
                    return updated;
                  });
                }
              }
            }}
            ref={gridRef}
          />
        </Box>
        {selectedRow && (
          <SQLJsonEditor
            value={queryState.currentQuery}
            onChange={(val) => updateQueryState("currentQuery", val)}
            expand={queryState.expandEditor}
            onExpandChange={(expand) =>
              updateQueryState("expandEditor", expand)
            }
            mode="sql"
            height="400px"
          />
        )}
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            mt: "10px",
            gap: "10px",
          }}
        >
          <GradientButton
            color="primary"
            disabled={verifyQuery.isLoading}
            onClick={() =>
              verifyQuery.mutate({
                sqlSyntax: queryState.currentQuery,
                detailsData: {},
              })
            }
          >
            {verifyQuery.isLoading ? (
              <CircularProgress size={25} />
            ) : (
              t("VerifyQuery")
            )}
          </GradientButton>
          <GradientButton
            onClick={() => {
              handleClose(queryState?.selectedRow);
            }}
            color="primary"
          >
            {t("Close")}
          </GradientButton>
        </Box>
      </ClearCacheProvider>
    </>
  );
};

export default QueryRecordsGrid;
