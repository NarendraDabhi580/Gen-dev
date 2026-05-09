import { TabContext, TabPanel } from "@mui/lab";
import { Box, Grid, Tab, Tabs, Typography } from "@mui/material";
import {
  GradientButton,
  GridMetaDataType,
  GridWrapper,
} from "@acuteinfo/common-base";
import {
  MembersGridMetaData,
  ParkedChargesGridMetaData,
  TransactionGridMetaData,
  TransactionHoldGridMetaData,
} from "./metaData";

export const TabsSection = ({
  t,
  tabValue,
  onTabChange,
  parameterRef,
  transactionData,
  transactionLoading,
  holdTransactionDataLoading,
  membersDataLoading,
  parkedDataLoading,
  holdTransactionData,
  membersData,
  parkedChargesData,
}) => {
  const ACCredit = transactionData
    ?.reduce((sum, item: any) => {
      if (parseInt(item?.TYPE_CD?.trim()) < 4) {
        return sum + parseFloat(item?.AMOUNT);
      }
      return sum;
    }, 0)
    .toFixed(2);
  const ACDebit = transactionData
    ?.reduce((sum, item: any) => {
      if (parseInt(item?.TYPE_CD?.trim()) > 3) {
        return sum + parseFloat(item?.AMOUNT);
      }
      return sum;
    }, 0)
    .toFixed(2);

  return (
    <TabContext value={tabValue}>
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={tabValue}
          onChange={onTabChange}
          textColor="secondary"
          indicatorColor="secondary"
          variant="scrollable"
          style={{ minHeight: "35px" }}
        >
          <Tab label={t("Transactions")} value="1" sx={{ minHeight: "35px" }} />
          {parameterRef.current?.HOLD_TRN_VISIBLE === "Y" && (
            <Tab
              label={t("HoldTransactions")}
              value="2"
              sx={{ minHeight: "35px" }}
            />
          )}
          {parameterRef.current?.MEMBERS_VISIBLE === "Y" && (
            <Tab label={t("Members")} value="3" />
          )}
          {parameterRef.current?.PARKED_CHARGES_VISIBLE === "Y" && (
            <Tab
              label={t("ParkedCharges")}
              value="4"
              sx={{ minHeight: "35px" }}
            />
          )}
        </Tabs>
      </Box>

      <TabPanel value="1" sx={{ padding: "0px 10px" }}>
        <GridWrapper
          key="TransactionData"
          finalMetaData={TransactionGridMetaData}
          data={transactionData}
          loading={transactionLoading}
          setData={() => null}
        />
        <Grid
          item
          xs={12}
          sm={12}
          sx={{
            height: "23px",
            width: "60%",
            float: "right",
            position: "relative",
            top: "-2.67rem",
            display: "flex",
            gap: "4rem",
            alignItems: "center",
          }}
        >
          <Typography sx={{ fontWeight: "bold" }} variant="subtitle1">
            {t("accountCredit")} : {ACCredit}
          </Typography>
          <Typography sx={{ fontWeight: "bold" }} variant="subtitle1">
            {t("accountDebit")} : {ACDebit}
          </Typography>
        </Grid>
      </TabPanel>
      <TabPanel value="2">
        <GridWrapper
          key={"TransactionHoldData"}
          finalMetaData={TransactionHoldGridMetaData as GridMetaDataType}
          data={holdTransactionData ?? []}
          setData={() => null}
          loading={holdTransactionDataLoading}
        />
      </TabPanel>
      <TabPanel value="3">
        <GridWrapper
          key={"MembersData"}
          finalMetaData={MembersGridMetaData as GridMetaDataType}
          data={membersData ?? []}
          setData={() => null}
          loading={membersDataLoading}
        />
      </TabPanel>
      <TabPanel value="4">
        <GridWrapper
          key={"ParkedChargesData"}
          finalMetaData={ParkedChargesGridMetaData as GridMetaDataType}
          data={parkedChargesData ?? []}
          setData={() => null}
          loading={parkedDataLoading}
        />
        <Grid
          item
          xs={12}
          sm={12}
          sx={{
            height: "23px",
            width: "60%",
            float: "right",
            position: "relative",
            top: "-2.67rem",
            display: "flex",
            gap: "4rem",
            alignItems: "center",
          }}
        >
          <GradientButton
            onClick={() => {}}
            color={"primary"}
            style={{ alignSelf: "center" }}
          >
            {t("WaiveAll")}
          </GradientButton>
          <GradientButton
            onClick={() => {}}
            color={"primary"}
            style={{ alignSelf: "center" }}
          >
            {t("PaidAll")}
          </GradientButton>
        </Grid>
      </TabPanel>
    </TabContext>
  );
};
