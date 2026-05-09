import { FC, useEffect } from "react";
import { useState } from "react";
import { NavigateFunction } from "react-router-dom";
import clsx from "clsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { NavItemType, SideBarRendererType } from "./types";
import { useStylesSideBar } from "./style";
import ScrollBar from "react-perfect-scrollbar";
import {
  Button,
  Collapse,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from "@mui/material";
import { ExpandLess, ExpandMore } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
let localdrawerOpen = true;

interface SideBarNavProps extends SideBarRendererType {
  rootUrl: string;
  dashboardUrl?: string;
  navigate: NavigateFunction;
  authState?: any;
  handleListItemClick?: (flag: string) => void;
  handleClickAction?: Function;
}

export const SideBarNav: FC<SideBarNavProps> = ({
  metaData,
  handleDrawerOpen,
  drawerOpen,
  setView,
  slimSize,
  setNewFilterData,
  setNewFilterView,
  isFromSeparetView = false,
  rootUrl,
  dashboardUrl,
  navigate,
  handleListItemClick,
  handleClickAction,
}) => {
  const classes = useStylesSideBar();
  let result: JSX.Element[] | null = null;
  localdrawerOpen = drawerOpen;
  if (Array.isArray(metaData.navItems)) {
    result = metaData.navItems.map((one) => {
      if (one?.seperateView === true) {
        return (
          <SeperateListView
            key={one.label}
            item={one}
            setView={setView}
            classes={classes}
            level={0}
            slimSize={slimSize}
            setNewFilterData={setNewFilterData}
            setNewFilterView={setNewFilterView}
            handleListItemClick={handleListItemClick}
            handleClickAction={handleClickAction}
          />
        );
      } else if (Array.isArray(one.children)) {
        return (
          <NestedListItem
            key={one.label}
            item={one}
            classes={classes}
            level={0}
            handleDrawerOpen={handleDrawerOpen}
            drawerOpen={drawerOpen}
            slimSize={slimSize}
            rootUrl={rootUrl}
            dashboardUrl={dashboardUrl}
            navigate={navigate}
            handleListItemClick={handleListItemClick}
            handleClickAction={handleClickAction}
          />
        );
      } else {
        return (
          <SingleListItem
            key={one.label}
            item={one}
            classes={classes}
            level={0}
            slimSize={slimSize}
            drawerOpen={drawerOpen}
            rootUrl={rootUrl}
            dashboardUrl={dashboardUrl}
            navigate={navigate}
            handleClickAction={handleClickAction}
          />
        );
      }
    });
  }
  return (
    <List
      component="nav"
      disablePadding
      className={
        isFromSeparetView ? classes.navLinksforseparateView : classes.navLinks
      }
    >
      <ScrollBar>{result}</ScrollBar>
    </List>
  );
};

const SeperateListView: FC<{
  item: NavItemType;
  setView: any;
  classes: ReturnType<typeof useStylesSideBar>;
  level: number;
  slimSize?: boolean;
  setNewFilterData?: any;
  setNewFilterView?: any;
  handleListItemClick?: (flag: string) => void;
  handleClickAction?: Function;
}> = ({
  item,
  setView,
  level,
  classes,
  slimSize,
  setNewFilterData,
  setNewFilterView,
  handleListItemClick,
}) => {
  const [code, setCode] = useState("");
  const { t, i18n } = useTranslation();

  useEffect(() => {
    setCode(i18n.language);
  }, [t]);
  let labelStart: any =
    (item.label || "").toLowerCase().substring(0, 1) || "circle";
  // const icon = item.icon ? (
  //   <ListItemIcon className={classes.listIcon}>
  //     <FontAwesomeIcon icon={["fas", labelStart]} />
  //   </ListItemIcon>
  // ) : null;

  const icon =
    item.icon?.toLowerCase() !== "process.gif" && item.icon ? (
      <ListItemIcon className={classes.listIcon}>
        <FontAwesomeIcon icon={["fas", item.icon]} />
      </ListItemIcon>
    ) : (
      <ListItemIcon className={classes.listIcon}>
        <FontAwesomeIcon icon={["fas", labelStart]} />
      </ListItemIcon>
    );

  const levelClassName =
    level === 1
      ? classes.nestedMenuLevel1
      : level === 2
      ? classes.nestedMenuLevel2
      : "";

  return (
    <ListItem
      button
      disableGutters
      sx={{ position: "relative", overflow: "hidden" }}
      className={clsx({
        [classes.item]: true,
        [levelClassName]: Boolean(levelClassName),
        [classes.slimList]: Boolean(slimSize),
        [classes.drawerIconSize]: !localdrawerOpen,
      })}
      onClick={() => {
        if (item.viewName === "newfilterview" && Array.isArray(item.children)) {
          setNewFilterView({
            label: item.label,
            placeholder: "Search " + item.label + " Screen...",
          });
          let newChield = item.children.map((item1) => {
            return { ...item1, secondaryLabel: item1.system_code };
          });
          setNewFilterData(newChield);
        }
        setView(item.viewName);
      }}
    >
      {typeof handleListItemClick === "function" ? (
        <Button
          className="__more-btn__"
          title={t("OpenScreensList")}
          sx={{
            background: "#ddd",
            outline: "none",
            border: "none",
            padding: 0,
            position: "absolute",
            top: 0,
            right: 0,
            minWidth: "38px",
            height: "20px",
            lineHeight: "10px",
            cursor: "pointer",
            zIndex: 2,
            transition: "all 0.3s ease-in-out",
            borderRadius: "0 0 0 8px",
            boxShadow: "0 1px 2px rgba(0,0,0,.2)",
            opacity: 0,
            pointerEvents: "none",
          }}
          onClick={(e) => {
            e.stopPropagation();
            handleListItemClick(item.label);
          }}
        >
          <MoreHorizIcon fontSize="large" color="secondary" />
        </Button>
      ) : null}
      <Tooltip
        title={t(item.label)}
        arrow={true}
        placement={localdrawerOpen ? "bottom-start" : "right"}
      >
        <span>{icon}</span>
      </Tooltip>
      {(localdrawerOpen && item.label.length > 27) || !Boolean(icon) ? (
        <Tooltip
          title={item.label}
          arrow={true}
          placement={localdrawerOpen ? "bottom-start" : "right"}
        >
          <ListItemText
            key={code}
            primary={t(item.label)}
            className={classes.link}
            secondary={item.secondaryLabel ?? null}
          ></ListItemText>
        </Tooltip>
      ) : localdrawerOpen ? (
        <ListItemText
          key={code}
          primary={t(item.label)}
          className={classes.link}
          secondary={item.secondaryLabel ?? null}
        ></ListItemText>
      ) : null}
    </ListItem>
  );
};

const SingleListItem: FC<{
  item: NavItemType;
  classes: ReturnType<typeof useStylesSideBar>;
  level: number;
  slimSize?: boolean;
  drawerOpen?: any;
  rootUrl: string;
  dashboardUrl?: string;
  navigate: NavigateFunction;
  handleClickAction?: Function;
}> = ({
  item,
  classes,
  level,
  slimSize,
  drawerOpen,
  rootUrl,
  dashboardUrl,
  navigate,
  handleClickAction,
}) => {
  const [code, setCode] = useState("");
  const { t, i18n } = useTranslation();

  useEffect(() => {
    setCode(i18n.language);
  }, [t]);
  const isActiveMenu = isActiveMenuFromhref(
    window.location?.pathname ?? "",
    item?.href ?? "",
    item?.navigationProps,
    rootUrl,
    dashboardUrl
  );
  if (isActiveMenu) {
    // GeneralAPI.setDocumentName(item.label);
    let titleText = document.title;
    document.title = titleText.split(" - ")[0] + " - " + item.label;
  }
  let labelStart: any =
    (item.label || "").toLowerCase().substring(0, 1) || "circle";

  const icon =
    item.icon.toLowerCase() === "process.gif" || !Boolean(item.icon) ? (
      <ListItemIcon className={classes.listIcon}>
        <FontAwesomeIcon icon={["fas", labelStart]} />
      </ListItemIcon>
    ) : (
      <ListItemIcon className={classes.listIcon}>
        <FontAwesomeIcon icon={["fas", item.icon]} />
      </ListItemIcon>
    );
  const levelClassName =
    level === 1
      ? classes.nestedMenuLevel1
      : level === 2
      ? classes.nestedMenuLevel2
      : "";
  return (
    <ListItem
      button
      // disabled ={item?.allow_open !== "Y"}
      disableGutters
      className={clsx({
        [classes.item]: true,
        [levelClassName]: Boolean(levelClassName),
        [classes.slimList]: Boolean(slimSize),
        [classes.activeMenuItem]: isActiveMenu,
        [classes.drawerIconSize]: !localdrawerOpen,
      })}
      onClick={async (e) => {
        if (
          (e?.ctrlKey || e?.metaKey) &&
          typeof handleClickAction === "function"
        ) {
          handleClickAction(e, item);
          return;
        }
        e.preventDefault();
        if (item.isRouterLink) {
          let path = item.href;
          path =
            item.href?.substring(0, 1) === "/"
              ? item.href.substring(1)
              : item.href;
          if (item.passNavigationPropsAsURLParmas) {
            let urlParms = new URLSearchParams(item?.navigationProps);
            navigate(`${path}?${urlParms.toString()}`);
          } else {
            navigate(`${path}` as string, {
              state: { ...item?.navigationProps },
            });
          }
        } else if (Boolean(item.href)) {
          window.open(item.href, item.rel ?? "_newtab");
        }
      }}
    >
      <Tooltip
        title={item.label}
        arrow={true}
        placement={localdrawerOpen ? "bottom-start" : "right"}
      >
        <span>{icon}</span>
      </Tooltip>
      {(localdrawerOpen && item.label.length > 27) || !Boolean(icon) ? (
        <Tooltip
          title={
            i18n.language === "en"
              ? item.label
              : item.system_code
              ? t(item.system_code, { defaultValue: item.label })
              : t(item.label)
          }
          arrow={true}
          placement={localdrawerOpen ? "bottom-start" : "right"}
        >
          <ListItemText
            key={code}
            primary={
              i18n.language === "en"
                ? item.label
                : item.system_code
                ? t(item.system_code, { defaultValue: item.label })
                : t(item.label)
            }
            className={classes.link}
            secondary={item.secondaryLabel ?? null}
          ></ListItemText>
        </Tooltip>
      ) : localdrawerOpen ? (
        <ListItemText
          key={code}
          primary={
            i18n.language === "en"
              ? item?.label
              : t(
                  item?.navigationProps
                    ? `reportID${item?.system_code ?? ""}`
                    : item?.system_code || item?.label || "",
                  { defaultValue: item?.label ?? "" }
                )
          }
          className={classes.link}
          secondary={item.secondaryLabel ?? null}
        ></ListItemText>
      ) : null}
      {/* <ListItemText
        primary={item.label}
        className={classes.link}
        secondary={item.secondaryLabel ?? null}
      ></ListItemText> */}
    </ListItem>
  );
};

const NestedListItem: FC<{
  item: NavItemType;
  classes: ReturnType<typeof useStylesSideBar>;
  level: number;
  handleDrawerOpen: Function;
  drawerOpen: boolean;
  slimSize?: boolean;
  rootUrl: string;
  dashboardUrl?: string;
  navigate: NavigateFunction;
  handleListItemClick?: (flag: string) => void;
  handleClickAction?: Function;
}> = ({
  item,
  classes,
  level,
  handleDrawerOpen,
  drawerOpen,
  slimSize,
  rootUrl,
  navigate,
  handleListItemClick,
  handleClickAction,
}) => {
  const [code, setCode] = useState("");
  const { t, i18n } = useTranslation();

  useEffect(() => {
    setCode(i18n.language);
  }, [t]);
  const [open, setOpen] = useState(false);
  const handleClick = () => {
    if (!drawerOpen) {
      // handleDrawerOpen();
    }
    setOpen(!open);
  };
  const childrens = item.children?.map((one) => {
    if (Array.isArray(one.children)) {
      return (
        <NestedListItem
          key={one.label}
          item={one}
          classes={classes}
          level={level + 1}
          handleDrawerOpen={handleDrawerOpen}
          drawerOpen={drawerOpen}
          slimSize={slimSize}
          rootUrl={rootUrl}
          navigate={navigate}
          handleListItemClick={handleListItemClick}
          handleClickAction={handleClickAction}
        />
      );
    } else {
      return (
        <SingleListItem
          key={one.label}
          item={one}
          classes={classes}
          level={level + 1}
          slimSize={slimSize}
          rootUrl={rootUrl}
          navigate={navigate}
          handleClickAction={handleClickAction}
        />
      );
    }
  });
  let labelStart: any =
    (item.label || "").toLowerCase().substring(0, 1) || "circle";

  const icon =
    item.icon?.toLowerCase() === "process.gif" || !Boolean(item.icon) ? (
      <ListItemIcon className={classes.listIcon}>
        <FontAwesomeIcon icon={["fas", labelStart]} />
      </ListItemIcon>
    ) : (
      <ListItemIcon className={classes.listIcon}>
        <FontAwesomeIcon icon={["fas", item.icon]} />
      </ListItemIcon>
    );

  const levelClassName =
    level === 1
      ? classes.nestedMenuLevel1
      : level === 2
      ? classes.nestedMenuLevel2
      : "";
  return (
    <>
      <ListItem
        button
        onClick={handleClick}
        disableGutters
        sx={{ position: "relative", overflow: "hidden" }}
        className={
          open
            ? clsx({
                [classes.item]: true,
                [levelClassName]: Boolean(levelClassName),
                [classes.slimList]: Boolean(slimSize),
                [classes.openCurrent]: true,
                [classes.drawerIconSize]: !localdrawerOpen,
              })
            : clsx({
                [classes.item]: true,
                [levelClassName]: Boolean(levelClassName),
                [classes.slimList]: Boolean(slimSize),
                [classes.drawerIconSize]: !localdrawerOpen,
              })
        }
      >
        {typeof handleListItemClick === "function" ? (
          <Button
            className="__more-btn__"
            title={t("OpenScreensList")}
            sx={{
              background: "#ddd",
              outline: "none",
              border: "none",
              padding: 0,
              position: "absolute",
              top: 0,
              right: 0,
              minWidth: "38px",
              height: "20px",
              lineHeight: "10px",
              cursor: "pointer",
              zIndex: 2,
              transition: "all 0.3s ease-in-out",
              borderRadius: "0 0 0 8px",
              boxShadow: "0 1px 2px rgba(0,0,0,.2)",
              opacity: 0,
              pointerEvents: "none",
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleListItemClick(item.label);
            }}
          >
            <MoreHorizIcon fontSize="large" color="secondary" />
          </Button>
        ) : null}

        <Tooltip
          title={t(item.label)}
          arrow={true}
          placement={localdrawerOpen ? "bottom-start" : "right"}
        >
          <span>{icon}</span>
        </Tooltip>
        {/* {icon} */}
        {drawerOpen || !Boolean(icon) ? (
          <>
            <ListItemText
              key={code}
              primary={t(item.label)}
              secondary={item.secondaryLabel ?? null}
              color="primary"
              className={classes.link}
            ></ListItemText>
            {open ? <ExpandLess /> : <ExpandMore />}
          </>
        ) : null}
      </ListItem>

      <Collapse in={open} timeout="auto" unmountOnExit>
        <List
          component="div"
          disablePadding
          className={open ? classes.openList : ""}
        >
          {childrens}
        </List>
      </Collapse>
    </>
  );
};
const isActiveMenuFromhref = (
  location,
  menuhref,
  navigationProps,
  rootUrl,
  dashboardUrl
) => {
  if (
    (location === `/${rootUrl}` || location === `/${rootUrl}/`) &&
    menuhref === dashboardUrl
  ) {
    return true;
  } else if (menuhref === "report") {
    try {
      let urlParms = new URLSearchParams(navigationProps);
      if ("?" + urlParms.toString() === window.location.search) {
        return true;
      }
    } catch (error) {
      console.log(error);
    }
    return false;
  } else if (
    location !== `/${rootUrl}` &&
    location !== "/" &&
    Boolean(menuhref) &&
    location.includes(menuhref)
  ) {
    return true;
  }
  return false;
};
