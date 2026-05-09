import { Collapse, Grid, IconButton, Typography } from "@mui/material";
import { t } from "i18next";
import React from "react";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { GridWrapper } from "@acuteinfo/common-base";
import { SlipJoinDetailGridMetaData } from "../allMetaData/metaData";

const JointDetailsSection = ({
  gridData,
  isJointDtlExpand,
  setJointDtlExpand,
  mutationOutward,
  actions,
  setCurrentAction,
}) => {
  const jointDetailsWithIndex = React.useMemo(() => {
    if (!Array.isArray(gridData?.ACCT_JOIN_DETAILS)) return [];

    return gridData.ACCT_JOIN_DETAILS.map((item, index) => ({
      ...item,
      index: index + 1,
    }));
  }, [gridData?.ACCT_JOIN_DETAILS]);
  const gridRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!gridRef.current) return;

    let isRunning = false;

    const disableFocus = () => {
      if (isRunning) return;
      isRunning = true;

      const elements = gridRef.current?.querySelectorAll<HTMLElement>(
        "[tabindex], button, input, select, textarea, [role='button'], [role='cell'], [role='columnheader'], [role='row']"
      );
      if (elements && elements?.length > 0) {
        elements.forEach((el) => {
          if (el.getAttribute("tabindex") !== "-1") {
            el.setAttribute("tabindex", "-1");
            el.blur?.();
          }
        });
      }
      isRunning = false;
    };

    disableFocus(); // initial run

    const observer = new MutationObserver(() => {
      // Schedule to next frame to avoid sync loops
      requestAnimationFrame(disableFocus);
    });

    observer.observe(gridRef.current, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["tabindex"],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <Grid
      tabIndex={-1}
      onFocusCapture={(e) => {
        e.stopPropagation();
        (e.target as HTMLElement)?.blur?.();
      }}
      onMouseDownCapture={(e) => {
        e.preventDefault();
      }}
      sx={{
        backgroundColor: "var(--theme-color2)",
        margin: "0px 0px 0px 10px",
        padding:
          gridData?.ACCT_JOIN_DETAILS && gridData?.ACCT_JOIN_DETAILS?.length > 0
            ? isJointDtlExpand
              ? "10px"
              : "0px"
            : "0px",
        border: "1px solid rgba(0,0,0,0.12)",
        borderRadius: "20px",
      }}
      container
      item
      xs={11.8}
      direction="column"
    >
      {/* Header */}
      <Grid
        container
        item
        sx={{ alignItems: "center", justifyContent: "space-between" }}
      >
        <Typography
          sx={{
            color: "var(--theme-color3)",
            marginLeft: "15px",
            marginTop: "6px",
          }}
          gutterBottom
          variant="h6"
        >
          {t("JointDetails")}
        </Typography>

        <IconButton
          tabIndex={-1}
          disableRipple
          disableFocusRipple
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setJointDtlExpand(!isJointDtlExpand)}
        >
          {!isJointDtlExpand ? <ExpandMoreIcon /> : <ExpandLessIcon />}
        </IconButton>
      </Grid>
      <Collapse in={isJointDtlExpand} sx={{ width: "100%" }}>
        <Grid item ref={gridRef}>
          {gridData?.ACCT_JOIN_DETAILS &&
          gridData?.ACCT_JOIN_DETAILS?.length > 0 ? (
            <GridWrapper
              enableEnterToFocus={false}
              key={"JoinDetailGridMetaData" + mutationOutward?.isSuccess}
              finalMetaData={SlipJoinDetailGridMetaData}
              data={jointDetailsWithIndex ?? []}
              setData={() => null}
              actions={actions}
              setAction={setCurrentAction}
            />
          ) : null}
        </Grid>
      </Collapse>
    </Grid>
  );
};

export default JointDetailsSection;
