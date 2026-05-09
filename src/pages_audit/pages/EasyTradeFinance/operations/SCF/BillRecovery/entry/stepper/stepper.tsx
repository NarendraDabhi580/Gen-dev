import { Fragment, lazy, useContext, useEffect, useRef, useState } from "react";
import { Box, Dialog, Stack, Step, StepLabel, Stepper } from "@mui/material";
import { StepIconProps } from "@mui/material/StepIcon";
import { useLocation, useNavigate } from "react-router-dom";
import { SCFRecoveryContext } from "../../context/SCFBillRecovery";
import { AuthContext } from "pages_audit/auth";
import { useMutation, useQuery } from "react-query";
import * as API from "../api";
import {
  ColorlibConnector,
  ColorlibStepIconRoot,
  GradientButton,
  queryClient,
  RemarksAPIWrapper,
  usePopupContext,
} from "@acuteinfo/common-base";
import { enqueueSnackbar } from "notistack";
import { t } from "i18next";
import { format } from "date-fns";
import RecoveryMainForm from "../recoveryMain";
import RTGSNEFTAcctDetailsForm from "../../../RTGSDialog/rtgsNeftAcctDetailsForm";
import * as MuiIcons from "@mui/icons-material/";
import { ETFGeneralAPI } from "pages_audit/pages/EasyTradeFinance/generalAPI";

const componentMap = {
  ScfReaMapping: lazy(() => import("./scfReaMapping")),
  ScfVoucherDtl: lazy(() => import("./scfVoucherDetail")),
};

const CombinedStepper = ({ defaultView, flag, docSubType, functionID }) => {
  const navigate = useNavigate();
  const {
    recoveryState,
    setActiveStep,
    setIsBackButton,
    setFlag,
    tabRefs,
    setisLastStep,
  } = useContext(SCFRecoveryContext);
  const { state: rows } = useLocation();
  const submitEventRef = useRef(null);
  const masterRef = useRef<any>(null);
  const [disableButton, setDisableButton] = useState(false);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const [allStepData, setAllStepData] = useState({});
  const FormData = useRef<any>(null);

  const [rtgsNeftAccounts, setRtgsNeftAccounts] = useState<any>(null);

  const [confirmAction, setConfirmAction] = useState<any>(null);
  const [isOpen, setIsOpen] = useState(false);
  const rtgsRef = useRef<any>(null);
  const [openNEFT, setOpenNEFT] = useState(false);
  const neftPromiseResolverRef = useRef<((value: any) => void) | null>(null);

  const { data: stepperData, isLoading } = useQuery<any, any>(
    ["getStepperValue"],
    () =>
      ETFGeneralAPI.getDocStepper({
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: authState?.user?.branchCode ?? "",
        DOC_TYPE: docSubType,
        FUNC_TYPE: functionID,
      })
  );

  useEffect(() => {
    return () => {
      setActiveStep(0);
      setFlag("true");
      queryClient.removeQueries(["getStepperValue"]);
    };
  }, []);
  const handleButtonDisable = (disable) => {
    setDisableButton(disable);
  };

  const translatedSteps = stepperData?.map((item) => t(item.BTN_NAME));
  // Function to convert function strings in the form metadata
  const convertFunctions = (obj) => {
    for (const key in obj) {
      if (!obj.hasOwnProperty(key)) continue;

      const value = obj[key];

      if (typeof value === "object" && value !== null) {
        // Recursively convert nested objects
        convertFunctions(value);
      } else if (key.endsWith("Function") && typeof value === "string") {
        try {
          // Convert string to real function
          const fn = new Function("return " + value)();
          const newKey = key.replace(/Function$/, ""); // Remove "Function" from the key
          obj[newKey] = fn;
          delete obj[key];
        } catch (err) {
          console.warn(
            `Failed to convert function string for key: ${key}`,
            err
          );
        }
      }
    }
    return obj;
  };

  //mapping the stepper data to the required format
  const sortedStepperData = Array.isArray(stepperData)
    ? stepperData
        .sort((a, b) => a.DOC_SEQUENCE - b.DOC_SEQUENCE)
        .map((item) => ({
          ...item,
          formMetaData: convertFunctions(
            item.FORM_METADATA ? JSON.parse(item.FORM_METADATA) : {}
          ),
        }))
    : [];

  const currentStepInfo = sortedStepperData[recoveryState?.activeStep];
  const CurrentComponent = componentMap[currentStepInfo?.PAGE_NM];

  const icons = Object.fromEntries(
    sortedStepperData.map((item, index) => {
      const iconName = item.BTN_ICON?.trim();

      const IconComponent =
        iconName && MuiIcons[iconName]
          ? MuiIcons[iconName]
          : MuiIcons["HelpOutline"];
      return [index + 1, <IconComponent />];
    })
  );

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

  const addMutation = useMutation(API.doSCFRecoveryEntry, {
    onError: (error: any) => {
      enqueueSnackbar(error?.error_msg ?? "Unknown Error occurred", {
        variant: "error",
      });
      CloseMessageBox();
    },
    onSuccess: async (data) => {
      const msg = data?.[0]?.MSG[0];
      if (msg?.O_STATUS === "999") {
        await MessageBox({
          messageTitle: msg?.O_MSG_TITLE ?? "ValidationFailed",
          message: msg?.O_MESSAGE ?? "",
          icon: "ERROR",
        });
        return;
      } else if (msg?.O_STATUS === "9") {
        const okButton = await MessageBox({
          messageTitle: msg?.O_MSG_TITLE ?? "Alert/Information",
          message: msg?.O_MESSAGE ?? "",
          buttonNames: ["Ok"],
          icon: "INFO",
        });
        if (okButton === "Ok") {
          return;
        }
      }
      //}
      const btnOk = await MessageBox({
        message: msg?.O_MESSAGE ?? "",
        messageTitle: msg?.O_MSG_TITLE ?? "",
        buttonNames: ["OK"],
        icon: "SUCCESS",
      });
      if (btnOk === "OK") {
        const secondResp = await MessageBox({
          message: "DoAnotherEntry",
          messageTitle: "Confirmation",
          buttonNames: ["Yes", "No"],
          icon: "CONFIRM",
        });

        if (secondResp === "Yes") {
          navigate("/EnfinityCore/ETF/operation/scf-recovery-entry/");
        } else if (secondResp === "No") {
          navigate("/dashboard");
        }
      }
    },
  });
  const handleComplete = async (e, tabIndex = 0, display_flag = "") => {
    submitEventRef.current = e;
    if (flag === "addMode") {
      FormData?.current?.handleSubmit(e, "", false);
      const formData = await FormData.current?.getFieldData?.();
      if (tabRefs.current) {
        if (display_flag === "labelClick") {
          setActiveStep(tabIndex);
        } else if (display_flag !== "finishClick") {
          setActiveStep(recoveryState?.activeStep + 1);
        }

        const updatedData = {
          ...allStepData,
          [recoveryState?.activeStep]: Array.isArray(formData)
            ? formData.map((i) => ({ ...i, page_nm: currentStepInfo?.PAGE_NM }))
            : { ...formData, page_nm: currentStepInfo?.PAGE_NM },
        };
        setAllStepData(updatedData);

        if (
          recoveryState?.activeStep === translatedSteps.length - 1 &&
          display_flag === "finishClick"
        ) {
          setActiveStep(recoveryState.activeStep);
          if (recoveryState.isVoucherDtl) {
            const btnName = await MessageBox({
              message: "RePopulateTRN",
              messageTitle: "ValidationFailed",
              buttonNames: ["ok"],
              icon: "ERROR",
            });
            return;
          }
          const masterSubmit = await masterRef.current?.handleSubmit(
            e,
            "",
            false
          );

          if (masterSubmit?.hasError) {
            return;
          }

          const masterData = await masterRef.current?.getFieldData?.();
          const isError = (await FormData?.current?.isError()) || false;

          if (isError) {
            return;
          } else {
            const dtlData = Object.fromEntries(
              Object.entries(updatedData).map(([key, value]) => {
                const isObject = (val: any): val is Record<string, any> =>
                  typeof val === "object" && val !== null;

                const pageName = Array.isArray(value)
                  ? value[0]?.page_nm
                  : isObject(value)
                  ? value.page_nm
                  : undefined;

                // Helper to format a date field if it exists and is valid
                const formatDateField = (
                  obj: Record<string, any>,
                  field: string
                ) => {
                  if (field in obj && obj[field]) {
                    const dateValue = new Date(obj[field]);
                    if (!isNaN(dateValue.getTime())) {
                      // Check if the date is valid
                      obj[field] = format(dateValue, "dd/MMM/yyyy");
                    } else {
                      //console.warn(`Invalid date value for field ${field}:`, obj[field]);
                    }
                  }
                };

                if (isObject(value)) {
                  // // Format date array
                  if (Array.isArray(value.REA_MAP_DTL)) {
                    value.REA_MAP_DTL = value.REA_MAP_DTL.map((element) => {
                      if (isObject(element))
                        formatDateField(element, "PUR_LODGE_DT");
                      formatDateField(element, "DUE_DATE");
                      formatDateField(element, "RECOVERY_DT");
                      return element;
                    });
                  }
                }
                return [pageName || key, value];
              })
            );

            // Extract RTGS/NEFT account details for AMT_TYPE 16 or 18 (as object)
            let rtgsNeftAccount = {};
            if (Array.isArray(dtlData.ScfVoucherDtl)) {
              const found = dtlData.ScfVoucherDtl.find(
                (item) => item.AMT_TYPE === "16" || item.AMT_TYPE === "18"
              );
              if (found) {
                rtgsNeftAccount = {
                  BRANCH_CD: found.CR_BRANCH_CD,
                  ACCT_TYPE: found.CR_ACCT_TYPE,
                  ACCT_CD: found.CR_ACCT_CD,
                  PAYMENT_AMOUNT: found.AMOUNT,
                  AMT_TYPE: found.AMT_TYPE,
                };
              }
            }
            let rtgsNeftData = null;
            if (Object.keys(rtgsNeftAccount).length > 0) {
              setRtgsNeftAccounts(rtgsNeftAccount);
              setOpenNEFT(true);
              rtgsNeftData = await new Promise((resolve) => {
                neftPromiseResolverRef.current = resolve;
              });
            }

            // Format TRAN_DT in each item of ScfVoucherDtl if it exists
            if (Array.isArray(dtlData.ScfVoucherDtl)) {
              dtlData.ScfVoucherDtl = dtlData.ScfVoucherDtl.map((item) => ({
                ...item,
                TRAN_DT: item.TRAN_DT
                  ? format(new Date(item.TRAN_DT), "dd/MMM/yyyy")
                  : item.TRAN_DT,
              }));
            }

            masterData.TRAN_DT = format(
              new Date(masterData.TRAN_DT),
              "dd/MMM/yyyy"
            );
            const btnName = await MessageBox({
              message: "DoyouSaveTransaction",
              messageTitle: "Confirmation",
              buttonNames: ["Yes", "No"],
              icon: "CONFIRM",
              loadingBtnName: ["Yes"],
            });

            if (btnName === "Yes") {
              const finalPayload = {
                ENT_COMP_CD: authState?.companyID ?? "", // Adding end_comp_cd
                ENT_BRANCH_CD: authState?.user?.branchCode ?? "", // Adding end_branch_cd
                BRANCH_CD: rows?.BRANCH_CD ?? "",
                ACCT_TYPE: rows?.ACCT_TYPE ?? "",
                ACCT_CD: rows?.ACCT_CD ?? "",
                ...masterData,
                ...dtlData,
                RTGSNEFTDTL: rtgsNeftData,
              };
              if (flag === "addMode") {
                addMutation.mutate(finalPayload);
              }
            }
          }
        }
      }
    } else if (flag === "viewMode" || flag === "confMode") {
      if (recoveryState?.activeStep != translatedSteps.length - 1) {
        setActiveStep(recoveryState.activeStep + 1);
      }
    }
  };

  const handleNextClick = (e) => {
    if (flag === "confMode") {
      setActiveStep(recoveryState?.activeStep + 1);
      if (recoveryState?.activeStep + 1 === translatedSteps.length - 1) {
        setisLastStep(true);
      }
    } else {
      onStepClickHandle(e, recoveryState?.activeStep + 1);
    }
  };

  const onStepClickHandle = async (e, tabIndex) => {
    if (tabIndex < recoveryState?.activeStep) {
      setIsBackButton(true);
      setActiveStep(tabIndex);
      return;
    }

    if (flag === "confMode") {
      return;
    }

    if (flag === "viewMode") {
      setActiveStep(tabIndex);
    } else {
      handleComplete(e, tabIndex, "labelClick");
    }
  };

  const confirmMutation = useMutation(API.doTradeDualConfirmReject, {
    onError: (error: any) => {
      setIsOpen(false);
      setConfirmAction(null);
      enqueueSnackbar(error?.error_msg ?? "Unknown Error occurred", {
        variant: "error",
      });
    },
    onSuccess: async (data) => {
      setIsOpen(false);
      const msg = data?.[0]?.MSG[0];
      if (msg?.O_STATUS === "999") {
        await MessageBox({
          messageTitle: msg?.O_MSG_TITLE ?? "ValidationFailed",
          message: msg?.O_MESSAGE ?? "",
          icon: "ERROR",
        });
        return;
      }
      //}
      const btnOk = await MessageBox({
        message: msg?.O_MESSAGE ?? "",
        messageTitle: msg?.O_MSG_TITLE ?? "",
        buttonNames: ["OK"],
        icon: "SUCCESS",
      });
      if (btnOk === "OK") {
        navigate("/EnfinityCore/ETF/operation/scf-recovery-confirm/");
      }
    },
  });
  const confirm = async () => {
    const ENTERED_BY = rows?.ENTERED_BY ?? "";
    const confirmed = rows?.CONFIRMED;
    if (confirmed === "Y") {
      MessageBox({
        message: "TransationAlreadyConfirmed",
        messageTitle: "Warning",
        icon: "WARNING",
        buttonNames: ["Ok"],
      });
    } else if (
      (ENTERED_BY || "").toLowerCase() ===
      (authState?.user?.id || "").toLowerCase()
    ) {
      MessageBox({
        message: "NotOwnConfirm",
        messageTitle: "Warning",
        icon: "WARNING",
        buttonNames: ["Ok"],
      });
    } else {
      const finalConfirm = await MessageBox({
        messageTitle: "Confirmation",
        message: t("AreYouSureToConfirm"),
        icon: "CONFIRM",
        buttonNames: ["Yes", "No"],
        loadingBtnName: ["Yes"],
      });
      if (finalConfirm !== "Yes") return;
      CloseMessageBox();
      setIsOpen(true);
      setConfirmAction("Y");
    }
  };

  const reject = async () => {
    const finalConfirm = await MessageBox({
      messageTitle: "Confirmation",
      message: t("AreYouSureToReject"),
      icon: "CONFIRM",
      buttonNames: ["Yes", "No"],
      loadingBtnName: ["Yes"],
    });
    if (finalConfirm !== "Yes") return;
    CloseMessageBox();
    setIsOpen(true);
    setConfirmAction("R");
  };

  const handleOpenNEFT = () => setOpenNEFT(true);

  return (
    <Fragment>
      <RecoveryMainForm
        ref={masterRef}
        defaultView={defaultView}
        flag={flag}
        confirm={confirm}
        reject={reject}
        docSubType={docSubType}
        functionID={functionID}
        onRTGSClick={handleOpenNEFT}
      />
      <Stack sx={{ width: "100%" }} spacing={5}>
        <Stepper
          alternativeLabel
          activeStep={recoveryState?.activeStep}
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
                onClick={(e) => {
                  onStepClickHandle(e, index);
                }}
              >
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>
        <Box style={{ margin: "0px 0px 2px 0px" }}>
          {!isLoading && CurrentComponent && (
            <CurrentComponent
              key={currentStepInfo?.PAGE_NM}
              ref={FormData}
              defaultView={defaultView}
              flag={flag}
              handleButtonDisable={handleButtonDisable}
              formMetaData={currentStepInfo?.formMetaData}
              sharing={rows}
              gridData={{}}
              stepperRawData={stepperData}
              initialVal={allStepData[recoveryState?.activeStep]}
              docSubType={docSubType}
              functionID={functionID}
            />
          )}
        </Box>
        <Box
          sx={{
            display: "flex",
            margin: "3px 10px 100px 0px !important",
            justifyContent: "right",
          }}
        >
          {!isLoading && recoveryState?.activeStep === 0 ? null : (
            <GradientButton
              onClick={() => {
                setIsBackButton(true);
                setActiveStep(recoveryState?.activeStep - 1);
              }}
            >
              {t("Previous")}
            </GradientButton>
          )}
          {(flag === "editMode" || flag === "addMode") && (
            <>
              {recoveryState?.activeStep !== translatedSteps?.length - 1 ? (
                <GradientButton
                  onClick={handleComplete}
                  disabled={disableButton}
                >
                  {t("SaveandNext")}
                </GradientButton>
              ) : (
                <GradientButton
                  onClick={(e) => handleComplete(e, 0, "finishClick")}
                >
                  {t("Save")}
                </GradientButton>
              )}
            </>
          )}
          {(flag === "viewMode" || flag === "confMode") && (
            <>
              {recoveryState?.activeStep !== translatedSteps?.length - 1 ? (
                <GradientButton onClick={handleNextClick}>
                  {t("Next")}
                </GradientButton>
              ) : (
                <></>
              )}
            </>
          )}
        </Box>
      </Stack>
      {openNEFT && (
        <Dialog
          open={true}
          fullWidth={true}
          PaperProps={{
            style: {
              maxWidth: "1335px",
            },
          }}
        >
          {openNEFT && (
            <RTGSNEFTAcctDetailsForm
              defaultView={defaultView}
              handleDialogClose={() => setOpenNEFT(false)}
              hideHeader={false}
              gridData={{}}
              rtgsRef={rtgsRef}
              rtgsNeftAccount={rtgsNeftAccounts}
              onSaveConfirm={(data) => {
                if (neftPromiseResolverRef.current) {
                  neftPromiseResolverRef.current(data);
                  neftPromiseResolverRef.current = null;
                }
                setOpenNEFT(false);
              }}
            />
          )}
        </Dialog>
      )}

      <RemarksAPIWrapper
        key={confirmAction}
        TitleText={`${confirmAction === "Y" ? t("Confirm") : t("Reject")}`}
        onActionNo={() => {
          setIsOpen(false);
          setConfirmAction(null);
        }}
        defaultValue={`${
          confirmAction === "Y" ? t("APPROVED BY") : t("REJECTED BY")
        } ${authState?.user?.name?.toUpperCase() ?? ""} ON ${
          authState?.workingDate
        }`}
        onActionYes={(val) => {
          confirmMutation?.mutate({
            COMP_CD: rows?.ENTERED_COMP_CD ?? "",
            ENT_BRANCH_CD: rows?.ENTERED_BRANCH_CD ?? "",
            BRANCH_CD: rows?.BRANCH_CD ?? "",
            ACCT_TYPE: rows?.ACCT_TYPE ?? "",
            ACCT_CD: rows?.ACCT_CD ?? "",
            TRAN_DT: format(new Date(rows?.TRAN_DT), "dd/MMM/yyyy") ?? "",
            TRAN_CD: rows?.TRAN_CD ?? "",
            SR_CD: rows?.SR_CD ?? "",
            DOC_SUB_TYPE: rows?.DOC_SUB_TYPE ?? "",
            FUNCTION_TYPE: rows?.FUNCTION_TYPE ?? "",
            AMOUNT: rows?.RE_AMOUNT ?? "",
            ENTERED_BY: rows?.ENTERED_BY ?? "",
            USER_REMARKS: val ?? "",
            MODIFIED_CNT: rows?.MODIFIED_CNT ?? "",
            CONFIRMED: rows?.CONFIRMED ?? "",
            CONF_REJECT: confirmAction,
          });
        }}
        isEntertoSubmit={true}
        AcceptbuttonLabelText={`${
          confirmAction === "Y" ? t("Confirm") : t("Reject")
        }`}
        open={isOpen}
        rows={{}}
        isRequired={confirmAction === "Y" ? false : true}
      />
    </Fragment>
  );
};
export default CombinedStepper;
