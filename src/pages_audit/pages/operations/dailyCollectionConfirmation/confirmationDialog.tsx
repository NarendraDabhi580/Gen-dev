import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Dialog, Box, Paper } from "@mui/material";
import { useMutation } from "react-query";
import { usePopupContext } from "@acuteinfo/common-base";
import { AuthContext } from "pages_audit/auth";
import * as API from "./api";
import { DailyCollectionForm } from "../dailyCollectionEntry/dailyCollectionForm";
import { DailyCollectionGrid } from "../dailyCollectionEntry/dailyCollectionGrid";
import EnfinityLoader from "components/common/loader/EnfinityLoader";
import CommonMutationError from "utils/commonFunction";

interface ConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  agentData: any;
  rowData: any;
  onConfirm: (formData: any, gridData: any[]) => void;
  onReject: (rowData: any) => void;
  rejectLoading?: boolean;
  isConfirming?: boolean;
}

export const ConfirmationDialog = ({
  open,
  onClose,
  agentData,
  rowData,
  onConfirm,
  onReject,
  rejectLoading,
  isConfirming,
}: ConfirmationDialogProps) => {
  const { authState } = useContext(AuthContext);
  const { CloseMessageBox } = usePopupContext();
  const [formData, setFormData] = useState<any>({});
  const [gridData, setGridData] = useState<any[]>([]);
  const gridApiRef = useRef<any>(null);
  const formRef = useRef<any>(null);

  // Mutation to get collection details grid data
  const getCollectionDetailMutation = useMutation(API.getCollectionDetailData, {
    onSuccess: (data) => {
      const mappedData = data?.map((row: any) => ({
        ...row,
        AMOUNT_1: row?.AMOUNT ?? "",
      }));
      setGridData(mappedData);
    },
    onError: (error: any) => {
      CloseMessageBox();
    },
  });

  // Fetch collection details grid data when dialog opens
  useEffect(() => {
    if (open && rowData) {
      setFormData(rowData);
      setGridData([]);
      getCollectionDetailMutation?.mutate({
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: rowData?.BRANCH_CD ?? "",
        TRAN_CD: rowData?.TRAN_CD ?? "",
      });
    }
  }, [open, rowData, authState?.companyID]);

  const handleClose = () => {
    setFormData({});
    setGridData([]);
    onClose();
  };

  const handleConfirm = () => {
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
    setFormData(updatedFormData);
    onConfirm(updatedFormData, gridData);
  };

  const mutationError = useMemo(
    () => <CommonMutationError errors={[getCollectionDetailMutation.error]} />,
    [getCollectionDetailMutation.error]
  );

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          maxHeight: "80vh",
        },
      }}
    >
      <EnfinityLoader
        loading={isConfirming || getCollectionDetailMutation.isLoading}
      />
      {mutationError}

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {/* Form Section - View Only */}
        <Paper elevation={2} sx={{ borderRadius: 2 }}>
          <DailyCollectionForm
            formData={{ ...formData, AGENT_CD: agentData?.AGENT_CD ?? "" }}
            getGridDataMutation={{ isLoading: false, mutate: () => {} }}
            isSaving={false}
            gridDataLength={gridData.length}
            formRef={formRef}
            isConfirmationMode={true}
            onConfirm={handleConfirm}
            onReject={() => onReject(rowData)}
            onCloseDialog={handleClose}
            isConfirming={isConfirming}
            confirmGridRowData={rowData}
            rejectLoading={rejectLoading}
          />
        </Paper>

        {/* Grid Section - View Only */}
        <Paper elevation={2} sx={{ borderRadius: 2, padding: "0 8px 8px 8px" }}>
          <DailyCollectionGrid
            gridApiRef={gridApiRef}
            gridData={gridData}
            setGridData={setGridData}
            selectedRowSrNo={null}
            onRowClick={() => {}}
            isConfirmationMode={true}
            showDeleteColumn={true}
            onDeleteRow={(rowData) => {
              setGridData((prev) =>
                prev?.filter((row) => row.SR_NO !== rowData?.SR_NO)
              );
            }}
          />
        </Paper>
      </Box>
    </Dialog>
  );
};
