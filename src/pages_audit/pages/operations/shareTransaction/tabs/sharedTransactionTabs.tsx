import { Alert } from "@acuteinfo/common-base";
import { Box, Grid } from "@mui/material";
import CommonSvgIcons from "assets/icons/commonSvg/commonSvgIcons";
import { Tab } from "components/tab";
import { Tabs } from "components/tabs";
import { t } from "i18next";
import React from "react";
import AccDetails from "../../DailyTransaction/TRNHeaderTabs/AccountDetails";
import DynamicTabs from "../../DailyTransaction/TRNHeaderTabs/dynamicDailyTransTabs";
import { tabsData } from "../constant";
import DividendAcctCrDetailForm from "./dividendAcctCrDetail/dividendAcctCrDetailForm";
import ShareReferenceGrid from "./shareReferenceTab/shareReferenceGrid";
import useShareTrnTabs from "./useShareTrnTabs";
import ViewDetailGrid from "./viewDetailTab/viewDetailGrid";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: Readonly<TabPanelProps>) {
  const { children, value, index, ...other } = props;

  if (value !== index) return null;

  return (
    <div
      role="tabpanel"
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      <Box sx={{ padding: "0px" }}>{children}</Box>
    </div>
  );
}

const SharedTransactionTabs = ({ accountDetails }: any) => {
  const {
    tabValue,
    handleTabChange,
    isError,
    gridError,
    gridData,
    isGridLoading,
    isGridFetching,
    backDateArg,
  } = useShareTrnTabs({ accountDetails });

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        minHeight: 0,
      }}
    >
      {/* FIXED TABS ROW */}
      <Grid item xs="auto" id="dailyTabs" sx={{ margin: "0px 10px" }}>
        <Tabs
          textColor="secondary"
          value={tabValue}
          onChange={handleTabChange}
          aria-label="share transaction tabs"
          variant="scrollable"
        >
          {tabsData.length > 0 ? (
            tabsData.map((a, i) => (
              <Tab
                key={a?.TAB_NAME || i}
                className={a?.TAB_NAME}
                label={
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <div style={{ marginRight: "0.4rem" }}>
                      <CommonSvgIcons iconName={a?.ICON} />
                    </div>
                    {a?.TAB_DISPL_NAME}
                  </div>
                }
              />
            ))
          ) : (
            <Tab
              className="ACCOUNT"
              label={
                <div style={{ display: "flex", alignItems: "center" }}>
                  <div style={{ marginRight: "0.4rem" }}>
                    <CommonSvgIcons iconName={"ACCOUNT"} />
                  </div>
                  {"Account"}
                </div>
              }
            />
          )}
        </Tabs>
      </Grid>

      {/* SCROLLABLE CONTENT AREA */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          overflowX: "hidden",
          mt: 1,
        }}
      >
        {isError && (
          <Grid item xs={12}>
            <Alert
              severity="error"
              errorMsg={
                (gridError as any)?.error_msg ?? t("Somethingwenttowrong")
              }
              errorDetail={(gridError as any)?.error_detail ?? ""}
              color="error"
            />
          </Grid>
        )}
        {tabsData.length > 0 ? (
          tabsData.map((a, i) => (
            <TabPanel key={a?.TAB_NAME || i} value={tabValue} index={i}>
              {a?.TAB_NAME === "DETAILS" ? (
                <ViewDetailGrid gridData={gridData} />
              ) : a?.TAB_NAME === "MASTER" ? (
                <AccDetails
                  cardsData={gridData}
                  hideCust360Btn={true}
                  occupiedHeight={{ min: "680px", max: "680px" }}
                  screenFlag={""}
                />
              ) : a?.TAB_NAME === "DIVIDEND" ? (
                <DividendAcctCrDetailForm
                  initialValue={gridData}
                  loader={isGridLoading || isGridFetching}
                />
              ) : a?.TAB_NAME === "REFERENCE" ? (
                <ShareReferenceGrid gridData={gridData} />
              ) : (
                <DynamicTabs
                  tabName={a?.TAB_NAME}
                  reqData={
                    a?.DISPL_ORDER === "8"
                      ? {
                          ...accountDetails?.oppAcctData,
                          TAB_DISPL_NAME: a.TAB_DISPL_NAME,
                        }
                      : {
                          ...accountDetails?.requestData,
                          TAB_DISPL_NAME: a.TAB_DISPL_NAME,
                        }
                  }
                  occupiedHeight={{ min: "680px", max: "680px" }}
                  screenFlag={""}
                  backDateArg={backDateArg}
                />
              )}
            </TabPanel>
          ))
        ) : (
          <TabPanel value={tabValue} index={0}>
            <></>
          </TabPanel>
        )}
      </Box>
    </Box>
  );
};

export default SharedTransactionTabs;
