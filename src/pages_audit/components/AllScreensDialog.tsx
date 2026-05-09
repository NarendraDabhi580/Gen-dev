import { Dialog } from "@mui/material";
import AllScreensGridWrapper from "pages_audit/pages/allScreens";

export const AllScreensDialog = ({
  allScreensSection,
  setAllScreensSection,
}) => {
  const open = Boolean(allScreensSection?.trim());
  if (!open) return null;

  return (
    <Dialog
      open={open}
      maxWidth="xl"
      fullWidth
      onKeyUp={(e) => {
        if (e.key === "Escape") setAllScreensSection("");
      }}
    >
      <AllScreensGridWrapper
        selectedSection={allScreensSection.trim()}
        onClose={() => setAllScreensSection("")}
      />
    </Dialog>
  );
};
