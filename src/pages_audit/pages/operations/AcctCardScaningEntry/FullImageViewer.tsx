import React from "react";
import { Dialog, Typography } from "@mui/material";
import CanvasImageViewer from "components/common/ImageSection/canvasImageViewer";
import { utilFunction } from "@acuteinfo/common-base";

interface FullImageViewerProps {
  open: boolean;
  imageUrl?: string;
  state?: any;
  onClose: () => void;
}

const FullImageViewer: React.FC<FullImageViewerProps> = ({
  open,
  imageUrl,
  state,
  onClose,
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        style: {
          width: "100%",
          overflow: "hidden",
        },
      }}
      maxWidth="lg"
    >
      <CanvasImageViewer
        imageUrl={
          state?.selectedImageUrl &&
          URL.createObjectURL(utilFunction.base64toBlob(state.selectedImageUrl))
        }
        headerContent={`
          A/c Number : ${state.accountDetails?.[1]?.COMP_CD ?? ""}${
          state.accountDetails?.[1]?.BRANCH_CD?.trim() ?? ""
        }${state.accountDetails?.[1]?.ACCT_TYPE?.trim() ?? ""}${
          state.accountDetails?.[1]?.ACCT_CD ?? ""
        }
          Name : ${state.accountDetails?.[1]?.ACCT_NM ?? ""}
          `}
        isOpen={open}
        onClose={onClose}
        printContent={
          <Typography
            variant="h6"
            sx={{
              textAlign: "center",
              margin: "20px 10px 10px 10px",
              "@media screen": {
                display: "none !important",
              },
              "@media print": {
                display: "block !important",
              },
            }}
          />
        }
      />
    </Dialog>
  );
};

export default FullImageViewer;
