import {
  ClearCacheContext,
  GradientButton,
  ImageViewer,
  NoPreview,
  PDFViewer,
  queryClient,
  Transition,
  usePopupContext,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import { makeStyles } from "@mui/styles";
import React, { useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { AuthContext } from "pages_audit/auth";
import { useLocation } from "react-router-dom";

export const useDialogStyles = makeStyles({
  topScrollPaper: {
    alignItems: "center",
  },
  topPaperScrollBody: {
    verticalAlign: "top",
  },
  title: {
    flex: "1 1 100%",
    color: "var(--white)",
    letterSpacing: "1px",
    fontSize: "1.5rem",
  },
});
export const DispMemoFormData = ({ isOpen, onClose, RowsData }) => {
  const classes = useDialogStyles();
  const [girdData, setGridData] = useState<any>([]);
  const { getEntries } = useContext(ClearCacheContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const { t } = useTranslation();
  const { state: row } = useLocation();
  const [fileBlob, setFileBlob] = useState<any>(RowsData);
  return (
    <Dialog
      open={isOpen}
      PaperProps={{
        style: {
          width: "60%",
          overflow: "auto",
          padding: "10px",
          height: "100%",
        },
      }}
      maxWidth="xl"
    >
      {fileBlob ? (
        <PDFViewer blob={fileBlob} fileName={""} onClose={onClose} />
      ) : (
        <NoPreview
          fileName={""}
          message={"No File Found or File is Empty"}
          onClose={onClose}
        />
      )}
    </Dialog>
    // <Dialog
    //   open={isOpen}
    //   //@ts-ignore
    //   TransitionComponent={Transition}
    //   PaperProps={{
    //     style: {
    //       width: "95%",
    //       height: "auto",
    //     },
    //   }}
    //   maxWidth="lg"
    //   classes={{
    //     scrollPaper: classes.topScrollPaper,
    //     paperScrollBody: classes.topPaperScrollBody,
    //   }}
    // >
    //   <AppBar
    //     position="static"
    //     sx={{
    //       height: "auto",
    //       background: "var(--theme-color5)",
    //       margin: "10px",
    //       width: "auto",
    //     }}
    //   >
    //     <Toolbar >
    //       <Typography
    //         className={classes.title}
    //         color="inherit"
    //         variant={"h4"}
    //         component="div"
    //       >
    //         <div>RowsData?.data</div>
    //       </Typography>

    //       <GradientButton onClick={() => { }}>Print</GradientButton>

    //       <GradientButton
    //         variant="contained"
    //         onClick={onClose}
    //       >
    //         Close
    //       </GradientButton>
    //     </Toolbar>
    //   </AppBar>

    //   <div
    //     style={{
    //       display: "flex",
    //       height: "100%",
    //       width: "100%",
    //       border: "1px solid #ddd",
    //     }}
    //   >

    //   </div>
    // </Dialog>
  );
};
