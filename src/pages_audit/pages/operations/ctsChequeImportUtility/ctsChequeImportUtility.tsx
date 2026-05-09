import ImageIcon from "@mui/icons-material/Image";
import { Box, Paper, Typography } from "@mui/material";
import EnfinityLoader from "components/common/loader/EnfinityLoader";
import { FixedSizeList as List } from "react-window";
import CtsChequeImportUtilityForm from "./Form/ctsChequeImportUtilityForm";
import useCtsChequeImportUtility from "./useCtsChequeImportUtility";

const CtsChequeImportUtility = () => {
  const {
    mutation,
    fileInputRef,
    handleFolderUpload,
    folderPath,
    formRef,
    handleClickStartImportProcessButton,
    selectedRow,
    gridMutation,
    gridData,
    listRef,
    Row,
    imageStats,
    matchedFile,
  } = useCtsChequeImportUtility();

  return (
    <Box sx={{ p: 1, margin: "0 auto" }}>
      {/* FORM SECTION */}
      <Paper
        elevation={0}
        sx={{
          p: 0,
          border: "1px solid #e0e0e0",
          borderRadius: 2,
          mb: 1,
          boxShadow: "0px 6px 16px rgba(0, 0, 0, 0.05)",
        }}
      >
        <CtsChequeImportUtilityForm
          mutation={mutation}
          fileInputRef={fileInputRef}
          handleFolderUpload={handleFolderUpload}
          folderPath={folderPath}
          formRef={formRef}
          handleClickStartImportProcessButton={
            handleClickStartImportProcessButton
          }
        />
      </Paper>

      {/* TABLE LIST SECTION */}
      <Paper
        elevation={0}
        sx={{
          border: "1px solid #e0e0e0",
          borderRadius: "8px",
          overflow: "hidden",
          backgroundColor: "#fff",
          boxShadow: "0px 6px 16px rgba(0, 0, 0, 0.05)",
        }}
      >
        <Box
          sx={{
            maxHeight: selectedRow ? 200 : "calc(100vh - 350px)",
            overflowY: "auto",
            position: "relative",
          }}
        >
          <Box
            sx={{
              minHeight: selectedRow ? 200 : "calc(100vh - 350px)",
              position: "relative",
            }}
          >
            {mutation?.isLoading ||
              (gridMutation?.isLoading && (
                <Box
                  sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(255,255,255,0.7)",
                    zIndex: 10,
                  }}
                >
                  <EnfinityLoader loading={true} />
                </Box>
              ))}
            {!gridMutation?.isLoading && gridData?.length > 0 && (
              <>
                <List
                  ref={listRef}
                  height={selectedRow ? 200 : window.innerHeight - 350}
                  itemCount={gridData.length}
                  itemSize={50}
                  width="100%"
                >
                  {Row}
                </List>

                {/* --- STICKY FOOTER ROW --- */}
                <Box
                  sx={{
                    position: "sticky",
                    bottom: 0,
                    background: "#eef3f8",
                    borderTop: "1px solid #d0d7de",
                    display: "flex",
                    justifyContent: "space-between",
                    px: 2,
                    py: 1,
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  <Typography variant="caption">
                    File Data :{" "}
                    <b>Total Record(s) in File {imageStats.totalRecords}</b>
                  </Typography>

                  <Typography variant="caption">
                    Total BA Image : <b>{imageStats.totalBA}</b>
                  </Typography>

                  <Typography variant="caption">
                    Total FG Image : <b>{imageStats.totalFG}</b>
                  </Typography>

                  <Typography variant="caption">
                    Total FB Image : <b>{imageStats.totalFB}</b>
                  </Typography>
                </Box>
              </>
            )}
            {!gridMutation?.isLoading && gridData?.length === 0 && (
              <Box sx={{ py: 6, textAlign: "center", color: "#bdbdbd" }}>
                <Typography variant="body2">No Data Found</Typography>
              </Box>
            )}
          </Box>
        </Box>
      </Paper>

      {/* IMAGE PREVIEW SECTION */}
      {selectedRow && (
        <Box sx={{ mt: 1 }}>
          <Paper
            elevation={0}
            sx={{
              border: "1px dashed #ccc",
              borderRadius: 2,
              minHeight: 300,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              backgroundColor: "#fafafa",
              transition: "background-color 0.3s ease",
            }}
          >
            {matchedFile ? (
              <>
                {/* Image Container */}
                <Box
                  sx={{
                    p: 2,
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <img
                    src={URL.createObjectURL(matchedFile.file)}
                    alt="Not Found"
                    style={{
                      maxWidth: "100%",
                      maxHeight: 400,
                      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                      borderRadius: "4px",
                      objectFit: "contain",
                    }}
                  />
                </Box>
              </>
            ) : (
              <Box sx={{ m: "auto", textAlign: "center", color: "#bbb" }}>
                <ImageIcon sx={{ fontSize: 48, mb: 1, opacity: 0.5 }} />
                <Typography variant="body2">
                  No matching image found for: <b>{selectedRow?.IMAGE_NAME}</b>
                </Typography>
              </Box>
            )}
          </Paper>
        </Box>
      )}
    </Box>
  );
};

export default CtsChequeImportUtility;
