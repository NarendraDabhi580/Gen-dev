import React, { useContext, useEffect, useState } from "react";
import { Grid } from "@mui/material";
import { AcctMSTContext } from "./AcctMSTContext";

const TabNavigate = ({ handleSave, displayMode, isNextLoading }) => {
  const [isDisabled, setIsDisabled] = useState(false);
  const { AcctMSTState: state } = useContext(AcctMSTContext);

  useEffect(() => {
    setIsDisabled(state?.currentFormctx.isLoading);
  }, [state?.currentFormctx.isLoading]);
  return (
    <Grid
      container
      item
      sx={{
        justifyContent: "flex-end",
        position: "sticky",
        bottom: "0",
        padding: "5px",
        zIndex: 1000,
      }}
    ></Grid>
  );
};

export default TabNavigate;
