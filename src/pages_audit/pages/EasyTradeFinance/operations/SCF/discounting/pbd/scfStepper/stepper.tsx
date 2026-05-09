import React, {
  Fragment,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Box, Stack, Step, StepLabel, Stepper, Dialog } from "@mui/material";
import { StepIconProps } from "@mui/material/StepIcon";
import { useLocation, useNavigate } from "react-router-dom";
import { PurchaseContext } from "../context/PurchaseForm";
import { AuthContext } from "pages_audit/auth";
import { useMutation, useQuery } from "react-query";
import * as API from "../api";
import TradeMainForm from "../mainForm/tradeMainForm";
import { enqueueSnackbar } from "notistack";
import {
  ColorlibConnector,
  ColorlibStepIconRoot,
  GradientButton,
  PDFViewer,
  queryClient,
  RemarksAPIWrapper,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { t } from "i18next";
import RTGSNEFTAcctDetailsForm from "../../../RTGSDialog/rtgsNeftAcctDetailsForm";
import { format } from "date-fns";
import { getdocCD } from "components/utilFunction/function";
import * as MuiIcons from "@mui/icons-material/";
import ScfVoucherDtl from "./scfVoucherDetail";
import DocUpload from "./docUpload";
import ScfDiscountDtl from "./scfDiscountingDetail";
import { ETFGeneralAPI } from "pages_audit/pages/EasyTradeFinance/generalAPI/general";

const componentMap = {
  ScfVoucherDtl,
  DocUpload,
  ScfDiscountDtl,
};

const CombinedStepper = ({ defaultView, flag, docSubType, functionID }) => {
  const navigate = useNavigate();
  const {
    userState,
    setActiveStep,
    resetAllData,
    setIsBackButton,
    setFlag,
    tabRefs,
    setisLastStep,
  } = useContext(PurchaseContext);

  const { state: rows } = useLocation();
  const submitEventRef = useRef(null);
  const masterRef = useRef<any>(null);
  const [disableButton, setDisableButton] = useState(false);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const [allStepData, setAllStepData] = useState({});
  const FormData = useRef<any>(null);
  const rtgsRef = useRef<any>(null);
  const [openNEFT, setOpenNEFT] = useState(false);
  const [gridData, setGridData] = useState<any>({ setData: [] });
  const [confirmAction, setConfirmAction] = useState<any>(null);
  const neftPromiseResolverRef = useRef<((value: any) => void) | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [rtgsNeftAccounts, setRtgsNeftAccounts] = useState<any>(null);
  const [fileBlob, setFileBlob] = useState<any>(null);
  const [openDisbMemo, setOpenDisbMemo] = useState(false);

  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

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

  const getDispMemo: any = useMutation(API.getScfDispDisMemo);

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

  const currentStepInfo = sortedStepperData[userState?.activeStep];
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

  const addMutation = useMutation(API.doScfDiscountingEntry, {
    onError: async (error: any) => {
      let errorMsg = "Unknown Error occurred";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, { variant: "error" });
      CloseMessageBox();
    },
    onSuccess: async (data) => {
      const msgObj = data?.[0]?.MSG?.[0];
      const status = msgObj?.O_STATUS ?? "";
      const messageText =
        msgObj?.O_MESSAGE ?? "No message returned from server.";

      if (status !== "0") {
        await MessageBox({
          messageTitle: "Validation Alert",
          message: messageText,
          defFocusBtnName: "Ok",
          icon: "WARNING",
        });
        return;
      } else if (status === "999") {
        await MessageBox({
          messageTitle: "Error",
          message: messageText,
          defFocusBtnName: "Ok",
          icon: "ERROR",
        });
        return;
      } else {
        let res = await MessageBox({
          messageTitle: "Success",
          message: data?.[0]?.MSG?.[0]?.O_MESSAGE,
          buttonNames: ["Ok"],
          defFocusBtnName: "Ok",
          loadingBtnName: ["Ok"],
          icon: "SUCCESS",
        });
        if (res === "Ok") {
          const secondResp = await MessageBox({
            message: "Do you want to do Another Entry",
            messageTitle: "Confirmation",
            buttonNames: ["Yes", "No"],
            icon: "CONFIRM",
          });

          if (secondResp === "Yes") {
            navigate("/EnfinityCore/ETF/operation/scf-discounting-pbd/");
          } else if (secondResp === "No") {
            navigate("/dashboard");
          }
        }
      }
      CloseMessageBox();
      //@ts-ignore
      // enqueueSnackbar(data, { variant: "success" });
      resetAllData();
      setActiveStep(0);
    },
  });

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
        navigate("/EnfinityCore/ETF/operation/scf-pbd-confirm/");
      }
    },
  });
  const accept = async () => {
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

  const viewMemo = async () => {
    const req = {
      A_COMP_CD: authState?.companyID ?? "",
      A_BRANCH_CD: rows?.BRANCH_CD ?? "",
      A_ENT_BRANCH_CD: rows?.ENTERED_BRANCH_CD ?? "",

      A_ACCT_TYPE: rows?.ACCT_TYPE ?? "",
      A_ACCT_CD: rows?.ACCT_CD ?? "",
      A_TRAN_DT: rows?.TRAN_DT
        ? format(new Date(rows?.TRAN_DT ?? ""), "dd/MMM/yyyy")
        : "",
      A_TRAN_CD: rows?.TRAN_CD ?? "",
      A_SR_CD: rows?.SR_CD ?? "",
      SCREEN_REF: docCD,
    };

    getDispMemo.mutate(req, {
      onSuccess: (res) => {
        let blobData = utilFunction.blobToFile(res, "");
        if (blobData) {
          setOpenDisbMemo(true);
          setFileBlob(blobData);
        }
      },
      onError: (err) => {
        MessageBox({
          messageTitle: "Error",
          message: "Failed to load Disbursement Memo.",
          icon: "ERROR",
        });
        setOpenDisbMemo(false);
      },
    });
  };

  const safeFormatDate = (value) => {
    if (!value) return value;
    const d: any = new Date(value);
    if (isNaN(d)) return value;
    return format(d, "dd/MMM/yyyy");
  };

  const handleComplete = async (e, tabIndex = 0, display_flag = "") => {
    submitEventRef.current = e;
    if (flag === "addMode") {
      FormData?.current?.handleSubmit(e, "", false);
      const formData = await FormData.current?.getFieldData?.();
      if (tabRefs.current) {
        if (display_flag === "labelClick") {
          setActiveStep(tabIndex);
        } else if (display_flag !== "finishClick") {
          setActiveStep(userState?.activeStep + 1);
        }

        const updatedData = {
          ...allStepData,
          [userState?.activeStep]: Array.isArray(formData)
            ? formData.map((i) => ({ ...i, page_nm: currentStepInfo?.PAGE_NM }))
            : { ...formData, page_nm: currentStepInfo?.PAGE_NM },
        };

        const pageName = currentStepInfo?.PAGE_NM;
        setGridData((prev) => ({
          setData: {
            ...prev.setData,
            [pageName]: formData,
          },
        }));
        setAllStepData(updatedData);

        if (
          userState?.activeStep === translatedSteps.length - 1 &&
          display_flag === "finishClick"
        ) {
          setActiveStep(userState.activeStep);
          if (userState.isVoucherDtl) {
            const btnName = await MessageBox({
              message: "RePopulateTRN",
              messageTitle: "ValidationFailed",
              buttonNames: ["ok"],
              icon: "ERROR",
            });
            return;
          }
          masterRef.current?.handleSubmit(e);
          const masterData = await masterRef.current?.getFieldData?.();
          const isError = (await FormData?.current?.isError()) || false;

          if (isError) {
            return;
          } else {
            // Build dtlData but exclude any entries where the value is null/undefined
            // or an empty array. Determine the page name (if any) and use it as
            // the key; otherwise fall back to the original key.
            const dtlData = Object.fromEntries(
              Object.entries(updatedData).reduce((acc: any[], [key, value]) => {
                // exclude null/undefined
                if (value === null || value === undefined) return acc;
                // exclude empty arrays
                if (Array.isArray(value) && value.length === 0) return acc;

                const isObject = (val: any): val is Record<string, any> =>
                  typeof val === "object" && val !== null;

                const pageName = Array.isArray(value)
                  ? value[0]?.page_nm
                  : isObject(value)
                  ? value.page_nm
                  : undefined;

                acc.push([pageName || key, value]);
                return acc;
              }, [])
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
                  ACCT_NM: found.CR_ACCT_NM,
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

            if (dtlData.ScfVoucherDtl) {
              const cleanVoucher = (item) => {
                const {
                  CHARGE_TYPE_OPT,
                  AMT_TYPE_OPT,
                  errors,
                  AMT_TYPE_NAME,
                  CR_BRANCH_CD_ID,
                  CR_ACCT_TYPE_ID,
                  TRAN_CD,
                  CURRENCY_CD,
                  TRAN_TYPE,
                  EXT_VOUCHER,
                  CR_ACCT_NM,
                  AMT_EDITABLE,
                  ENTRY_TAB,
                  DR_ACCT_NM,
                  ENTRY_COL,
                  AMT_INCLUDE,
                  CHARGE_INCUDE,
                  ENTERED_BRANCH_CD,
                  SORT,
                  SR_CD,
                  TRAN_DT,
                  ENTERED_COMP_CD,
                  REPORT_PERSONALIZATION_ID,
                  DISP_CHARGE_TYPE,
                  ...rest
                } = item;

                return {
                  ...rest,
                  TRAN_DT: safeFormatDate(item.TRAN_DT),
                  GST_AC: item?.GST_AC === true ? "Y" : "N",
                };
              };

              dtlData.ScfVoucherDtl = Array.isArray(dtlData.ScfVoucherDtl)
                ? dtlData.ScfVoucherDtl.map(cleanVoucher)
                : [cleanVoucher(dtlData.ScfVoucherDtl)];
            }

            if (dtlData.ScfDiscountDtl) {
              const cleanVoucher = (item) => {
                const { TEMP, DAYS, ...rest } = item;
                return {
                  ...rest,
                  DUE_DATE: safeFormatDate(item.DUE_DATE),
                  TRAN_DT: safeFormatDate(item.TRAN_DT),
                  ADV_INT: item?.ADV_INT === true ? "Y" : "N",
                };
              };

              dtlData.ScfDiscountDtl = Array.isArray(dtlData.ScfDiscountDtl)
                ? dtlData.ScfDiscountDtl.map(cleanVoucher)
                : [cleanVoucher(dtlData.ScfDiscountDtl)];
            }

            const cleanArray = (data) => {
              if (!data) return [];

              const toArray = Array.isArray(data) ? data : [data];

              return toArray.map((item) => {
                const {
                  TEMP,
                  ORD_ACC_NO,
                  ACCT_TYPE,
                  TO_EMAIL_ID,
                  BANK_NM,
                  BRANCH_NM,
                  CONTACT_DTL,
                  CENTRE_NM,
                  ADD1,
                  DISTRICT_NM,
                  FINAL_TOTAL,
                  PAYMENT_AMOUNT,
                  ...rest
                } = item;
                return rest;
              });
            };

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
                ENT_COMP_CD: authState.companyID ?? "",
                ENT_BRANCH_CD: authState.user.branchCode ?? "",
                A_ENTERED_BY: authState.user.id ?? "",
                ...dtlData,
                RTGSNEFTDTL: cleanArray(rtgsNeftData),
              };
              if (flag === "addMode") {
                addMutation.mutate(finalPayload);
              }
            }
          }
        }
      }
    } else if (flag === "viewMode" || flag === "confMode") {
      if (userState?.activeStep != translatedSteps.length - 1) {
        setActiveStep(userState.activeStep + 1);
      }
    }
  };

  const onStepClickHandle = async (e, tabIndex) => {
    if (tabIndex < userState?.activeStep) {
      setIsBackButton(true);
      setActiveStep(tabIndex);
      return;
    }
    if (flag === "confMode") {
      return;
    }

    if (flag === "viewMode" || flag === "editMode") {
      setActiveStep(tabIndex);
    } else {
      handleComplete(e, tabIndex, "labelClick");
    }
  };
  const handleNextClick = (e) => {
    if (flag === "confMode") {
      setActiveStep(userState?.activeStep + 1);
      if (userState?.activeStep + 1 === translatedSteps.length - 1) {
        setisLastStep(true);
      }
    } else {
      onStepClickHandle(e, userState?.activeStep + 1);
    }
  };

  useEffect(() => {
    // This effect runs only once when the component is mounted.
    return () => {
      // Cleanup logic runs only when the component is unmounted.
      setActiveStep(0);
      setFlag("true");
      resetAllData();
      queryClient.removeQueries(["getStepperValue"]);
    };
  }, []);

  const handleButtonDisable = (disable) => setDisableButton(disable);

  const handlePrevious = () => {
    setIsBackButton(true);
    setActiveStep(Math.max(userState?.activeStep - 1, 0));
  };

  const handleOpenNEFT = () => setOpenNEFT(true);
  return (
    <Fragment>
      <TradeMainForm
        ref={masterRef}
        defaultView={defaultView}
        flag={flag}
        accept={accept}
        reject={() => reject()}
        onRTGSClick={handleOpenNEFT}
        viewMemo={viewMemo}
      />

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
                onClick={(e) => onStepClickHandle(e, index)}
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
              gridData={gridData?.setData}
              initialVal={allStepData[userState?.activeStep]}
              currentStepInfo={currentStepInfo}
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
          {userState?.activeStep === 0 ? null : (
            <GradientButton onClick={handlePrevious}>
              {t("Previous")}
            </GradientButton>
          )}

          {(flag === "editMode" || flag === "addMode") && (
            <>
              {userState?.activeStep !== (translatedSteps?.length ?? 0) - 1 ? (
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
                  {t("Finish")}
                </GradientButton>
              )}
            </>
          )}

          {(flag === "viewMode" || flag === "confMode") && (
            <>
              {userState?.activeStep !== (translatedSteps?.length ?? 0) - 1 ? (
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
              gridData={[]}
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

      {openDisbMemo ? (
        <Dialog
          open={openDisbMemo}
          PaperProps={{
            style: {
              width: "100%",
              overflow: "auto",
              padding: "10px",
              height: "100%",
            },
          }}
          maxWidth="xl"
        >
          <PDFViewer
            blob={fileBlob}
            fileName={`${"Disbursement Memo"}`}
            onClose={() => setOpenDisbMemo(false)}
          />
        </Dialog>
      ) : null}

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
            AMOUNT: rows?.R_AMOUNT ?? "",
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
