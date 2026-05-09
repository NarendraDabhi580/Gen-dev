import {
  forwardRef,
  useContext,
  useEffect,
  useRef,
  useState,
  useMemo,
} from "react";
import { RecurringContext } from "../context/recurringPaymentContext";
import { useLocation } from "react-router-dom";
import { RecurringPaymentEntryFormMetaData } from "./metaData/recurringPmtEntryMetaData";
import { AuthContext } from "pages_audit/auth";
import { Dialog } from "@mui/material";
import { LienDetailsGrid } from "../lienDetailsGrid";
import { useMutation } from "react-query";
import * as API from "../api";
import { enqueueSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import ClosingAdvice from "../closingAdvice";
import {
  LoaderPaperComponent,
  GradientButton,
  InitialValuesType,
  utilFunction,
  extractMetaData,
  usePopupContext,
  FormWrapper,
  MetaDataType,
} from "@acuteinfo/common-base";
import { getdocCD } from "components/utilFunction/function";
import { useCommonFunctions } from "../../fix-deposit/function";
import { useDialogContext } from "components/common/custom/DialogContext";
import { cloneDeep } from "lodash";
import { getTabsByParentType } from "../../denomination/api";
import { GeneralAPI } from "registry/fns/functions";
import DailyTransTabs from "../../DailyTransaction/TRNHeaderTabs";

export const RecurringPaymentEntryForm = forwardRef<any, any>(
  (
    {
      defaultView,
      recurEntrySubmitHandler,
      closeDialog,
      entryScreenFlagData,
      screenFlag,
    },
    ref
  ) => {
    const {
      rpState,
      getAcctDatafromValApi,
      handleDisableButton,
      updateDataForJasperParam,
    } = useContext(RecurringContext);
    const { MessageBox, CloseMessageBox } = usePopupContext();
    const { state: rows }: any = useLocation();
    const { authState } = useContext(AuthContext);
    const [openLienGrid, setOpenLienGrid] = useState(false);
    const [lienGridData, setLienGridData] = useState<any>([]);
    const { t } = useTranslation();
    let currentPath = useLocation().pathname;
    const [openClosingAdvice, setOpenClosingAdvice] = useState(false);
    const docCD = getdocCD(currentPath, authState?.menulistdata);
    const { showMessageBox } = useCommonFunctions();
    const { trackDialogClass } = useDialogContext();
    const [isAcctDtlOpen, setIsAcctDtlOpen] = useState<boolean>(false);
    const acctDtlsRef = useRef({});

    // Memoized metadata with proper label handling
    const formMetaData = useMemo(() => {
      const clonedMetaData = cloneDeep(RecurringPaymentEntryFormMetaData);

      if (defaultView === "view" && rows?.length > 0) {
        let label = utilFunction.getDynamicLabel(
          currentPath,
          authState?.menulistdata,
          false
        );
        const label2 = `${label ?? ""}\u00A0\u00A0||\u00A0\u00A0${t(
          "EnteredBy"
        )}: ${rows?.[0]?.data?.ENTERED_BY ?? ""}\u00A0\u00A0||\u00A0\u00A0${t(
          "Status"
        )}: ${rows?.[0]?.data?.CONF_STATUS ?? ""}\u00A0\u00A0`;
        clonedMetaData.form.label = label2;
      } else {
        clonedMetaData.form.label = "";
      }
      return clonedMetaData;
    }, [defaultView, rows, currentPath, authState?.menulistdata, t]);

    //Close Lien component
    const handleCloseLienDialog = () => {
      trackDialogClass("recurDlg");
      setOpenLienGrid(false);
    };

    //Mutation for Lien details
    const getLienDetailMutation: any = useMutation(API.lienGridDetail, {
      onSuccess: (data) => {
        setLienGridData(data);
        CloseMessageBox();
      },
      onError: (error: any) => {
        let errorMsg = t("Unknownerroroccured");
        if (typeof error === "object") {
          errorMsg = error?.error_msg ?? errorMsg;
        }
        enqueueSnackbar(errorMsg, {
          variant: "error",
        });
        CloseMessageBox();
      },
    });

    const getAccountDetails: any = useMutation(
      GeneralAPI?.getAcctCardsDetails,
      {
        onSuccess: (data) => {},
        onError: async (error: any) => {
          await MessageBox({
            messageTitle: "ERROR",
            message: error?.error_msg ?? "",
            icon: "ERROR",
          });
          CloseMessageBox();
        },
      }
    );
    const getTabDetails: any = useMutation(getTabsByParentType, {
      onSuccess: (data) => {},
      onError: async (error: any) => {
        await MessageBox({
          messageTitle: "ERROR",
          message: error?.error_msg ?? "",
          icon: "ERROR",
        });
        CloseMessageBox();
      },
    });

    useEffect(() => {
      if (isAcctDtlOpen && acctDtlsRef.current) {
        getTabDetails?.mutate({
          reqData: acctDtlsRef.current,
        });
        getAccountDetails.mutate({
          ...acctDtlsRef.current,
          PARENT_TYPE: "",
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
        });
      }
    }, [acctDtlsRef.current, isAcctDtlOpen]);

    const headingWithButton: any = () => {
      return (
        <div
          className="AcctTab"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: "-1",
          }}
        >
          {"Account Details"}

          <GradientButton
            onClick={() => {
              trackDialogClass("recurDlg");
              acctDtlsRef.current = {};
              setIsAcctDtlOpen(false);
            }}
            color={"primary"}
            shortcut="alt"
            eventKey="c"
          >
            {t("close")}
          </GradientButton>
        </div>
      );
    };

    return (
      <>
        {defaultView === "new" ? (
          !entryScreenFlagData ? (
            <LoaderPaperComponent />
          ) : (
            <FormWrapper
              key={"recurringPaymentEntryForm" + defaultView}
              metaData={
                extractMetaData(formMetaData, defaultView) as MetaDataType
              }
              initialValues={{
                ...(rpState?.recurPmtEntryData as InitialValuesType),
              }}
              onSubmitHandler={recurEntrySubmitHandler}
              ref={ref}
              formState={{
                MessageBox: MessageBox,
                isBackButton: rpState?.isBackButton,
                entryScreenFlagDataForm: entryScreenFlagData?.[0],
                handleDisableButton: handleDisableButton,
                screenFlag: screenFlag,
                docCD: "RECDRTYPE",
                screenRef: docCD,
                showMessageBox: showMessageBox,
                acctDtlReqPara: {
                  ACCT_CD: {
                    ACCT_TYPE: "ACCT_TYPE",
                    BRANCH_CD: "BRANCH_CD",
                    SCREEN_REF: docCD ?? "",
                  },
                },
              }}
              displayMode={defaultView}
              setDataOnFieldChange={(action, payload) => {
                if (action === "SHOW_LIEN") {
                  setOpenLienGrid(true);
                  trackDialogClass("lienDlg");
                  getLienDetailMutation.mutate(payload);
                }
                if (action === "GET_ACCT_DATA") {
                  getAcctDatafromValApi(payload);
                }
                if (action === "OPEN_HOLD_TAB") {
                  trackDialogClass("AcctTab");
                  acctDtlsRef.current = payload;
                  setIsAcctDtlOpen(true);
                }
              }}
              onFormButtonClickHandel={async (flag, dependentFields) => {
                if (flag === "CLOSING_ADVICE") {
                  if (
                    authState?.companyID &&
                    dependentFields?.BRANCH_CD?.value &&
                    dependentFields?.ACCT_TYPE?.value &&
                    dependentFields?.ACCT_CD?.value
                  ) {
                    let reqParam = {
                      COMP_CD: authState?.companyID ?? "",
                      BRANCH_CD: dependentFields?.BRANCH_CD?.value ?? "",
                      ACCT_TYPE: dependentFields?.ACCT_TYPE?.value ?? "",
                      ACCT_CD: dependentFields?.ACCT_CD?.value ?? "",
                      INT_RATE: dependentFields?.INT_RATE?.value ?? "",
                      INT_AMOUNT: dependentFields?.INT_AMOUNT?.value ?? "",
                      REC_PENALTY_AMT:
                        dependentFields?.REC_PENALTY_AMT?.value ?? "",
                      PENAL_RATE: dependentFields?.PENAL_RATE?.value ?? "",
                      PAYMENT_TYPE: dependentFields?.PREMATURE_VAL?.value ?? "",
                      TRAN_CD: "",
                    };
                    setOpenClosingAdvice(true);
                    updateDataForJasperParam(reqParam);
                  }
                }
              }}
              formStyle={{
                background: "white",
              }}
            />
          )
        ) : (
          <FormWrapper
            key={"recurringPaymentEntryForm" + defaultView}
            metaData={
              extractMetaData(formMetaData, defaultView) as MetaDataType
            }
            onSubmitHandler={() => {}}
            initialValues={{
              ...(rows?.[0]?.data as InitialValuesType),
              FORM_60:
                rows?.[0]?.data?.FORM_60 === "Y"
                  ? "FORM 60 Submitted"
                  : rows?.[0]?.data?.FORM_60 === "F"
                  ? "FORM 61 Submitted"
                  : "",
            }}
            formState={{
              screenFlag: screenFlag,
              docCD: "RECDRTYPE",
            }}
            displayMode={defaultView}
            hideHeader={screenFlag === "recurringPmtConf"}
            onFormButtonClickHandel={async (flag, dependentFields) => {
              if (flag === "CLOSING_ADVICE") {
                if (
                  authState?.companyID &&
                  rows?.[0]?.data?.BRANCH_CD &&
                  rows?.[0]?.data?.ACCT_TYPE &&
                  rows?.[0]?.data?.ACCT_CD
                ) {
                  let reqParam = {
                    COMP_CD: authState?.companyID ?? "",
                    BRANCH_CD: rows?.[0]?.data?.BRANCH_CD ?? "",
                    ACCT_TYPE: rows?.[0]?.data?.ACCT_TYPE ?? "",
                    ACCT_CD: rows?.[0]?.data?.ACCT_CD ?? "",
                    INT_RATE: rows?.[0]?.data?.INT_RATE ?? "",
                    INT_AMOUNT: rows?.[0]?.data?.INT_AMOUNT ?? "",
                    REC_PENALTY_AMT: rows?.[0]?.data?.REC_PENALTY_AMT ?? "",
                    PENAL_RATE: rows?.[0]?.data?.PENAL_RATE ?? "",
                    PAYMENT_TYPE: rows?.[0]?.data?.PREMATURE ?? "",
                    TRAN_CD: rows?.[0]?.data?.TRAN_CD,
                  };
                  setOpenClosingAdvice(true);
                  updateDataForJasperParam(reqParam);
                }
              }
            }}
            formStyle={{
              background: "white",
            }}
          >
            <GradientButton onClick={closeDialog} shortcut="alt" eventKey="c">
              Close
            </GradientButton>
          </FormWrapper>
        )}

        {/*Open Lien component */}
        {openLienGrid && (
          <Dialog
            open={true}
            fullWidth={true}
            PaperProps={{
              style: {
                width: "100%",
              },
            }}
            maxWidth="xl"
            className="lienDlg"
          >
            {getLienDetailMutation?.isLoading ? (
              <LoaderPaperComponent />
            ) : (
              <LienDetailsGrid
                lienGridData={lienGridData}
                handleCloseLienDialog={handleCloseLienDialog}
                loading={getLienDetailMutation.isLoading}
                fetching={getLienDetailMutation.isFetching}
                error={getLienDetailMutation.isError}
              />
            )}
          </Dialog>
        )}

        {isAcctDtlOpen ? (
          <Dialog
            className="AcctTab"
            open={true}
            id="draggable-dialog-title"
            PaperProps={{
              style: {
                width: "100%",
              },
            }}
            maxWidth="xl"
            onKeyUp={(event) => {
              if (event.key === "Escape") {
                trackDialogClass("recurDlg");
                acctDtlsRef.current = {};
                setIsAcctDtlOpen(false);
              }
            }}
          >
            <div id="draggable-dialog-title" style={{ cursor: "move" }}>
              {getTabDetails?.isLoading || getAccountDetails?.isLoading ? (
                <LoaderPaperComponent />
              ) : (
                <DailyTransTabs
                  heading={headingWithButton()}
                  tabsData={getTabDetails?.data}
                  cardsData={getAccountDetails.data}
                  reqData={{
                    ...acctDtlsRef.current,
                    SCREEN_REF: docCD ?? "",
                    OPEN_HOLD_TAB: "Y",
                  }}
                  hideCust360Btn={false}
                  occupiedHeight={{ min: "327px", max: "327px" }}
                  screenFlag="ACCTINQ"
                />
              )}
            </div>
          </Dialog>
        ) : null}

        {/*Open Closing Advice component */}
        {openClosingAdvice ? (
          <ClosingAdvice closeDialog={() => setOpenClosingAdvice(false)} />
        ) : null}
      </>
    );
  }
);
