import {
  Box,
  Checkbox,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { t } from "i18next";
import SectionHeader from "./SectionHeader";

const BranchList = ({
  branchQuery,
  setBranchQuery,
  filteredBranches,
  viewingBranch,
  ScreensList,
  setViewingBranch,
  setBranches,
  state,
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
      <Box
        component={Paper}
        elevation={0}
        square
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          gap: 2,
          bgcolor: "var(--theme-color4)",
        }}
      >
        <SectionHeader
          title={t("Branches")}
          color="var(--theme-color3)"
          placeholder={t("SearchBranches")}
          state={branchQuery}
          setState={setBranchQuery}
          count={filteredBranches?.length > 0 ? filteredBranches?.length : 0}
        />

        {filteredBranches?.length === 0 && !ScreensList?.loading ? (
          <Box
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              textAlign: "center",
              fontStyle: "italic",
              fontWeight: "bold",
              color: "rgba(133, 130, 130, 0.8)",
              minHeight: "500px",
            }}
          >
            {t("NoDataFound")}
          </Box>
        ) : (
          <List
            dense
            sx={{
              overflowY: "auto",
              bgcolor: "var(--theme-color4)",
              height: "-webkit-fill-available",
              position: "relative",
            }}
          >
            {filteredBranches?.length > 0 &&
              filteredBranches?.map((b: any) => {
                const isViewing = viewingBranch?.BRANCH_CD === b?.BRANCH_CD;

                return (
                  <ListItem
                    key={b?.BRANCH_CD}
                    sx={{
                      borderRadius: "6px",
                      m: 0.5,
                      py: 0,
                      px: 0.5,
                      bgcolor: isViewing ? "#ccd5f5" : "#e1e8ff",
                      color: "#1e3a8a",
                      width: "auto",
                      minWidth: 30,
                      cursor: "pointer",
                      transition: "background-color 0.3s ease",
                      "&:hover": {
                        bgcolor: isViewing ? "#ccd5f5" : "#e1e8ff", // ✅ hover effect
                      },
                    }}
                    onClick={() => {
                      setViewingBranch(b);
                    }}
                  >
                    <ListItemIcon>
                      <Checkbox
                        sx={{
                          color: "#525151",
                          "&.Mui-checked": {
                            color: "#1e3a8a",
                          },
                        }}
                        edge="start"
                        checked={b.checked}
                        onChange={(e) => {
                          setBranches(
                            filteredBranches.map((br: any) => ({
                              ...br,
                              checked:
                                br.id === b.id ? e.target.checked : br?.checked,
                              granted:
                                br?.id === b?.id && !e.target?.checked
                                  ? []
                                  : [...br?.granted],
                            }))
                          );
                        }}
                        tabIndex={-1}
                        inputProps={{
                          "aria-label": `Select branch ${b?.BRANCH_CD}`,
                        }}
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                          minWidth={0}
                        >
                          <Typography
                            variant="body2"
                            fontWeight={700}
                            sx={{ flexShrink: 0 }}
                          >
                            {b?.DISP_NM}
                          </Typography>
                        </Stack>
                      }
                    />
                  </ListItem>
                );
              })}
          </List>
        )}
      </Box>
    </Paper>
  );
};

export default BranchList;
