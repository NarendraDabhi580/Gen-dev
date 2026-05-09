import {
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AuthContext } from "pages_audit/auth";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { useQuery } from "react-query";
import { Alert, queryClient, utilFunction } from "@acuteinfo/common-base";
import { t } from "i18next";
import { subDetailsDataGridMetadata } from "./subDtldataGridMetadata";
import { getSdtGridData } from "../api";
import { SubDetailsDataGridProps } from "../types";
import { ALLOWED_XHBR_KEYS } from "../allowedkeys";

const SubDetailsDataGrid = memo(
  ({
    rowData,
    gridApi,
    formMode,
    selectedRow,
    xhbrReqDataRef,
  }: SubDetailsDataGridProps) => {
    const { authState } = useContext(AuthContext);
    const tranCd = rowData?.[0]?.data?.TRAN_CD ?? rowData?.TRAN_CD;
    const allRowsRef = useRef<any[]>([]);
    const [gridRowData, setGridRowData] = useState<any[]>([]);
    const [allRowsVersion, setAllRowsVersion] = useState(0);
    const {
      data: sdtData = [],
      isLoading,
      isFetching,
      isError,
      error,
    } = useQuery<any, any>(
      [
        "getSdtGridData",
        authState?.companyID,
        authState?.user?.branchCode,
        rowData?.[0]?.data?.TRAN_CD,
      ],
      () =>
        getSdtGridData({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          TRAN_CD: rowData?.[0]?.data?.TRAN_CD,
        }),
      {
        enabled: !!rowData?.[0]?.data?.TRAN_CD && formMode !== "new",
        keepPreviousData: true,
      }
    );

    useEffect(() => {
      if (sdtData && sdtData.length > 0) {
        const normalized = sdtData.map((r: any) => ({
          ...r,
          APPEND_YN: r.APPEND_YN === "Y",
          _isNew: false,
        }));
        allRowsRef.current = normalized;
        syncLocalGridData();
      }
    }, [sdtData]);

    useEffect(() => {
      const filteredRows = allRowsRef.current
        .filter(
          (row) =>
            row?.SR_CD !== undefined &&
            Object.prototype.hasOwnProperty.call(row, "COL_NAME")
        )
        .map((row) => {
          const cleanedRow = Object.fromEntries(
            Object.entries(row).filter(([key]) =>
              ALLOWED_XHBR_KEYS.includes(key)
            )
          );

          return {
            ...cleanedRow,
            APPEND_YN: row?.APPEND_YN ? "Y" : "N",
          };
        });

      const updPara1 = utilFunction.transformDetailDataForDML(
        sdtData ?? [],
        filteredRows ?? [],
        ["INDEX"]
      );

      xhbrReqDataRef.current = updPara1;
    }, [allRowsVersion, sdtData]);

    const getNextIndex = () => {
      return (
        Math.max(...allRowsRef.current.map((r) => Number(r.INDEX) || 0), 0) + 1
      );
    };
    const syncLocalGridData = useCallback(() => {
      if (!selectedRow) {
        setGridRowData([]);
        return;
      }

      let filtered = allRowsRef.current.filter(
        (r) => r.SR_CD === selectedRow.SR_CD
      );

      if (filtered.length === 0 && formMode === "new" && selectedRow) {
        const defaultRow = {
          SR_CD: selectedRow.SR_CD,
          LINE_ID: "1",
          TRAN_CD: tranCd,
          APPEND_YN: false,
          INDEX: `${getNextIndex()}`,
          MULTIPLE_DTL_YN: "Y",
          _isNew: true,
        };

        allRowsRef.current = [...allRowsRef.current, defaultRow];
        setAllRowsVersion((v) => v + 1);
        filtered = [defaultRow];
      }

      setGridRowData(filtered);
    }, [selectedRow, formMode, tranCd]);

    useEffect(() => {
      syncLocalGridData();
    }, [selectedRow, syncLocalGridData]);

    const onCellValueChanged = useCallback((params: any) => {
      const updatedRow = params.data;

      const idx = allRowsRef.current.findIndex(
        (r) =>
          r.SR_CD === updatedRow.SR_CD &&
          r.LINE_ID === updatedRow.LINE_ID &&
          r.INDEX === updatedRow.INDEX
      );

      if (idx > -1) {
        allRowsRef.current[idx] = { ...updatedRow };
        setAllRowsVersion((v) => v + 1);
      }
    }, []);

    const handleAddNewRow = useCallback(() => {
      if (!selectedRow || !gridApi?.current) return;

      const srRows = allRowsRef.current.filter(
        (r) => r.SR_CD === selectedRow.SR_CD
      );

      const nextLineNo =
        srRows.length > 0
          ? Math.max(...srRows.map((r) => Number(r.LINE_ID) || 0)) + 1
          : 1;

      const newRow = {
        SR_CD: selectedRow.SR_CD,
        LINE_ID: `${nextLineNo}`,
        TRAN_CD: tranCd,
        APPEND_YN: false,
        INDEX: `${getNextIndex()}`,
        MULTIPLE_DTL_YN: "Y",
        _isNew: true,
      };
      allRowsRef.current.push(newRow);
      setAllRowsVersion((v) => v + 1);
      gridApi.current.applyTransaction({
        add: [newRow],
      });
    }, [selectedRow, tranCd]);

    const handleDeleteButtonClick = useCallback((params: any) => {
      if (!gridApi?.current || !params?.data) return;
      const rowToDelete = params.data;
      allRowsRef.current = allRowsRef.current.filter(
        (r) =>
          !(
            r.SR_CD === rowToDelete.SR_CD &&
            r.LINE_ID === rowToDelete.LINE_ID &&
            r.INDEX === rowToDelete.INDEX
          )
      );
      setAllRowsVersion((v) => v + 1);
      gridApi.current.applyTransaction({
        remove: [rowToDelete],
      });
    }, []);

    const agGridProps = useMemo(
      () => ({
        id: "sub-dtl-table",
        rowData: gridRowData,
        columnDefs: subDetailsDataGridMetadata.columns({
          formMode,
          handleDeleteButtonClick,
        }),
        onCellValueChanged,
        stopEditingWhenCellsLoseFocus: true,
      }),
      [formMode, onCellValueChanged, gridRowData]
    );

    useEffect(() => {
      return () => {
        queryClient.removeQueries(["getSdtGridData"]);
      };
    }, []);

    return (
      <>
        {isError && (
          <Alert
            severity="error"
            errorMsg={error?.error_msg ?? t("Somethingwenttowrong")}
            errorDetail={error?.error_detail}
            color="error"
          />
        )}

        <AgGridTableWrapper
          agGridProps={agGridProps}
          gridConfig={subDetailsDataGridMetadata.gridConfig}
          getGridApi={gridApi}
          gridContext={{ authState }}
          loading={isLoading || isFetching}
          height="80px"
          autoSelectFirst
          isNewButtonVisible={formMode !== "view"}
          hideHeader={formMode === "view"}
          handleAddNewRow={handleAddNewRow}
        />
      </>
    );
  }
);

export default SubDetailsDataGrid;
