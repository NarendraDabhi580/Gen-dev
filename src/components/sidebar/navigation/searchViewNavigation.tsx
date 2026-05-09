import { FC, useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { SearchBar } from "@acuteinfo/common-base";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import { useStylesSideBar } from "./style";
import { filterMetaDataByValue } from "./filterMetaData";
import { SideBarNav } from "./sideBarNavigation";
import { SideBarRendererType } from "./types";
import { ListItem, ListItemIcon, ListItemText } from "@mui/material";
import { NavigateFunction } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Box } from "@mui/system";

interface NewSideBarNav extends SideBarRendererType {
  label: string;
  icon?: any;
  placeholder?: any;
  rootUrl: string;
  dashboardUrl?: string;
  navigate: NavigateFunction;
  MessageBox?: any;
  handleClickAction?: Function;
}

export const SearchViewNavigation: FC<NewSideBarNav> = ({
  metaData,
  handleDrawerOpen,
  drawerOpen,
  setView,
  label,
  icon,
  placeholder = "Search Reports...",
  rootUrl,
  dashboardUrl,
  navigate,
  MessageBox,
  handleClickAction,
}) => {
  const [code, setCode] = useState("");
  const { t, i18n } = useTranslation();

  useEffect(() => {
    setCode(i18n.language);
  }, [t]);

  const [search, setSearch] = useState("");
  const translatedMetaData = useMemo(() => {
    return metaData.navItems.map((item) => ({
      ...item,
      label:
        i18n.language === "en"
          ? item?.label
          : item.system_code
          ? t(item.system_code, { defaultValue: item.label })
          : item.label,
    }));
  }, [metaData.navItems, t]);

  const filteredMetaData = useMemo(() => {
    return filterMetaDataByValue(search, translatedMetaData, [
      "label",
      "secondaryLabel",
    ]);
  }, [search, translatedMetaData]);

  const classes = useStylesSideBar();

  const myIcon = icon ? (
    <ListItemIcon className={classes.listIcon}>
      <ArrowBackIosNewIcon />
    </ListItemIcon>
  ) : null;
  const handleClick = () => {
    if (!drawerOpen) {
      handleDrawerOpen();
    }
  };
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        // Default height for mobile (xs)
        height: "82vh",
        scrollbar: "none",
        // Media Query for tablets and up (sm = 600px+)
        "@media (min-width: 600px)": {
          height: "84vh",
        },
        // OR using MUI shorthand for the same result:
        // height: { xs: "100vh", sm: "556px" }
      }}
    >
      <ListItem
        button
        className={clsx({
          [classes.item]: true,
          [classes.nestedMenuLevel1]: true,
          [classes.linktext]: true,
        })}
        onClick={() => setView("/")}
        sx={{ width: !drawerOpen ? "80% !important" : "auto" }}
      >
        {myIcon}
        <ListItemText key={code} primary={t(label)} className={classes.link} />
      </ListItem>
      {/* <div onClick={handleDrawerOpen}> */}
      <SearchBar
        sx={{ overflow: "hidden" }}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onClick={handleClick}
        placeholder={
          Boolean(placeholder)
            ? t("SidebarPlaceholder", {
                defaultValue: placeholder,
                searchLabel: t(placeholder?.split(" ")?.[1]) ?? "",
              })
            : "Search Reports..."
        }
        autoFocus={drawerOpen}
      />
      {/* </div> */}
      <SideBarNav
        handleDrawerOpen={handleDrawerOpen}
        drawerOpen={drawerOpen}
        setView={setView}
        metaData={{
          navItems: filteredMetaData,
          config: { rel: "", target: "_blank" },
        }}
        slimSize={true}
        isFromSeparetView={true}
        rootUrl={rootUrl}
        dashboardUrl={dashboardUrl}
        navigate={navigate}
        MessageBox={MessageBox}
        handleClickAction={handleClickAction}
      />
    </Box>
  );
};
