import { useContext, useEffect, useRef, useState } from "react";
import {
  AppBar,
  Box,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Toolbar,
  Typography,
} from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";
import GroupAddIcon from "@mui/icons-material/GroupAdd";
import HomeIcon from "@mui/icons-material/Home";
import VideoLabelIcon from "@mui/icons-material/VideoLabel";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import FingerprintIcon from "@mui/icons-material/Fingerprint";
import { StepIconProps } from "@mui/material/StepIcon";
import { useLocation, useNavigate } from "react-router-dom";
import AccessWrapper from "./applicationAccess";
import OnBoard from "./userOnboard";
import { SecurityContext } from "../context/SecuityForm";
import { AuthContext } from "pages_audit/auth";
import { useMutation, useQuery } from "react-query";
import * as API from "../api";
import BranchAccessRights from "./branchAccess";
import { ProductAccess } from "./productAccess";
import LoginShift from "./loginShiftAccess";
import BiometricLogins from "./bioMetricLogin";

import {
  ColorlibConnector,
  ColorlibStepIconRoot,
  GradientButton,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { enqueueSnackbar } from "notistack";
import { LoginShiftConfirmation } from "../../userSecurityConfirmation/loginShiftConfirmation";
import { BiometricLoginConfirmation } from "../../userSecurityConfirmation/biometricLoginConfirmation";
import { t } from "i18next";
import SecurityUserAuditDetails from "../../userSecurityConfirmation/SecurityUserAuditDetails";
const CombinedStepper = ({ defaultView, flag }) => {
  let currentPath = useLocation().pathname;
  const navigate = useNavigate();
  const {
    userState,
    setActiveStep,
    resetAllData,
    setIsBackButton,
    dispatchCommon,
  } = useContext(SecurityContext);
  const userRef = useRef(userState);
  userRef.current = userState;
  const { state: rows } = useLocation();
  const UserName = rows?.[0]?.data?.USER_NAME;
  const check = rows?.[0]?.data?.LAST_ENTERED_BY;
  const UserId = userState?.formData?.USER_NAME;
  const submitEventRef = useRef(null);
  const appGridRef = useRef<any>(null);
  const branchGridRef = useRef<any>(null);
  const prodGridRef = useRef<any>(null);
  const loginShiftGridRef = useRef<any>(null);
  const loginBiometricRef = useRef<any>(null);
  const [disableButton, setDisableButton] = useState(false);
  const [Modes, setModes] = useState(defaultView);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const canEditSecurityUser = Number(authState?.role) >= 4;
  const [openDilogue, setOpenDilogue] = useState(false);
  const byPassRef = useRef(false);
  const steps = [
    "UserOnboarding",
    "ApplicationAccessRights",
    "BranchAccessRights",
    "ProductAccessRights",
    "LoginShift",
    "BiometricAccess",
  ];
  const translatedSteps = steps?.map((step) => t(step));
  const icons = {
    1: <VideoLabelIcon />,
    2: <PersonAddIcon />,
    3: <HomeIcon />,
    4: <GroupAddIcon />,
    5: <SettingsIcon />,
    6: <FingerprintIcon />,
  };
  const FormData = useRef<any>(null);
  const { data } = useQuery<any, any>(["getAduserParavalue"], () =>
    API.getAduserParavalue({
      comp_cd: authState?.companyID ?? "",
      branch_cd: authState?.user?.branchCode ?? "",
    })
  );
  const addMutation = useMutation(API.saveuserdata, {
    onError: async (error: any) => {
      let errorMsg = "Unknown Error occurred";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      CloseMessageBox();
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
    },
    onSuccess: async (data) => {
      CloseMessageBox();
      //@ts-ignore
      enqueueSnackbar(data, {
        variant: "success",
      });
      resetAllData();
      setActiveStep(0);
      navigate("/EnfinityCore/master/security-user");
    },
  });

  const editMutation = useMutation(API.UpdateDMLData, {
    onError: async (error: any) => {
      let errorMsg = "Unknown Error occurred";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      CloseMessageBox();
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
    },
    onSuccess: async (data) => {
      CloseMessageBox();
      enqueueSnackbar(data, {
        variant: "success",
      });
      resetAllData();
      setActiveStep(0);
      navigate("/EnfinityCore/master/security-user");
    },
  });

  const confirmation = useMutation(API.confirmSecurityUserData, {
    onSuccess: (response) => {
      enqueueSnackbar(response, { variant: "success" });
      CloseMessageBox();
      resetAllData();
      setActiveStep(0);
      navigate("/EnfinityCore/master/security-user-confirmation");
    },
    onError: (error: any) => {
      enqueueSnackbar(error?.error_msg ?? "error", { variant: "error" });
      CloseMessageBox();
    },
  });

  function ColorlibStepIcon(props: StepIconProps) {
    const { active, completed, className } = props;
    const icon = icons[String(props.icon)];

    return (
      <ColorlibStepIconRoot
        ownerState={{ completed, active }}
        className={className}
      >
        {icon}
      </ColorlibStepIconRoot>
    );
  }
  const SaveData = async () => {
    byPassRef.current = false;
    const grids = [
      userRef?.current?.formData,
      userRef?.current?.appContextData,
      userRef?.current?.branchContextData,
      userRef?.current?.productContextData,
      userState?.grid4,
      userRef?.current?.grid5,
    ];

    const gridConditions = [
      "isNewRow",
      "isDeleteRow",
      "isUpdatedRow",
      "_UPDATEDCOLUMNS",
    ];

    const hasChanges = grids.some((grid) =>
      gridConditions.some((cond) => grid?.[cond]?.length > 0)
    );
    if (!hasChanges && flag === "editMode") {
      await MessageBox({
        messageTitle: "Alert",
        message: "YouHaveNotMadeAnyChangesYet",
        buttonNames: ["Ok"],
        icon: "WARNING",
      });
      return;
    }
    const btnName = await MessageBox({
      message: "SaveData",
      messageTitle: "Confirmation",
      buttonNames: ["Yes", "No"],
      icon: "CONFIRM",
      loadingBtnName: ["Yes"],
    });
    if (btnName === "Yes") {
      if (flag === "addMode") {
        addMutation.mutate({
          onboard: userRef?.current?.formData,
          applicationdata: userRef?.current?.appContextData,
          branchdata: userRef?.current?.branchContextData,
          productdata: userRef?.current?.productContextData,
          loginshiftdata: userRef?.current?.grid4,
          biometricdata: userRef?.current?.grid5,
        });
      } else {
        editMutation.mutate({
          onboard: userRef?.current?.formData,
          applicationdata: userRef?.current?.appContextData,
          branchdata: userRef?.current?.branchContextData,
          productdata: userRef?.current?.productContextData,
          loginshiftdata: userState?.grid4,
          biometricdata: userRef?.current?.grid5,
        });
      }
    }
  };
  const accept = async () => {
    if (
      (check || "").toLowerCase() === (authState?.user?.id || "").toLowerCase()
    ) {
      enqueueSnackbar("You can not accept your own entry.", {
        variant: "warning",
      });
      CloseMessageBox();
    } else {
      const Accept = await MessageBox({
        messageTitle: "Confirmation",
        message: "Do you want to accept this Request?",
        icon: "CONFIRM",
        buttonNames: ["Yes", "No"],
        loadingBtnName: ["Yes"],
      });
      if (Accept === "Yes") {
        confirmation.mutate({
          confirm: "Y",
          usera_name: UserName ?? "",
        });
      }
    }
  };
  const reject = async () => {
    if (
      (check || "").toLowerCase() === (authState?.user?.id || "").toLowerCase()
    ) {
      enqueueSnackbar("You can not reject your own entry.", {
        variant: "warning",
      });
      CloseMessageBox();
    } else {
      const Accept = await MessageBox({
        messageTitle: "Confirmation",
        message: "Do you want to reject this Request?",
        icon: "CONFIRM",
        buttonNames: ["Yes", "No"],
        loadingBtnName: ["Yes"],
      });
      if (Accept === "Yes") {
        confirmation.mutate({
          confirm: "R",
          usera_name: UserName ?? "",
        });
      }
    }
  };
  const handleComplete = async (
    e,
    tabIndex: number = userState?.activeStep,
    byPass = false
  ) => {
    submitEventRef.current = e;
    if (flag === "addMode") {
      if (userState?.activeStep === 0) {
        FormData?.current?.handleSubmit(e, tabIndex);
      } else if (userState?.activeStep === 1) {
        let appData = appGridRef?.current?.cleanData?.();
        dispatchCommon("commonType", { appUpdatedData: appData });
        const updatedNewRecords = appData
          .filter(
            (row) => row?.LOGIN_ACCESS === true || row?.LOGIN_ACCESS === "Y"
          )
          .map((row) => {
            return row;
          });
        if (updatedNewRecords.length === 0) {
          await MessageBox({
            messageTitle: "ValidationFailed",
            message: t("Atleastoneapplicationaccessrightshouldbegiventouser"),
            icon: "ERROR",
            buttonNames: ["Ok"],
          });
          return;
        }
        const filtered = appData?.map((row) => ({
          USER_NAME: UserId,
          APP_NM: row?.APP_NM,
          LOGIN_ACCESS:
            row?.LOGIN_ACCESS === true
              ? "Y"
              : row?.LOGIN_ACCESS === false
              ? "N"
              : row?.LOGIN_ACCESS,
          APP_TRAN_CD: row?.TRAN_CD,
        }));
        let OldData = [];
        const CompareData = utilFunction.transformDetailDataForDML(
          OldData ?? [],
          filtered,
          ["APP_NM"]
        );
        dispatchCommon("commonType", { appContextData: CompareData });
        if (updatedNewRecords.length > 0) {
          setActiveStep(tabIndex);
        }
      } else if (userState?.activeStep === 2) {
        let branchData = branchGridRef?.current?.cleanData?.();
        dispatchCommon("commonType", { branchUpdatedData: branchData });
        let OldRecord = [];
        const updatedNewRecords = branchData
          .filter(
            (row) =>
              row?.LOGIN_ACCESS === true ||
              row?.LOGIN_ACCESS === "Y" ||
              row?.REPORT_ACCESS === true ||
              row?.REPORT_ACCESS === "Y"
          )
          .map((row) => {
            return row;
          });
        if (updatedNewRecords.length === 0) {
          await MessageBox({
            messageTitle: "ValidationFailed",
            message: t("Atleastonebranchaccessrightshouldbegiventouser"),
            icon: "ERROR",
            buttonNames: ["Ok"],
          });
          return;
        }
        const filteredUpdatedrecords = updatedNewRecords.map((row) => ({
          COMP_CD: row?.COMP_CD,
          USER_NAME: UserId,
          LOGIN_ACCESS: row?.LOGIN_ACCESS ? "Y" : "N",
          REPORT_ACCESS: row?.REPORT_ACCESS ? "Y" : "N",
          BRANCH_CD: row?.BRANCH_CD,
        }));
        const CompareData = utilFunction.transformDetailDataForDML(
          OldRecord ?? [],
          filteredUpdatedrecords,
          ["BRANCH_CD"]
        );
        dispatchCommon("commonType", { branchContextData: CompareData });
        if (filteredUpdatedrecords.length > 0) {
          setActiveStep(tabIndex);
        }
      } else if (userState?.activeStep === 3) {
        let proData = prodGridRef?.current?.cleanData?.();
        dispatchCommon("commonType", { productUpdatedData: proData });
        let OldRecord = [];
        const updatedNewRecords = proData
          .filter((row) => row?.ACCESS === "Y" || row?.ACCESS === true)
          .map((row) => {
            return row;
          });
        if (updatedNewRecords.length === 0) {
          await MessageBox({
            messageTitle: "ValidationFailed",
            message: t("Atleastoneproductaccessrightshouldbegiventouser"),
            icon: "ERROR",
            buttonNames: ["Ok"],
          });
          return;
        }
        const filtered = updatedNewRecords.map((row) => ({
          USER_NAME: UserId,
          COMP_CD: row?.COMP_CD,
          BRANCH_CD: row?.BRANCH_CD,
          ACCESS: row?.ACCESS ? "Y" : "N",
          ACCT_TYPE: row?.ACCT_TYPE,
        }));
        const CompareData = utilFunction.transformDetailDataForDML(
          OldRecord ?? [],
          filtered,
          ["ACCT_TYPE"]
        );
        dispatchCommon("commonType", { productContextData: CompareData });
        if (filtered.length > 0) {
          setActiveStep(tabIndex);
        }
      } else if (userState?.activeStep === 4) {
        loginShiftGridRef.current?.handleSubmit(e, tabIndex);
      } else if (userState?.activeStep === 5) {
        let FinalGridData = loginBiometricRef?.current?.cleanData?.();
        let OldRecord = [];
        const filtered = FinalGridData.map((row) => ({
          USER_NAME: row?.USER_NAME,
          FINGER_NM: row?.FINGER_NM,
          FINGER_BIO: row?.FINGER_BIO,
        }));
        const CompareData = utilFunction.transformDetailDataForDML(
          OldRecord ?? [],
          filtered,
          ["FINGER_NM"]
        );
        dispatchCommon("commonType", { grid5: CompareData });
        if (tabIndex !== userState?.activeStep) {
          setActiveStep(tabIndex);
        } else {
          SaveData();
        }
      }
    } else if (flag === "editMode") {
      if (userState?.activeStep === 0) {
        FormData.current?.handleSubmit(e, tabIndex);
      } else if (userState?.activeStep === 1) {
        let FinalGridData = appGridRef?.current?.cleanData?.();
        const finalUpdateCheck = FinalGridData.filter(
          (row) => row?.LOGIN_ACCESS === true || row?.LOGIN_ACCESS === "Y"
        );
        if (finalUpdateCheck.length === 0 && Modes === "edit") {
          await MessageBox({
            messageTitle: "ValidationFailed",
            message: t("Atleastoneapplicationaccessrightshouldbegiventouser"),
            icon: "ERROR",
            buttonNames: ["Ok"],
          });
          return;
        }
        dispatchCommon("commonType", { appUpdatedData: FinalGridData });
        const Newfiltered = FinalGridData.filter(
          (row) => !row?._isNewRow === true
        ).map((row) => {
          return row;
        });
        const NewFilter = Newfiltered.map((row) => ({
          APP_NM: row?.APP_NM,
          APP_TRAN_CD: row?.APP_TRAN_CD,
          LOGIN_ACCESS:
            row?.LOGIN_ACCESS === true
              ? "Y"
              : row?.LOGIN_ACCESS === false
              ? "N"
              : row?.LOGIN_ACCESS,
          USER_NAME: UserName ?? "",
        }));
        const Oldfiltered = (userState?.oldappContextData || []).map((row) => ({
          APP_NM: row?.APP_NM,
          APP_TRAN_CD: row?.APP_TRAN_CD,
          LOGIN_ACCESS: row?.LOGIN_ACCESS ? "Y" : "N",
          USER_NAME: row?.USER_NAME ?? "",
        }));
        const CompareData = utilFunction.transformDetailDataForDML(
          Oldfiltered ?? [],
          NewFilter,
          ["APP_NM"]
        );
        const UpdatedNewRecords = FinalGridData.filter(
          (row) => row?._isNewRow === true && row?.LOGIN_ACCESS === "Y"
        ).map((row) => {
          return row;
        });
        const UpdatedNewRecordFiltered = UpdatedNewRecords.map((row) => ({
          APP_NM: row?.APP_NM,
          APP_TRAN_CD: row?.APP_TRAN_CD,
          LOGIN_ACCESS: row?.LOGIN_ACCESS ? "Y" : "N",
          USER_NAME: UserId ?? "",
        }));
        CompareData["isNewRow"] = [...UpdatedNewRecordFiltered];
        dispatchCommon("commonType", { appContextData: CompareData });
        if (FinalGridData.length > 0 && !byPass) {
          setActiveStep(tabIndex);
        }
      } else if (userState?.activeStep === 2) {
        let FinalGridData = branchGridRef?.current?.cleanData?.();
        const finalUpdateCheck = FinalGridData.filter(
          (row) =>
            row?.LOGIN_ACCESS === true ||
            row?.LOGIN_ACCESS === "Y" ||
            row?.REPORT_ACCESS === true ||
            row?.REPORT_ACCESS === "Y"
        );
        if (finalUpdateCheck.length === 0 && Modes === "edit") {
          await MessageBox({
            messageTitle: "ValidationFailed",
            message: t("Atleastonebranchaccessrightshouldbegiventouser"),
            icon: "ERROR",
            buttonNames: ["Ok"],
          });
          return;
        }
        dispatchCommon("commonType", { branchUpdatedData: FinalGridData });
        const Newfiltered = FinalGridData.filter(
          (row) => !row?._isNewRow === true
        ).map((row) => {
          return row;
        });
        const NewFilter = Newfiltered.map((row) => ({
          COMP_CD: row?.COMP_CD,
          USER_NAME: UserName ?? "",
          LOGIN_ACCESS:
            row?.LOGIN_ACCESS === true
              ? "Y"
              : row?.LOGIN_ACCESS === false
              ? "N"
              : row?.LOGIN_ACCESS,
          REPORT_ACCESS:
            row?.REPORT_ACCESS === true
              ? "Y"
              : row?.REPORT_ACCESS === false
              ? "N"
              : row?.REPORT_ACCESS,
          BRANCH_CD: row?.BRANCH_CD,
        }));
        const Oldfiltered = (userState?.oldbranchContextData || []).map(
          (row) => ({
            COMP_CD: row?.COMP_CD,
            USER_NAME: row?.USER_NAME,
            LOGIN_ACCESS: row?.LOGIN_ACCESS ? "Y" : "N",
            REPORT_ACCESS: row?.REPORT_ACCESS ? "Y" : "N",
            BRANCH_CD: row?.BRANCH_CD,
          })
        );
        const CompareData = utilFunction.transformDetailDataForDML(
          Oldfiltered ?? [],
          NewFilter,
          ["BRANCH_CD"]
        );
        const UpdatedNewRecords = FinalGridData.filter(
          (row) =>
            (row?._isNewRow === true && row?.LOGIN_ACCESS === "Y") ||
            row?.REPORT_ACCESS === "Y"
        ).map((row) => {
          return row;
        });
        const UpdatedNewRecordFiltered = UpdatedNewRecords?.map((row) => ({
          COMP_CD: row?.COMP_CD,
          USER_NAME: UserName ? UserName : UserId ?? "",
          LOGIN_ACCESS:
            row?.LOGIN_ACCESS === true || row?.LOGIN_ACCESS === "Y" ? "Y" : "N",
          REPORT_ACCESS:
            row?.REPORT_ACCESS === true || row?.REPORT_ACCESS === "Y"
              ? "Y"
              : "N",
          BRANCH_CD: row?.BRANCH_CD,
        }));
        CompareData["isNewRow"] = [...UpdatedNewRecordFiltered];
        if (
          CompareData?.isUpdatedRow?.length > 0 &&
          CompareData?.isNewRow?.length > 0
        ) {
          const updatedCompCds = CompareData.isUpdatedRow.map((r) =>
            r.BRANCH_CD?.trim()
          );

          CompareData.isNewRow = CompareData.isNewRow.filter(
            (newRow) => !updatedCompCds.includes(newRow.BRANCH_CD?.trim())
          );
        }
        dispatchCommon("commonType", { branchContextData: CompareData });
        if (FinalGridData.length > 0 && !byPass) {
          setActiveStep(tabIndex);
        }
      } else if (userState?.activeStep === 3) {
        let FinalGridData = prodGridRef?.current?.cleanData?.();
        const finalUpdateCheck = FinalGridData.filter(
          (row) => row?.ACCESS === true || row?.ACCESS === "Y"
        );
        if (finalUpdateCheck.length === 0 && Modes === "edit") {
          await MessageBox({
            messageTitle: "ValidationFailed",
            message: t("Atleastoneproductaccessrightshouldbegiventouser"),
            icon: "ERROR",
            buttonNames: ["Ok"],
          });
          return;
        }
        dispatchCommon("commonType", { productUpdatedData: FinalGridData });
        const Newfiltered = FinalGridData.filter(
          (row) => !row?._isNewRow === true
        ).map((row) => {
          return row;
        });
        const NewFilter = Newfiltered.map((row) => ({
          USER_NAME: UserName ?? "",
          COMP_CD: row?.COMP_CD,
          BRANCH_CD: row?.BRANCH_CD,
          ACCESS:
            row?.ACCESS === true
              ? "Y"
              : row?.ACCESS === false
              ? "N"
              : row?.ACCESS,
          ACCT_TYPE: row?.ACCT_TYPE,
        }));
        const Oldfiltered = (userState?.oldproductContextData || []).map(
          (row) => ({
            USER_NAME: row?.USER_NAME,
            COMP_CD: row?.COMP_CD,
            BRANCH_CD: row?.BRANCH_CD,
            ACCESS: row?.ACCESS ? "Y" : "N",
            ACCT_TYPE: row?.ACCT_TYPE,
          })
        );
        const CompareData = utilFunction.transformDetailDataForDML(
          Oldfiltered ?? [],
          NewFilter,
          ["ACCT_TYPE", "ACCESS"]
        );
        const UpdatedNewRecords = FinalGridData.filter(
          (row) => row?._isNewRow === true && row?.ACCESS === "Y"
        ).map((row) => {
          return row;
        });
        const UpdatedNewRecordFiltered = UpdatedNewRecords.map((row) => ({
          USER_NAME: UserId ?? "",
          COMP_CD: row?.COMP_CD,
          BRANCH_CD: row?.BRANCH_CD,
          ACCESS: row?.ACCESS ? "Y" : "N",
          ACCT_TYPE: row?.ACCT_TYPE,
        }));
        CompareData["isNewRow"] = [...UpdatedNewRecordFiltered];
        dispatchCommon("commonType", { productContextData: CompareData });
        if (FinalGridData.length > 0 && !byPass) {
          setActiveStep(tabIndex);
        }
      } else if (userState?.activeStep === 4) {
        loginShiftGridRef.current?.handleSubmit(e, tabIndex);
      } else if (userState?.activeStep === 5) {
        let FinalGridData = loginBiometricRef?.current?.cleanData?.();
        dispatchCommon("commonType", { bioUpdatedData: FinalGridData });
        const filtered = (FinalGridData || []).map((row) => ({
          SR_CD: row?.SR_CD,
          USER_NAME: row?.USER_NAME,
          FINGER_NM: row?.FINGER_NM,
          FINGER_BIO: row?.FINGER_BIO,
        }));
        const CompareData = utilFunction.transformDetailDataForDML(
          userState.oldData3 ?? [],
          filtered,
          ["SR_CD"]
        );
        dispatchCommon("commonType", { grid5: CompareData });
        if (tabIndex !== userState?.activeStep) {
          setActiveStep(tabIndex);
        } else {
          SaveData();
        }
      }
      byPassRef.current = byPass;
    } else if (flag === "viewMode") {
      const currentStep = userState?.activeStep;
      const validationRequiredSteps = {
        1: appGridRef,
        2: branchGridRef,
        3: prodGridRef,
        5: loginBiometricRef,
      };
      const noValidationRequiredSteps = [0, 4];

      if (noValidationRequiredSteps.includes(currentStep)) {
        setActiveStep(tabIndex);
      } else {
        const gridRef = validationRequiredSteps[currentStep];
        const FinalGridData = gridRef?.current?.cleanData?.();
        if (FinalGridData && FinalGridData.length > 0) {
          setActiveStep(tabIndex);
        }
      }
    }
  };
  const handleCancel = () => {
    setActiveStep(0);
    resetAllData();
    navigate("/EnfinityCore/master/security-user");
  };
  const handleClose = () => {
    setActiveStep(0);
    resetAllData();
    navigate("/EnfinityCore/master/security-user-confirmation");
  };
  const onStepClickHandle = (tabIndex, e) => {
    if (userState?.activeStep === tabIndex) return;
    if (flag === "editMode") {
      handleComplete(e, tabIndex, false);
    } else if (flag === "viewMode") {
      setActiveStep(tabIndex);
    }
  };
  useEffect(() => {
    return () => {
      setActiveStep(0);
      resetAllData();
    };
  }, []);

  useEffect(() => {
    if (byPassRef.current) {
      SaveData();
    }
  }, [byPassRef.current]);

  const handleButtonDisable = (disable) => {
    setDisableButton(disable);
  };
  return (
    <>
      <AppBar position="relative" style={{ marginBottom: "10px" }}>
        <Toolbar
          variant="dense"
          style={{ background: "var(--theme-color5)", padding: "0px" }}
        >
          <Typography component="span" variant="h5" color="primary" px={2}>
            {utilFunction.getDynamicLabel(
              currentPath,
              authState?.menulistdata,
              true
            )}
            {flag !== "addMode" &&
              `\u00A0\u00A0${UserName}\u00A0\u00A0\u00A0\u00A0${rows?.[0]?.data?.CONFIRMED_DISP}`}
          </Typography>
          <Box style={{ display: "flex", marginLeft: "auto" }}>
            {flag === "addMode" && (
              <GradientButton
                onClick={handleCancel}
                shortcut="alt"
                eventKey="r"
              >
                Retrieve
              </GradientButton>
            )}
            {flag === "editMode" && (
              <>
                {canEditSecurityUser && (
                  <GradientButton
                    onClick={(e) =>
                      Modes === "edit"
                        ? handleComplete(e, userState?.activeStep, true)
                        : setModes("edit")
                    }
                    shortcut="alt"
                    eventKey="m"
                  >
                    {Modes === "edit" ? t("Update") : t("Edit")}
                  </GradientButton>
                )}
                <GradientButton
                  onClick={handleCancel}
                  shortcut="alt"
                  eventKey="r"
                >
                  {t("Retrieve")}
                </GradientButton>
              </>
            )}
            {flag === "viewMode" && (
              <>
                {userState?.activeStep === steps.length - 1 && (
                  <>
                    <GradientButton onClick={() => setOpenDilogue(true)}>
                      {t("UpdateDetails")}
                    </GradientButton>
                    <GradientButton
                      onClick={accept}
                      shortcut="alt"
                      eventKey="a"
                    >
                      {t("Accept")}
                    </GradientButton>
                    <GradientButton
                      onClick={reject}
                      shortcut="alt"
                      eventKey="r"
                    >
                      {t("Reject")}
                    </GradientButton>
                  </>
                )}
                <GradientButton
                  onClick={handleClose}
                  shortcut="alt"
                  eventKey="c"
                >
                  {t("Close")}
                </GradientButton>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>
      <Stack sx={{ width: "100%" }} spacing={5}>
        <Stepper
          alternativeLabel
          activeStep={userState?.activeStep}
          connector={<ColorlibConnector />}
        >
          {translatedSteps?.map((label, index) => (
            <Step key={index}>
              <StepLabel
                StepIconComponent={ColorlibStepIcon}
                componentsProps={{
                  label: {
                    style: {
                      marginTop: "2px",
                      color: "var(--theme-color1)",
                      cursor: "pointer",
                    },
                  },
                }}
                onClick={(e) => onStepClickHandle(index, e)}
              >
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>
        <Box style={{ margin: "0px 0px 2px 0px" }}>
          {{
            0: (
              <OnBoard
                ref={FormData}
                username={rows?.[0]?.data}
                sharing={data}
                flag={flag}
                Modes={Modes}
                setModes={setModes}
                handleButtonDisable={handleButtonDisable}
                byPass={byPassRef.current}
              />
            ),
            1: (
              <AccessWrapper
                ref={appGridRef}
                username={rows?.[0]?.data}
                flag={flag}
                Modes={Modes}
                setModes={setModes}
              />
            ),
            2: (
              <BranchAccessRights
                ref={branchGridRef}
                username={rows?.[0]?.data}
                flag={flag}
                Modes={Modes}
                setModes={setModes}
              />
            ),
            3: (
              <ProductAccess
                ref={prodGridRef}
                username={rows?.[0]?.data}
                flag={flag}
                Modes={Modes}
                setModes={setModes}
              />
            ),
            4:
              flag === "viewMode" ? (
                <LoginShiftConfirmation
                  ref={loginShiftGridRef}
                  userId={rows?.[0]?.data}
                  flag={flag}
                />
              ) : (
                <LoginShift
                  ref={loginShiftGridRef}
                  username={rows?.[0]?.data}
                  defaultView={defaultView}
                  userId={UserId}
                  flag={flag}
                  Modes={Modes}
                  setModes={setModes}
                  byPass={byPassRef.current}
                />
              ),
            5:
              flag === "viewMode" ? (
                <BiometricLoginConfirmation
                  ref={loginBiometricRef}
                  username={UserName}
                  defaultView={defaultView}
                  userId={rows?.[0]?.data}
                  flag={flag}
                />
              ) : (
                <BiometricLogins
                  ref={loginBiometricRef}
                  username={rows?.[0]?.data}
                  defaultView={defaultView}
                  userId={UserId}
                  flag={flag}
                  Modes={Modes}
                  setModes={setModes}
                />
              ),
          }[userState?.activeStep] || <></>}
        </Box>
        <Box
          sx={{
            display: "flex",
            margin: "3px 10px 0px 0px !important",
            justifyContent: "right",
          }}
        >
          {userState?.activeStep !== 0 && (
            <GradientButton
              onClick={(e) => {
                setIsBackButton(true);
                handleComplete(e, userState?.activeStep - 1, false);
              }}
              shortcut="alt"
              eventKey="p"
            >
              {t("Previous")}
            </GradientButton>
          )}
          {(flag === "editMode" || flag === "addMode") &&
            (userState?.activeStep !== translatedSteps.length - 1 ? (
              <GradientButton
                disabled={disableButton}
                onClick={(e) =>
                  handleComplete(e, userState?.activeStep + 1, false)
                }
                shortcut="alt"
                eventKey="s"
              >
                {t("SaveandNext")}
              </GradientButton>
            ) : (
              flag === "addMode" && (
                <GradientButton
                  onClick={(e) =>
                    handleComplete(e, userState?.activeStep, false)
                  }
                  shortcut="alt"
                  eventKey="f"
                >
                  {t("Finish")}
                </GradientButton>
              )
            ))}
          {flag === "viewMode" &&
            userState?.activeStep !== translatedSteps.length - 1 && (
              <GradientButton
                onClick={(e) =>
                  handleComplete(e, userState?.activeStep + 1, false)
                }
                shortcut="alt"
                eventKey="n"
              >
                {t("Next")}
              </GradientButton>
            )}
        </Box>
      </Stack>
      {openDilogue && (
        <SecurityUserAuditDetails
          open={openDilogue}
          onClose={() => setOpenDilogue(false)}
          rowsData={rows?.[0]?.data}
        />
      )}
    </>
  );
};
export default CombinedStepper;
