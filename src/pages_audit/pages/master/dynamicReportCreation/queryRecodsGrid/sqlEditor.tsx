import React, { useState } from "react";
import {
  Box,
  Dialog,
  IconButton,
  Tooltip,
  AppBar,
  Toolbar,
  Typography,
  Slide,
} from "@mui/material";
import AceEditor from "react-ace";
import ZoomInMapIcon from "@mui/icons-material/ZoomInMap";

import "ace-builds/src-noconflict/mode-json";
import "ace-builds/src-noconflict/mode-sql";
import "ace-builds/src-noconflict/theme-github";
import { SQLJsonEditorProps } from "../types";

const Transition = React.forwardRef((props: any, ref) => (
  <Slide direction="up" ref={ref} {...props} />
));

export const SQLJsonEditor: React.FC<SQLJsonEditorProps> = ({
  value,
  onChange,
  mode = "sql",
  title = "Editor",
  fontSize = 16,
  height = "300px",
  expand = false,
  onExpandChange,
}) => {
  const [isFullscreen, setFullscreen] = useState(expand);

  const toggleFullscreen = () => {
    setFullscreen(!isFullscreen);
    onExpandChange?.(!isFullscreen);
  };

  const editor = (
    <AceEditor
      mode={mode}
      theme="github"
      value={value}
      onChange={onChange}
      width="100%"
      height="100%"
      fontSize={fontSize}
      showPrintMargin={false}
      setOptions={{
        useWorker: false,
        enableBasicAutocompletion: true,
        enableLiveAutocompletion: true,
        tabSize: 2,
      }}
    />
  );

  return isFullscreen ? (
    <Dialog open fullScreen TransitionComponent={Transition}>
      <AppBar
        position="static"
        sx={{
          background: "var(--theme-color5)",
          color: "var(--theme-color2)",
          borderBottom: "1px solid #ddd",
          borderRadius: "8px",
          minHeight: "0px !important",
        }}
      >
        <Toolbar
          sx={{
            minHeight: "50px !important",
          }}
        >
          <Typography variant="subtitle1" sx={{ flexGrow: 1 }}>
            {title}
          </Typography>
          <Tooltip title="Minimize">
            <IconButton onClick={toggleFullscreen} color="inherit">
              <ZoomInMapIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>
      <Box sx={{ p: 1, height: "100%" }}>{editor}</Box>
    </Dialog>
  ) : (
    <Box sx={{ position: "relative", height }}>
      {editor}
      <Tooltip title="Fullscreen">
        <IconButton
          onClick={toggleFullscreen}
          size="small"
          sx={{
            position: "absolute",
            top: 5,
            right: 5,
            borderRadius: 1,
            background: "var(--theme-color5)",
            color: "var(--theme-color2)",
          }}
        >
          <ZoomInMapIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
  );
};
