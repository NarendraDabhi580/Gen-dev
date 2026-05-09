import React, { useEffect, useState } from "react";
import { NavigateFunction } from "react-router-dom";
import { useStyles } from "./style";
import BecomePartnerImg from "../../assets/images/BecomePartnerImg.svg";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuOutlinedIcon from "@mui/icons-material/MenuOutlined";
import { styled, alpha } from "@mui/material/styles";
import {
  AppBar,
  Avatar,
  Box,
  IconButton,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  tooltipClasses,
  useMediaQuery,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { fontWeight, padding } from "@mui/system";

interface AppbarWrapperProps {
  handleDrawerOpen: Function;
  handleDrawerClose: Function;
  open: boolean;
  authState: any;
  LanguageComponent?: React.ComponentType<any>;
  SearchComponent?: React.ComponentType<any>;
  dashboardUrl?: string;
  logos?: any;
  bankLogo?: any;
  profilePic?: string;
  handleLogout?: Function;
  handleProfile?: Function;
  navigate: NavigateFunction;
  hideGreetings?: boolean;
  menuIconConfig?: {
    menuIconPosition?: "left" | "right";
    OpenIconComponent?: React.ReactNode;
    CloseIconComponent?: React.ReactNode;
  };
  optionalComponents?: {
    Component: React.ComponentType<any>;
    props?: { [key: string]: any };
  }[];
  /**
   * Accepts useIdleTimer instance
   */
  idleTimer?: any;
}

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  padding: "0 0 2.5px 0",
}));

const LogoContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1),
  minWidth: "fit-content",
}));

const CompanyLogo = styled(Avatar)(({ theme }) => ({
  backgroundColor: "white",
  width: 35,
  height: 35,
}));

const BankInfoContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(2),
  marginLeft: theme.spacing(3),
  [theme.breakpoints.down("md")]: {
    marginLeft: theme.spacing(1),
    gap: theme.spacing(1),
  },
}));

const BankInfoText = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  color: "white",
}));

const Search = styled("div")(({ theme }) => ({
  position: "relative",
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.white, 0.15),
  "&:hover": {
    backgroundColor: alpha(theme.palette.common.white, 0.25),
  },
  marginLeft: 0,
  width: "100%",
  [theme.breakpoints.up("sm")]: {
    width: "auto",
  },
}));

const RightSection = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1),
  marginLeft: "auto",
}));

const GreetingText = styled(Typography)(({ theme }) => ({
  color: "var(--theme-color3)",
  fontSize: "14px",
  marginRight: theme.spacing(1),
  [theme.breakpoints.down("md")]: {
    display: "none",
  },
}));

export const AppbarWrapper: React.FC<AppbarWrapperProps> = ({
  handleDrawerOpen,
  handleDrawerClose,
  open,
  authState,
  LanguageComponent,
  SearchComponent,
  dashboardUrl,
  logos,
  bankLogo,
  profilePic,
  handleLogout,
  handleProfile,
  navigate,
  hideGreetings,
  menuIconConfig = {},
  optionalComponents = [],
  idleTimer,
  // menuIconPosition = "left",
}) => {
  const above1300 = useMediaQuery("(min-width:1300px)");
  const classes = useStyles();
  const { t } = useTranslation();
  const [countdownMessage, setCountdownMessage] = useState("");
  const [blinker, setBlinker] = useState(0);
  const {
    CloseIconComponent,
    OpenIconComponent,
    menuIconPosition = "right",
  } = menuIconConfig;

  const LightTooltip = styled(({ className, ...props }: any) => (
    <Tooltip {...props} classes={{ popper: className }} />
  ))(({ theme }) => ({
    [`& .${tooltipClasses.tooltip}`]: {
      backgroundColor: theme.palette.common.white,
      color: "rgba(0, 0, 0, 0.87)",
      boxShadow: theme.shadows[1],
      fontSize: 13,
    },
  }));
  const Greetings = () => {
    let hours = new Date().getHours();
    let greet;

    if (hours < 12) greet = "morning";
    else if (hours >= 12 && hours <= 16) greet = "afternoon";
    else if (hours >= 16 && hours <= 24) greet = "evening";

    return <span>Good {greet},</span>;
  };

  useEffect(() => {
    if (!idleTimer) return;
    const updateCountdown = () => {
      const remainingTime = idleTimer.getRemainingTime();
      const remainingSeconds = Math.floor(remainingTime / 1000); // Convert to seconds
      if (remainingSeconds <= 30 && remainingSeconds > 0) {
        setCountdownMessage(
          t("sessionTimeoutInSec", {
            remainingSeconds,
          })
        );
        setBlinker((prev) => prev + 1);
      } else {
        setCountdownMessage(""); // Clear the message if more than 30 seconds
        setBlinker(0);
      }
    };
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [idleTimer, t]);

  return (
    <>
      <StyledAppBar position="fixed">
        <Toolbar
          sx={{
            minHeight: "64px !important",
          }}
        >
          {/* Left Section - Logo and Menu */}
          <LogoContainer
            sx={{
              flexDirection:
                menuIconPosition === "left" ? "row" : "row-reverse",
            }}
          >
            <CompanyLogo sx={{ width: "95px", borderRadius: 0 }}>
              {Boolean(bankLogo) && (
                <div>
                  <img
                    src={bankLogo ?? ""}
                    alt="bank_logo"
                    className={classes.logo}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(dashboardUrl ?? "./dashboard");
                    }}
                  />
                  <p className={classes.version01}>{logos?.version}</p>
                </div>
              )}
            </CompanyLogo>
          </LogoContainer>

          {/* Bank Information - Hidden on mobile */}
          <BankInfoContainer>
            <Stack direction="row" spacing={1}>
              <Box className={classes.heading_user_img_border}>
                <Avatar
                  sx={{ borderRadius: "25px", width: "95px" }}
                  className={classes.heading_user_img}
                  alt="Remy Sharp"
                  src={Boolean(logos?.bank) ? logos?.bank : BecomePartnerImg}
                />
              </Box>
            </Stack>
            <BankInfoText>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: "bold",
                  fontSize: {
                    xs: "10px",
                    sm: "11px",
                    md: "12px",
                    lg: "15px",
                    xl: "15px",
                  },
                  lineHeight: 1.2,
                  overflow: "hidden",
                  textOverflow: "unset",
                  whiteSpace: "unset",
                  color: "var(--theme-color1)",
                  marginBottom: "6px",
                }}
              >
                {authState?.companyName || ""}
              </Typography>

              <Typography
                variant="caption"
                sx={{
                  fontSize: { xs: "8px", sm: "9px", md: "10px" },
                  opacity: 0.9,
                  color: "var(--theme-color3)",
                  lineHeight: 1.2,
                }}
              >
                {t("Branch")}:{authState?.user?.branchCode ?? "001 "}-
                {authState?.user?.branch ?? ""}
                {authState?.user?.isClosedBranch && (
                  <Typography
                    sx={{
                      fontSize: { xs: "8px", sm: "9px", md: "10px" },
                      opacity: 0.9,
                      lineHeight: 1.2,
                      fontWeight: "bold",
                      color: "#f00",
                    }}
                    component={"span"}
                  >
                    {" [CLOSED]"}
                  </Typography>
                )}
              </Typography>

              <Typography
                variant="caption"
                sx={{
                  fontSize: { xs: "8px", sm: "9px", md: "10px" },
                  opacity: 0.9,
                  color: "var(--theme-color3)",
                  lineHeight: 1.2,
                }}
              >
                {t("WorkingDate")}:{" "}
                {Boolean(authState?.workingDate)
                  ? checkDateAndDisplay(
                      format(new Date(authState?.workingDate), "dd/MM/yyyy")
                      // authState?.workingDate ?? ""
                    )
                  : "not found"}{" "}
                {t("LastLoginDate")} :{" "}
                {checkDateAndDisplay(authState?.user?.lastLogin ?? "")}
              </Typography>
            </BankInfoText>
          </BankInfoContainer>

          {/* Right Section */}
          <RightSection>
            <Stack alignItems={"flex-end"}>
              <Stack direction={"row"} gap={"1rem"}>
                <Typography
                  key={blinker}
                  className={classes.blinkHard}
                  fontSize={"15px"}
                  color={"#1C1C1C"}
                >
                  {countdownMessage}
                </Typography>
                {!hideGreetings ? (
                  <GreetingText>
                    {Greetings()} {authState?.user?.id ?? ""} 👋
                  </GreetingText>
                ) : null}
              </Stack>
              <Stack direction="row" alignItems={"center"}>
                {/* Search - Responsive */}
                {SearchComponent ? (
                  <Search>
                    <SearchComponent />
                  </Search>
                ) : null}

                {/* Language Selector - Hidden on small screens */}
                {LanguageComponent ? <LanguageComponent /> : null}

                {/* User Actions */}
                <Box
                  display={"flex"}
                  justifyContent={"space-between"}
                  gap={"0.8rem"}
                  padding={"0 0.5rem"}
                  alignItems={"center"}
                >
                  {optionalComponents.map((component) => {
                    let componentProps = { ...component.props };
                    if (Array.isArray(componentProps)) componentProps = {};
                    return <component.Component {...component.props} />;
                  })}

                  {above1300 && (
                    <Tooltip title="Logout" placement="bottom" arrow>
                      <IconButton
                        onClick={() =>
                          typeof handleLogout === "function"
                            ? handleLogout()
                            : null
                        }
                        color="error"
                        sx={{
                          backgroundColor: "rgba(235, 237, 238, 0.45)",
                          borderRadius: "10px",
                          height: "36px",
                          width: !above1300 ? "100%" : "auto",
                          padding: "0 8px",
                          "&:hover": {
                            background: "var(--theme-color2)",
                            boxShadow:
                              "rgba(0, 0, 0, 0.16) 0px 3px 6px, rgba(0, 0, 0, 0.23) 0px 3px 6px",
                            transition: "all 0.2s ease",
                          },
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                        aria-label="logout"
                      >
                        <LogoutIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </Stack>
            </Stack>

            {/* User Avatar */}
            <Stack direction="row" spacing={4}>
              <Box
                className={classes.heading_user_img_border}
                sx={{ cursor: "pointer" }}
              >
                <LightTooltip
                  title={
                    <>
                      <div>
                        {" "}
                        {t("UserID")}: {authState?.user?.id}
                      </div>
                      <div>
                        {t("Role")} : {authState?.roleName}
                      </div>
                      <div>{t("LastUnsuccessfulLogin")} : ""</div>
                    </>
                  }
                  placement="bottom-start"
                >
                  <Avatar
                    className={classes.heading_user_img}
                    onClick={() =>
                      typeof handleProfile === "function"
                        ? handleProfile()
                        : null
                    }
                    alt="Remy Sharp"
                    src={profilePic ?? ""}
                  />
                </LightTooltip>
              </Box>
            </Stack>
          </RightSection>
        </Toolbar>
      </StyledAppBar>
    </>
  );
};

export const checkDateAndDisplay = (dateStr: string) => {
  // const dt = new Date(dateStr);
  // //@ts-ignore
  // if (dt instanceof Date && !isNaN(dt)) {
  //   return dt.toDateString();
  // }
  if (Boolean(dateStr)) {
    return dateStr;
  }
  return "N/A";
};
