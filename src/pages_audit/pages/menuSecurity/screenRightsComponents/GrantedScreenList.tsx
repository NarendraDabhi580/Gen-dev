import { Box, Paper } from "@mui/material";
import ScreenListSection from "./ScreenListSection";
import SectionHeader from "./SectionHeader";
import { t } from "i18next";

const GrantedScreenList = ({
  ScreensList,
  groupByModule,
  unionGranted,
  handleDropScreen,
  handleToggleLogin,
  grantedQuery,
  setGrantedQuery,
}) => {
  return (
    <Paper
      variant="outlined"
      sx={{
        flex: 1,
        p: 2,
        bgcolor: "var(--theme-color4)",
        display: "flex",
        flexDirection: "column",
        height: "calc(100vh - 130px)",
        overflowY: "auto",
        minWidth: { xs: "100%", sm: "33%" },
      }}
    >
      <SectionHeader
        title={t("CurrentScreenAccess")}
        color="var(--theme-color3)"
        placeholder={t("SearchScreens")}
        state={grantedQuery}
        setState={setGrantedQuery}
        count={unionGranted?.length > 0 ? unionGranted?.length : 0}
      />
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          position: "relative",
        }}
      >
        <ScreenListSection
          type="granted"
          groups={groupByModule(unionGranted || [])}
          onDropScreen={handleDropScreen}
          onToggleLogin={handleToggleLogin}
          loading={ScreensList.isLoading}
        />
      </Box>
    </Paper>
  );
};

export default GrantedScreenList;
