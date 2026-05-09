import { GradientButton } from "@acuteinfo/common-base";
import { AppBar, Toolbar, Typography } from "@mui/material";
import { Box } from "@mui/system";
import { t } from "i18next";
import React from "react";

const ConfirmationFormHeader = ({
  formLabel,
  rowsData,
  data,
  isLoading,
  isFetching,
  handleClickOnConfirmButton,
  handleClickOnRejectButton,
  currentIndex,
  handlePrev,
  handleNext,
  totalData,
  zoneTranType,
  handleClickOnViewChequeButton,
  handleClickOnConfHistory,
  onClose,
  localRowList,
}) => {
  return (
    <AppBar
      position="sticky"
      sx={{
        height: "auto",
        background: "var(--theme-color5)",
        margin: "10px",
        width: "auto",
      }}
    >
      <Toolbar>
        <Typography
          variant="h6"
          style={{ flexGrow: 1 }}
          sx={{
            fontWeight: 700,
            color: "var(--theme-color2)",
            fontSize: "1.2rem",
          }}
        >
          {formLabel + " " + t("SrNo") + " :- " + (rowsData?.SR_NO ?? "")}
        </Typography>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <GradientButton
            disabled={
              data?.[0]?.CONFIRMBUTTON === "Y" || isLoading || isFetching
            }
            onClick={handleClickOnConfirmButton}
            shortcut="alt"
            eventKey="c"
          >
            {t("Confirm")}
          </GradientButton>
          <GradientButton
            onClick={handleClickOnRejectButton}
            shortcut="alt"
            eventKey="r"
            disabled={data?.length === 0 || isLoading || isFetching}
          >
            {t("Reject")}
          </GradientButton>
          <GradientButton
            onClick={(e) => {
              if (currentIndex && currentIndex > 0) {
                handlePrev();
              }
            }}
            disabled={isLoading || isFetching || currentIndex === 1}
            shortcut="alt"
            eventKey="p"
          >
            {t("Previous")}
          </GradientButton>
          <GradientButton
            onClick={() => {
              if (currentIndex && currentIndex !== totalData) {
                handleNext();
              }
            }}
            disabled={isLoading || isFetching || currentIndex === totalData}
            shortcut="alt"
            eventKey="m"
          >
            {t("MoveForward")}
          </GradientButton>

          {zoneTranType === "R" &&
            data?.[0]?.CP_TRAN_CD !== null &&
            data?.[0]?.CP_TRAN_CD !== undefined && (
              <>
                <GradientButton
                  onClick={handleClickOnViewChequeButton}
                  disabled={isLoading || isFetching}
                  shortcut="alt"
                  eventKey="v"
                >
                  {t("ViewCheque")}
                </GradientButton>
              </>
            )}
          <GradientButton
            onClick={handleClickOnConfHistory}
            disabled={isLoading || isFetching}
            shortcut="alt"
            eventKey="h"
          >
            {t("ConfHistory")}
          </GradientButton>
          <GradientButton
            onClick={() => {
              onClose();
            }}
            shortcut="alt"
            eventKey="c"
          >
            {t("Close")}
          </GradientButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default ConfirmationFormHeader;
