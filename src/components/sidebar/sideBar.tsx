import { memo, useMemo, useState } from "react";
import { reportMetaData } from "./reportMetaData";
import { SideBarNav } from "./navigation";
import { SearchViewNavigation } from "./navigation/searchViewNavigation";
import "./icons";
import { transformMetaDataAsPerRole } from "./transformer";

/* eslint-disable react-hooks/exhaustive-deps */
export const SideBar = memo(
  ({
    authState,
    handleDrawerOpen,
    open,
    rootUrl,
    dashboardUrl = "dashboard",
    navigate,
    handleListItemClick,
    handleClickAction,
  }: any) => {
    const [view, setView] = useState("/");
    const [NewFilterView, setNewFilterView] = useState<any>({});
    const [NewFilterData, setNewFilterData] = useState([]);

    const branches = useMemo(() => {
      let myBranches = authState?.access?.entities?.Branch ?? [];
      if (Array.isArray(myBranches) && myBranches.length >= 0) {
        return myBranches.map((one) => one.branchCode);
      } else {
        return [];
      }
    }, [authState?.access?.entities?.Branch]);

    const products = useMemo(() => {
      let myProducts = authState?.access?.products ?? [];
      if (Array.isArray(myProducts) && myProducts.length >= 0) {
        return myProducts.map((one) => one.categoryCode);
      } else {
        return [];
      }
    }, [authState?.access?.products]);
    const filteredMetaDataSideBar = useMemo(() => {
      const newMetaData = { navItems: authState.menulistdata };

      return transformMetaDataAsPerRole(
        newMetaData,
        Number(authState.role),
        branches,
        authState.companyID,
        authState.access,
        products
      );
    }, [
      authState.access,
      authState.companyID,
      authState.menulistdata,
      authState.role,
      branches,
      products,
    ]);

    const filteredReportsMetaData = useMemo(
      () =>
        transformMetaDataAsPerRole(
          {
            config: { rel: "", target: "_blank" },
            navItems: reportMetaData,
          },
          Number(authState.role),
          branches,
          authState.companyID,
          authState.access,
          products
        ),
      [
        authState.access,
        authState.companyID,
        authState.role,
        branches,
        products,
      ]
    );
    return view === "report" ? (
      <SearchViewNavigation
        metaData={filteredReportsMetaData}
        handleDrawerOpen={handleDrawerOpen}
        drawerOpen={open}
        setView={setView}
        label="Reports"
        icon="table"
        rootUrl={rootUrl}
        dashboardUrl={dashboardUrl}
        navigate={navigate}
        handleClickAction={handleClickAction}
      />
    ) : view === "newfilterview" ? (
      <SearchViewNavigation
        metaData={{
          config: { rel: "", target: "_blank" },
          navItems: NewFilterData,
        }}
        handleDrawerOpen={handleDrawerOpen}
        drawerOpen={open}
        setView={setView}
        label={NewFilterView?.label ?? "Reports"}
        icon="table"
        placeholder={NewFilterView?.placeholder}
        rootUrl={rootUrl}
        dashboardUrl={dashboardUrl}
        navigate={navigate}
        handleClickAction={handleClickAction}
      />
    ) : (
      <>
        <SideBarNav
          metaData={filteredMetaDataSideBar}
          handleDrawerOpen={handleDrawerOpen}
          drawerOpen={open}
          setView={setView}
          slimSize={true}
          setNewFilterData={setNewFilterData}
          setNewFilterView={setNewFilterView}
          rootUrl={rootUrl}
          dashboardUrl={dashboardUrl}
          navigate={navigate}
          authState={authState}
          handleListItemClick={handleListItemClick}
          handleClickAction={handleClickAction}
        />
      </>
    );
  }
);
