import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AuthContext } from "pages_audit/auth";
import { useMutation, useQuery } from "react-query";
import { enqueueSnackbar } from "notistack";
import { t } from "i18next";
import { queryClient, usePopupContext } from "@acuteinfo/common-base";
import { Box, Paper, Typography } from "@mui/material";
import * as API from "./api";
import { DailyCollectionForm } from "./dailyCollectionForm";
import { DailyCollectionGrid } from "./dailyCollectionGrid";
import CommonMutationError from "utils/commonFunction";
import EnfinityLoader from "components/common/loader/EnfinityLoader";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import { AgentRetrievalDialog } from "./agentRetrievalDialog";
import { useCommonFunctions } from "../fix-deposit/function";

// Utility: Normalize account codes by padding with zeros
const normalizeAccountCode = (value: any, sample?: any): string => {
  const raw = String(value ?? "").trim();
  const sampleStr = String(sample ?? "").trim();
  if (sampleStr.length && raw.length < sampleStr.length) {
    return raw.padStart(sampleStr.length, "0");
  }
  return raw;
};

// Utility: Check if two account records match
const isAccountMatch = (
  nodeData: { ACCT_BRANCH_CD?: string; ACCT_TYPE?: string; ACCT_CD?: string },
  targetData: { BRANCH_CD?: string; ACCT_TYPE?: string; ACCT_CD?: string }
): boolean => {
  const branchMatch =
    normalizeAccountCode(nodeData?.ACCT_BRANCH_CD, nodeData?.ACCT_BRANCH_CD) ===
    normalizeAccountCode(targetData.BRANCH_CD, nodeData?.ACCT_BRANCH_CD);
  const typeMatch =
    normalizeAccountCode(nodeData?.ACCT_TYPE, nodeData?.ACCT_TYPE) ===
    normalizeAccountCode(targetData.ACCT_TYPE, nodeData?.ACCT_TYPE);
  const acctMatch =
    normalizeAccountCode(nodeData?.ACCT_CD, nodeData?.ACCT_CD) ===
    normalizeAccountCode(targetData.ACCT_CD, nodeData?.ACCT_CD);
  return branchMatch && typeMatch && acctMatch;
};

// Utility: Extract grid data from API or state
const extractGridData = (gridApiRef: any, fallbackData: any[]): any[] => {
  const latestGridData: any[] = [];
  if (gridApiRef.current) {
    gridApiRef.current.forEachNode((node: any) => {
      if (!node.data?.isPageBreakRow) {
        latestGridData?.push({ ...node?.data });
      }
    });
  } else {
    latestGridData?.push(
      ...fallbackData?.filter((row) => !row?.isPageBreakRow)
    );
  }
  return latestGridData;
};

// Utility: Find matching grid node
const findMatchingNode = (gridApiRef: any, accountDetails: any): any => {
  if (!gridApiRef.current) return null;
  let matchedNode: any = null;
  gridApiRef.current?.forEachNode((node: any) => {
    if (node.data?.isPageBreakRow) return;
    if (isAccountMatch(node.data, accountDetails)) {
      matchedNode = node;
    }
  });
  return matchedNode;
};

// Utility: Update grid row
const updateGridRow = (
  gridApiRef: any,
  srNo: any,
  updates: any,
  setGridData: (updater: (prev: any[]) => any[]) => void
) => {
  if (gridApiRef.current) {
    // First, stop any editing to commit current values
    gridApiRef.current.stopEditing();

    // Extract ALL current row data from grid and find target in one pass
    const allCurrentRows: any[] = [];
    let targetNode: any = null;
    let targetRowIndex = -1;

    gridApiRef.current?.forEachNode((node: any) => {
      if (!node.data?.isPageBreakRow) {
        const rowData = { ...node.data };

        // Check if this is the target row
        if (node.data?.SR_NO === srNo) {
          targetNode = node;
          targetRowIndex = allCurrentRows.length;
          // Apply updates to this row
          Object.assign(rowData, updates);
        }

        allCurrentRows.push(rowData);
      }
    });

    if (targetNode && targetRowIndex >= 0) {
      // Update the grid with the modified row
      const updatedRow = { ...targetNode?.data, ...updates };
      gridApiRef.current.applyTransaction?.({ update: [updatedRow] });
      gridApiRef.current.ensureIndexVisible?.(targetNode?.rowIndex);
      if (updates.AMOUNT_1 !== undefined) {
        gridApiRef.current.setFocusedCell?.(targetNode?.rowIndex, "AMOUNT_1");
      }

      // Update state with ALL current rows (preserving other edits)
      setGridData(() => allCurrentRows);
    }
  } else {
    // Fallback when grid API is not available
    setGridData((prev) =>
      prev.map((row) => (row.SR_NO === srNo ? { ...row, ...updates } : row))
    );
  }
};

const DailyCollectionEntry = () => {
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { showMessageBox } = useCommonFunctions();
  const currentPath = useLocation().pathname;
  const docCD = getdocCD(currentPath, authState?.menulistdata);
  const [openRetrieve, setOpenRetrieve] = useState<boolean>(true);
  const [formData, setFormData] = useState<any>({});
  const [gridData, setGridData] = useState<any[]>([]);
  const [selectedRowSrNo, setSelectedRowSrNo] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<any>(authState?.workingDate);
  const selectedRowSrNoRef = useRef<any>(null);
  const gridApiRef = useRef<any>(null);
  const formRef = useRef<any>(null);
  const [isAcctValidating, setIsAcctValidating] = useState<boolean>(false);
  const [hasPopulated, setHasPopulated] = useState<boolean>(false);

  const focusAmountField = useCallback((retryCount = 0) => {
    const fieldId = "dailyCollectionEntryForm/AMOUNT";
    const amountElement =
      document.getElementById(fieldId) ??
      document.querySelector(`[id='${fieldId}'] input`);

    if (amountElement instanceof HTMLElement) {
      amountElement.focus();
      return;
    }

    if (retryCount < 5) {
      setTimeout(() => {
        focusAmountField(retryCount + 1);
      }, 60);
    }
  }, []);

  const focusFirstGridAmountCell = useCallback((retryCount = 0) => {
    if (!gridApiRef.current) {
      if (retryCount < 5) {
        setTimeout(() => {
          focusFirstGridAmountCell(retryCount + 1);
        }, 60);
      }
      return;
    }

    const firstRowNode = gridApiRef.current.getDisplayedRowAtIndex?.(0);
    if (!firstRowNode || firstRowNode?.data?.isPageBreakRow) {
      if (retryCount < 5) {
        setTimeout(() => {
          focusFirstGridAmountCell(retryCount + 1);
        }, 60);
      }
      return;
    }

    gridApiRef.current.ensureIndexVisible?.(0);
    gridApiRef.current.setFocusedCell?.(0, "AMOUNT_1");
    firstRowNode.setSelected?.(true);

    const srNo = firstRowNode?.data?.SR_NO ?? null;
    setSelectedRowSrNo(srNo);
    selectedRowSrNoRef.current = srNo;
  }, []);

  //Api for get Params
  const {
    data: paramData,
    isLoading,
    error,
  } = useQuery<any, any>(
    [
      "getDailyCollectionParams",
      authState?.user?.branchCode,
      authState?.companyID,
    ],
    () =>
      API.getDailyCollectionParams({
        BRANCH_CD: authState?.user?.branchCode ?? "",
        COMP_CD: authState?.companyID ?? "",
      })
  );

  // Build save request payload
  const buildSavePayload = useCallback(
    (latestGridData: any[], currentFormData: any) => {
      // Calculate total from grid data at save time
      const totalAmount = latestGridData
        ?.filter((row) => Number(row?.AMOUNT_1) > 0)
        ?.reduce((sum, row) => sum + Number(row?.AMOUNT_1 ?? 0), 0);

      return {
        COMP_CD: currentFormData?.COMP_CD ?? "",
        TYPE_CD: "",
        SCREEN_REF: docCD ?? "",
        A_AGENT_DTL: {
          AGENT_CD: currentFormData?.AGENT_ID ?? "",
          AGENT_BRANCH_CD: currentFormData?.AGENT_BRANCH_CD ?? "",
          AGENT_ACCT_TYPE: currentFormData?.AGENT_ACCT_TYPE ?? "",
          AGENT_ACCT_CD: currentFormData?.AGENT_ACCT_CD ?? "",
          REMARKS: currentFormData?.REMARKS ?? "",
          LAST_ENTERED_BY: currentFormData?.LAST_ENTERED_BY ?? "",
          TRAN_CD: "",
          AMOUNT: totalAmount?.toFixed(2),
        },
        A_AGENTAC_DTL: latestGridData
          ?.filter((row) => Number(row?.AMOUNT_1) > 0)
          ?.map((row) => ({
            ACCT_BRANCH_CD: row?.ACCT_BRANCH_CD ?? "",
            ACCT_TYPE: row?.ACCT_TYPE ?? "",
            ACCT_CD: row?.ACCT_CD ?? "",
            AMOUNT: Number(row?.AMOUNT_1 ?? 0)?.toFixed(2),
            CONFIRMED: paramData?.[0]?.PARA_608 ?? "",
          })),
        A_DENO_DTL: [{ DENO_TRAN_CD: "", DENO_QTY: "", DENO_VAL: "" }],
      };
    },
    [docCD, paramData]
  );

  // Populate grid data
  const getGridDataMutation = useMutation(API.populateCollectionData, {
    onSuccess: (data) => {
      setGridData(data);
      setHasPopulated(true);
      if (Array.isArray(data) && data.length > 0) {
        setTimeout(() => {
          focusFirstGridAmountCell();
        }, 0);
      }
      enqueueSnackbar(t("DataPopulatedSuccessfully"), {
        variant: "success",
      });
    },
    onError: (error: any) => {},
  });

  // Reset to initial state
  const resetToInitial = useCallback(() => {
    setFormData({});
    setGridData([]);
    setSelectedRowSrNo(null);
    setSelectedDate(authState?.workingDate);
    selectedRowSrNoRef.current = null;
    setHasPopulated(false);
  }, [authState?.workingDate]);

  // Save daily collection entry
  const saveDailyCollectionMutation = useMutation(API.saveDailyCollectionEntry);

  // Reset mutations and open retrieval dialog
  const openRetrievalDialog = useCallback(() => {
    getGridDataMutation.reset();
    saveDailyCollectionMutation.reset();
    setOpenRetrieve(true);
  }, [getGridDataMutation, saveDailyCollectionMutation]);

  // Handle form submission - ALL save logic is here
  const onSubmitHandler = async (
    data: any,
    displayData: any,
    endSubmit: any
  ) => {
    try {
      endSubmit(true);

      // Validate PARA_608
      const para608 = paramData?.[0]?.PARA_608 ?? "";
      if (!para608) {
        MessageBox({
          messageTitle: "Stop",
          message: "PleaseEnterSysParameter608",
          icon: "ERROR",
        });
        return;
      }

      // Validate agent selection
      if (!formData?.AGENT_ID) {
        MessageBox({
          messageTitle: "ValidationFailed",
          message: "PleaseSelectAgentFirst",
          icon: "ERROR",
        });
        return;
      }

      // Extract and validate grid data
      const latestGridData = extractGridData(gridApiRef, gridData);
      const hasAmountData = latestGridData?.some(
        (row) => Number(row.AMOUNT_1) > 0
      );

      if (!hasAmountData) {
        const buttonName = await MessageBox({
          messageTitle: "ValidationFailed",
          message: "AtleastOneRowWithAmount",
          icon: "ERROR",
        });

        if (buttonName === "Ok") {
          getGridDataMutation?.mutate({
            COMP_CD: authState?.companyID ?? "",
            AGENT_CD: formData?.AGENT_ID ?? "",
          });
        }
        return;
      }

      // Calculate total amount from grid
      const totalAmount = latestGridData
        ?.filter((row) => Number(row?.AMOUNT_1) > 0)
        ?.reduce((sum, row) => sum + Number(row?.AMOUNT_1 ?? 0), 0);

      // Merge current form data with calculated AMOUNT
      const updatedFormData = {
        ...formData,
        ...data,
        AMOUNT: totalAmount?.toFixed(2),
      };

      // Update formData with all current values + calculated total
      setFormData(updatedFormData);

      const buttonName = await MessageBox({
        messageTitle: "Confirmation",
        message: "Proceed?",
        buttonNames: ["Yes", "No"],
        defFocusBtnName: "Yes",
        loadingBtnName: ["Yes"],
        icon: "CONFIRM",
      });

      if (buttonName !== "Yes") return;

      let requestPayload = buildSavePayload(latestGridData, updatedFormData);

      // Show payment type selection if PARA_608 = "Y"
      if (para608 === "Y") {
        const paymentChoice = await MessageBox({
          messageTitle: "PaymentTypeSelection",
          message: "PleaseSelectPaymentType",
          buttonNames: ["Cash", "Transfer", "Cancel"],
          icon: "CONFIRM",
          loadingBtnName: ["Cash", "Transfer"],
        });

        if (paymentChoice === "Cancel") return;

        const typeCD = paymentChoice === "Cash" ? "1" : "3";
        requestPayload = {
          ...requestPayload,
          TYPE_CD: typeCD,
        };
      }

      // Call save mutation
      saveDailyCollectionMutation?.mutate(requestPayload, {
        onSuccess: async (response: any) => {
          let hasSuccessStatus = false;

          if (response && Array.isArray(response)) {
            for (const msg of response) {
              const continueProcess = await showMessageBox(msg);
              if (!continueProcess) {
                CloseMessageBox?.();
                return;
              }

              if (msg?.O_STATUS === "0") {
                hasSuccessStatus = true;
              }
            }
          }

          if (hasSuccessStatus) {
            enqueueSnackbar(t("RecordSavedSuccessfully"), {
              variant: "success",
            });
            resetToInitial();
            CloseMessageBox?.();
          } else {
            CloseMessageBox?.();
          }
        },
        onError: (error: any) => {
          CloseMessageBox?.();
        },
      });
    } catch (error) {
      endSubmit(false);
    }
  };

  // Trigger form submission (form will call onSubmitHandler)
  const handleSaveDailyCollection = useCallback(async () => {
    formRef.current?.handleSubmit?.({ preventDefault: () => {} });
  }, []);

  // Handle change agent with unsaved changes check
  const handleChangeAgent = useCallback(async () => {
    const hasUnsavedChanges = formData?.AGENT_ID && gridData.length > 0;

    if (!hasUnsavedChanges) {
      resetToInitial();
      openRetrievalDialog();
      return;
    }

    const userChoice = await MessageBox({
      messageTitle: "Confirmation",
      message: "doYouWantToSaveChanges",
      buttonNames: ["Yes", "No", "Cancel"],
      icon: "CONFIRM",
    });

    if (userChoice === "Cancel") return;

    if (userChoice === "No") {
      resetToInitial();
      openRetrievalDialog();
      return;
    }

    formRef.current?.handleSubmit?.({ preventDefault: () => {} });
  }, [formData, gridData, MessageBox, resetToInitial, openRetrievalDialog]);

  const focusMatchedGridRow = useCallback(
    ({ BRANCH_CD, ACCT_TYPE, ACCT_CD }) => {
      const matchedNode = findMatchingNode(gridApiRef, {
        BRANCH_CD,
        ACCT_TYPE,
        ACCT_CD,
      });

      if (matchedNode) {
        const srNo = matchedNode.data?.SR_NO ?? null;
        setSelectedRowSrNo(srNo);
        selectedRowSrNoRef.current = srNo;
        gridApiRef.current.ensureIndexVisible?.(matchedNode?.rowIndex);
      } else {
        setSelectedRowSrNo(null);
        selectedRowSrNoRef.current = null;
      }
    },
    []
  );

  const handleInstAmtBlur = useCallback((payload: any) => {
    const value = payload?.value ?? payload;
    const { BRANCH_CD, ACCT_TYPE, ACCT_CD } = payload;

    if (BRANCH_CD && ACCT_TYPE && ACCT_CD && gridApiRef.current) {
      const matchedNode = findMatchingNode(gridApiRef, {
        BRANCH_CD,
        ACCT_TYPE,
        ACCT_CD,
      });

      if (matchedNode) {
        const srNo = matchedNode.data?.SR_NO;
        updateGridRow(gridApiRef, srNo, { AMOUNT_1: value }, setGridData);
        setSelectedRowSrNo(srNo);
        selectedRowSrNoRef.current = srNo;
      } else {
        enqueueSnackbar(t("NoMatchingAccountFoundInGrid"), {
          variant: "warning",
        });
      }
    } else {
      const srNo = selectedRowSrNoRef.current;
      if (srNo != null) {
        updateGridRow(gridApiRef, srNo, { AMOUNT_1: value }, setGridData);
        setSelectedRowSrNo(null);
        selectedRowSrNoRef.current = null;
      }
    }
  }, []);

  const handleRowClick = useCallback(
    (rowData: any) => {
      const newSrNo = rowData?.SR_NO;
      if (newSrNo !== selectedRowSrNo) {
        setSelectedRowSrNo(newSrNo);
        selectedRowSrNoRef.current = newSrNo;
      }
    },
    [selectedRowSrNo]
  );

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getDailyCollectionParams"]);
    };
  }, []);

  const mutationError = useMemo(
    () => (
      <CommonMutationError
        errors={[
          error,
          getGridDataMutation.error,
          saveDailyCollectionMutation.error,
        ]}
      />
    ),
    [error, getGridDataMutation.error, saveDailyCollectionMutation.error]
  );

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 1,
        position: "relative",
      }}
    >
      <EnfinityLoader
        loading={
          isLoading || isAcctValidating || saveDailyCollectionMutation.isLoading
        }
      />
      {mutationError}

      {/* Agent Selection Dialog */}
      {openRetrieve && paramData && (
        <AgentRetrievalDialog
          onClose={() => setOpenRetrieve(false)}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          onAgentSelect={(formData) => {
            setFormData(formData);
            setOpenRetrieve(false);
            setTimeout(() => {
              focusAmountField();
            }, 0);
          }}
          docCD={docCD}
          setIsAcctValidating={setIsAcctValidating}
          openRetrieval={() => setOpenRetrieve(true)}
        />
      )}
      {/* Form Section */}
      <Paper elevation={2} sx={{ borderRadius: 2 }}>
        <DailyCollectionForm
          formData={formData}
          onSubmitHandler={onSubmitHandler}
          getGridDataMutation={getGridDataMutation}
          onChangeAgent={handleChangeAgent}
          onAccountValidated={focusMatchedGridRow}
          onInstAmtBlur={handleInstAmtBlur}
          onSave={handleSaveDailyCollection}
          isSaving={saveDailyCollectionMutation.isLoading}
          gridDataLength={gridData.length}
          formRef={formRef}
          hasPopulated={hasPopulated}
        />
      </Paper>

      {/* Grid Section */}
      <Paper elevation={2} sx={{ borderRadius: 2 }}>
        <DailyCollectionGrid
          gridApiRef={gridApiRef}
          gridData={gridData}
          setGridData={setGridData}
          selectedRowSrNo={selectedRowSrNo}
          onRowClick={handleRowClick}
        />

        <Typography sx={{ fontWeight: "bold", pl: 1, margin: "0 0 8px 8px" }}>
          {paramData?.[0]?.PARA_608 === "Y"
            ? t("ClickSavetoPostAllRecords")
            : t("NoteSaveThenConfirm")}
        </Typography>
      </Paper>
    </Box>
  );
};

export default DailyCollectionEntry;
