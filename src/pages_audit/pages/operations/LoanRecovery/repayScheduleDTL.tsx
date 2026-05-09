import { Dialog, Grid, Typography } from "@mui/material";
import { RepayScheduleDTLGridMetaData } from "./metadata/repayScheduleDTLmetadata";
import Report, { ReportGrid } from "@acuteinfo/common-base";
import * as API from "./api";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";

const RepayScheduleDetails = ({ open, handleCloseDialog, data }) => {
  const [scrollData, setScrollData] = useState<any>([]);
  const {
    COMP_CD = "",
    BRANCH_CD,
    ACCT_TYPE,
    ACCT_CD,
    FROM_DT,
    TO_DT,
    ACCT_NO,
  } = data?.rows?.[0]?.data;
  const { t } = useTranslation();
  const updatedMetaData = {
    ...RepayScheduleDTLGridMetaData,
    title:
      `Repayment Details of A/C ${ACCT_NO} From: ${FROM_DT}` + ` To: ${TO_DT}`,
  };

  return (
    <Dialog
      open={open}
      maxWidth={"xl"}
      sx={{
        "& .MuiToolbar-root": { width: "100%" },
      }}
    >
      <ReportGrid
        reportID={"RepaymentDetail"}
        reportName={"RepaymentDetail"}
        dataFetcher={API.getLoanScheduleDTL}
        metaData={updatedMetaData}
        maxHeight={window.innerHeight - 250}
        title={updatedMetaData?.title}
        options={{
          disableGroupBy: updatedMetaData?.disableGroupBy,
        }}
        hideFooter={updatedMetaData?.hideFooter}
        hideAmountIn={updatedMetaData?.hideAmountIn}
        retrievalType={updatedMetaData?.retrievalType}
        initialState={{
          groupBy: updatedMetaData?.groupBy ?? [],
        }}
        onClose={handleCloseDialog}
        otherAPIRequestPara={{
          COMP_CD,
          BRANCH_CD,
          ACCT_TYPE,
          ACCT_CD,
          FROM_DT,
          TO_DT,
        }}
        dataTransformer={(data) => {
          if (data?.length) setScrollData(data);
          return data;
        }}
      />
      <Grid
        sx={{
          height: "32px",
          // border: "2px solid var(--theme-color3)",
          display: "flex",
          alignItems: "center",
          gap: "3.4rem",
          marginTop: "2px",
        }}
      >
        {/* <Typography marginLeft={"10px"} fontWeight={"bold"}>
          {t("CreditCount")} : {count?.creditCount}{" "}
        </Typography>
        <Typography fontWeight={"bold"}>
          {t("DebitCount")} :{count?.debitCount}{" "}
        </Typography> */}
      </Grid>
    </Dialog>
  );
};

export default RepayScheduleDetails;
