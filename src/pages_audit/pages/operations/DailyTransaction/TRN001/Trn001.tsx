import { Card, Dialog, Toolbar, Typography } from "@mui/material";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import LinearProgress from "@mui/material/LinearProgress";
import { format, parse } from "date-fns";
import { useEffect, useState, useContext, useRef, useMemo } from "react";
import { useMutation, useQueries, useQuery } from "react-query";
import * as API from "./api";
import * as CommonApi from "../TRNCommon/api";
import { AuthContext } from "pages_audit/auth";
import "./Trn001.css";
import TRN001_Table from "./Table";
import DailyTransTabs from "../TRNHeaderTabs";
import { GeneralAPI } from "registry/fns/functions";
import { useCacheWithMutation } from "../TRNHeaderTabs/cacheMutate";
import { TRN001Context } from "./Trn001Reducer";
import RowsTable from "./rowsTable";

import {
  queryClient,
  usePopupContext,
  Alert,
  GradientButton,
  utilFunction,
  ClearCacheProvider,
  ClearCacheContext,
  usePropertiesConfigContext,
} from "@acuteinfo/common-base";
import { useLocation } from "react-router-dom";
import { DateRetrival } from "./DateRetrival/DataRetrival";
import { SingleAccountInterestReport } from "./DateRetrival/singleAccountInterestReport";
import { ViewStatement } from "pages_audit/acct_Inquiry/viewStatement";
import {
  getdocCD,
  handleDisplayMessages,
} from "components/utilFunction/function";
import { CreditAccountForm } from "../../contraEntry/form/creditAccountForm";
import { t } from "i18next";
import AcctNoShortcuts from "./acctNoShortcuts";
import {
  getHeaderDTL,
  getInterestCalculateReportDTL,
} from "./DateRetrival/api";
import { DialogProvider } from "components/common/custom/DialogContext";
import {
  DenoTableDataType,
  FetchParameterType,
  CashReceiptEntrysDataVariables,
  CashReceiptEntrysDataResponse,
  Trn001Props,
} from "./Trn001.types";

const Trn001Main: React.FC<Trn001Props> = ({ screenFlag }) => {
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);

  const {
    state,
    dispatch,
    handleSetDefaultBranch,
    handleAccTypeBlurCtx,
    handleTrxCtx,
    getChqValidationCtx,
    handleDebitBlurCtx,
    handleDebitCtx,
    handleCreditCtx,
    handleCreditBlurCtx,
    getDateValidationCtx,
    getAmountValidationCtx,
    checkErrorsFn,
    deleteRowCtx,
    handleScrollBlurCtx,
    getTokenValidation,
    setFieldsError,
    updateRow,
    handleTrxBlurCtx,
    trxValidationCtx,
    handleCcyCtx,
    handleCrossCtx,
    clearAllFields,
    getBranchTypeValidCtx,
    handleSetDefSCD,
    focusOnField,
    induvidualUpdate,
    setRowDisable,
  } = useContext(TRN001Context);

  const [loadingStates, setLoadingStates] = useState<any>([]);

  const lastRowUnqID = useRef(null);
  const isBatchEntry = useRef(false);
  const acctNoRef = useRef<any>(null);
  const stateRef = useRef<any>(null);
  const denoTableDataRef = useRef<DenoTableDataType | null>(null);
  const interestCalculateParaRef = useRef<any>(null);
  const [interestCalReportDTL, setInterestCalReportDTL] = useState<any>([]);
  const carousalCrdLastReq = useRef<any>(null);
  const [dateDialog, setDateDialog] = useState(false);
  const [singleAccountInterest, setSingleAccountInterest] = useState(false);
  const [isOpenPassbookStatement, setOpenPassbookStatement] = useState(false);
  const [passbookStatementPara, setPassbookStatementPara] = useState<any>({});
  let currentPath = useLocation()?.pathname;
  const docCD = getdocCD(currentPath, authState?.menulistdata);
  const scopeId = "TRN001";
  const scopeProps = scopeId ? { "data-scope-id": scopeId } : {};
  const { getEntries } = useContext(ClearCacheContext);
  const { refetchOptionsWhenOnline } = usePropertiesConfigContext();
  const {
    clearCache: clearTabsCache,
    error: tabsErorr,
    data: tabsDetails,
    setData: setTabsDetails,
    fetchData: fetchTabsData,
    isError: isTabsError,
    isLoading: isTabsLoading,
  }: any = useCacheWithMutation(
    "getTabsByParentTypeKeyTrn001",
    CommonApi.getTabsByParentType
  );

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    induvidualUpdate([], "cardsData");
    setTabsDetails([]);
    induvidualUpdate({}, "voucherNo");
  }, []);

  useEffect(() => {
    return () => {
      dispatch({ type: "RESET_ROWS", payload: state?.initialState });
      induvidualUpdate([], "cardsData");
      induvidualUpdate({}, "voucherNo");
      setTabsDetails([]);
      handleSetDefaultBranch(queriesResult?.[0]?.data, authState, 0);
      handleSetDefSCD(queriesResult?.[2]?.data, 0);
      induvidualUpdate(false, "viewOnly");
    };
  }, [docCD]);

  const { id: userId, branchCode } = authState?.user ?? {};
  const { companyID } = authState ?? {};
  const queriesResult = useQueries([
    {
      queryKey: ["getBranchList"],
      queryFn: () =>
        API.getBranchList({
          COMP_CD: companyID ?? "",
        }),
    },
    {
      queryKey: ["getAccTypeList"],
      queryFn: () =>
        API.getAccTypeList({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          USER_NAME: authState?.user?.id ?? "",
          DOC_CD: docCD ?? "",
        }),
    },
    screenFlag === "NPA_Entry"
      ? {
          queryKey: ["getNPASDCList"],
          queryFn: () =>
            API.getNPASDCList({
              USER_ID: userId ?? "",
              A_ENT_BRANCH_CD: branchCode ?? "",
              A_ENT_COMP_CD: companyID ?? "",
              WORKING_DATE: authState?.workingDate ?? "",
              USERNAME: authState?.user?.id ?? "",
              USERROLE: authState?.role ?? "",
              A_SCREEN_REF: docCD ?? "",
            }),
        }
      : {
          queryKey: ["getSDCList"],
          queryFn: () =>
            API.getSDCList({
              USER_ID: userId ?? "",
              BRANCH_CD: branchCode ?? "",
              COMP_CD: companyID ?? "",
              SCREEN_REF: docCD,
            }),
        },
    screenFlag === "NPA_Entry"
      ? {
          queryKey: ["getNPATRXList"],
          queryFn: () =>
            API.getNPATRXList({
              USER_ID: userId ?? "",
              screenFlag: screenFlag,
            }),
        }
      : {
          queryKey: ["getTRXList"],
          queryFn: () =>
            API.getTRXList({
              USER_ID: userId ?? "",
              screenFlag: screenFlag,
            }),
        },
    {
      queryKey: [
        "getParameters",
        authState?.user?.branchCode,
        authState?.companyID,
        docCD,
        authState?.role,
      ],
      queryFn: () =>
        GeneralAPI?.getParameters({
          ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
          ENT_COMP_CD: authState?.companyID ?? "",
          SCREEN_REF: docCD ?? "",
          USERROLE: authState?.role ?? "",
        }),
    },
    screenFlag === "DUAL_CURRENCY"
      ? {
          queryKey: ["getCurrencyList"],
          queryFn: () =>
            API.getCurrencyList({
              BRANCH_CD: branchCode ?? "",
              COMP_CD: companyID ?? "",
            }),
        }
      : {},
  ]);
  const parametres = queriesResult[4]?.data ?? [];

  useEffect(() => {
    if (authState?.user?.branchCode || queriesResult?.[0]?.data?.length > 0) {
      handleSetDefaultBranch(queriesResult?.[0]?.data, authState, 0);
    }
  }, [
    queriesResult?.[0]?.data,
    queriesResult?.[0]?.isError,
    docCD,
    authState?.user?.branchCode,
  ]);
  useEffect(() => {
    if (queriesResult?.[1]?.data?.length > 0) {
      focusOnField(acctNoRef?.current, 0, "ACC_TYPE");
    }
  }, [queriesResult?.[1]?.data, docCD]);

  useEffect(() => {
    handleSetDefSCD(queriesResult?.[2]?.data, 0);
  }, [queriesResult?.[2]?.data]);

  useEffect(() => {
    if (queriesResult?.[3]?.data?.length > 0) {
      induvidualUpdate(queriesResult?.[3]?.data, "trxOption");
    }
  }, [queriesResult?.[3]?.data]);
  useEffect(() => {
    if (queriesResult?.[5]?.data?.length > 0) {
      induvidualUpdate(queriesResult?.[5]?.data, "ccyOption");
    }
  }, [queriesResult?.[5]?.data]);

  const staticCrossOptions = [
    { label: "YES", value: "Y", code: "Y", info: { DESCRIPTION: "YES" } },
    { label: "NO", value: "N", code: "N", info: { DESCRIPTION: "NO" } },
  ];

  useEffect(() => {
    induvidualUpdate(staticCrossOptions, "crossOption");
  }, []);

  const getCarousalCards = useMutation(CommonApi?.getCarousalCards, {
    onSuccess: (data: any, variables: any) => {
      const currVal = state?.rows?.find(
        (row) => row?.unqID === variables?.reqData?.unqID
      );
      induvidualUpdate(data, "cardsData");
      induvidualUpdate(variables?.reqData, "reqData");

      if (screenFlag === "DUAL_CURRENCY") {
        if (currVal?.trxFocusFlag) {
          focusOnField(acctNoRef?.current, variables?.reqData?.unqID, "CCY");
          return;
        }
        focusOnField("TRX", variables?.reqData?.unqID, "CROSS");
        return;
      }

      if (Boolean(currVal?.trxFocusFlag) && Boolean(currVal?.accNo)) {
        focusOnField(
          acctNoRef?.current,
          variables?.reqData?.unqID,
          screenFlag === "contraEntry"
            ? parametres?.[0]?.DIS_SDC === "Y"
              ? "REMARKS"
              : "SDC"
            : "TRX"
        );
      } else {
        focusOnField(acctNoRef?.current, variables?.reqData?.unqID, "ACCT_NO");
      }
    },
    onError: (error: any, variables: any) => {
      induvidualUpdate([], "cardsData");
    },
  });

  const getAccNoValidation = useMutation(GeneralAPI?.getAccNoValidation, {
    onSuccess: async (data: any, variables: any) => {
      const rowUnqID = variables.unqID;
      let shouldCallCarousalCards = false;
      let openInsuranceTab = false;

      const getBtnName = async (msgObj) => {
        let btnNm = await MessageBox(msgObj);
        return { btnNm, msgObj };
      };
      if (state?.rows?.length > 0) {
        for (let i = 0; i < data?.MSG?.length; i++) {
          if (data?.MSG?.length > 0) {
            const status: any = data?.MSG[i]?.O_STATUS;
            const message = data?.MSG[i]?.O_MESSAGE;
            const chequeNo = data?.CHEQUE_NO ?? "";
            if (status === "999") {
              const { btnNm } = await getBtnName({
                messageTitle: data?.MSG[i]?.O_MSG_TITLE ?? "ValidationFailed",
                message,
                icon: "ERROR",
              });
              if (btnNm === "Ok") {
                updateRow(rowUnqID, (row) =>
                  clearAllFields(rowUnqID, row, {
                    accNo: "",
                    accNoPrevVal: "",
                    bugMsgAccNo: t("AccountNumberRequired"),
                  })
                );
                focusOnField(acctNoRef?.current, rowUnqID, "ACCT_NO");

                if (data?.MSG[i]?.O_COLUMN_NM === "NOTFOUND") {
                  shouldCallCarousalCards = true;
                } else {
                  shouldCallCarousalCards = false;
                }
              }
            } else if (status === "99") {
              const { btnNm } = await getBtnName({
                messageTitle: data?.MSG[i]?.O_MSG_TITLE ?? "Confirmation",
                message,
                buttonNames: ["Yes", "No"],
                icon: "CONFIRM",
                loadingBtnName: ["Yes"],
                defFocusBtnName:
                  data?.MSG[i]?.O_COLUMN_NM === "FREEZE_AC" ? "No" : "Yes",
              });
              if (btnNm === "No") {
                if (data?.MSG[i]?.O_COLUMN_NM !== "FREEZE_AC") {
                  if (data?.MSG[i]?.O_COLUMN_NM === "INSUR") {
                    openInsuranceTab = true;
                  } else {
                    openInsuranceTab = false;
                  }
                  updateRow(rowUnqID, (row) =>
                    clearAllFields(rowUnqID, row, {
                      accNo: "",
                      accNoPrevVal: "",
                      bugMsgAccNo: t("AccountNumberRequired"),
                    })
                  );
                  focusOnField(acctNoRef?.current, rowUnqID, "ACCT_NO");
                  setLoadingState(rowUnqID, "ACCTNO", false);
                  break;
                }
              } else if (btnNm === "Yes") {
                if (data?.MSG[i]?.O_COLUMN_NM === "FREEZE_AC")
                  updateRow(rowUnqID, (row) =>
                    clearAllFields(rowUnqID, row, {
                      accNo: variables?.ACCT_CD,
                      accNoPrevVal: variables?.ACCT_CD,
                      bugMsgAccNo: "",
                    })
                  );

                if (data?.MSG[i]?.O_COLUMN_NM === "FREEZE_AC") {
                  await new Promise<void>((resolve) => {
                    GeneralAPI.doAccountFreeze({
                      ENT_COMP_CD: authState?.companyID ?? "",
                      ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
                      COMP_CD: variables?.COMP_CD ?? "",
                      BRANCH_CD: variables?.BRANCH_CD ?? "",
                      ACCT_TYPE: variables?.ACCT_TYPE ?? "",
                      ACCT_CD: variables?.ACCT_CD ?? "",
                    }).then(
                      (data: any) => {
                        resolve();
                      },
                      (error: any) => {
                        MessageBox({
                          messageTitle: "Alert",
                          message: error?.error_msg ?? "Error",
                          icon: "WARNING",
                        }).then(() => {
                          resolve();
                        });
                      }
                    );
                  });
                }
              }
            } else if (status === "9") {
              await getBtnName({
                messageTitle: data?.MSG[i]?.O_MSG_TITLE ?? "Alert",
                message,
                icon: "WARNING",
              });
            } else if (status === "0") {
              updateRow(rowUnqID, (row) => ({
                ...row,
                accNo: variables?.ACCT_CD,
                NPA_CD: data?.NPA_CD ?? "",
                cNo: chequeNo,
                TYPE_CD: data?.TYPE_CD ?? "",
                acctNoFlag: { [rowUnqID]: true },
                accName: data?.ACCT_NM ?? "",
                accNoPrevVal: variables?.ACCT_CD,
                ccyFocusFlag: true,
                trxFocusFlag: true,
                isAcctValid: true,
              }));
            }
          }
          setLoadingState(rowUnqID, "ACCTNO", false);
        }

        if (!Boolean(shouldCallCarousalCards)) {
          variables = Boolean(openInsuranceTab)
            ? { ...variables, INSUR: true }
            : variables;
          induvidualUpdate(variables, "reqData");
          carousalCrdLastReq.current = variables;
          setTimeout(() => {
            getCarousalCards.mutate({ reqData: variables });
          }, 0);
        } else {
          induvidualUpdate({ ...variables, ACCT_CD: "" }, "reqData");

          induvidualUpdate([], "cardsData");
          carousalCrdLastReq.current = {};
        }
        CloseMessageBox();
        // return shouldCallCarousalCards;
      }
    },
    onError: (error: any, variables: any) => {
      const rowUnqID = variables?.unqID;
      setLoadingState(rowUnqID, "ACCTNO", false);
      setFieldsError({
        updUnqId: rowUnqID,
        payload: { bugMsgAccNo: error?.error_msg },
      });
      CloseMessageBox();
    },
  });

  const getInterestCalculatePara = useMutation(API.getInterestCalculatePara, {
    onSuccess: async (data: any, variables: any) => {
      const rowUnqID = variables?.unqID;
      let currentRowData = state?.rows?.find(
        (item) => item?.unqID === rowUnqID
      );
      setLoadingState(rowUnqID, "ACCTNO", false);
      const combinedData = { ...currentRowData, ...data?.[0] };
      interestCalculateParaRef.current = [
        ...(interestCalculateParaRef.current || []),
        combinedData,
      ];
      if (data?.[0]?.OPEN_DATE_PARA === "Y") {
        setDateDialog(true);
      } else if (data?.[0]?.OPEN_DATE_PARA === "N") {
        setSingleAccountInterest(true);
        getInterestCalculateReport.mutate({
          COMP_CD: currentRowData?.branch?.info?.COMP_CD ?? "",
          BRANCH_CD: currentRowData?.branch?.value ?? "",
          ACCT_TYPE: currentRowData?.accType?.value ?? "",
          ACCT_CD: currentRowData?.accNo ?? "",
          WORKING_DATE: authState?.workingDate ?? "",
          USERNAME: authState?.user?.id ?? "",
          USERROLE: authState?.role ?? "",
          FROM_DT: data?.[0]?.FROM_DT
            ? format(new Date(data?.[0]?.FROM_DT), "dd/MMM/yyyy")
            : "",
          TO_DT: data?.[0]?.TO_DT
            ? format(new Date(data?.[0]?.TO_DT), "dd/MMM/yyyy")
            : "",
          PARENT_CODE: data?.[0]?.PARENT_CODE ?? "",
          PARENT_TYPE: data?.[0]?.PARENT_TYPE ?? "",
          GD_DATE: authState?.workingDate ?? "",
          SCREEN_REF: docCD ?? "",
        });
      }
    },
    onError: (error: any, variables: any) => {
      const rowUnqID = variables?.unqID;
      setLoadingState(rowUnqID, "ACCTNO", false);
    },
  });
  const getInterestCalculateReport = useMutation(
    getInterestCalculateReportDTL,
    {
      onSuccess: async (data: any, variables: any) => {
        if (data?.[0]?.MSG?.length > 0) {
          const response = await handleDisplayMessages(
            data?.[0]?.MSG,
            MessageBox
          );
          if (response) getHeaderDtl.mutate({ SCREEN_REF: docCD ?? "" });
        }
        CloseMessageBox();
      },
      onError: async (error: any, variables: any) => {
        await MessageBox({
          messageTitle: "ValidationFailed",
          message: error?.error_msg ?? "Somethingwenttowrong",
          icon: "ERROR",
        });
        getHeaderDtl.mutate({ SCREEN_REF: docCD ?? "" });
      },
    }
  );
  const getHeaderDtl = useMutation(getHeaderDTL, {
    onSuccess: async (data: any, variables: any) => {
      CloseMessageBox();
    },
    onError: async (error: any, variables: any) => {
      await MessageBox({
        messageTitle: "ValidationFailed",
        message: error?.error_msg ?? "Somethingwenttowrong",
        icon: "ERROR",
      });
    },
  });

  const getChqValidation = useMutation(GeneralAPI.getChequeNoValidation, {
    onSuccess: async (data: any, variables: any) => {
      const rowUnqID = variables?.unqID;
      const getBtnName = async (msgObj) => {
        let btnNm = await MessageBox(msgObj);
        return { btnNm, msgObj };
      };
      await getChqValidationCtx({
        updUnqId: rowUnqID,
        data,
        getBtnName,
        chequeDate: authState?.workingDate,
        setLoadingState,
        acctNoRef,
      });
      setLoadingState(rowUnqID, "CHQNOVALID", false);
    },
    onError: (error: any, variables: any) => {
      // enqueueSnackbar(error?.error_msg, {
      //   variant: "error",
      // });
      const rowUnqID = variables?.unqID;
      setLoadingState(rowUnqID, "CHQNOVALID", false);
      setFieldsError({
        updUnqId: rowUnqID,
        payload: { bugMsgCNo: error?.error_msg },
      });
    },
  });

  const getAmountValidation = useMutation(API.getAmountValidation, {
    onSuccess: (data: any, variables: any) => {
      const rowUnqID = variables?.unqID;
      const crDbFlag = variables?.FLAG;
      const getBtnName = async (msgObj) => {
        let btnNm = await MessageBox(msgObj);
        return { btnNm, msgObj };
      };
      getAmountValidationCtx({
        updUnqId: rowUnqID,
        data,
        getBtnName,
        setLoadingState,
        totalDebit: state?.totalDebit,
        totalCredit: state?.totalCredit,
        handleAddRow,
        crDbFlag,
        handleScrollSave1,
        acctNoRef,
        parametres,
      });
    },
    onError: (error: any, variables: any) => {
      // enqueueSnackbar(error?.error_msg, {
      //   variant: "error",
      // });
      const rowUnqID = variables?.unqID;
      const crDbFlag = variables?.FLAG;
      setLoadingState(
        rowUnqID,
        crDbFlag === "D" ? "AMNTVALIDDR" : "AMNTVALIDCR",
        false
      );
      setFieldsError({
        updUnqId: rowUnqID,
        payload: {
          bugMsgDebit: crDbFlag === "D" ? error?.error_msg : "",
          bugMsgCredit: crDbFlag === "D" ? "" : error?.error_msg,
        },
      });
    },
  });
  const getTrxValidation = useMutation(API.getTrxValidate, {
    onSuccess: async (data: any, variables: any) => {
      const cardData: any = await getCardColumnValue();
      const getBtnName = async (msgObj) => {
        let btnNm = await MessageBox(msgObj);
        return { btnNm, msgObj };
      };
      setLoadingState(variables?.unqID, "TRXVALID", false);
      trxValidationCtx({
        updUnqId: variables?.unqID,
        data,
        getBtnName,
        chequeDate: authState?.workingDate,
        cardData,
        acctNoRef,
        parametres,
      });
    },
    onError: (error: any, variables: any) => {
      setLoadingState(variables?.unqID, "TRXVALID", false);
      setFieldsError({
        updUnqId: variables?.unqID,
        payload: { bugMsgTrx: error?.error_msg ?? "" },
      });
    },
  });

  const getDateValidation = useMutation(API.getChqDateValidation, {
    onSuccess: async (data: any, variables: any) => {
      const rowUnqID = variables?.unqID;

      const getBtnName = async (msgObj) => {
        let btnNm = await MessageBox(msgObj);
        return { btnNm, msgObj };
      };
      await getDateValidationCtx({
        updUnqId: rowUnqID,
        data,
        getBtnName,
        chequeDate: authState?.workingDate,
        setLoadingState,
        acctNoRef,
      });
    },
    onError: (error: any, variables: any) => {
      const rowUnqID = variables?.unqID;
      setLoadingState(rowUnqID, "CHQDATE", false);
      // enqueueSnackbar(error?.error_msg, {
      //   variant: "error",
      // });
      setFieldsError({
        updUnqId: rowUnqID,
        payload: { bugMsgDate: error?.error_msg },
      });
    },
  });

  const saveScroll = useMutation(
    screenFlag === "NPA_Entry" ? API.saveNPAEntry : API.saveScroll,
    {
      onSuccess: async (res: any, variable: any) => {
        onCloseTable();
        setTimeout(async () => {
          let response;
          let msgBoxRes;

          if (screenFlag === "NPA_Entry") {
            let finalMessage;
            const dynamicMessage = res?.data
              ?.map(
                (item) => `${item?.SCROLL1 ?? ""} / ${item?.TRAN_CD ?? ""}\n`
              )
              ?.join("");

            finalMessage =
              res?.data?.length > 0
                ? (finalMessage = `${t(`BatchEntSaveMsg`)}${dynamicMessage}`)
                : (finalMessage = "TransactionSuccessfullyPosted");

            msgBoxRes = await MessageBox({
              messageTitle: "Success",
              message: finalMessage ?? "",
              defFocusBtnName: "Ok",
              icon: "SUCCESS",
            });
          } else {
            response = await handleDisplayMessages(res.data, MessageBox);
          }

          if (
            (screenFlag === "NPA_Entry" && msgBoxRes === "Ok") ||
            response?.O_STATUS === "0"
          ) {
            if (
              (screenFlag === "NPA_Entry" || screenFlag === "DAILY_TRN") &&
              (parametres?.[0]?.PARA_722 === "Y" ||
                parametres?.[0]?.PARA_722 === "N")
            ) {
              const uniqueId =
                screenFlag === "NPA_Entry"
                  ? variable?.TRAN_DTL?.[0]?.unqId
                  : variable?.DETAILS_DATA?.[0]?.unqId;

              // Extract voucher number from new response format
              let voucherNumber = "";
              if (Array.isArray(res?.data)) {
                // New format: Extract from O_MESSAGE field
                const voucherMsg = res?.data?.find((item) =>
                  item?.O_MESSAGE?.includes("Voucher No.")
                );
                if (voucherMsg?.O_MESSAGE) {
                  // Extract voucher number from message like "Voucher No.: 2008726"
                  const voucherMatch = voucherMsg.O_MESSAGE.match(
                    /Voucher No\.\:\s*(\d+)/
                  );
                  if (voucherMatch && voucherMatch[1]) {
                    voucherNumber = voucherMatch[1];
                  }
                } else if (res?.data?.[0]?.TRAN_CD) {
                  // Old format: Direct TRAN_CD in response
                  voucherNumber = res?.data?.[0]?.TRAN_CD;
                }
              }

              // Store voucher number indexed by uniqueId with TRAN_CD property
              induvidualUpdate(
                {
                  ...state.voucherNo,
                  [uniqueId]: { TRAN_CD: voucherNumber },
                },
                "voucherNo"
              );

              setRowDisable({
                isRowDisabled: true,
                updUnqId: uniqueId,
              });
              handleAddRow(uniqueId);
              if (parametres?.[0]?.PARA_722 === "Y") {
                focusOnField(acctNoRef?.current, uniqueId + 1, "ACCT_NO");
              } else {
                focusOnField(acctNoRef?.current, uniqueId + 1, "ACC_TYPE");
              }
            } else {
              handleReset("RESET");
            }
          }
        }, 50);
        CloseMessageBox();
      },
      onError: (error: any) => {
        CloseMessageBox();
        onCloseTable();
      },
    }
  );

  const branchTypeValidate = useMutation(API?.getBranch_TypeValidate, {
    onSuccess: async (data: any, variables: any) => {
      const rowUnqID = variables?.unqID;

      const getBtnName = async (msgObj) => {
        let btnNm = await MessageBox(msgObj);
        return { btnNm, msgObj };
      };

      const returnValue = await getBranchTypeValidCtx({
        updUnqId: rowUnqID,
        data,
        getBtnName,
        setLoadingState,
        acctNoRef,
      });

      if (Boolean(returnValue)) {
        const row = state?.rows?.find((row) => row?.unqID === rowUnqID);
        const reqData = {
          COMP_CD: row?.branch?.info?.COMP_CD ?? "",
          ACCT_TYPE: row?.accType?.value ?? "",
          BRANCH_CD: row?.branch?.value ?? "",
        };
        induvidualUpdate(reqData, "reqData");

        handleGetHeaderTabs(reqData);
      }
    },
    onError: (error: any, variables: any) => {
      const rowUnqID = variables?.unqID;
      setLoadingState(rowUnqID, "ACCTTYPE", false);
      setFieldsError({
        updUnqId: rowUnqID,
        payload: { bugMsgAccType: error?.error_msg },
      });
    },
  });

  const handleAccTypeBlur = (unqID) => {
    handleAccTypeBlurCtx({
      updUnqId: unqID,
      mutationFn: branchTypeValidate,
      setLoadingState,
    });
  };

  const handleAccNoBlur = (updUnqId) => {
    const currVal = state?.rows?.find((row) => row?.unqID === updUnqId);

    if (updUnqId === currVal?.unqID) {
      if (currVal?.accNo) {
        if (currVal?.accNo?.trim() !== currVal?.accNoPrevVal?.trim()) {
          const paddedAcctNo = Boolean(currVal?.accNo)
            ? utilFunction?.getPadAccountNumber(
                currVal.accNo,
                currVal?.accType?.info
              )
            : "";

          updateRow(updUnqId, (row) =>
            clearAllFields(updUnqId, row, {
              bugMsgAccNo: "",
            })
          );

          if (
            Boolean(paddedAcctNo) &&
            Boolean(currVal?.accType?.value) &&
            Boolean(currVal?.branch?.value) &&
            !Boolean(dateDialog)
          ) {
            const data = {
              COMP_CD: currVal?.branch?.info?.COMP_CD ?? "",
              ACCT_TYPE: currVal?.accType?.value ?? "",
              ACCT_CD: paddedAcctNo ?? "",
              PARENT_TYPE: currVal?.accType?.info?.PARENT_TYPE ?? "",
              PARENT_CODE: currVal?.accType?.info?.PARENT_CODE ?? "",
              BRANCH_CD: currVal?.branch?.value ?? "",
              SCREEN_REF: docCD ?? "",
              unqID: updUnqId,
            };

            setLoadingState(updUnqId, "ACCTNO", true);
            getAccNoValidation?.mutate(data);
          }
        }
      } else {
        updateRow(updUnqId, (row) =>
          clearAllFields(updUnqId, row, {
            bugMsgAccNo: t("AccountNumberRequired"),
            bugAccNo: true,
            acctNoFlag: { [updUnqId]: false },
            accNoPrevVal: "",
            isAcctValid: false,
          })
        );
      }
    }
  };

  const handleTrx = (event, value, unqID) => {
    let defSdc = (queriesResult?.[2]?.data ?? []).find(
      (option) => option?.value?.trim() === value?.code?.trim()
    );
    if (value?.value === "3" || value?.value === "6") {
      isBatchEntry.current = true;
    } else {
      isBatchEntry.current = false;
    }

    handleTrxCtx({
      updUnqId: unqID,
      value,
      defSdc,
    });
  };

  const handleTrxBlur = async (updUnqId, chequeDate) => {
    const cardData: any = await getCardColumnValue();
    const getBtnName = async (msgObj) => {
      let btnNm = await MessageBox(msgObj);
      return { btnNm, msgObj };
    };
    handleTrxBlurCtx({
      updUnqId,
      mutationFn: getTrxValidation,
      getBtnName,
      setLoadingState,
      parametres,
    });
  };

  const handleCcy = (event, value, unqID) => {
    let defSdc = (queriesResult?.[5]?.data ?? []).find(
      (option) => option?.value?.trim() === value?.code?.trim()
    );
    if (value?.value) {
      isBatchEntry.current = true;
    } else {
      isBatchEntry.current = false;
    }

    handleCcyCtx({
      updUnqId: unqID,
      value,
      defSdc,
    });
  };

  const handleCcyBlur = async (updUnqId, chequeDate) => {
    const currVal = state?.rows?.find((row) => row?.unqID === updUnqId);
    if (!Boolean(currVal?.ccy?.code)) {
      updateRow(updUnqId, (row) => ({
        ...row,
        bugMsgCcy: "ccy is Required",
        ccyPrevVal: "",
      }));
    } else {
      updateRow(updUnqId, (row) => ({
        ...row,
        bugMsgCcy: "",
        cheqDateFlag: { [updUnqId]: false },
        ccyPrevVal: currVal?.ccy?.value ?? "",
      }));
    }
  };

  const handleCross = (event, value, unqID) => {
    let defSdc = (staticCrossOptions ?? []).find(
      (option) => option?.value?.trim() === value?.code?.trim()
    );
    if (value?.value) {
      isBatchEntry.current = true;
    } else {
      isBatchEntry.current = false;
    }

    handleCrossCtx({
      updUnqId: unqID,
      value,
      defSdc,
    });
  };

  const handleCrossBlur = async (updUnqId, chequeDate) => {
    const currVal = state?.rows?.find((row) => row?.unqID === updUnqId);
    // if (
    //   Boolean(currVal?.trx?.value === "1" || currVal?.trx?.value === "4") &&
    //   !Boolean(currVal?.cross?.code)
    // ) {
    //   updateRow(updUnqId, (row) => ({
    //     ...row,
    //     cNo: "",
    //     bugMsgCNo: "",
    //     date: parse(chequeDate, "dd/MMM/yyyy", new Date()),
    //     bugMsgDate: "",
    //     debit: "",
    //     bugMsgDebit: "",
    //     credit: "",
    //     bugMsgCredit: "",
    //     scroll: "",
    //     bugMsgScroll: "",
    //     cheqNoFlag: { [updUnqId]: false },
    //     bugMsgCcy: "",
    //     bugMsgCross: "Cross is Required",
    //     cheqDateFlag: { [updUnqId]: false },
    //     crossPrevVal: "",
    //     cNoPreVal: "",
    //     scrollTokenPreVal: "",
    //   }));
    // } else {
    updateRow(updUnqId, (row) => ({
      ...row,
      bugMsgCross: "",
      cheqDateFlag: { [updUnqId]: false },
      crossPrevVal: currVal?.cross?.value ?? "",
    }));
    // }
  };

  const handleDebit = async (event, unqID) => {
    const { value } = event?.target;
    if (state?.rows?.length > 0) {
      const newRows = (state?.rows ?? [])?.map((row) => {
        if (row?.unqID === unqID) {
          return { ...row, debit: value };
        }
        return row;
      });
      const newRow = newRows?.find((row) => row.unqID === unqID);
      handleDebitCtx({ updUnqId: unqID, newRow });
      handleTotal(newRows ?? []);
    }
  };

  const getCardColumnValue = () => {
    const keys = [
      "WITHDRAW_BAL",
      "TRAN_BAL",
      "LIEN_AMT",
      "CONF_BAL",
      "UNCL_BAL",
      "DRAWING_POWER",
      "LIMIT_AMOUNT",
      "HOLD_BAL",
      "AGAINST_CLEARING",
      "MIN_BALANCE",
      "OD_APPLICABLE",
      "INST_NO",
      "INST_RS",
      "OP_DATE",
      "PENDING_AMOUNT",
      "STATUS",
      "INST_DUE_DT",
      "SHADOW_CLEAR",
      "SHADOW_CL",
      "AVAILABLE_BAL",
    ];

    const cardValues = keys?.reduce((acc, key) => {
      const item: any = state?.cardsData?.find(
        (entry: any) => entry?.COL_NAME === key
      );
      acc[key] = item?.COL_VALUE;
      return acc;
    }, {});
    return cardValues;
  };

  const handleDebitBlur = async (event, unqID) => {
    const currVal = state?.rows?.find((row) => row?.unqID === unqID);
    const isLastRow =
      state?.rows?.findIndex((row) => row?.unqID === unqID) ===
      state?.rows?.length - 1;
    updateRow(unqID, (row) => ({
      ...row,
      bugMsgDebit: currVal?.debit?.trim() ? "" : "Debit Amount is Required",
    }));
    if (
      (isLastRow || currVal?.debit?.trim() !== currVal?.amountPreVal?.trim()) &&
      Number(currVal?.debit?.trim()) !== 0
    ) {
      const cardData: any = await getCardColumnValue();
      if (Boolean(cardData) && Number(state?.totalDebit) > 0) {
        const errors = await checkErrorsFn(unqID);
        if (errors) {
          await MessageBox({
            messageTitle: "ValidationFailed",
            message: "Arequiredvalueismissing",
            icon: "ERROR",
          });
          updateRow(unqID, (row) => ({
            ...row,
            debit: "",
            credit: "",
            amountPreVal: "",
          }));
          focusOnField(acctNoRef?.current, unqID, "DBT_FLD");
          return;
        }
        lastRowUnqID.current = unqID;

        updateRow(unqID, (row) => ({
          ...row,
          amountPreVal: currVal?.debit ?? "",
        }));
        handleDebitBlurCtx({
          updUnqId: unqID,
          value: event?.target?.value,
          setLoadingState,
          mutationFn: getAmountValidation,
          authState,
          cardData,
        });
      }
    }
  };

  const handleCredit = (event, unqID) => {
    const { value } = event?.target;
    if (state?.rows?.length > 0) {
      const newRows = (state?.rows ?? [])?.map((row) => {
        if (row?.unqID === unqID) {
          return { ...row, credit: value };
        }
        return row;
      });
      const newRow = newRows?.find((row) => row?.unqID === unqID);
      handleCreditCtx({ updUnqId: unqID, newRow });
      handleTotal(newRows ?? []);
    }
  };

  const handleCreditBlur = async (event, unqID) => {
    const currVal = state?.rows?.find((row) => row?.unqID === unqID);
    const isLastRow =
      state?.rows?.findIndex((row) => row?.unqID === unqID) ===
      state?.rows?.length - 1;
    updateRow(unqID, (row) => ({
      ...row,
      bugMsgCredit: currVal?.credit?.trim() ? "" : "Credit Amount is Required",
    }));

    if (
      (isLastRow ||
        currVal?.credit?.trim() !== currVal?.amountPreVal?.trim()) &&
      Number(currVal?.credit?.trim()) !== 0
    ) {
      const cardData: any = await getCardColumnValue();
      if (Boolean(cardData) && Number(state?.totalCredit) > 0) {
        const errors = await checkErrorsFn(unqID);
        if (errors) {
          await MessageBox({
            messageTitle: "ValidationFailed",
            message: "Arequiredvalueismissing",
            icon: "ERROR",
          });
          updateRow(unqID, (row) => ({
            ...row,
            debit: "",
            credit: "",
            amountPreVal: "",
          }));
          focusOnField(acctNoRef?.current, unqID, "CRDT_FLD");
          return;
        }
        lastRowUnqID.current = unqID;
        updateRow(unqID, (row) => ({
          ...row,
          amountPreVal: currVal?.credit ?? "",
        }));
        handleCreditBlurCtx({
          updUnqId: unqID,
          value: event?.target?.value,
          setLoadingState,
          cardData,
          authState,
          mutationFn: getAmountValidation,
        });
      }
    }
  };

  const handleAddRow = async (unqId) => {
    const newDataFn = () => {
      const trx3 = queriesResult?.[3]?.data.find(
        (option) => option.code == "3"
      );
      const trx6 = queriesResult?.[3]?.data.find(
        (option) => option.code == "6"
      );
      const isCredit = state?.totalDebit > state?.totalCredit;
      const newRowTrx =
        screenFlag === "TRNF_BATCH" && state?.totalDebit !== state?.totalCredit
          ? trx3
          : "";
      let defSdc = (queriesResult?.[2]?.data ?? []).find(
        (option) => option?.value?.trim() === newRowTrx?.code?.trim()
      );
      const debitDefer = !isCredit ? state?.totalCredit - state?.totalDebit : 0;
      const cerditDefer = isCredit ? state?.totalDebit - state?.totalCredit : 0;

      const maxUnqID = (state?.rows ?? [])?.reduce(
        (maxID, row) => Math.max(maxID, row?.unqID),
        0
      );
      const maxSrNo = (state?.rows ?? [])?.reduce(
        (maxSr, row) => Math.max(maxSr, row?.srNo),
        0
      );

      const defBranch = (queriesResult?.[0]?.data ?? [])?.find(
        (branch) => branch?.value === authState?.user?.branchCode
      );
      const currVal = state?.rows?.find((row) => row?.unqID === unqId);

      return {
        srNo: maxSrNo + 1,
        unqID: maxUnqID + 1,
        branch: parametres?.[0]?.PARA_722 === "Y" ? currVal?.branch : defBranch,
        bugMsgBranchCode: "",
        accType:
          parametres?.[0]?.PARA_722 === "Y"
            ? currVal?.accType
            : { label: "", value: "", info: {} },
        accTypePrevVal:
          parametres?.[0]?.PARA_722 === "Y" ? currVal?.accTypePrevVal : "",
        bugMsgAccType: "",
        accNo: parametres?.[0]?.PARA_722 === "Y" ? currVal?.accNo : "",
        // accNoPrevVal:
        //   screenFlag === "DAILY_TRN" && parametres?.[0]?.PARA_722 === "Y"
        //     ? currVal?.accNoPrevVal
        //     : "",
        // acctNoFlag:
        //   screenFlag === "DAILY_TRN" && parametres?.[0]?.PARA_722 === "Y"
        //     ? { [unqId + 1]: true }
        //     : {},
        // isAcctValid:
        //   screenFlag === "DAILY_TRN" && parametres?.[0]?.PARA_722 === "Y"
        //     ? currVal?.isAcctValid
        //     : false,
        bugAccNo: false,
        bugMsgAccNo: "",
        trx: newRowTrx,
        bugMsgTrx: "",
        scroll: "", //token
        bugMsgScroll: "",
        sdc: defSdc,
        bugMsgSdc: "",
        remark: defSdc?.label,
        bugMsgRemarks: "",
        cNo: "",
        bugCNo: false,
        bugMsgCNo: "",
        date: parse(authState?.workingDate, "dd/MMM/yyyy", new Date()),
        bugDate: false,
        bugMsgDate: "",
        debit: debitDefer,
        bugMsgDebit: "",
        credit: cerditDefer,
        bugMsgCredit: "",
        bug: false,
        isCredit: isCredit,
        scrollTally: "Y",
        openDeno: "N",
        branchPrevVal:
          screenFlag === "DAILY_TRN" && parametres?.[0]?.PARA_722 === "Y"
            ? currVal?.branchPrevVal
            : defBranch,
        rowDisable: false,
        // viewOnly: false,
      };
    };
    const errors = await checkErrorsFn(unqId);
    if (!errors) {
      if (
        lastRowUnqID?.current === state?.rows[state?.rows?.length - 1]?.unqID
      ) {
        const newData = newDataFn();
        dispatch({
          type: "ADD_NEW_ROW",
          payload: {
            newData: newData,
          },
        });
      }
    } else {
      await MessageBox({
        messageTitle: "ValidationFailed",
        message: "Arequiredvalueismissing",
        icon: "ERROR",
      });
    }
  };

  const handleTotal = (rows) => {
    const calculateSum = (key) =>
      rows.reduce((acc, row) => acc + Number(row[key]), 0);
    const sumDebit = calculateSum("debit");
    const sumCredit = calculateSum("credit");
    induvidualUpdate(Number(sumDebit?.toFixed(3)), "totalDebit");
    induvidualUpdate(Number(sumCredit?.toFixed(3)), "totalCredit");
  };

  const handleReset = async (flag) => {
    if (flag === "OPEN_BOX") {
      const msgBoxRes = await MessageBox({
        messageTitle: "confirmation",
        message: "Areyousureyouwanttoresetthedata",
        buttonNames: ["Yes", "No"],
        defFocusBtnName: "Yes",
        icon: "CONFIRM",
      });

      if (msgBoxRes === "Yes") {
        dispatch({
          type: "RESET_ROWS",
          payload: {},
        });
        induvidualUpdate(0, "totalDebit");

        induvidualUpdate(0, "totalCredit");
        induvidualUpdate(queriesResult?.[3]?.data, "trxOption");
        induvidualUpdate(queriesResult?.[5]?.data, "ccyOption");
        induvidualUpdate(staticCrossOptions, "crossOption");
        induvidualUpdate(false, "viewOnly");
        setTabsDetails([]);
        induvidualUpdate({}, "reqData");
        induvidualUpdate([], "cardsData");
        induvidualUpdate({}, "voucherNo");
        CloseMessageBox();
        handleSetDefaultBranch(queriesResult?.[0]?.data, authState, 0);
        handleSetDefSCD(queriesResult?.[2]?.data, 0);
        focusOnField(acctNoRef?.current, 0, "ACC_TYPE");
      } else if (msgBoxRes === "No") {
        CloseMessageBox();
      }
    } else {
      dispatch({
        type: "RESET_ROWS",
        payload: {},
      });
      induvidualUpdate(0, "totalDebit");
      induvidualUpdate(0, "totalCredit");
      induvidualUpdate(queriesResult?.[3]?.data, "trxOption");
      induvidualUpdate(queriesResult?.[5]?.data, "ccyOption");
      induvidualUpdate(staticCrossOptions, "crossOption");
      induvidualUpdate(false, "viewOnly");
      setTabsDetails([]);
      induvidualUpdate({}, "reqData");
      induvidualUpdate([], "cardsData");
      induvidualUpdate({}, "voucherNo");
      handleSetDefaultBranch(queriesResult?.[0]?.data, authState, 0);
      focusOnField(acctNoRef?.current, 0, "ACC_TYPE");
      handleSetDefSCD(queriesResult?.[2]?.data, 0);
    }
  };

  const setLoadingState = (rowIndex, fieldId, isLoading) => {
    setLoadingStates((prevState) => ({
      ...prevState,
      [rowIndex]: {
        ...(prevState[rowIndex] || {}),
        [fieldId]: isLoading,
      },
    }));
  };

  const checkLoading = Object?.keys(loadingStates)?.some((key) => {
    const loadingItems = [
      "ACCTNO",
      "AMNTVALIDCR",
      "AMNTVALIDDR",
      "CHQDATE",
      "CHQNOVALID",
      "TRXVALID",
      "TOKEN",
      "ACCTTYPE",
      "CCYVALID",
      "CROSSVALID",
    ];
    return loadingItems?.some((loadingItem) => {
      return Boolean(loadingStates[key][loadingItem]);
    });
  });

  const handleScrollSave1 = async (unqId, crDbFlag) => {
    if (screenFlag === "TRNF_BATCH") {
      if (
        Boolean(isBatchEntry?.current) &&
        Boolean(state?.totalDebit !== state?.totalCredit)
      ) {
        await MessageBox({
          messageTitle: "ValidationFailed",
          message: "ForPostingDebitCreditMatch",
          icon: "ERROR",
        });
        return;
      }
    }

    if (state?.cardsData?.length > 0) {
      const msgBoxRes = await MessageBox({
        messageTitle: "confirmation",
        message: "Are you sure you want to save the data?",
        buttonNames: ["Yes", "No"],
        defFocusBtnName: "Yes",
        loadingBtnName: ["Yes"],
        icon: "CONFIRM",
      });
      if (msgBoxRes === "Yes") {
        const currRow = stateRef?.current?.rows?.find(
          (row) => row?.unqID === unqId
        );

        if (currRow?.openDeno?.trim() === "Y") {
          handleDenomiation(unqId);
        } else {
          handleScrollSave2(unqId);
        }
      } else {
        updateRow(unqId, (row) => ({
          ...row,
          debit: "",
          credit: "",
          bugMsgDebit: crDbFlag === "D" ? "Debit Amount is Required" : "",
          bugMsgCredit: crDbFlag === "D" ? "" : "Credit Amount is Required",
          amountPreVal: "",
        }));

        focusOnField(
          acctNoRef?.current,
          unqId,
          crDbFlag === "D" ? "DBT_FLD" : "CRDT_FLD"
        );
        CloseMessageBox();
      }
    }
  };

  const handleNPADenomination = (data, msgBoxInstance, unqId) => {
    induvidualUpdate({ ...state?.denoData, denoTableData: data }, "denoData");
    denoTableDataRef.current = data;
    handleScrollSave2(unqId);
    msgBoxInstance();
  };

  const handleDenomiation = (unqId) => {
    const currRow = state?.rows?.find((row) => row?.unqID === unqId);

    const formData = {
      BRANCH_CD: currRow?.branch?.value ?? "",
      ACCT_TYPE: currRow?.accType?.value ?? "",
      ACCT_CD: currRow?.accNo?.padStart(6, "0").padEnd(20, " "),
      SET_INST_AMOUNT: "N",
      SDC: currRow?.sdc?.value ?? "",
      REMARKS: currRow?.remark ?? "",
      RECEIPT: currRow?.credit ?? "0",
      PAYMENT: currRow?.debit ?? "0",
      NAME: currRow?.accName ?? "",
      unqId,
    };

    const formattedDate = format(
      parse(authState?.workingDate, "dd/MMM/yyyy", new Date()),
      "dd/MMM/yyyy"
    ).toUpperCase();

    getData.mutate({
      COMP_CD: authState?.companyID,
      BRANCH_CD: authState?.user?.branchCode,
      USER_NAME: authState?.user?.id,
      TRAN_DT: formattedDate,
      formData,
    });
  };

  const onCloseTable = () => {
    parametres?.[0]?.DENO_WINDOW === "Y"
      ? induvidualUpdate(
          {
            ...state?.denoData,
            setDenoOpenDual: false,
          },
          "denoData"
        )
      : induvidualUpdate(
          {
            ...state?.denoData,
            setDenoOpen: false,
          },
          "denoData"
        );
  };

  const {
    data: fetchParameter,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery<FetchParameterType, Error>(
    [
      "getParameters",
      authState?.user?.branchCode ?? "",
      authState?.companyID ?? "",
      docCD ?? "",
      authState?.role ?? "",
    ],
    () =>
      GeneralAPI?.getParameters({
        ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
        ENT_COMP_CD: authState?.companyID ?? "",
        SCREEN_REF: docCD ?? "",
        USERROLE: authState?.role ?? "",
      })
  );
  useEffect(() => {
    const handleOnline = () => {
      if (isError && refetchOptionsWhenOnline) refetch();
    };

    window.addEventListener("online", handleOnline);

    return () => window.removeEventListener("online", handleOnline);
  }, [isError, refetchOptionsWhenOnline]);

  const handleScrollSave2 = (unqId) => {
    const currVal = state?.rows?.find((row) => row?.unqID === unqId);
    let arr =
      screenFlag === "NPA_Entry"
        ? {
            ENTERED_BRANCH_CD: authState?.user?.branchCode ?? "",
            ENTERED_COMP_CD: authState?.companyID ?? "",
            SCREEN_REF: docCD,
            _isNewRow: true,
            TRAN_DTL: [
              {
                BRANCH_CD: currVal?.branch?.value ?? "",
                ACCT_TYPE: currVal?.accType?.value ?? "",
                ACCT_CD: currVal?.accNo?.padStart(6, "0").padEnd(20, " "),
                TYPE_CD: currVal?.trx?.code + "   ",
                SDC: currVal?.sdc?.value ?? "",
                REMARKS: currVal?.remark ?? "",
                CHEQUE_NO: currVal?.cNo ? currVal?.cNo : "",
                L_INST_DT: format(currVal?.date, "dd-MMM-yyyy"),
                AMOUNT: currVal?.isCredit
                  ? currVal?.credit
                  : currVal?.debit ?? "",
                SCROLL1: currVal?.scroll ? currVal?.scroll : "0",
                TRN_FLAG: "",
                unqId,
              },
            ],
            DENO_DTL:
              currVal?.openDeno?.trim() === "Y"
                ? denoTableDataRef?.current?.DENO_DTL
                : [],
          }
        : screenFlag === "DAILY_TRN"
        ? {
            screenFlag,
            DETAILS_DATA: [
              {
                ENTERED_BRANCH_CD: authState?.user?.branchCode ?? "",
                ENTERED_COMP_CD: authState?.companyID ?? "",
                ACCT_TYPE: currVal?.accType?.value ?? "",
                ACCT_CD: currVal?.accNo?.padStart(6, "0").padEnd(20, " "),
                TYPE_CD: currVal?.trx?.code + "   ",
                SCROLL1: currVal?.scroll ? currVal?.scroll : "0",
                SDC: currVal?.sdc?.value ?? "",
                REMARKS: currVal?.remark ?? "",
                CHEQUE_NO: currVal?.cNo ? currVal?.cNo : "",
                VALUE_DT: authState?.workingDate ?? "",
                L_INST_DT: format(currVal?.date, "dd-MMM-yyyy"),
                AMOUNT: currVal?.isCredit
                  ? currVal?.credit
                  : currVal?.debit ?? "",
                BRANCH_CD: currVal?.branch?.value ?? "",
                COMP_CD: authState?.companyID ?? "",
                CURRENCY_CD: "00  ",
                CONFIRMED: "0",
                ENTERED_DATE: format(new Date(), "dd/MM/yyyy HH:mm:ss"),
                unqId,
                TRN_FLAG: "",
              },
            ],
            DENO_DTL:
              currVal?.openDeno?.trim() === "Y"
                ? denoTableDataRef?.current?.DENO_DTL
                : [],
            SCREEN_REF: docCD,
          }
        : screenFlag === "DUAL_CURRENCY"
        ? {
            DETAILS_DATA: [
              {
                ENTERED_BRANCH_CD: authState?.user?.branchCode ?? "",
                ENTERED_COMP_CD: authState?.companyID ?? "",
                ACCT_TYPE: currVal?.accType?.value ?? "",
                ACCT_CD: currVal?.accNo?.padStart(6, "0").padEnd(20, " "),
                TYPE_CD: currVal?.trx?.code + "   ",
                SCROLL1: currVal?.scroll ? currVal?.scroll : "0",
                SDC: currVal?.sdc?.value ?? "",
                REMARKS: currVal?.remark ?? "",
                CHEQUE_NO: currVal?.cNo ? currVal?.cNo : "",
                VALUE_DT: authState?.workingDate ?? "",
                L_INST_DT: format(currVal?.date, "dd-MMM-yyyy"),
                AMOUNT: currVal?.isCredit
                  ? currVal?.credit
                  : currVal?.debit ?? "",
                BRANCH_CD: currVal?.branch?.value ?? "",
                COMP_CD: authState?.companyID ?? "",
                CURRENCY_CD: currVal?.ccy?.value ?? "",
                CROSS_CCY: currVal?.cross?.value ?? "",
                FCY_CURRENCY_CD: "",
                FCY_AMT: "",
                FCY_RATE: "",
                BASE_RATE: "",
                MID_RATE: "",
                LCY_AMT: "",
                CONFIRMED: "0",
                ENTERED_DATE: format(new Date(), "dd/MM/yyyy HH:mm:ss"),
                unqId,
                TRN_FLAG: "",
              },
            ],
            DENO_DTL: [],
            SCREEN_REF: docCD,
          }
        : {
            DETAILS_DATA: state?.rows.map((row) => {
              return {
                ENTERED_BRANCH_CD: authState?.user?.branchCode ?? "",
                ENTERED_COMP_CD: authState?.companyID ?? "",
                ACCT_TYPE: row?.accType?.value ?? "",
                ACCT_CD: row?.accNo?.padStart(6, "0").padEnd(20, " "),
                TYPE_CD: row?.trx?.code + "   ",
                SCROLL1: row?.scroll ? row?.scroll : "0",
                SDC: row?.sdc?.value ?? "",
                REMARKS: row?.remark ?? "",
                CHEQUE_NO: row?.cNo ? row?.cNo : "",
                VALUE_DT: authState?.workingDate ?? "",
                L_INST_DT: format(row?.date, "dd-MMM-yyyy"),
                AMOUNT: row?.isCredit ? row?.credit : row?.debit ?? "",
                BRANCH_CD: row?.branch?.value ?? "",
                COMP_CD: authState?.companyID ?? "",
                CURRENCY_CD: "00  ",
                CONFIRMED: "0",
                ENTERED_DATE: format(new Date(), "dd/MM/yyyy HH:mm:ss"),
                TRN_FLAG: screenFlag === "TRNF_BATCH" ? "BT" : "",
                unqId,
              };
            }),
            DENO_DTL: [],
            SCREEN_REF: docCD,
          };
    saveScroll.mutate(arr);
  };

  const handleGetHeaderTabs = (data) => {
    if (data?.ACCT_TYPE && data?.BRANCH_CD) {
      fetchTabsData({
        cacheId: data,
        reqData: data,
      });
    }
    return {};
  };

  useEffect(() => {
    if (tabsDetails?.length > 0) {
      if (acctNoRef?.current) {
        acctNoRef?.current?.focusInput(state?.selectedRow, "ACCT_NO");
      }
    }
  }, [tabsDetails]);

  const handleSetCards = (row) => {
    induvidualUpdate(row, "cardsData");
  };
  const handleSetAccInfo = (row) => {
    induvidualUpdate(row, "reqData");
  };

  useEffect(() => {
    const queries = [
      "getSIDetailList",
      "getLienDetailList",
      "getOWChqList",
      "getTempList",
      "getATMList",
      "getASBAList",
      "getACH_IWList",
      "getACH_OWList",
      "getInstructionList",
      "getGroupList",
      "getAPYList",
      "getAPBSList",
      "getPMBYList",
      "getJointDetailsList",
      "getTodayTransList",
      "getCheckDetailsList",
      "getSnapShotList",
      "getHoldChargeList",
      "getDocTemplateList",
      "getStopPayList",
      "getInsuranceList",
      "getDisbursementList",
      "getSubsidyList",
      "getSearchList",
      "getLimitList",
      "getStockList",
      "getBranchList",
      "getAccTypeList",
      "getNPASDCList",
      "getSDCList",
      "getNPATRXList",
      "getTRXList",
      "getCurrencyList",
    ];
    return () => {
      clearTabsCache();
      queries?.forEach((query) => queryClient?.removeQueries(query));
    };
  }, [getEntries, docCD]);

  const removeRow = async (unqID) => {
    const buttonName = await MessageBox({
      messageTitle: "Confirmation",
      message: "AreyouSureyouwanttodeletethisrecord",
      buttonNames: ["Yes", "No"],
      defFocusBtnName: "Yes",
      icon: "CONFIRM",
    });
    if (buttonName === "Yes") {
      deleteRowCtx({ updUnqId: unqID, handleTotal });
      CloseMessageBox();
    }
  };

  const tokenValidate = useMutation(GeneralAPI?.validateTokenScroll, {
    onSuccess: (data: any, variables: any) => {
      const rowUpdID = variables?.unqID ?? "";
      const getBtnName = async (msgObj) => {
        let btnNm = await MessageBox(msgObj);
        return { btnNm, msgObj };
      };
      getTokenValidation({
        updUnqId: rowUpdID,
        data,
        getBtnName,
        setLoadingState,
        acctNoRef,
      });
    },
    onError: (error: any, variables: any) => {
      const rowUnqID = variables?.unqID ?? "";
      setFieldsError({
        updUnqId: rowUnqID,
        payload: { bugMsgScroll: error?.error_msg },
      });
    },
  });

  const handleScrollBlur = (event, unqID) => {
    handleScrollBlurCtx({
      updUnqId: unqID,
      value: event?.target?.value ?? "",
      mutationFn: tokenValidate,
      authState,
      setLoadingState,
    });
  };

  const handleKeyUp = (event, unqID) => {
    // Check if Ctrl + I is pressed
    let reqParaDtl = state?.rows?.find((item) => item?.unqID === unqID);

    if (
      event.ctrlKey &&
      (event.key === "i" || event.key === "I") &&
      Boolean(reqParaDtl?.isAcctValid)
    ) {
      setLoadingState(unqID, "ACCTNO", true);
      setInterestCalReportDTL([]);
      interestCalculateParaRef.current = [];
      getInterestCalculatePara?.mutate({
        A_COMP_CD: reqParaDtl?.branch?.info?.COMP_CD ?? "",
        A_BRANCH_CD: reqParaDtl?.branch?.value ?? "",
        A_ACCT_TYPE: reqParaDtl?.accType?.value ?? "",
        A_ACCT_CD: reqParaDtl?.accNo ?? "",
        A_SCREEN_REF: docCD ?? "",
        WORKING_DATE: authState?.workingDate ?? "",
        USERNAME: authState?.user?.id ?? "",
        USERROLE: authState?.role ?? "",
        unqID: unqID,
      });
    }
  };
  const handleDoubleClick = (event, unqID) => {
    const reqParaDtl = state?.rows?.find((item) => item?.unqID === unqID);
    if (
      Boolean(reqParaDtl?.branch?.value) &&
      Boolean(reqParaDtl?.accType?.value) &&
      Boolean(reqParaDtl?.accNo)
    ) {
      setPassbookStatementPara(reqParaDtl);
      setOpenPassbookStatement(true);
    }
  };
  const handlePassbookStatementClose = () => {
    setOpenPassbookStatement(false);
    setPassbookStatementPara({});
    induvidualUpdate(false, "selectedRow");
  };

  const maxUnqID = (state?.rows ?? [])?.reduce(
    (maxID, row) => Math?.max(maxID, row?.unqID),
    0
  );

  const setViewOnlyFn = (value) => {
    induvidualUpdate(value, "viewOnly");
  };

  const getData = useMutation<
    CashReceiptEntrysDataResponse,
    Error,
    CashReceiptEntrysDataVariables
  >(API.CashReceiptEntrysData, {
    onSuccess: (
      response: CashReceiptEntrysDataResponse,
      variables?: CashReceiptEntrysDataVariables
    ) => {
      CloseMessageBox();
      parametres?.[0]?.DENO_WINDOW === "Y"
        ? induvidualUpdate(
            {
              ...state?.denoData,
              setDenoOpenDual: true,
              denoTableRows: response,
              formData: variables?.formData,
            },
            "denoData"
          )
        : induvidualUpdate(
            {
              ...state?.denoData,
              setDenoOpen: true,
              denoTableRows: response,
              formData: variables?.formData,
            },
            "denoData"
          );
    },
    onError: (error: Error, variables?: CashReceiptEntrysDataVariables) => {
      parametres?.[0]?.DENO_WINDOW === "Y"
        ? induvidualUpdate(
            {
              ...state?.denoData,
              setDenoOpenDual: false,
              denoTableRows: [],
              formData: {},
            },
            "denoData"
          )
        : induvidualUpdate(
            {
              ...state?.denoData,
              setDenoOpen: false,
              denoTableRows: [],
              formData: {},
            },
            "denoData"
          );
    },
  });

  const headingWithButton = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 10,
        position: "sticky",
        top: 0,
        background: "var(--theme-color5)",
        margin: "2px",
        width: "auto",
        marginBottom: "10px",
        height: "3vh",
      }}
    >
      <Toolbar
        sx={{
          paddingLeft: "24px",
          paddingRight: "24px",
          minHeight: "48px !important",
        }}
      >
        <Typography
          style={{ flexGrow: 1 }}
          sx={{
            color: "var(--theme-color2)",
            fontSize: "1.25rem",
            fontFamily: "Roboto, Helvetica, Arial, sans-serif",
            fontWeight: 500,
            lineHeight: "1.6px",
            letterSpacing: "0.0075em",
          }}
        >
          {utilFunction.getDynamicLabel(
            currentPath,
            authState?.menulistdata,
            true
          )}
        </Typography>
      </Toolbar>

      <div style={{ display: "flex", gap: "8px", marginLeft: "auto" }}>
        {!state?.viewOnly && (
          <>
            <GradientButton
              elevate
              className="RESET"
              disabled={
                Boolean(isTabsLoading) ||
                Boolean(checkLoading) ||
                Boolean(getCarousalCards?.isLoading)
              }
              onClick={() => handleReset("OPEN_BOX")}
              shortcut="alt"
              eventKey="r"
            >
              <RestartAltIcon /> {t("Reset")}
            </GradientButton>

            <GradientButton
              elevate
              className="CALCULATOR"
              onClick={() => (window.location.href = "Calculator:///")}
              shortcut="alt"
              eventKey="c"
            >
              {t("Calculator")}
            </GradientButton>

            <GradientButton
              elevate
              className="VIEW_ALL"
              onClick={() => {
                induvidualUpdate(true, "viewOnly");
                induvidualUpdate([], "cardsData");
                setTabsDetails([]);
              }}
              disabled={
                Boolean(isTabsLoading) ||
                Boolean(checkLoading) ||
                Boolean(getCarousalCards?.isLoading)
              }
              shortcut="alt"
              eventKey="v"
            >
              {t("ViewAll")}
            </GradientButton>
          </>
        )}
      </div>
    </div>
  );

  let maxHeight: string;

  if (window.innerHeight >= 900) {
    maxHeight = "92vh";
  } else if (window.innerHeight >= 700) {
    maxHeight = "90vh";
  } else {
    maxHeight = "88vh";
  }
  return (
    <>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          maxHeight: maxHeight,
          overflow: "auto",
          marginTop: "-5px",
        }}
        tabIndex={0}
        onKeyDown={(e) => utilFunction.handleEnterToFocus(e, scopeId)}
        {...scopeProps}
      >
        <div
          style={{
            position: "sticky",
            top: 0,
            zIndex: 10,
            background: "var(--theme-color5)",
            padding: "7px 3px 0 3px",
            margin: "4px",
            boxShadow:
              "rgba(0, 0, 0, 0.2) 0px 2px 4px -1px, rgba(0, 0, 0, 0.14) 0px 4px 5px 0px, rgba(0, 0, 0, 0.12) 0px 1px 10px 0px",
          }}
        >
          {headingWithButton}
        </div>
        <DailyTransTabs
          //@ts-ignore
          heading={undefined}
          tabsData={tabsDetails}
          cardsData={state?.cardsData}
          reqData={state?.reqData}
          parametres={parametres}
          occupiedHeight={{ min: "585px", max: "585px" }}
          screenFlag={"TRN/001"}
        />
        <div className="main" style={{ flex: 0.3 }}>
          {!state?.viewOnly && (
            <>
              {saveScroll.isError ||
              isTabsError ||
              getInterestCalculatePara?.isError ||
              (getCarousalCards?.isError &&
                (!getCarousalCards?.error?.error_msg?.includes("Timeout") ||
                  !getCarousalCards?.error?.error_msg?.includes(
                    "AbortError"
                  ))) ? (
                <Alert
                  severity={"error"}
                  errorMsg={
                    (saveScroll.error?.error_msg ||
                      tabsErorr?.error_msg ||
                      getInterestCalculatePara?.error?.error_msg ||
                      getCarousalCards?.error?.error_msg) ??
                    t("Somethingwenttowrong")
                  }
                  errorDetail={
                    saveScroll?.error?.error_detail ||
                    tabsErorr?.error_detail ||
                    getInterestCalculatePara?.error?.error_detail ||
                    getCarousalCards?.error?.error_detail
                  }
                />
              ) : null}
              <Card
                className="ACCOUNT_DTL"
                sx={{
                  boxShadow: "0px 1px 4px -1px #999999",
                  borderRadius: "5px",
                  padding: "8px",
                  margin: "4px",
                  marginBottom: "10px",
                  // overflow: "auto",
                  // flex: 0.3,
                }}
              >
                {Boolean(isTabsLoading) ||
                Boolean(getCarousalCards?.isLoading) ? (
                  <LinearProgress color="secondary" />
                ) : null}

                <RowsTable
                  rows={state?.rows ?? []}
                  queriesResult={queriesResult}
                  handleAccTypeBlur={handleAccTypeBlur}
                  handleAccNoBlur={handleAccNoBlur}
                  loadingStates={loadingStates}
                  handleTrx={handleTrx}
                  setLoadingState={setLoadingState}
                  getChqValidation={getChqValidation}
                  getDateValidation={getDateValidation}
                  handleDebit={handleDebit}
                  handleDebitBlur={handleDebitBlur}
                  handleCredit={handleCredit}
                  handleCreditBlur={handleCreditBlur}
                  parametres={parametres}
                  handleGetHeaderTabs={handleGetHeaderTabs}
                  getCarousalCards={getCarousalCards}
                  carousalCrdLastReq={carousalCrdLastReq}
                  isTabsLoading={isTabsLoading}
                  checkLoading={checkLoading}
                  isCardsLoading={getCarousalCards?.isLoading}
                  ref={acctNoRef}
                  removeRow={removeRow}
                  handleScrollBlur={handleScrollBlur}
                  onKeyUp={handleKeyUp}
                  onDoubleClick={handleDoubleClick}
                  screenFlag={screenFlag}
                  handleTrxBlur={handleTrxBlur}
                  handleCcyBlur={handleCcyBlur}
                  handleCcy={handleCcy}
                  handleCross={handleCross}
                  handleCrossBlur={handleCrossBlur}
                  denoProps={{
                    handleNPADenomination,
                    onCloseTable,
                    denoDetails: state?.denoData,
                    denoParameter: {
                      fetchParameter,
                      isLoading,
                      isFetching,
                      isError,
                      error,
                      refetch,
                    },
                  }}
                />
              </Card>
            </>
          )}
        </div>
        {state?.viewOnly && (
          <TRN001_Table
            handleGetHeaderTabs={handleGetHeaderTabs}
            handleSetCards={handleSetCards}
            handleSetAccInfo={handleSetAccInfo}
            setViewOnly={setViewOnlyFn}
            screenFlag={screenFlag}
            state={state}
            tabAPIData={{
              isTabsLoading,
              isTabsError,
              tabsErorr,
              setTabsDetails,
            }}
          />
        )}
      </div>
      {dateDialog && (
        <DateRetrival
          closeDialog={() => {
            setDateDialog(false);
            focusOnField(
              acctNoRef?.current,
              interestCalculateParaRef?.current?.[0]?.unqID,
              "ACCT_NO"
            );
          }}
          open={dateDialog}
          reqData={{
            COMP_CD:
              interestCalculateParaRef?.current?.[0]?.branch?.info?.COMP_CD ??
              "",
            BRANCH_CD:
              interestCalculateParaRef?.current?.[0]?.branch?.value ?? "",
            ACCT_TYPE:
              interestCalculateParaRef?.current?.[0]?.accType?.value ?? "",
            ACCT_CD: interestCalculateParaRef?.current?.[0]?.accNo ?? "",
            PARENT_CODE: getInterestCalculatePara?.data?.[0]?.PARENT_CODE ?? "",
            PARENT_TYPE: getInterestCalculatePara?.data?.[0]?.PARENT_TYPE ?? "",
            FROM_DT: getInterestCalculatePara?.data?.[0]?.FROM_DT ?? "",
            TO_DT: getInterestCalculatePara?.data?.[0]?.TO_DT ?? "",
            DISABLE_FROM_DT:
              getInterestCalculatePara?.data?.[0]?.DISABLE_FROM_DT ?? "",
            DISABLE_TO_DT:
              getInterestCalculatePara?.data?.[0]?.DISABLE_TO_DT ?? "",
          }}
          reportDTL={setInterestCalReportDTL}
          openReport={() => {
            setDateDialog(false);
            setSingleAccountInterest(true);
          }}
        />
      )}
      {singleAccountInterest && (
        <SingleAccountInterestReport
          open={singleAccountInterest}
          date={
            interestCalReportDTL?.[0] ?? getInterestCalculatePara?.data?.[0]
          }
          reportHeading={interestCalReportDTL?.[2] ?? getHeaderDtl?.data?.[0]}
          reportDetail={
            interestCalReportDTL?.[1] ?? getInterestCalculateReport?.data?.[0]
          }
          acctInfo={{
            BRANCH_CD:
              interestCalculateParaRef?.current?.[0]?.branch?.value ?? "",
            ACCT_TYPE:
              interestCalculateParaRef?.current?.[0]?.accType?.value ?? "",
            ACCT_CD: interestCalculateParaRef?.current?.[0]?.accNo ?? "",
            PARENT_TYPE: getInterestCalculatePara?.data?.[0]?.PARENT_TYPE ?? "",
          }}
          closeDialog={() => {
            setSingleAccountInterest(false);
            focusOnField(
              acctNoRef?.current,
              interestCalculateParaRef?.current?.[0]?.unqID,
              "ACCT_NO"
            );
          }}
          isLoader={
            getInterestCalculateReport?.isLoading || getHeaderDtl?.isLoading
          }
        />
      )}
      {isOpenPassbookStatement ? (
        <Dialog
          open={isOpenPassbookStatement}
          PaperProps={{
            style: {
              width: "100%",
              overflow: "auto",
            },
          }}
          maxWidth="md"
        >
          <ViewStatement
            rowsData={[
              {
                data: {
                  ACCT_CD: passbookStatementPara?.accNo ?? "",
                  ACCT_TYPE: passbookStatementPara?.accType?.value ?? "",
                  BRANCH_CD: passbookStatementPara?.branch?.value ?? "",
                  PARENT_CODE:
                    passbookStatementPara?.accType?.info?.PARENT_CODE,
                },
              },
            ]}
            open={isOpenPassbookStatement}
            onClose={handlePassbookStatementClose}
            screenFlag={"ACCT_INQ"}
            close={() => {}}
          />
        </Dialog>
      ) : null}

      {state?.rows?.[0]?.isOpenContraCreditForm ? (
        <Dialog
          open={true}
          PaperProps={{
            style: {
              width: "100%",
              overflow: "auto",
            },
          }}
          maxWidth="md"
          onKeyUp={(event) => {
            if (event.key === "Escape") {
              updateRow(0, (row) => ({
                ...row,
                isOpenContraCreditForm: false,
              }));
            }
          }}
        >
          <CreditAccountForm saveScroll={saveScroll} parametres={parametres} />
        </Dialog>
      ) : null}
      <AcctNoShortcuts state={state} unqId={state?.selectedRow} />
    </>
  );
};
export const Trn001: React.FC<Trn001Props> = ({ screenFlag }) => {
  return (
    <ClearCacheProvider>
      <DialogProvider>
        <Trn001Main screenFlag={screenFlag} />
      </DialogProvider>
    </ClearCacheProvider>
  );
};
