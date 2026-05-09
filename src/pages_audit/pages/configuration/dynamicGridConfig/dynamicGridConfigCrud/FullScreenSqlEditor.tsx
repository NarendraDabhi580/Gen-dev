import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import AceEditor from "react-ace";
import {
  AppBar,
  Dialog,
  DialogActions,
  DialogContent,
  Toolbar,
  Typography,
  Theme,
} from "@mui/material";
import { GradientButton } from "@acuteinfo/common-base";
import { makeStyles } from "@mui/styles";

const useTypeStyles = makeStyles((theme: Theme) => ({
  root: {
    background: "var(--theme-color5)",
  },
  formHeaderTitle: {
    flex: "1 1 100%",
    color: "var(--theme-color2)",
    letterSpacing: "1px",
    fontSize: "1.5rem",
  },
  aceContent: {
    "& .ace_scroller": {
      "& .ace_content": {
        margin: "0",
      },
    },
    "& .ace_scroller.ace_scroll-left:after": {
      boxShadow: "none",
    },
  },
}));

const FullScreenSqlEditor = ({
  formMode,
  open,
  closeEditor,
  sql,
  setSql,
  isReadOnly,
}: any) => {
  const [sqlSyntax, setSqlSyntax] = useState(sql ?? "");
  const mynewSqlSyntaxRef = useRef<any>("");
  const { t } = useTranslation();
  const headerClasses = useTypeStyles();
  const handleClose = () => {
    closeEditor();
  };
  const handleDone = () => {
    setSql(sqlSyntax);
    handleClose();
  };

  return (
    <Dialog
      open={true}
      fullWidth={true}
      onKeyUp={(event) => {
        if (event.key === "Escape") {
          handleClose();
        }
      }}
      PaperProps={{
        style: {
          width: "100%",
          overflow: "hidden",
          position: "relative",
          padding: "0 10px 0 10px",
          height: "auto",
        },
      }}
      maxWidth="lg"
    >
      <AppBar
        style={{ position: "relative", marginBottom: "10px" }}
        className="form__header"
      >
        <Toolbar variant="dense" className={headerClasses.root}>
          <Typography
            component="span"
            variant="h5"
            className={headerClasses.formHeaderTitle}
          >
            {String(t("SQLANSIQuerySyntax"))}
          </Typography>
        </Toolbar>
      </AppBar>
      <DialogContent style={{ marginTop: "1rem", padding: 0 }}>
        <AceEditor
          placeholder={String(t("SQLANSIQuerySyntax"))}
          mode="mysql"
          onChange={(value) => {
            mynewSqlSyntaxRef.current = value;
            setSqlSyntax(value);
          }}
          width="100%"
          height="65vh"
          fontSize={14}
          value={sqlSyntax}
          readOnly={isReadOnly}
          showPrintMargin={true}
          showGutter={true}
          highlightActiveLine={true}
          setOptions={{
            enableBasicAutocompletion: true,
            enableLiveAutocompletion: true,
            enableSnippets: false,
            showLineNumbers: true,
            tabSize: 2,
          }}
        />
      </DialogContent>
      <DialogActions
        sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}
      >
        {formMode !== "view" && (
          <GradientButton onClick={handleDone}>{t("Done")}</GradientButton>
        )}
        <GradientButton onClick={handleClose}>
          {formMode === "view" ? t("Close") : t("Cancel")}
        </GradientButton>
      </DialogActions>
    </Dialog>
  );
};

export default FullScreenSqlEditor;
