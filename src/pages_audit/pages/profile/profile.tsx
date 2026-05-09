import {
  Avatar,
  Box,
  Dialog,
  Grid,
  IconButton,
  Paper,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import {
  AccountCircleOutlined,
  ArticleOutlined,
  Close,
  HowToRegOutlined,
  LockResetOutlined,
  PaletteOutlined,
  PhotoCamera,
  SettingsAccessibilityOutlined,
} from "@mui/icons-material";

import { useContext, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation } from "react-query";
import { useNavigate } from "react-router-dom";

import { AuthContext } from "pages_audit/auth";
import * as API from "./api";

import USER_PROFILE_DEFAULT from "assets/images/USER_PROFILE_DEFAULT.png";

import DynamicTheme from "app/audit/dynamictheme";
import { AllowedAccess } from "./allowedAccess";
import { ChangePassword } from "./changePassword";
import { PersonalizeDash } from "./personalizeDash";
import { ProfilePhotoUpdate } from "./profilePhotoUpload";
import { UserDetail } from "./userDetail";

import {
  formatCurrency,
  getCurrencySymbol,
  GradientButton,
  usePropertiesConfigContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { format } from "date-fns";

const radius = "24px";
const shadow = "0 20px 40px rgba(0,0,0,0.08)";

export const Profile = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const authController = useContext(AuthContext);
  const userID = authController.authState?.user?.id;

  const fileUploadControl = useRef<any>(null);

  const [value, setValue] = useState("tab1");
  const [themeOpen, setThemeOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const [profileUpdate, setProfileUpdate] = useState(false);
  const [filesdata, setFilesData] = useState<any[]>([]);
  const [ProfilePictureURL, setProfilePictureURL] = useState<string | null>(
    null
  );

  /* ================= HANDLERS ================= */
  const handleNavigate = () => {
    navigate("/EnfinityCore/dashboard");
  };

  const handleClearCacheAndReload = async () => {
    try {
      if ("caches" in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map((name) => caches.delete(name)));
      }
      const url = new URL(window.location.href);
      url.searchParams.set("_t", Date.now().toString());
      window.location.href = url.href;
    } catch (error) {
      console.error("Error clearing cache:", error);
      window.location.reload();
    }
  };

  const queryData: any = useMutation("GETEMPLOYEEDTL", () =>
    API.getUserDetails({ userID })
  );

  useEffect(() => {
    queryData.mutate();
  }, []);

  useEffect(() => {
    if (queryData.data?.PROFILE_PHOTO) {
      const blob = utilFunction.base64toBlob(queryData.data.PROFILE_PHOTO);
      const url = URL.createObjectURL(blob);
      setProfilePictureURL(url);
      authController?.setProfileImage(url);
    }
  }, [queryData.data]);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length) {
      setFilesData(files);
      setProfileUpdate(true);
    }
  };

  const handleProfileUploadClose = (flag, imgdata) => {
    if (
      Boolean(flag) &&
      flag === "Y" &&
      typeof imgdata === "object" &&
      Boolean(imgdata)
    ) {
      let url =
        typeof imgdata === "object" && Boolean(imgdata)
          ? URL.createObjectURL(imgdata)
          : "";
      setProfilePictureURL(url);
      authController?.setProfileImage(url);
    }
    setProfileUpdate(false);
  };
  const customParameter = usePropertiesConfigContext();

  const {
    commonDateFormat,
    dynamicAmountSymbol,
    currencyFormat,
    decimalCount,
  } = customParameter;
  const valueFormatedCurrency = (DR_CASE_LIMIT) => {
    const formattedValue = formatCurrency(
      parseFloat(DR_CASE_LIMIT),
      getCurrencySymbol(dynamicAmountSymbol),
      currencyFormat,
      decimalCount
    );
    return formattedValue;
  };

  const DataRow = ({
    label,
    value,
    isStatus = false,
    isLimit = false,
    isCurrency = false,
  }: any) => (
    <Grid item xs={12} md={6}>
      <Box sx={{ display: "flex", alignItems: "center", py: 0.8, px: 1 }}>
        <Typography
          sx={{
            width: "40%",
            fontSize: "0.85rem",
            color: "#64748b",
            fontWeight: 600,
          }}
        >
          {label}
        </Typography>
        <Typography sx={{ width: "5%", color: "#64748b", fontWeight: 600 }}>
          :
        </Typography>
        <Box sx={{ width: "55%", display: "flex", alignItems: "center" }}>
          {isStatus ? (
            <Box
              sx={{
                px: 1.5,
                py: 0.2,
                borderRadius: "20px",
                fontSize: "0.7rem",
                fontWeight: 700,
                bgcolor: value ? "rgba(34,197,94,0.12)" : "#f1f5f9",
                color: value ? "#16a34a" : "#94a3b8",
              }}
            >
              {value ? "Active" : "Inactive"}
            </Box>
          ) : (
            <Typography
              sx={{ fontSize: "0.85rem", fontWeight: 800, color: "#0f172a" }}
            >
              {value || "—"}
            </Typography>
          )}
        </Box>
      </Box>
    </Grid>
  );
  return (
    <Box
      sx={{
        bgcolor: "#f8fafc",
        py: { xs: 1, md: 1 },
        px: { xs: 1, md: 2 },
        minHeight: "75vh",
      }}
    >
      {/* ================= HEADER ================= */}
      <Box
        sx={{
          position: "relative",
          minHeight: "55px",
          px: 2,
          py: { xs: 1, md: 1 },
          borderRadius: "10px",
          background:
            "var(--theme-color5, linear-gradient(135deg, #6366F1, #4338CA))",
          boxShadow: shadow,
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: "center",
          justifyContent: "space-between",
          gap: { xs: 1.5, sm: 0 },
          mb: 2,
        }}
      >
        <Typography
          variant="h5"
          color="#fff"
          fontWeight={550}
          sx={{
            letterSpacing: "1px",
            fontSize: { xs: "1.2rem", md: "1.5rem" },
          }}
        >
          {t("profileMyProfile").toUpperCase()}
        </Typography>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          <Box
            sx={{ display: "flex", alignItems: "center", position: "relative" }}
          >
            {themeOpen && (
              <Box
                sx={{
                  position: "absolute",
                  right: { md: "55px", sm: "-223px" },
                  top: { sm: "53px", md: -5 },
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  bgcolor: "rgba(255, 255, 255, 0.95)",
                  backdropFilter: "blur(10px)",
                  borderRadius: "30px",
                  px: 2,
                  py: 0.5,
                  boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
                  zIndex: 10,
                  border: "1px solid rgba(255,255,255,0.3)",
                  whiteSpace: "nowrap",
                }}
              >
                <DynamicTheme />
              </Box>
            )}

            <Tooltip title="Custom Theme">
              <IconButton
                onClick={() => setThemeOpen(!themeOpen)}
                sx={{
                  color: "#fff",
                  bgcolor: themeOpen
                    ? "rgba(255,255,255,0.3)"
                    : "rgba(255,255,255,0.15)",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.25)" },
                  zIndex: 11,
                }}
              >
                {themeOpen ? <Close /> : <PaletteOutlined />}
              </IconButton>
            </Tooltip>
          </Box>

          <GradientButton
            onClick={handleClearCacheAndReload}
            starticon="Cached"
            sx={{
              height: "38px",
              px: 2,
              borderRadius: "10px",
              fontSize: "0.75rem",
              color: "#fff",
              display: { md: "flex" },
            }}
          >
            {t("Reload")}
          </GradientButton>

          <GradientButton
            onClick={handleNavigate}
            endicon="CancelOutlined"
            sx={{
              height: "38px",
              px: 2,
              fontSize: { md: " 0.75rem" },
              borderRadius: "10px",
              color: "#fff",
            }}
          >
            {t("Close")}
          </GradientButton>
        </Box>
      </Box>

      <Grid container spacing={2}>
        {/* ================= SIDEBAR ================= */}
        <Grid item xs={12} md={2.5}>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: radius,
              bgcolor: "#fff",
              boxShadow: "0 10px 25px rgba(0,0,0,0.03)",
              position: { md: "sticky" },
              top: 20,
              minHeight: { md: "80vh" },
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "row", md: "column" },
                alignItems: "center",
                mb: { xs: 2, md: 4 },
                gap: { xs: 2, md: 0 },
              }}
            >
              <Box sx={{ position: "relative", mb: { xs: 0, md: 2 } }}>
                <Avatar
                  src={ProfilePictureURL || USER_PROFILE_DEFAULT}
                  onClick={() => setIsPreviewOpen(true)}
                  sx={{
                    width: { xs: 70, md: 140 },
                    height: { xs: 70, md: 140 },
                    cursor: "pointer",
                    border: "4px solid #fff",
                    boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
                  }}
                />
                <IconButton
                  onClick={() => fileUploadControl.current.click()}
                  sx={{
                    position: "absolute",
                    bottom: 0,
                    right: 0,
                    bgcolor: "var(--theme-color1, #6366F1)",
                    color: "#fff",
                    width: 28,
                    height: 28,
                    border: "2px solid #fff",
                  }}
                  size="small"
                >
                  <PhotoCamera sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>
              <Box sx={{ textAlign: { xs: "left", md: "center" } }}>
                <Typography
                  variant="h6"
                  fontWeight={700}
                  color="#1e293b"
                  sx={{ fontSize: { xs: "1rem", md: "1.3rem" } }}
                >
                  {queryData?.data?.USERNAME || "User Name"}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    fontWeight: 600,
                    fontSize: "1rem",
                  }}
                >
                  {queryData?.data?.USER_LEVEL || "User"}
                </Typography>
              </Box>
            </Box>

            <Tabs
              orientation={isMobile ? "horizontal" : "vertical"}
              variant={isMobile ? "scrollable" : "standard"}
              scrollButtons={isMobile ? "auto" : false}
              value={value}
              onChange={(e, val) => setValue(val)}
              sx={{
                "& .MuiTabs-indicator": { display: "none" },
                "& .MuiTab-root": {
                  minHeight: 48,
                  mb: { xs: 0, md: 1 },
                  borderRadius: "12px",
                  justifyContent: "flex-start",
                  color: "#64748b",
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: { xs: "0.8rem", md: "1rem" },
                  "&:hover": {
                    bgcolor: "#f1f5f9",
                    boxShadow: "rgba(0, 0, 0, 0.24) 0px 3px 8px;",
                    color: "var(--theme-color1, #6366F1)",
                  },
                },
                "& .Mui-selected": {
                  bgcolor: "var(--theme-color1, #6366F1) !important",
                  color: "#fff !important",
                },
              }}
            >
              <Tab
                icon={<AccountCircleOutlined />}
                iconPosition="start"
                label={t("Personal Details")}
                value="tab1"
              />
              <Tab
                icon={<ArticleOutlined />}
                iconPosition="start"
                label={t("profileActivityDetails")}
                value="tab2"
              />
              <Tab
                icon={<HowToRegOutlined />}
                iconPosition="start"
                label={t("Allowed Access")}
                value="tab3"
              />
              <Tab
                icon={<LockResetOutlined />}
                iconPosition="start"
                label={t("Change Password")}
                value="tab4"
              />
              <Tab
                icon={<SettingsAccessibilityOutlined />}
                iconPosition="start"
                label={t("Personalize dashboard")}
                value="tab5"
              />
            </Tabs>
          </Paper>
        </Grid>

        {/* ================= CONTENT AREA ================= */}
        <Grid item xs={12} md={9.5}>
          <Box
            sx={{
              p: 2,
              borderRadius: "20px",
              bgcolor: "#ffffff",
              boxShadow: "0 8px 30px rgba(0,0,0,0.04)",
              height: { sm: "50vh", md: "80vh" },
              overflowY: "auto",
            }}
          >
            {value === "tab1" && (
              <>
                <Box
                  sx={{
                    mb: 3,
                    display: "flex",
                    alignItems: "center",
                    gap: 1.1,
                  }}
                >
                  <AccountCircleOutlined
                    sx={{ fontSize: "1.8rem", color: "var(--theme-color1)" }}
                  />
                  <Typography
                    sx={{
                      fontWeight: "800",
                      fontSize: "1.6rem",
                      color: "#0f172a",
                    }}
                  >
                    {t("Account Information")}
                  </Typography>
                </Box>

                <Grid container spacing={0.5}>
                  <DataRow
                    label={t("UserID")}
                    value={queryData.data?.USER_ID}
                  />
                  <DataRow
                    label={t("UserGroup")}
                    value={queryData.data?.GROUP_NAME}
                  />
                  <DataRow
                    label={t("MobileNo")}
                    value={queryData.data?.MOBILE_NUMBER}
                  />
                  <DataRow
                    label={t("CustomerId")}
                    value={queryData.data?.CUSTOMER_ID}
                  />
                  <DataRow
                    label={t("DefaultBranch")}
                    value={queryData.data?.DEFAULT_BRANCH}
                  />
                  <DataRow
                    label={t("EmployeeId")}
                    value={queryData.data?.EMP_ID}
                  />
                  <DataRow
                    label={t("EmailId")}
                    value={queryData.data?.EMAIL_ID}
                  />
                  <DataRow
                    label={t("profileLastUnsuccessfullLogin")}
                    value={
                      queryData.data?.LAST_FAILED_LOGIN
                        ? format(
                            new Date(queryData.data.LAST_FAILED_LOGIN),
                            commonDateFormat || "dd/MM/yyyy"
                          )
                        : "—"
                    }
                  />
                  <DataRow
                    label={t("AllowedRelease")}
                    value={queryData.data?.ALLOW_RELEASE}
                    isStatus={true}
                  />
                  <DataRow
                    label={t("Signature")}
                    value={queryData.data?.VIEW_SIGNATURE}
                    isStatus={true}
                  />
                </Grid>

                {/* DEBIT LIMITS */}
                <Typography
                  sx={{
                    mt: 3,
                    mb: 1,
                    fontWeight: 800,
                    fontSize: "1.3rem",
                    color: "var(--theme-color1)",
                    letterSpacing: "0.5px",
                  }}
                >
                  {t("DebitTransactionLimit")}
                </Typography>
                <Box sx={{ height: "1px", bgcolor: "#f1f5f9", mb: 2 }} />
                <Grid container spacing={0.5}>
                  <DataRow
                    label={t("CashwithdrawalLimit")}
                    value={valueFormatedCurrency(queryData.data?.DR_CASE_LIMIT)}
                    isLimit={true}
                    isCurrency={true}
                  />
                  <DataRow
                    label={t("ClearingLimit")}
                    value={valueFormatedCurrency(
                      queryData.data?.DR_CLEARING_LIMIT
                    )}
                    isLimit={true}
                    isCurrency={true}
                  />
                  <DataRow
                    label={t("TransferLimit")}
                    value={valueFormatedCurrency(
                      queryData.data?.DR_TRANSFER_LIMIT
                    )}
                    isLimit={true}
                    isCurrency={true}
                  />
                </Grid>

                {/* CREDIT LIMITS */}
                <Typography
                  sx={{
                    mt: 3,
                    mb: 1,
                    fontWeight: 800,
                    fontSize: "1.3rem",
                    color: "var(--theme-color1)",
                    letterSpacing: "0.5px",
                  }}
                >
                  {t("CreditTransactionLimit")}
                </Typography>
                <Box sx={{ height: "1px", bgcolor: "#f1f5f9", mb: 2 }} />
                <Grid container spacing={0.5}>
                  <DataRow
                    label={t("CashRecieptLimit")}
                    value={valueFormatedCurrency(queryData.data?.CR_CASE_LIMIT)}
                    isLimit={true}
                  />
                  <DataRow
                    label={t("ClearingLimit")}
                    value={valueFormatedCurrency(
                      queryData.data?.CR_CLEARING_LIMIT
                    )}
                    isLimit={true}
                  />
                  <DataRow
                    label={t("TransferLimit")}
                    value={valueFormatedCurrency(
                      queryData.data?.CR_TRANSFER_LIMIT
                    )}
                    isLimit={true}
                  />
                </Grid>
              </>
            )}
            {value === "tab2" && <UserDetail />}
            {value === "tab3" && <AllowedAccess />}
            {value === "tab4" && <ChangePassword />}
            {value === "tab5" && <PersonalizeDash />}
          </Box>
        </Grid>
      </Grid>

      {/* ================= MODALS & INPUTS ================= */}
      <Dialog
        open={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        PaperProps={{ style: { maxWidth: "50vh" } }}
        fullWidth
      >
        <Box sx={{ position: "relative", p: 0.5, bgcolor: "#000" }}>
          <IconButton
            onClick={() => setIsPreviewOpen(false)}
            sx={{
              position: "absolute",
              right: 10,
              top: 10,
              color: "#fff",
              bgcolor: "rgba(0,0,0,0.4)",
            }}
          >
            <Close />
          </IconButton>
          <img
            src={ProfilePictureURL || USER_PROFILE_DEFAULT}
            alt="Preview"
            style={{ width: "100%", maxHeight: "80vh", objectFit: "contain" }}
          />
        </Box>
      </Dialog>
      {profileUpdate && (
        <ProfilePhotoUpdate
          open={profileUpdate}
          onClose={handleProfileUploadClose}
          files={filesdata}
          userID={userID}
        />
      )}
      <input
        hidden
        type="file"
        ref={fileUploadControl}
        onChange={handleFileSelect}
        accept=".png,.jpg,.jpeg"
      />
    </Box>
  );
};
