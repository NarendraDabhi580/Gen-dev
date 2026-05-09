import { Alert, GridWrapper } from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import React from "react";
import { DualConfHistoryGridMetaData } from "./ConfirmationMetadata";

const ConfHistoryDialogGrid = ({
  onClose,
  confHistory,
  zoneTranType,
  actions,
  setCurrentAction,
}) => {
  return (
    <>
      <Dialog
        fullWidth
        maxWidth="md"
        open={true} // Assuming this is controlled by a state
        onKeyUp={(event) => {
          if (event.key === "Escape") {
            onClose();
          }
        }}
        key="chequeSignDialog"
        PaperProps={{
          style: {
            width: "100%",
          },
        }}
      >
        {confHistory.isError && (
          <Alert
            severity="error"
            errorMsg={
              confHistory.error?.error_msg ?? "Something went to wrong.."
            }
            errorDetail={confHistory.error?.error_detail}
            color="error"
          />
        )}
        <GridWrapper
          key={"CtsOutwardClearingConfirmGrid" + zoneTranType}
          finalMetaData={DualConfHistoryGridMetaData}
          data={confHistory?.data ?? []}
          setData={() => null}
          loading={confHistory.isLoading || confHistory.isFetching}
          actions={actions}
          setAction={setCurrentAction}
        />
      </Dialog>
    </>
  );
};

export default ConfHistoryDialogGrid;
