import { useContext, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { standingInsructionGridMetaData } from "./metaData/gridMetaData";
import { AuthContext } from "pages_audit/auth";
import * as API from "./api";
import {
  usePopupContext,
  ServerGridWrapper,
  ActionTypes,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import { AddSubDataWrapper } from "./addSubdata";

const actions: ActionTypes[] = [
  {
    actionName: "view-details",
    actionLabel: "ViewDetails",
    multiple: undefined,
    rowDoubleClick: true,
  },
  {
    actionName: "close",
    actionLabel: "Close",
    multiple: undefined,
    rowDoubleClick: false,
    alwaysAvailable: true,
  },
];

const StandingInstructionGrid = ({ closeDialog, ALLOW_EDITDRBRANCH }) => {
  const authController = useContext(AuthContext);
  const { MessageBox } = usePopupContext();
  const [opens, setOpens] = useState(false);
  const [rowData, setRowData] = useState([]);
  const navigate = useNavigate();
  const myGridRef = useRef<any>(null);
  const setCurrentAction = useCallback(
    async (data) => {
      if (data?.name === "close") {
        closeDialog();
      } else {
        setOpens(true);
        setRowData(data?.rows);
      }
    },
    [navigate, MessageBox]
  );

  return (
    <>
      <div style={{ padding: "10px 10px 10px 10px" }}>
        <ServerGridWrapper
          dataGridKey="standingInsructionGridMetaData"
          metaData={standingInsructionGridMetaData}
          getAPIFn={API.getStandingInstructionData}
          getAPIReqPara={{
            companyID: authController?.authState?.companyID,
            branchCode: authController?.authState?.user?.branchCode,
          }}
          actions={actions}
          setAction={setCurrentAction}
          ref={myGridRef}
        />
      </div>
      {opens && (
        <AddSubDataWrapper
          open={opens}
          onClose={() => setOpens(false)}
          mainRefetch={myGridRef.current?.fetchData}
          row={rowData}
          flag="retrieve"
          ALLOW_EDITDRBRANCH={ALLOW_EDITDRBRANCH}
        />
      )}
    </>
  );
};

export const StandingInstructionGridWrapper = ({
  closeDialog,
  ALLOW_EDITDRBRANCH,
}) => {
  return (
    <Dialog
      open={true}
      PaperProps={{
        style: {
          width: "80%",
          maxWidth: "100%",
          overflow: "auto",
        },
      }}
      maxWidth="lg"
      onKeyUp={(event) => {
        if (event.key === "Escape") {
          closeDialog();
        }
      }}
    >
      <StandingInstructionGrid
        closeDialog={closeDialog}
        ALLOW_EDITDRBRANCH={ALLOW_EDITDRBRANCH}
      />
    </Dialog>
  );
};
