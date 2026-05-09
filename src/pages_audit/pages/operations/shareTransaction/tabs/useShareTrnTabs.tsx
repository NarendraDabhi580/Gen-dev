import {
  formatDateMinusDays,
  getdocCD,
} from "components/utilFunction/function";
import { format } from "date-fns";
import { isEmpty } from "lodash";
import { AuthContext } from "pages_audit/auth";
import React, { useContext, useEffect, useRef } from "react";
import { useQuery } from "react-query";
import { useLocation } from "react-router-dom";
import { getGridDataList } from "../../DailyTransaction/TRNHeaderTabs/dynamicDailyTransTabs/api";
import { tabsData } from "../constant";

const useShareTrnTabs = ({ accountDetails }) => {
  const { authState } = useContext(AuthContext);
  const [tabValue, setTabValue] = React.useState(1);
  const [selectedTab, setSelectedTab] = React.useState(tabsData[1]);
  const { state, pathname }: any = useLocation();

  const docCD = getdocCD(pathname, authState?.menulistdata);

  const backDateArg = useRef({
    datePeriod: "",
    fromDate: new Date(
      formatDateMinusDays(
        authState?.workingDate,
        Number(format(new Date(), "d")) - 1
      )
    ),
    toDate: new Date(),
  });

  const handleTabChange = (
    event: React.SyntheticEvent,
    newValue: number,
    rest
  ) => {
    const setTab = tabsData?.find((a) => a.index1 === newValue) ?? tabsData[1];
    setSelectedTab(setTab);
    setTabValue(newValue);
  };

  const {
    data: gridData,
    isLoading: isGridLoading,
    isFetching: isGridFetching,
    error: gridError,
    isError,
  } = useQuery<any, { error_msg: string; error_detail: string }>(
    [
      "getGridDataList",
      selectedTab?.TAB_NAME,
      accountDetails?.requestData || {},
      docCD,
    ],
    () =>
      getGridDataList({
        tabName: selectedTab?.TAB_NAME,
        apiEndPoint: selectedTab?.apiEndPoint || "GETSHARETRANSACTION",
        reqData: {
          ...(accountDetails?.requestData || {}),
          ...(state?.length > 0 && {
            PARENT_TYPE: state?.[0]?.data?.PARENT_TYPE,
          }),
        },
      }),
    {
      enabled: !isEmpty(accountDetails?.requestData),
      staleTime: 1000 * 120,
      cacheTime: 30 * 60 * 1000,
    }
  );

  useEffect(() => {
    if (gridData?.length > 0 && Number(accountDetails?.type_cd) > 3) {
      const setTab = tabsData[3];
      setSelectedTab(setTab);
      setTabValue(3);
      const element = document.getElementById(
        "shareTransactionFormMetaData/SDC"
      );

      setTimeout(() => {
        element?.focus();
      }, 300);
    }
  }, [gridData, accountDetails?.type_cd]);

  return {
    tabValue,
    handleTabChange,
    isError,
    gridError,
    gridData,
    isGridLoading,
    isGridFetching,
    backDateArg,
  };
};

export default useShareTrnTabs;
