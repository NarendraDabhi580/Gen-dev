import {
  Alert,
  ClearCacheProvider,
  GradientButton,
  LoaderPaperComponent,
  queryClient,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import {
  AppBar,
  Dialog,
  DialogContent,
  TablePagination,
  Toolbar,
  Typography,
} from "@mui/material";
import { makeStyles } from "@mui/styles";
import { Theme } from "@mui/system";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import PhotoSignWithHistory from "components/common/custom/photoSignWithHistory/photoSignWithHistory";
import {
  formatDateMinusDays,
  getdocCD,
} from "components/utilFunction/function";
import { format } from "date-fns";
import { t } from "i18next";
import { isEmpty } from "lodash";
import { enqueueSnackbar } from "notistack";
import { AuthContext } from "pages_audit/auth";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "react-query";
import { useLocation } from "react-router-dom";
import AcctModal from "../acct-mst/AcctModal";
import AcctMSTProvider from "../acct-mst/AcctMSTContext";
import DynamicTabs from "../DailyTransaction/TRNHeaderTabs/dynamicDailyTransTabs";
import * as API from "./api";
import { StrMarkAsPerSuspiciousGrid } from "./strAcLevelBranchForm/suspiciousTransactionGrid";
import { StrBranchLevelEntryAgGridMetaData } from "./StrBranchLevelEntryGridMetaData";
import { StrAcLevelBranchHistoryGridWrapper } from "./strHistoryGrid";
import {
  displayNumber,
  validateGridAndGetData,
} from "components/agGridTable/utils/helper";
import { useReactToPrint } from "react-to-print";

const useTypeStyles = makeStyles((theme: Theme) => ({
  root: {
    paddingLeft: theme.spacing(1.5),
    paddingRight: theme.spacing(1.5),
    background: "var(--theme-color5)",
    "@media print": {
      display: "none !important",
    },
  },
  title: {
    flex: "1 1 100%",
    color: "var(--white)",
    letterSpacing: "1px",
    fontSize: "1.2rem",
  },
  refreshiconhover: {},
  printHidden: {
    "@media print": {
      display: "none !important",
    },
  },
}));

const StrBranchLevelEntryGrid = () => {
  const gridApiRef = useRef<any>(null);

  const { authState } = useContext(AuthContext);
  const [paraType, setParaType] = useState("S");
  const [isRowsData, setIsRowsData] = useState<any>([]);
  const [rowData, setRowData] = useState<any>([]);
  const [suspiciousTran, IsSuspiciousTran] = useState<any>(false);
  const [isPrint, setIsPrint] = useState<any>(false);
  const headerClasses = useTypeStyles();
  const [openHistory, setOpenHistory] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>({});
  const [openSignature, setOpenSignature] = useState(false);
  const [openAccountMaster, setOpenAccountMaster] = useState(false);
  const [openSnaphot, setOpenSnaphot] = useState(false);
  const [strRowData, setStrRowData] = useState([]);
  const [isDirty, setIsDirty] = useState(false);

  const [paginationParams, setPaginationParams] = useState({
    pageNumber: 0,
    pageSize: 20,
    fromRow: 1,
    toRow: 20,
  });
  const [totalCount, setTotalCount] = useState(0);

  // Effect to detect if grid data differs from original
  useEffect(() => {
    if (!originalDataRef.current || originalDataRef.current.length === 0) {
      setIsDirty(false);
      return;
    }

    try {
      const api: any = gridApiRef?.current;
      if (!api) return;

      let hasChanges = false;
      api.forEachNode((node) => {
        const cur = node.data || {};
        const original = (originalDataRef.current || []).find(
          (r: any) => r?.SR_NO === cur?.SR_NO
        );

        if (!original) {
          hasChanges = true;
          return;
        }

        // Check if SUSPICIOUS_FLAG specifically has changed
        if (original?.SUSPICIOUS_FLAG !== cur?.SUSPICIOUS_FLAG) {
          hasChanges = true;
          return;
        }
      });

      setIsDirty(hasChanges);
    } catch (e) {}
  }, [strRowData]);
  const backDateArg = useRef({
    datePeriod: "",
    fromDate: new Date(formatDateMinusDays(authState?.workingDate, 60)),
    toDate: new Date(),
  });
  const docCD = getdocCD(useLocation()?.pathname, authState?.menulistdata);

  // Only refetch on page number change, not on every pagination param change
  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(
    [
      "getStrBranchLevelData",
      paraType,
      authState?.companyID,
      authState?.user?.branchCode,
      authState?.role,
      paginationParams.pageNumber, // Triggers refetch when page changes
      paginationParams.pageSize, // Triggers refetch when page size changes
    ],
    () =>
      API.getStrBranchLevelData({
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user?.branchCode,
        A_SUSPICIOUS_FLAG: paraType === "S" ? "N" : "B",
        USER_LEVEL: authState?.role,
        FROM_ROW: paginationParams.fromRow,
        TO_ROW: paginationParams.toRow,
        IS_PAGE: true,
        ORDERBY_COLUMNS: [],

        FILTER_CONDITIONS: [],
      }),
    {
      staleTime: 0,
      cacheTime: 0,
      keepPreviousData: true,
    }
  );

  // Process data only when it actually changes
  useEffect(() => {
    if (data && Array.isArray(data) && data?.[0]?.REPORT_DATA?.length > 0) {
      const processedRowData: any =
        data?.[0]?.REPORT_DATA?.map((row: any, index: number) => ({
          ...row,
          SR_NO: row?.SR_NO ?? paginationParams.fromRow + index,
          DISPLAY_SUSPICIOUS_FLAG: row?.SUSP_DESC,
          SUSPICIOUS_FLAG: row?.SUSPICIOUS_FLAG,
          SUSPICIOUS_FLAG_OPT: {
            label: row?.SUSP_DESC,
            value: row?.SUSPICIOUS_FLAG,
          },
          totalRow: data?.[0]?.COUNT ?? 0,
        })) ?? [];

      setStrRowData(processedRowData);
      setTotalCount(data[0].COUNT);
      originalDataRef.current = processedRowData;
      setIsDirty(false);
    } else {
      setStrRowData([]);
      setTotalCount(0);
    }
  }, [data]);

  const getGroundSuspicionData: any = useMutation(API.getGroundSuspicionData, {
    onError: (error: any) => {
      let errorMsg = "Unknown Error occured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
    },

    onSuccess: (data) => {},
  });

  const [displayMode, setDisplayMode] = useState("view");

  const updatePinnedBottomRow = () => {
    if (!gridApiRef?.current) return;

    let totalChargeAmount = 0;
    let totalRowCount = 0;
    const acctSet = new Set<string>();

    gridApiRef?.current?.forEachNode((node) => {
      totalChargeAmount += parseFloat(node.data?.TRAN_BAL ?? 0);
      if (node?.data?.ACCT_CD_NEW) acctSet.add(node.data.ACCT_CD_NEW);
      totalRowCount = node?.data?.totalRow;
    });

    gridApiRef.current?.setGridOption("pinnedBottomRowData", [
      {
        TRAN_BAL: displayNumber(totalChargeAmount),
        ACCT_NM: `Total No. of Ac(s) : ${acctSet.size}`,
        REASON_DESC: "Total No. of Entries: " + totalRowCount,
      },
    ]);
  };

  const updateBranchMutation: any = useMutation(API.updateBranhcDetailData, {
    onError: async (error: any) => {
      CloseMessageBox();
      let errorMsg = "Unknown Error occured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      await MessageBox({
        messageTitle: "ValidationFailed",
        message: errorMsg,
        icon: "ERROR",
      });
    },
    onSuccess: (data) => {
      CloseMessageBox();
      enqueueSnackbar(data, { variant: "success" });
      // refresh grid data after updates
      queryClient.invalidateQueries(["getStrBranchLevelData", paraType]);
      refetch();

      // saved changes, reset dirty flag
      setIsDirty(false);
      setDisplayMode("view");
    },
  });

  useEffect(() => {
    if (strRowData.length >= 0 && gridApiRef?.current) {
      updatePinnedBottomRow();
    }
  }, [strRowData]);

  // keep a snapshot of original data to compare changes and avoid effect loops
  const originalDataRef = useRef<any[]>([]);

  const cleanRow = (row: any) => {
    if (!row) return row;
    try {
      const r: any = JSON.parse(JSON.stringify(row));
      delete r.errors;
      delete r.DISPLAY_SUSPICIOUS_FLAG;
      delete r.SUSPICIOUS_FLAG_OPT;
      delete r.validated;
      delete r.loader;
      delete r.REMARKS2_MANDATORY;
      delete r.totalRow;
      delete r.isError;
      return r;
    } catch (e) {
      const r: any = { ...(row || {}) };
      delete r.errors;
      delete r.DISPLAY_SUSPICIOUS_FLAG;
      delete r.SUSPICIOUS_FLAG_OPT;
      delete r.validated;
      delete r.loader;
      delete r.REMARKS2_MANDATORY;
      delete r.totalRow;
      delete r.isError;
      return r;
    }
  };

  const handleClickGroundSuspicion = async ({ node: { data } }, flag) => {
    const apiData = await getGroundSuspicionData.mutateAsync({
      ACCT_COMP_CD: data?.ACCT_COMP_CD,
      ACCT_BRANCH_CD: data?.ACCT_BRANCH_CD,
      ACCT_TYPE: data?.ACCT_TYPE,
      ACCT_CD: data?.ACCT_CD,
      ENTERED_DATE: format(new Date(data?.ENTERED_DATE), "dd-MMM-yyyy"),
      GD_TODAY: authState?.workingDate,
    });
    if (flag) {
      setIsPrint(true);
      setRowData(data);
    }
    return apiData;
  };

  const handleClickTransactionDetail = async ({ node: { data } }) => {
    IsSuspiciousTran(true);
    setIsRowsData(data);
  };

  const handleClickRow = async ({ node: { data } }) => {
    if (displayMode === "view") {
      setOpenHistory(true);
      setIsRowsData(data);
    }
  };

  const agGridProps = {
    columnDefs: StrBranchLevelEntryAgGridMetaData.columns({
      authState,
      handleClickGroundSuspicion,
      handleClickTransactionDetail,
      IsSuspiciousTran,
      setIsRowsData,
      strRowData,
    }),
    rowData: strRowData,
    getRowId: (params: any) => params?.data?.SR_NO?.toString(),
    rowSelection: "single",
    onRowDoubleClicked: handleClickRow,
    onRowClicked: (params) => {
      params?.node?.setSelected(true);

      setSelectedRow(params?.node?.data);
    },
    getRowStyle: (params: any) => {
      if (
        !isEmpty(selectedRow) &&
        selectedRow?.SR_NO === params.node?.data?.SR_NO
      ) {
        return {
          backgroundColor: "#fff8e1",
          borderColor: "#ffe0b2",
        };
      }

      return undefined;
    },
    onSelectionChanged: (params: any) => {
      try {
        const sel = params.api?.getSelectedRows?.()?.[0];
        // Avoid updating state if SR_NO didn't change (prevents effect loops)
        if (!sel && Object.keys(selectedRow || {}).length !== 0) {
          setSelectedRow({});
        } else if (sel && sel?.SR_NO !== selectedRow?.SR_NO) {
          setSelectedRow(sel);
        }
      } catch (e) {
        // ignore
      }
    },

    onCellEditingStopped: (params: any) => {
      setIsDirty(true);
    },
    onCellKeyDown: (params) => {
      if (params?.colDef?.field === "ACCT_BRANCH_CD") {
        if (params?.event?.key === "Enter" || params?.event?.key === "Tab") {
          params.api?.startEditingCell?.({
            rowIndex: params?.node?.rowIndex,
            colKey: "SUSPICIOUS_FLAG",
          });
          params.api?.setFocusedCell?.(
            params?.node?.rowIndex,
            "SUSPICIOUS_FLAG"
          );
        }
      }
    },
  };

  // Ensure selection persists and can be selected by SR_NO programmatically
  useEffect(() => {
    try {
      if (!selectedRow?.SR_NO) return;
      const api: any = gridApiRef?.current;
      if (!api) return;
      // If the currently selected row is already the desired SR_NO, do nothing (prevents loops)
      const currentlySelected = api?.getSelectedRows?.()?.[0];
      if (currentlySelected?.SR_NO === selectedRow?.SR_NO) return;
      const node = api?.getRowNode?.(selectedRow.SR_NO?.toString());
      if (node) node?.setSelected?.(true);
    } catch (e) {
      // ignore
    }
  }, [selectedRow]);

  const { MessageBox, CloseMessageBox } = usePopupContext();

  const handleSave = async () => {
    const gridData = validateGridAndGetData(gridApiRef);

    if (gridData?.isError) {
      return true;
    }
    const buttonName = await MessageBox({
      messageTitle: t("Confirmation"),
      message: t("ProceedGen"),
      buttonNames: ["Yes", "No"],
      loadingBtnName: ["Yes"],
      icon: "CONFIRM",
    });
    if (buttonName !== "Yes") return;

    try {
      // Build full cleaned current and original row arrays
      const api: any = gridApiRef?.current;
      const currentRows: any[] = [];
      if (api) {
        api.forEachNode((node) => {
          currentRows.push(cleanRow(node.data || {}));
        });
      }

      const originalRows = (originalDataRef.current || []).map((r: any) =>
        cleanRow(r)
      );

      const detailsData = utilFunction.transformDetailDataForDML(
        originalRows ?? [],
        currentRows ?? [],
        ["SR_NO"]
      );

      // If no changes in detailsData, show info
      const hasChanges =
        (detailsData?.isUpdatedRow?.length || 0) +
          (detailsData?.isNewRow?.length || 0) +
          (detailsData?.isDeleteRow?.length || 0) >
        0;
      if (!hasChanges) {
        CloseMessageBox();
        enqueueSnackbar(t("NoChangesFound") ?? "No changes to save", {
          variant: "info",
        });
        return;
      }

      // build final payload expected by internal fetcher (LOGINUSERDETAILS will be merged by internalFetcher)
      const payloadToSend: any = {
        DETAILS_DATA: detailsData,
      };

      await updateBranchMutation.mutateAsync(payloadToSend);
    } catch (e) {
      // errors handled by mutation onError
    }
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "F9" && Object.keys(selectedRow || {}).length > 0) {
        event.preventDefault();
        setOpenSignature(true);
      } else if (
        event.key === "F6" &&
        Object.keys(selectedRow || {}).length > 0
      ) {
        event.preventDefault();
        setOpenAccountMaster(true);
      } else if (
        event.ctrlKey &&
        event.key?.toLowerCase() === "j" &&
        Object.keys(selectedRow || {}).length > 0
      ) {
        event.preventDefault();
        setOpenSnaphot(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedRow]);
  const handleClose = () => {
    if (openSnaphot) {
      queryClient.removeQueries(["getGridDataList"]);
    }
    setOpenSignature(false);
    setOpenAccountMaster(false);
    setOpenSnaphot(false);
  };

  StrBranchLevelEntryAgGridMetaData.GridMetaDataType.gridLabel =
    utilFunction.getDynamicLabel(
      useLocation().pathname,
      authState?.menulistdata,
      true
    );
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrintPage = useReactToPrint({
    content: () => printRef.current,
    copyStyles: true,
    pageStyle: `
     
    @media print {
      body {
        margin: 0;
        background: white;
        overflow: visible !important;
      }
      * {
        line-height: 2 !important;
      }
      .print-page {
        margin: 6mm 5mm;
        page-break-after: always;
        page-break-inside: avoid;
        overflow: visible !important;
      }
      .print-page:last-child {
        page-break-after: auto;
      }
    }
  `,
  });

  return (
    <>
      <AgGridTableWrapper
        agGridProps={agGridProps}
        gridConfig={StrBranchLevelEntryAgGridMetaData.GridMetaDataType}
        getGridApi={gridApiRef}
        gridContext={{ authState }}
        autoSelectFirst={true}
        defaultView={"new"}
        loading={isLoading || isFetching}
        refetchData={() => refetch()}
        height={"calc(100vh - 200px)"}
        updatePinnedBottomRow={updatePinnedBottomRow}
        buttons={[
          {
            label: displayMode === "view" ? "Edit" : "Update",
            onClick: () => {
              if (displayMode === "view") {
                setDisplayMode("Edit");
              } else {
                handleSave();
              }
            },
            disabled: displayMode === "Edit" && !isDirty,
            shortcut: "ctrl",
            eventKey: displayMode === "view" ? "e" : "s",
          },
          {
            label: paraType === "S" ? "SuspiciousStatus" : "AsperExtraction",
            onClick: () => {
              if (paraType === "S") setParaType("E");
              else setParaType("S");
            },
            hide: authState?.hoLogin !== "Y",
            shortcut: "alt",
            eventKey: paraType === "S" ? "s" : "e",
          },
        ]}
        hideNewButton={true}
        isNewButtonVisible={displayMode !== "view"}
        handleCustomCellKeyDown={() => true}
        enablePagination={true}
        paginationProps={{
          count: totalCount ?? 0,
          paginationParams: paginationParams,
          setPaginationParams: setPaginationParams,
          disabled: strRowData?.length === 0,
        }}
        footerNote={`Note: Press F6 — View Account Master, Press F9 — View Signature / Investigation List,         
            Press Ctrl+J — Statement of Account View`}
      />

      <>
        {suspiciousTran ? (
          <>
            <StrMarkAsPerSuspiciousGrid
              onClose={(action) => {
                IsSuspiciousTran(false);
                if (action === "OC" && gridApiRef?.current) {
                  const currentRowIndex = Number(isRowsData?.SR_NO) - 1;
                  const updatedRowData: any =
                    strRowData?.find(
                      (item: any) => item?.SR_NO === isRowsData?.SR_NO
                    ) ?? {};
                  updatedRowData.DISPLAY_SUSPICIOUS_FLAG =
                    updatedRowData?.SUSP_DESC;

                  updatedRowData.SUSPICIOUS_FLAG_OPT = {
                    label: updatedRowData?.SUSP_DESC,
                    value: updatedRowData?.SUSPICIOUS_FLAG,
                  };

                  gridApiRef.current.applyTransaction({
                    update: [updatedRowData],
                  });
                  gridApiRef.current.setFocusedCell(
                    currentRowIndex,
                    "SUSPICIOUS_FLAG"
                  );
                  gridApiRef.current.startEditingCell({
                    rowIndex: currentRowIndex,
                    colKey: "SUSPICIOUS_FLAG",
                  });
                }
              }}
              rowsData={isRowsData}
            />
          </>
        ) : null}
      </>
      <>
        {openHistory ? (
          <>
            <StrAcLevelBranchHistoryGridWrapper
              onClose={() => {
                setOpenHistory(false);
                refetch();
              }}
              rows={isRowsData}
            />
          </>
        ) : null}
      </>
      {isPrint ? (
        <>
          <Dialog
            open={true}
            PaperProps={{
              style: {
                width: "100%",
              },
            }}
            maxWidth="md"
          >
            {getGroundSuspicionData?.isLoading ? (
              <LoaderPaperComponent />
            ) : (
              <>
                {getGroundSuspicionData?.isError && (
                  <Alert
                    severity="error"
                    errorMsg={
                      getGroundSuspicionData?.error?.error_msg ??
                      "Something went to wrong.."
                    }
                    errorDetail={getGroundSuspicionData?.error?.error_detail}
                    color="error"
                  />
                )}
                <AppBar position="relative" color="secondary">
                  <Toolbar className={headerClasses.root} variant={"dense"}>
                    <Typography
                      className={headerClasses.title}
                      color="inherit"
                      variant={"h4"}
                      component="div"
                    >
                      {"GOS Detail" +
                        " " +
                        "for" +
                        "-" +
                        rowData?.ACCT_CD_NEW +
                        " " +
                        rowData?.ACCT_NM}
                    </Typography>
                    <GradientButton
                      onClick={() => {
                        handlePrintPage();
                      }}
                      className={headerClasses.printHidden}
                    >
                      {t("Print")}
                    </GradientButton>
                    <GradientButton
                      className={headerClasses.printHidden}
                      onClick={() => {
                        setIsPrint(false);
                      }}
                    >
                      {t("Close")}
                    </GradientButton>
                  </Toolbar>
                </AppBar>
                <DialogContent dividers>
                  <pre
                    style={{ whiteSpace: "pre-wrap", wordWrap: "break-word" }}
                  >
                    <div ref={printRef}>
                      {getGroundSuspicionData?.data?.[0]?.GOS_DTL.split(
                        "\r\n"
                      )?.map((line, index) => (
                        <div
                          style={{
                            fontSize: "15px",
                            fontWeight: "500",
                            lineHeight: "1.12",
                          }}
                          key={index}
                        >
                          {line}
                        </div>
                      ))}
                    </div>
                  </pre>
                </DialogContent>
              </>
            )}
          </Dialog>
        </>
      ) : null}
      {openSignature && (
        <PhotoSignWithHistory
          data={{
            COMP_CD: selectedRow?.ACCT_COMP_CD ?? "",
            BRANCH_CD: selectedRow?.ACCT_BRANCH_CD ?? "",
            ACCT_TYPE: selectedRow?.ACCT_TYPE ?? "",
            ACCT_CD: selectedRow?.ACCT_CD ?? "",
          }}
          onClose={handleClose}
          screenRef={docCD}
        />
      )}
      {openSnaphot && (
        <Dialog
          open={openSnaphot}
          PaperProps={{
            style: {
              width: "100%",
              padding: "5px 10px",
            },
          }}
          maxWidth="xl"
          onKeyUp={(event) => {
            if (event.key === "Escape") {
              handleClose();
            }
          }}
        >
          <DynamicTabs
            tabName={"SNAPSHOT"}
            reqData={{
              COMP_CD: selectedRow?.ACCT_COMP_CD ?? "",
              BRANCH_CD: selectedRow?.ACCT_BRANCH_CD ?? "",
              ACCT_TYPE: selectedRow?.ACCT_TYPE ?? "",
              ACCT_CD: selectedRow?.ACCT_CD ?? "",
              TAB_DISPL_NAME: `${selectedRow?.ACCT_CD_NEW ?? ""} : ${
                selectedRow?.ACCT_NM ?? ""
              }`,
            }}
            occupiedHeight={{ min: "220px", max: "220px" }}
            screenFlag={"Visible"}
            backDateArg={backDateArg}
            onClose={handleClose}
          />
        </Dialog>
      )}
      {openAccountMaster && (
        <Dialog
          open={openAccountMaster}
          PaperProps={{
            style: {
              width: "100%",
              padding: "5px 10px",
            },
          }}
          maxWidth="xl"
          onKeyUp={(event) => {
            if (event.key === "Escape") {
              handleClose();
            }
          }}
        >
          <AcctMSTProvider>
            <AcctModal
              onClose={handleClose}
              asDialog={false}
              rowData={{
                COMP_CD: selectedRow?.ACCT_COMP_CD ?? "",
                BRANCH_CD: selectedRow?.ACCT_BRANCH_CD ?? "",
                ACCT_TYPE: selectedRow?.ACCT_TYPE ?? "",
                ACCT_CD: selectedRow?.ACCT_CD ?? "",
              }}
              formmodeState="view"
              fromState="pending-entry"
            />
          </AcctMSTProvider>
        </Dialog>
      )}
    </>
  );
};
export const StrAcLevelBranchEntryGridWrapperNew = () => {
  return (
    <ClearCacheProvider>
      <StrBranchLevelEntryGrid />
    </ClearCacheProvider>
  );
};
