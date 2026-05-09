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
import * as API from "./api";
import { AgentRetrievalDialog } from "../dailyCollectionEntry/agentRetrievalDialog";
import CommonMutationError from "utils/commonFunction";
import EnfinityLoader from "components/common/loader/EnfinityLoader";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import { ConfirmationDialog } from "./confirmationDialog";
import DailyCollectionConfiGrid from "./dailyCollectionConfiGrid";
import {
  getDailyCollectionParams,
  saveDailyCollectionEntry,
} from "../dailyCollectionEntry/api";
import { queryClient, usePopupContext } from "@acuteinfo/common-base";
import { format } from "date-fns";
import { useCommonFunctions } from "../fix-deposit/function";
import TellerDenoTableCalc from "../denomination/tellerTransaction/singleTypeTable/tellerDenoTableCalc";
import DualTableCalc from "../denomination/tellerTransaction/dualTypeTable/dualTableCalc";
import * as DenoAPI from "../denomination/api";

const DailyCollectionConfirmation = () => {
  const { authState } = useContext(AuthContext);
  const currentPath = useLocation().pathname;
  const docCD = getdocCD(currentPath, authState?.menulistdata);
  const [openRetrieve, setOpenRetrieve] = useState<boolean>(true);
  const [selectedDate, setSelectedDate] = useState<any>(authState?.workingDate);
  const [selectedAgent, setSelectedAgent] = useState<any>(null);
  const selectedAgentDataRef = useRef<any>(null);
  const [agentCollectionData, setAgentCollectionData] = useState<any[]>([]);
  const [selectedRowData, setSelectedRowData] = useState<any>(null);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [isAcctValidating, setIsAcctValidating] = useState<boolean>(false);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { showMessageBox } = useCommonFunctions();
  const [showSingleDenoTable, setShowSingleDenoTable] = useState(false);
  const [showDualDenoTable, setShowDualDenoTable] = useState(false);
  const [denoData, setDenoData] = useState<any[]>([]);
  const confirmDataRef = useRef<any>(null);

  // Helper function to build confirmation request payload
  const buildConfirmationPayload = useCallback(
    (
      formData: any,
      gridData: any[],
      typeCode: string = "",
      denoDetails?: any[]
    ) => {
      return {
        COMP_CD: authState?.companyID ?? "",
        TYPE_CD: typeCode,
        SCREEN_REF: docCD ?? "",
        A_AGENT_DTL: {
          AGENT_CD: formData?.AGENT_CD ?? "",
          AGENT_BRANCH_CD: formData?.AGENT_BRANCH_CD ?? "",
          AGENT_ACCT_TYPE: formData?.AGENT_ACCT_TYPE ?? "",
          AGENT_ACCT_CD: formData?.AGENT_ACCT_CD ?? "",
          REMARKS: formData?.REMARKS ?? "",
          LAST_ENTERED_BY: formData?.LAST_ENTERED_BY ?? "",
          TRAN_CD: formData?.TRAN_CD ?? "",
          AMOUNT: formData?.AMOUNT ?? "",
        },
        A_AGENTAC_DTL: gridData
          ?.filter((row) => Number(row?.AMOUNT_1 ?? row?.AMOUNT) > 0)
          ?.map((row) => ({
            ACCT_BRANCH_CD: row?.ACCT_BRANCH_CD ?? "",
            ACCT_TYPE: row?.ACCT_TYPE ?? "",
            ACCT_CD: row?.ACCT_CD ?? "",
            AMOUNT: row?.AMOUNT ?? "",
            CONFIRMED: row?.CONFIRMED ?? "",
          })),
        A_DENO_DTL: denoDetails
          ? denoDetails?.filter(
              (deno: any) =>
                Number(deno?.DENO_QTY || 0) !== 0 &&
                Number(deno?.AMOUNT || 0) !== 0
            )
          : [{ DENO_TRAN_CD: "", DENO_QTY: "", DENO_VAL: "" }],
      };
    },
    [authState?.companyID, docCD]
  );

  //Api for get Params
  const { data, isLoading, error } = useQuery<any, any>(
    [
      "getDailyCollectionParams",
      authState?.user?.branchCode,
      authState?.companyID,
    ],
    () =>
      getDailyCollectionParams({
        BRANCH_CD: authState?.user?.branchCode ?? "",
        COMP_CD: authState?.companyID ?? "",
      })
  );

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getDailyCollectionParams"]);
    };
  }, []);

  // Mutation to get agent collection data
  const getAgentCollectionMutation = useMutation(API.getAgentCollectionData, {
    onSuccess: (data) => {
      const mappedData = data?.map((row: any) => ({
        ...row,
        AGENT_NM: selectedAgentDataRef.current?.AGENT_CD ?? "",
        CONFIRM_STATUS: row?.CONFIRMED === "Y" ? "Confirmed" : "Pending",
      }));
      setAgentCollectionData(mappedData);
    },

    onError: (error: any) => {
      CloseMessageBox();
    },
  });

  // Mutation to confirm daily collection entry
  const confirmCollectionMutation = useMutation(saveDailyCollectionEntry, {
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
        enqueueSnackbar(t("EntryConfirmedMsg"), {
          variant: "success",
        });

        // Close dialog if open
        setOpenDialog(false);
        setSelectedRowData(null);
        // Close denomination tables if open
        setShowSingleDenoTable(false);
        setShowDualDenoTable(false);
        // Clear denomination data and confirmDataRef
        setDenoData([]);
        confirmDataRef.current = null;

        // Refresh grid data with updated records
        if (selectedAgent?.AGENT_ID) {
          getAgentCollectionMutation.mutate({
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: authState?.user?.branchCode ?? "",
            WORKING_DATE: authState?.workingDate ?? "",
            AGENT_CD: selectedAgent?.AGENT_ID ?? "",
            FROM_DT: selectedDate ?? "",
          });
        }
      }
      CloseMessageBox?.();
    },
    onError: (error: any) => {
      CloseMessageBox?.();
    },
  });

  // Mutation to reject collection entry from grid
  const rejectCollectionMutation = useMutation(API.rejectDailyCollectionEntry, {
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

      setOpenDialog(false);
      setSelectedRowData(null);
      if (hasSuccessStatus) {
        enqueueSnackbar(t("RecordRemovedMsg"), {
          variant: "success",
        });

        // Refresh grid data with updated records
        if (selectedAgent?.AGENT_ID) {
          getAgentCollectionMutation.mutate({
            COMP_CD: authState?.companyID ?? "",
            BRANCH_CD: authState?.user?.branchCode ?? "",
            WORKING_DATE: authState?.workingDate ?? "",
            AGENT_CD: selectedAgent?.AGENT_ID ?? "",
            FROM_DT: selectedDate ?? "",
          });
        }
      }
      CloseMessageBox?.();
    },
    onError: (error: any) => {
      CloseMessageBox?.();
    },
  });

  // Mutation to get denomination data
  const getDenoMutation = useMutation(DenoAPI.CashReceiptEntrysData, {
    onSuccess: (response: any) => {
      setDenoData(response);
      CloseMessageBox();

      if (data?.[0]?.DENO_WINDOW === "Y") {
        setShowDualDenoTable(true);
      } else {
        setShowSingleDenoTable(true);
      }
    },
    onError: (error: any) => {
      CloseMessageBox();
    },
  });

  // Handle agent selection from retrieval dialog
  const handleAgentSelect = useCallback(
    (agentFormData: any) => {
      setSelectedAgent(agentFormData);
      selectedAgentDataRef.current = agentFormData;
      setOpenRetrieve(false);

      // Update selectedDate from the agentFormData
      const dateFromAgent = agentFormData?.TRAN_DT
        ? format(new Date(agentFormData?.TRAN_DT), "dd/MMM/yyyy")
        : "";
      if (dateFromAgent) {
        setSelectedDate(dateFromAgent);
      }

      const payload = {
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: authState?.user?.branchCode ?? "",
        WORKING_DATE: authState?.workingDate ?? "",
        AGENT_CD: agentFormData?.AGENT_ID ?? "",
        FROM_DT: dateFromAgent ?? "",
      };

      // Call API to get agent collection data
      getAgentCollectionMutation.mutate(payload);
    },
    [
      authState?.companyID,
      authState?.user?.branchCode,
      getAgentCollectionMutation,
      authState?.workingDate,
    ]
  );

  // Handle confirm action
  const handleConfirm = useCallback(
    async (formData: any, gridData: any[]) => {
      const userChoice = await MessageBox({
        messageTitle: "Confirmation",
        message: "SureToPostTransaction",
        buttonNames: ["Yes", "No"],
        icon: "CONFIRM",
      });

      if (userChoice !== "Yes") return;

      // Calculate total amount from grid data
      const totalAmount = gridData
        ?.filter((row) => Number(row?.AMOUNT_1 || row?.AMOUNT) > 0)
        ?.reduce(
          (sum, row) => sum + Number(row?.AMOUNT_1 || row?.AMOUNT || 0),
          0
        );

      const updatedFormData = {
        ...formData,
        AMOUNT: totalAmount?.toString(),
      };

      // Store data for later use
      confirmDataRef.current = {
        formData: updatedFormData,
        gridData,
        totalAmount,
      };

      // Check if PARA_608 is "N" to show payment type selection
      if (data?.[0]?.PARA_608 === "N") {
        const paymentChoice = await MessageBox({
          messageTitle: "PaymentType",
          message: "SelectPaymentType",
          buttonNames: ["Cash", "Transfer", "Cancel"],
          icon: "CONFIRM",
        });
        if (paymentChoice === "Transfer") {
          // Transfer selected - call API with TYPE_CD: "3"
          const requestPayload = buildConfirmationPayload(
            updatedFormData,
            gridData,
            "3"
          );
          confirmCollectionMutation.mutate(requestPayload);
        } else if (paymentChoice === "Cash") {
          // Cash selected - check ALLOW_CASHDENO
          if (data?.[0]?.ALLOW_CASHDENO === "Y") {
            // Fetch denomination data to open denomination table
            getDenoMutation?.mutate({
              BRANCH_CD: authState?.user?.branchCode ?? "",
              COMP_CD: authState?.companyID ?? "",
              TRAN_DT: authState?.workingDate ?? "",
              USER_NAME: authState?.user?.id ?? "",
            });
          } else {
            // ALLOW_CASHDENO is "N" - directly save with TYPE_CD: "1"
            const requestPayload = buildConfirmationPayload(
              updatedFormData,
              gridData,
              "1"
            );
            confirmCollectionMutation.mutate(requestPayload);
          }
        }
      } else {
        // PARA_608 is not "N" - proceed with normal confirmation
        const requestPayload = buildConfirmationPayload(
          updatedFormData,
          gridData
        );
        confirmCollectionMutation.mutate(requestPayload);
      }
    },
    [
      authState?.companyID,
      authState?.user?.id,
      authState?.user?.branchCode,
      authState?.workingDate,
      data,
      MessageBox,
      confirmCollectionMutation,
      getDenoMutation,
      buildConfirmationPayload,
    ]
  );

  // Handle row double-click to open confirmation dialog
  const handleRowDoubleClick = useCallback((rowData: any) => {
    if (!rowData) return;
    setSelectedRowData(rowData);
    setOpenDialog(true);
  }, []);

  // Handle confirmation from grid directly (without opening dialog)
  const handleConfirmFromGrid = useCallback(
    async (rowData: any) => {
      if (!rowData) return;

      // Fetch grid data for this transaction
      try {
        const gridDetailsData = await API.getCollectionDetailData({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: rowData?.BRANCH_CD ?? "",
          TRAN_CD: rowData?.TRAN_CD ?? "",
        });

        const mappedGridData = gridDetailsData?.map((row: any) => ({
          ...row,
          AMOUNT_1: row?.AMOUNT ?? "",
        }));

        // Call handleConfirm with the row data and grid data
        await handleConfirm(rowData, mappedGridData);
      } catch (error) {
        console.error("Error fetching collection details:", error);
      }
    },
    [authState?.companyID, handleConfirm]
  );

  // Handle dialog close
  const handleDialogClose = useCallback(() => {
    setOpenDialog(false);
    setSelectedRowData(null);
  }, []);

  // Handle retrieve button click - reset all data
  const handleOpenRetrieve = useCallback(() => {
    // Reset all state
    setAgentCollectionData([]);
    setSelectedAgent(null);
    selectedAgentDataRef.current = null;
    setSelectedRowData(null);
    setOpenDialog(false);

    // Reset mutations to clear errors
    getAgentCollectionMutation.reset();
    rejectCollectionMutation.reset();

    // Open retrieve dialog
    setOpenRetrieve(true);
  }, [getAgentCollectionMutation, rejectCollectionMutation]);

  // Handle reject from grid button
  const handleReject = useCallback(
    async (rowData: any) => {
      if (!rowData) return;

      const userChoice = await MessageBox({
        messageTitle: "DeleteConfirmation",
        message: "RejectDeleteTransactions",
        buttonNames: ["Yes", "No"],
        icon: "CONFIRM",
      });

      if (userChoice !== "Yes") return;

      const requestPayload = {
        COMP_CD: rowData?.COMP_CD ?? "",
        BRANCH_CD: rowData?.BRANCH_CD ?? "",
        TRAN_CD: rowData?.TRAN_CD ?? "",
        SR_CD: "",
        CONFIRM: "N",
        SCREEN_REF: docCD ?? "",
      };

      rejectCollectionMutation?.mutate(requestPayload);
    },
    [docCD, MessageBox, rejectCollectionMutation]
  );

  // Handle closing denomination table
  const onCloseTable = useCallback(
    (newVal: boolean, flag?: string) => {
      if (data?.[0]?.DENO_WINDOW === "Y") {
        setShowDualDenoTable(newVal);
      } else {
        setShowSingleDenoTable(newVal);
      }
    },
    [data]
  );

  const setOpenDenoTable = useCallback((value: boolean) => {
    setShowSingleDenoTable(value);
  }, []);

  const setOpenDualTable = useCallback((value: boolean) => {
    setShowDualDenoTable(value);
  }, []);

  // Handle denomination data saved
  const handleDenoSaved = useCallback(
    (denominationData: any) => {
      if (!confirmDataRef.current) return;

      const { formData, gridData } = confirmDataRef.current;

      // Build payload with denomination details
      const requestPayload = buildConfirmationPayload(
        formData,
        gridData,
        "1", // Cash
        denominationData?.DENO_DTL
      );

      confirmCollectionMutation.mutate(requestPayload);

      // Close denomination table
      onCloseTable(false);
    },
    [buildConfirmationPayload, confirmCollectionMutation, onCloseTable]
  );

  const mutationError = useMemo(
    () => (
      <CommonMutationError
        errors={[
          error,
          getAgentCollectionMutation.error,
          rejectCollectionMutation.error,
          confirmCollectionMutation.error,
          getDenoMutation.error,
        ]}
      />
    ),
    [
      error,
      getAgentCollectionMutation.error,
      rejectCollectionMutation.error,
      confirmCollectionMutation.error,
      getDenoMutation.error,
    ]
  );

  return (
    <>
      {/* Agent Collection Data Grid */}
      <div style={{ padding: "5px 10px", position: "relative" }}>
        <EnfinityLoader
          loading={
            isLoading ||
            isAcctValidating ||
            rejectCollectionMutation.isLoading ||
            confirmCollectionMutation.isLoading ||
            getDenoMutation.isLoading ||
            getAgentCollectionMutation.isLoading
          }
        />
        {mutationError}
        <DailyCollectionConfiGrid
          gridData={agentCollectionData}
          setGridData={setAgentCollectionData}
          selectedAgent={selectedAgent}
          onRowDoubleClick={handleRowDoubleClick}
          onOpenRetrieve={handleOpenRetrieve}
          onReject={handleReject}
          onConfirm={handleConfirmFromGrid}
          loading={getAgentCollectionMutation.isLoading}
          refetchData={() => {
            if (selectedAgent?.AGENT_ID) {
              getAgentCollectionMutation.mutate({
                COMP_CD: authState?.companyID ?? "",
                BRANCH_CD: authState?.user?.branchCode ?? "",
                WORKING_DATE: authState?.workingDate ?? "",
                AGENT_CD: selectedAgent?.AGENT_ID ?? "",
                FROM_DT: selectedDate ?? "",
              });
            }
          }}
        />
      </div>

      {openRetrieve && !error && !isLoading && (
        <AgentRetrievalDialog
          onClose={() => setOpenRetrieve(false)}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          onAgentSelect={handleAgentSelect}
          docCD={docCD}
          setIsAcctValidating={setIsAcctValidating}
          skipAccountValidation={true}
        />
      )}

      {/* Confirmation Dialog - View Only */}
      {selectedRowData && (
        <ConfirmationDialog
          open={openDialog}
          onClose={handleDialogClose}
          agentData={selectedAgent}
          rowData={selectedRowData}
          onConfirm={handleConfirm}
          onReject={handleReject}
          rejectLoading={rejectCollectionMutation?.isLoading}
          isConfirming={confirmCollectionMutation?.isLoading}
        />
      )}

      {/* Denomination Table - Single Type */}
      {showSingleDenoTable && (
        <div className="denoTable">
          <TellerDenoTableCalc
            displayTable={showSingleDenoTable}
            setOpenDenoTable={setOpenDenoTable}
            formData={[
              {
                ...confirmDataRef.current?.formData,
                BRANCH_CD: authState?.user?.branchCode ?? "",
                COMP_CD: authState?.companyID ?? "",
                TYPE_CD: "1",
                AMOUNT: confirmDataRef.current?.totalAmount?.toString() ?? "0",
              },
            ]}
            data={denoData ?? []}
            onCloseTable={onCloseTable}
            initRemainExcess={confirmDataRef.current?.totalAmount ?? "0"}
            gridLable={t("ReceptSingleDenoLabel", {
              amount: confirmDataRef.current?.totalAmount ?? "0",
            })}
            screenFlag={"SINGLEREC"}
            typeCode={"1"}
            resetForm={() => {
              onCloseTable(false);
              confirmDataRef.current = null;
            }}
            denoValidPara={data?.[0]?.DENO_VALIDATION ?? ""}
            getDenoData={handleDenoSaved}
          />
        </div>
      )}

      {/* Denomination Table - Dual Type */}
      {showDualDenoTable && (
        <div className="denoTable">
          <DualTableCalc
            displayTableDual={showDualDenoTable}
            setOpenDenoTable={setOpenDualTable}
            formData={[
              {
                ...confirmDataRef.current?.formData,
                BRANCH_CD: authState?.user?.branchCode ?? "",
                COMP_CD: authState?.companyID ?? "",
                TYPE_CD: "1",
                AMOUNT: confirmDataRef.current?.totalAmount?.toString() ?? "0",
              },
            ]}
            data={denoData ?? []}
            onCloseTable={onCloseTable}
            initRemainExcess={confirmDataRef.current?.totalAmount ?? "0"}
            gridLable={t("ReceptSingleDenoLabel", {
              amount: confirmDataRef.current?.totalAmount ?? "0",
            })}
            screenFlag={"SINGLEREC"}
            typeCode={"1"}
            resetForm={() => {
              onCloseTable(false);
              confirmDataRef.current = null;
            }}
            denoValidPara={data?.[0]?.DENO_VALIDATION ?? ""}
            getDenoData={handleDenoSaved}
          />
        </div>
      )}
    </>
  );
};

export default DailyCollectionConfirmation;
