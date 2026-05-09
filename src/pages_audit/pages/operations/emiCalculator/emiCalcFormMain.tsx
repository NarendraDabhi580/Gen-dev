import {
  Alert,
  ClearCacheProvider,
  FormWrapper,
  GradientButton,
  LoaderPaperComponent,
  MetaDataType,
  PDFViewer,
  SubmitFnType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import {
  getdocCD,
  handleDisplayMessages,
} from "components/utilFunction/function";
import { AuthContext } from "pages_audit/auth/authContext";
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import { EmiCalculatorFormMetadata } from "./emiCalcFormMetadata";
import { t } from "i18next";
import { disbursmentGridMetadata } from "./gridMetadata.ts/disbursMentGridMetadata";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { loanPaymentScheduleGridMetadata } from "./gridMetadata.ts/loanPaymentScheduleGridMetadata";
import { GridApi } from "ag-grid-community";
import { useMutation } from "react-query";
import {
  emiCalculateData,
  emiReportData,
  validateCheckEmiSchedule,
} from "./api";
import { isEmpty } from "lodash-es";
import { CircularProgress, Dialog } from "@mui/material";
import { displayNumber } from "components/agGridTable/utils/helper";
export const getFormattedDate = (val: any): string => {
  if (val === null || val === undefined || val === "") return "";

  try {
    let d: Date | null = null;

    if (val instanceof Date) {
      if (isNaN(val.getTime())) return "";
      d = val;
    } else if (typeof val === "string") {
      const trimmed = val.trim();
      if (!trimmed) return "";

      const parts = trimmed.split("/");

      if (parts.length === 3 && !isNaN(Number(parts[1]))) {
        const [day, month, year] = parts;

        if (!day || !month || !year) return "";

        d = new Date(Number(year), Number(month) - 1, Number(day));
      } else if (parts.length === 3) {
        const [day, monStr, year] = parts;

        if (!day || !monStr || !year) return "";

        const months: any = {
          jan: 0,
          feb: 1,
          mar: 2,
          apr: 3,
          may: 4,
          jun: 5,
          jul: 6,
          aug: 7,
          sep: 8,
          oct: 9,
          nov: 10,
          dec: 11,
        };

        const monthIndex = months[monStr.toLowerCase()];
        if (monthIndex === undefined) return "";

        d = new Date(Number(year), monthIndex, Number(day));
      } else {
        return "";
      }
    } else {
      return "";
    }

    if (!d || isNaN(d.getTime())) return "";

    d.setHours(0, 0, 0, 0);

    const day = String(d.getDate()).padStart(2, "0");
    const month = d.toLocaleString("en-GB", { month: "short" });
    const year = d.getFullYear();

    return `${day}/${month}/${year}`;
  } catch {
    return "";
  }
};
export const EmiCalcForm = () => {
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const disbursGridApiRef = useRef<any>(null);
  let loanPymtGridApiRef = useRef<any>(null);

  const selectedDisbursRowIndexRef = useRef<number>(0);
  const formRef = useRef<any>(null);
  const [emiCalcApppState, setEmiCalcAppAppState] = useState({
    isReset: false,
    formData: {} as Record<string, any>,
    disbursmentData: [] as any[],
    validatedData: {} as Record<string, any>,
    focusedDusbursmentRow: {} as Record<string, any>,
    fileBlob: null as any | null,
    isOpenPrint: false as boolean,
  });

  const mutation: any = useMutation(emiCalculateData, {
    onError: (error: any) => {},
    onSuccess: async (data, variables) => {
      const msg = await handleDisplayMessages(data, MessageBox);
      if (!isEmpty(msg)) {
        ReportMutation.mutate({
          RESPONSE: data,
          ...variables,
        });
      } else {
        return;
      }
    },
  });

  const ReportMutation = useMutation(emiReportData, {
    onError: async (error: any) => {
      await MessageBox({
        messageTitle: "ERROR",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
    onSuccess: (data) => {
      let blobData = utilFunction.blobToFile(data, "");
      if (blobData) {
        setEmiCalcAppAppState((prev) => ({
          ...prev,
          fileBlob: blobData,
          isOpenPrint: true,
        }));
      }
    },
  });
  const valuesCheckMutation = useMutation(validateCheckEmiSchedule, {
    onError: async (error: any) => {
      let errorMsg = t("Unknownerroroccured");
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      await MessageBox({
        messageTitle: "Error",
        message: errorMsg ?? "",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
    onSuccess: async (data) => {},
  });

  const getLoanGridData = () => {
    const rows: any[] = [];
    if (loanPymtGridApiRef.current?.forEachNode) {
      loanPymtGridApiRef.current.forEachNode((node: any) => {
        rows.push(node.data);
      });
    }
    return rows.filter((row) =>
      Object.values(row).some(
        (value) => value !== null && value !== undefined && value !== ""
      )
    );
  };

  const saveCurrentLoanSchedule = () => {
    const currentIndex = selectedDisbursRowIndexRef.current;
    if (currentIndex === null || currentIndex === undefined) return;

    const currentSchedule = getLoanGridData();

    if (disbursGridApiRef.current?.forEachNode) {
      disbursGridApiRef.current.forEachNode((node: any) => {
        if (node.rowIndex === currentIndex) {
          node.setData({ ...node.data, SCHEDULEDTL: currentSchedule });
        }
      });
    }
  };

  const ensureLoanScheduleSavedToDisburs = () => {
    const currentSchedule = getLoanGridData();
    if (!currentSchedule.length || !disbursGridApiRef.current) return;

    let rowCount = 0;
    disbursGridApiRef.current.forEachNode(() => {
      rowCount++;
    });

    if (rowCount === 1) {
      selectedDisbursRowIndexRef.current = 0;
      disbursGridApiRef.current.forEachNode((node: any) => {
        node.setData({ ...node.data, SCHEDULEDTL: currentSchedule });
      });
      return;
    }

    saveCurrentLoanSchedule();
  };

  const clearLoanSchedule = () => {
    if (loanPymtGridApiRef.current) {
      loanPymtGridApiRef.current.setRowData?.([]);
      loanPymtGridApiRef.current.setGridOption?.("rowData", []);
    }
  };

  const loadLoanScheduleForDisbursRow = (rowData: any, rowIndex: number) => {
    selectedDisbursRowIndexRef.current = rowIndex;

    const schedule = Array.isArray(rowData?.SCHEDULEDTL)
      ? rowData.SCHEDULEDTL
      : rowData?.SCHEDULEDTL
      ? [rowData.SCHEDULEDTL]
      : [];

    if (loanPymtGridApiRef.current) {
      loanPymtGridApiRef.current.setRowData?.(schedule);
      loanPymtGridApiRef.current.setGridOption?.("rowData", schedule);
    }
  };

  const handleDisbursAddRow = () => {
    saveCurrentLoanSchedule();
    const existingData = cleanData(getGridData(disbursGridApiRef.current));

    const nextSrCd = (existingData.length + 1).toString();

    const newRow = {
      ...emiCalcApppState?.formData,
      LOAN_AMT: "0",
      DISBURSEMENT_DT: authState?.workingDate ?? "",
      INST_START_DT: authState?.workingDate ?? "",
      SR_CD: nextSrCd ? nextSrCd : "1",
      SCHEDULEDTL: [],
    };

    if (disbursGridApiRef.current?.applyTransaction) {
      disbursGridApiRef.current.applyTransaction({ add: [newRow] });
    } else if (disbursGridApiRef.current?.setRowData) {
      const currentRows: any[] = [];
      disbursGridApiRef.current.forEachNode((node: any) =>
        currentRows.push(node.data)
      );
      disbursGridApiRef.current.setRowData([...currentRows, newRow]);
    }

    clearLoanSchedule();

    setTimeout(() => {
      if (!disbursGridApiRef.current) return;

      const lastIndex = disbursGridApiRef.current.getDisplayedRowCount?.() - 1;
      const newNode =
        disbursGridApiRef.current.getDisplayedRowAtIndex?.(lastIndex);
      if (newNode) {
        disbursGridApiRef.current.deselectAll?.();
        newNode.setSelected(true);
        loadLoanScheduleForDisbursRow(newNode.data, lastIndex);
      }
    }, 100);
  };

  const handleLoanScheduleRowDeleted = useCallback((params: any) => {
    if (!params?.node) return;

    const deletedRowIndex = params.node.rowIndex;
    const selectedIndex = selectedDisbursRowIndexRef.current;

    setEmiCalcAppAppState((prev) => {
      const disbursmentData = prev.disbursmentData || [];
      if (selectedIndex < 0 || selectedIndex >= disbursmentData.length) {
        return prev;
      }

      const selectedRow = disbursmentData[selectedIndex];
      const currentSchedule = Array.isArray(selectedRow?.SCHEDULEDTL)
        ? selectedRow.SCHEDULEDTL
        : [];

      const updatedSchedule = currentSchedule.filter(
        (_: any, index: number) => index !== deletedRowIndex
      );

      if (updatedSchedule.length === currentSchedule.length) {
        return prev;
      }

      return {
        ...prev,
        disbursmentData: disbursmentData.map((row: any, index: number) =>
          index === selectedIndex
            ? { ...row, SCHEDULEDTL: updatedSchedule }
            : row
        ),
      };
    });

    if (disbursGridApiRef.current?.forEachNode) {
      disbursGridApiRef.current.forEachNode((node: any) => {
        if (node.rowIndex === selectedIndex) {
          const scheduleDtl = Array.isArray(node.data?.SCHEDULEDTL)
            ? node.data.SCHEDULEDTL.filter(
                (_: any, index: number) => index !== deletedRowIndex
              )
            : [];
          node.setData({ ...node.data, SCHEDULEDTL: scheduleDtl });
        }
      });
    }
  }, []);

  const REQUIRED_KEYS = [
    "INST_TYPE",
    "LOAN_AMT",
    "INT_RATE",
    "INT_SKIP_FLAG",
    "INST_PERIOD",
    "INST_NO",
    "DISBURSEMENT_DT",
    "INST_START_DT",
    "SCHEDULEDTL",
    "LOAN_AMT",
    "SR_CD",
  ];

  const getGridData = (gridApi: GridApi | undefined) => {
    const rowData: any[] = [];
    let index = 0;

    gridApi?.forEachNode((node) => {
      const filteredData: any = {};

      REQUIRED_KEYS.forEach((key) => {
        const value = node.data?.[key];
        filteredData[key] = value ?? "";
      });

      filteredData["SR_CD"] = ((node.rowIndex ?? index) + 1).toString();

      rowData.push(filteredData);
      index++;
    });

    return rowData;
  };
  const cleanData = (data: any[]) => {
    return data.map((item, index) => ({
      ...item,
      SR_CD: index + 1,
      SCHEDULEDTL: (item.SCHEDULEDTL || [])
        .map((row: any) => {
          const {
            errors,
            validated,
            loader,
            isError,
            id,
            isNewRow,
            EMI_RS,
            ...rest
          } = row;

          const cleanRow = {
            ...rest,
            EMI_RS: EMI_RS ?? 0,
          };

          const hasData = Object.values(cleanRow).some(
            (val) =>
              val !== null && val !== undefined && val !== "" && val !== "0"
          );

          return hasData ? cleanRow : null;
        })
        .filter(Boolean),
    }));
  };

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag
  ) => {
    ensureLoanScheduleSavedToDisburs();
    const disbursData = cleanData(getGridData(disbursGridApiRef.current));
    const totalLoanAmt = disbursData.reduce((sum, item) => {
      return sum + (Number(item.LOAN_AMT) || 0);
    }, 0);
    const requestData = {
      LIMIT_AMOUNT: data?.INST_NO ?? "0",
      A_INST_NO: data?.INST_NO ?? "0",
      INST_NO: data?.INST_NO ?? "0",
      INT_RATE: data?.INT_RATE ?? "",
      INST_PERIOD: data?.INST_PERIOD ?? "",
      A_INST_PERIOD: data?.INST_PERIOD ?? "",
      TYPE_CD: data?.INST_TYPE ?? "",
      INST_TYPE: data?.INST_TYPE ?? "",
      INT_SKIP_FLAG: data?.INT_SKIP_FLAG ?? "",
      A_GD_DATE: authState?.workingDate ?? "",
      SCREEN_REF: docCD,
      INST_START_DT: disbursData?.[0]?.INST_START_DT ?? "",
      DISBURSEMENT_DT: disbursData?.[0]?.DISBURSEMENT_DT ?? "",
      LOAN_AMT: data?.LOAN_AMT ?? "0",
      TOT_LOAN_AMT: `${totalLoanAmt}`,
      DISBURS_DTL: disbursData,
    };
    mutation.mutate(requestData);
    endSubmit(true);
  };
  const handleClear = () => {
    formRef?.current?.handleFormReset({ preventDefault: () => {} });
    selectedDisbursRowIndexRef.current = 0;
    setEmiCalcAppAppState((prev) => ({
      ...prev,
      formData: {},
      disbursmentData: [],
      validatedData: {},
      focusedDusbursmentRow: {},
    }));
    if (disbursGridApiRef.current) {
      disbursGridApiRef.current.setRowData?.([]);
      disbursGridApiRef.current.setGridOption?.("rowData", []);
      disbursGridApiRef.current.deselectAll?.();
    }
    if (loanPymtGridApiRef.current) {
      loanPymtGridApiRef.current.setRowData?.([]);
      loanPymtGridApiRef.current.setGridOption?.("rowData", []);
      loanPymtGridApiRef.current.deselectAll?.();
    }
  };
  const onFirstDataRendered = useCallback(
    (params) => {
      const firstNode = params.api.getDisplayedRowAtIndex(0);
      if (firstNode) {
        firstNode.setSelected(true);
        const firstRowData = firstNode.data;
        loadLoanScheduleForDisbursRow(firstRowData, 0);
      }
    },
    [loadLoanScheduleForDisbursRow]
  );

  const onRowClicked = useCallback(
    (event) => {
      if (typeof event?.rowIndex === "number") {
        saveCurrentLoanSchedule();
        const clickedRowData = event.data;
        loadLoanScheduleForDisbursRow(clickedRowData, event.rowIndex);
      } else if (event?.rowIndex === 0) {
        loadLoanScheduleForDisbursRow(event.data, event.rowIndex);
      }
    },
    [loadLoanScheduleForDisbursRow, saveCurrentLoanSchedule]
  );

  const syncLoanGridWithDisburs = useCallback(() => {
    const disbursApi = disbursGridApiRef.current;

    if (!disbursApi) return;

    let rowCount = 0;

    disbursApi.forEachNode(() => {
      rowCount++;
    });

    if (rowCount === 0) {
      clearLoanSchedule();
      selectedDisbursRowIndexRef.current = 0;
    }
  }, [clearLoanSchedule]);

  const onSelectionChanged = useCallback(() => {
    const api = disbursGridApiRef.current;

    if (!api) return;

    const selectedNodes = api.getSelectedNodes();

    if (!selectedNodes || selectedNodes.length === 0) {
      clearLoanSchedule();
      selectedDisbursRowIndexRef.current = 0;
      return;
    }

    const selectedNode = selectedNodes[0];
    const rowIndex = selectedNode.rowIndex;

    saveCurrentLoanSchedule();

    loadLoanScheduleForDisbursRow(selectedNode.data, rowIndex);
  }, [
    clearLoanSchedule,
    loadLoanScheduleForDisbursRow,
    saveCurrentLoanSchedule,
  ]);
  const agGridProps = useMemo(
    () => ({
      id: "disbursmentGrid",
      rowSelection: "single",
      columnDefs: disbursmentGridMetadata.columns({
        authState,
        formState: {
          MessageBox,
          workingDate: authState?.workingDate ?? "",
          setEmiCalcAppAppState,
        },
        docCD,
        formData: emiCalcApppState?.formData,
      }),
      rowData:
        emiCalcApppState.disbursmentData.length > 0
          ? emiCalcApppState.disbursmentData
          : [
              {
                ...emiCalcApppState?.formData,
                LOAN_AMT: "0",
                DISBURSEMENT_DT: authState?.workingDate ?? "",
                INST_START_DT: authState?.workingDate ?? "",
                SR_CD: "1",
              },
            ],
      onFirstDataRendered,
      onRowClicked,
      onRowDataUpdated: syncLoanGridWithDisburs,
      // onSelectionChanged,
    }),
    [emiCalcApppState.disbursmentData, emiCalcApppState.formData]
  );

  const loanPymtagGridProps = useMemo(
    () => ({
      id: "loanPaymentScheduleGrid",
      rowData: [],
      columnDefs: loanPaymentScheduleGridMetadata.columns({
        authState,
        formState: {
          MessageBox,
          workingDate: authState?.workingDate ?? "",
          formData: emiCalcApppState?.formData,
          docCD,
          ensureLoanScheduleSavedToDisburs: ensureLoanScheduleSavedToDisburs,
        },
        valuesCheckMutation: valuesCheckMutation,
      }),
    }),
    [
      authState?.workingDate,
      emiCalcApppState?.formData?.INT_RATE,
      emiCalcApppState?.formData?.LOAN_AMT,
      emiCalcApppState?.formData?.INST_NO,
    ]
  );

  useEffect(() => {
    const updatedRow = {
      ...emiCalcApppState?.formData,
      LOAN_AMT: "0",
      DISBURSEMENT_DT: authState?.workingDate ?? "",
      INST_START_DT: authState?.workingDate ?? "",
      SCHEDULEDTL: emiCalcApppState.disbursmentData?.[0]?.SCHEDULEDTL ?? [],
    };
    if (emiCalcApppState.formData?.INST_NO) {
      setEmiCalcAppAppState((prev) => {
        if (prev.disbursmentData.length === 0) {
          return {
            ...prev,
            disbursmentData: [updatedRow],
          };
        }
        const [firstRow, ...rest] = prev.disbursmentData;
        if (JSON.stringify(firstRow) === JSON.stringify(updatedRow)) {
          return prev;
        }
        return {
          ...prev,
          disbursmentData: [updatedRow, ...rest],
        };
      });
    }
  }, [emiCalcApppState.formData, authState?.workingDate]);

  useEffect(() => {
    if (disbursGridApiRef?.current) {
      disbursGridApiRef.current.setRowData?.(emiCalcApppState.disbursmentData);
      disbursGridApiRef.current.setGridOption?.(
        "rowData",
        emiCalcApppState.disbursmentData
      );
    }
  }, [emiCalcApppState.disbursmentData]);

  useEffect(() => {
    if (emiCalcApppState.validatedData) {
      const validatedSchedule = Array.isArray(emiCalcApppState.validatedData)
        ? emiCalcApppState.validatedData
        : emiCalcApppState.validatedData?.EMI_RS
        ? [emiCalcApppState.validatedData]
        : [];

      if (validatedSchedule.length > 0) {
        if (loanPymtGridApiRef?.current) {
          loanPymtGridApiRef.current.setRowData?.(validatedSchedule);
          loanPymtGridApiRef.current.setGridOption?.(
            "rowData",
            validatedSchedule
          );
        }

        const currentIndex = selectedDisbursRowIndexRef.current;
        if (disbursGridApiRef.current?.forEachNode) {
          disbursGridApiRef.current.forEachNode((node: any) => {
            if (node.rowIndex === currentIndex) {
              node.setData({ ...node.data, SCHEDULEDTL: validatedSchedule });
            }
          });
        }
      }
    }
  }, [emiCalcApppState.validatedData]);
  const updatePinnedBottomRow = () => {
    const gridApi = disbursGridApiRef?.current;

    if (!gridApi) {
      return { totalMarginAmount: 0 };
    }

    let totalMarginAmount = 0;

    gridApi.forEachNode((node) => {
      const value = Number(node?.data?.LOAN_AMT) || 0;
      totalMarginAmount += value;
    });

    gridApi.setGridOption("pinnedBottomRowData", [
      {
        LOAN_AMT: `${t("Total")}: ${displayNumber(totalMarginAmount)}`,
      },
    ]);

    return { totalMarginAmount };
  };
  const loanPaymentGridPinnedBottomRow = () => {
    const gridApi = loanPymtGridApiRef?.current;

    if (!gridApi) {
      return {
        totalInstallment: 0,
        remainingInstallment: 0,
      };
    }

    let totalInstallment = 0;

    gridApi.forEachNode((node) => {
      const value = Number(node?.data?.NO_OF_INST) || 0;
      totalInstallment += value;
    });

    const formInstallment = Number(emiCalcApppState?.formData?.INST_NO) || 0;

    let remainingInstallment = formInstallment - totalInstallment;

    if (remainingInstallment < 0) {
      remainingInstallment = 0;
    }

    gridApi.setGridOption("pinnedBottomRowData", [
      {
        NO_OF_INST: `${t("remainingInstallment")}: ${displayNumber(
          remainingInstallment
        )}`,
      },
    ]);

    return {
      totalInstallment,
      remainingInstallment,
    };
  };
  const scopeId = "emiCalculator";
  const scopeProps = scopeId ? { "data-scope-id": scopeId } : {};

  return (
    <>
      <div
        onKeyDown={(e) => utilFunction.handleEnterToFocus(e, scopeId)}
        {...scopeProps}
      >
        {mutation?.isError && (
          <Alert
            severity="error"
            errorMsg={mutation?.error?.error_msg ?? t("Somethingwenttowrong")}
            errorDetail={mutation?.error?.error_detail}
            color="error"
          />
        )}
        <FormWrapper
          key={"EMICalculatorForm"}
          metaData={EmiCalculatorFormMetadata as MetaDataType}
          onSubmitHandler={onSubmitHandler}
          initialValues={{}}
          formStyle={{
            background: "white",
          }}
          formState={{
            MessageBox: MessageBox,
          }}
          focusScopeId="emiCalculator"
          setDataOnFieldChange={async (action, payload) => {
            if (action === "GET_DATA") {
              setEmiCalcAppAppState((prev) => ({
                ...prev,
                formData: payload,
              }));
            }
          }}
          onFormDataChange={(data, field) => {
            setEmiCalcAppAppState((prev) => ({
              ...prev,
              formData: {
                ...prev?.formData,
                INT_RATE: field?.value,
              },
            }));
          }}
          ref={formRef}
        >
          {({ isSubmitting, handleSubmit }) => (
            <>
              <GradientButton
                onClick={handleSubmit}
                disabled={isSubmitting}
                endIcon={isSubmitting ? <CircularProgress size={20} /> : null}
                color={"primary"}
                shortcut="alt"
                eventKey="c"
              >
                {t("Calculate")}
              </GradientButton>
              <GradientButton
                onClick={handleClear}
                disabled={isSubmitting}
                color={"primary"}
                shortcut="alt"
                eventKey="l"
              >
                {t("Clear")}
              </GradientButton>
            </>
          )}
        </FormWrapper>
        <AgGridTableWrapper
          agGridProps={agGridProps}
          gridConfig={disbursmentGridMetadata.GridMetaDataType}
          getGridApi={disbursGridApiRef}
          height="calc(100vh - 680px)"
          defaultView={"new"}
          isNewButtonVisible={true}
          handleCustomCellKeyDown={() => true}
          handleAddNewRow={handleDisbursAddRow}
          updatePinnedBottomRow={updatePinnedBottomRow}
        />
        <AgGridTableWrapper
          agGridProps={loanPymtagGridProps}
          gridConfig={loanPaymentScheduleGridMetadata.GridMetaDataType}
          getGridApi={loanPymtGridApiRef}
          gridContext={{ onRowDeleted: handleLoanScheduleRowDeleted }}
          height="calc(100vh - 680px)"
          defaultView={"new"}
          isNewButtonVisible={true}
          handleCustomCellKeyDown={() => true}
          updatePinnedBottomRow={loanPaymentGridPinnedBottomRow}
        />
      </div>
      {ReportMutation?.isLoading ? (
        <Dialog
          open={true}
          PaperProps={{
            style: {
              overflow: "auto",
              padding: "10px",
              width: "600px",
              height: "100px",
            },
          }}
          maxWidth="md"
        >
          <LoaderPaperComponent />
        </Dialog>
      ) : (
        Boolean(
          emiCalcApppState.fileBlob &&
            emiCalcApppState.fileBlob?.type?.includes("pdf")
        ) &&
        Boolean(emiCalcApppState.isOpenPrint) && (
          <Dialog
            open={true}
            PaperProps={{
              style: {
                width: "100%",
                overflow: "auto",
                padding: "10px",
                height: "100%",
              },
            }}
            maxWidth="xl"
          >
            <PDFViewer
              blob={emiCalcApppState.fileBlob}
              fileName={`${"EMI Calculator"}`}
              onClose={() =>
                setEmiCalcAppAppState((prev) => ({
                  ...prev,
                  isOpenPrint: false,
                }))
              }
            />
          </Dialog>
        )
      )}
    </>
  );
};

export const EmiCalc = () => {
  return (
    <ClearCacheProvider>
      <EmiCalcForm />
    </ClearCacheProvider>
  );
};
