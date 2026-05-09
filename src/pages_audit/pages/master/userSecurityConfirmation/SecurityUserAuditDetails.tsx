import { LayoutReport } from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import { AuthContext } from "pages_audit/auth";
import { useContext } from "react";
import * as API from ".././usersecurity/api";
import { SecurityUserAuditMetadata } from "./metaDataGrid";
const SecurityUserAuditDetails = ({ open, onClose, rowsData }) => {
  const { authState } = useContext(AuthContext);
  return (
    <Dialog
      open={open}
      className="SecUserUpdDetailGrid"
      PaperProps={{
        style: {
          width: "90%",
        },
      }}
      maxWidth="lg"
      onKeyUp={(event) => {
        if (event.key === "Escape") {
          localStorage.removeItem("commonClass");
          onClose();
        }
      }}
    >
      <LayoutReport
        key={"SecurityUserConfirmAuditDetail"}
        title={`Confirmation Column Detail User Name: ${rowsData?.USER_NAME}`}
        metaData={SecurityUserAuditMetadata}
        reportID="/enfinityCommonServiceAPI/GETDYNAMICDATA/GETSECUSERAUDITDETAIL"
        dataFetcher={API.updateDetailsUserData}
        columns={SecurityUserAuditMetadata.columns}
        groups={SecurityUserAuditMetadata.groups}
        autoFetch
        otherAPIRequestPara={{
          COMP_CD: authState?.companyID ?? "",
          USERNAME: rowsData?.USER_NAME ?? "",
        }}
        onClose={onClose}
        allowRefetch
        headerToolbarStyle={{
          cursor: "move",
        }}
      />
    </Dialog>
  );
};
export default SecurityUserAuditDetails;
