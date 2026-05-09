import { Box, Dialog } from "@mui/material";
import { AuditMetadata } from "../tabMetadata/AuditUpdateDetailMetdata";
import * as API from "../api";
import { Alert, GradientButton, LayoutReport } from "@acuteinfo/common-base";
import { t } from "i18next";

const UpdateAuditDetail = ({
  isopen,
  rowsData,
  onClose,
  openActionDialog,
  confirmMutation,
}) => {
  return (
    <Dialog
      open={isopen}
      className="acctUpdDetailGrid"
      id="draggable-dialog-title"
      aria-labelledby="draggable-dialog-title"
      PaperProps={{
        style: {
          width: "90%",
        },
      }}
      maxWidth="lg"
      onKeyDown={(event) => {
        if (event?.key === "Escape") {
          onClose();
        }
      }}
    >
      <div id="draggable-dialog-title" style={{ cursor: "move" }}>
        {confirmMutation.isError && (
          <Alert
            severity={confirmMutation.error?.severity ?? "error"}
            errorMsg={
              confirmMutation.error?.error_msg ?? "Something went wrong.."
            }
            errorDetail={confirmMutation.error?.error_detail}
            color="error"
          />
        )}
        <Box
          sx={{
            "&>.layout-report-parent tbody td": { whiteSpace: "pre-line" },
          }}
        >
          <LayoutReport
            key={"AcctMstConfirmAuditDetail"}
            title={`Confirmation Column Details for Request Code: ${rowsData?.REQUEST_ID} A/C Number: ${rowsData?.BRANCH_CD}${rowsData?.ACCT_TYPE}${rowsData?.ACCT_CD}`}
            metaData={AuditMetadata}
            reportID="/enfinityCommonServiceAPI/GETDYNAMICDATA/GETACCTUPDDTL"
            dataFetcher={API.getAcctUpdateDTL}
            columns={AuditMetadata.columns}
            groups={AuditMetadata.groups}
            autoFetch
            otherAPIRequestPara={{
              COMP_CD: rowsData?.COMP_CD ?? "",
              BRANCH_CD: rowsData?.BRANCH_CD ?? "",
              ACCT_TYPE: rowsData?.ACCT_TYPE ?? "",
              ACCT_CD: rowsData?.ACCT_CD ?? "",
              REQ_CD: rowsData?.REQUEST_ID ?? "",
            }}
            onClose={onClose}
            allowRefetch
            headerToolbarStyle={{
              cursor: "move",
            }}
          />
        </Box>
      </div>
      <Box
        sx={{
          display: "flex",
          gap: 1,
          justifyContent: "end",
          padding: "0 1rem 1rem 1rem",
          position: "sticky",
          bottom: 0,
        }}
      >
        <GradientButton
          onClick={() => openActionDialog("Y")}
          color="primary"
          shortcut="alt"
          eventKey="c"
        >
          {t("Confirm")}
        </GradientButton>
        <GradientButton
          onClick={() => openActionDialog("R")}
          color="primary"
          shortcut="alt"
          eventKey="r"
        >
          {t("Reject")}
        </GradientButton>
      </Box>
    </Dialog>
  );
};
export default UpdateAuditDetail;
