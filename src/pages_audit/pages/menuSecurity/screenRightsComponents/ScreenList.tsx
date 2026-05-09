import { Stack } from "@mui/system";
import AllScreenList from "./AllScreenList";
import BranchList from "./BranchList";
import GrantedScreenList from "./GrantedScreenList";
import { Box } from "@mui/material";

const ScreenList = ({
  ScreensList,
  groupByModule,
  unionPending,
  handleDropScreen,
  handleToggleLogin,
  unionGranted,
  state,
  callScreenList,
  branchQuery,
  filteredBranches,
  viewingBranch,
  setViewingBranch,
  setBranches,
  setBranchQuery,
  setAllScreenQuery,
  setGrantedQuery,
  allScreenQuery,
  grantedQuery,
}) => {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: 1,
        width: "100%",
        height: "100%",
      }}
    >
      <AllScreenList
        state={state}
        callScreenList={callScreenList}
        ScreensList={ScreensList}
        groupByModule={groupByModule}
        unionPending={unionPending}
        handleDropScreen={handleDropScreen}
        handleToggleLogin={handleToggleLogin}
        allScreenQuery={allScreenQuery}
        setAllScreenQuery={setAllScreenQuery}
      />
      <BranchList
        branchQuery={branchQuery}
        setBranchQuery={setBranchQuery}
        filteredBranches={filteredBranches}
        viewingBranch={viewingBranch}
        ScreensList={ScreensList}
        setViewingBranch={setViewingBranch}
        setBranches={setBranches}
        state={state}
      />
      <GrantedScreenList
        ScreensList={ScreensList}
        groupByModule={groupByModule}
        unionGranted={unionGranted}
        handleDropScreen={handleDropScreen}
        handleToggleLogin={handleToggleLogin}
        grantedQuery={grantedQuery}
        setGrantedQuery={setGrantedQuery}
      />
    </Box>
  );
};

export default ScreenList;
