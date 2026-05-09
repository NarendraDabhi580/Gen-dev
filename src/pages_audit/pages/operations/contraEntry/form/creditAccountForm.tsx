import { useContext, useEffect, useState } from "react";
import { AuthContext } from "pages_audit/auth";
import {
  usePopupContext,
  SubmitFnType,
  GradientButton,
  FormWrapper,
  MetaDataType,
  InitialValuesType,
  getCurrencySymbol,
  formatCurrency,
  usePropertiesConfigContext,
  queryClient,
  LoaderPaperComponent,
  Alert,
} from "@acuteinfo/common-base";
import { useTranslation } from "react-i18next";
import { CreditAccountDtlMetadata } from "./creditAccountMetadata";
import {
  getdocCD,
  handleDisplayMessages,
} from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import { TRN001Context } from "../../DailyTransaction/TRN001/Trn001Reducer";
import { format } from "date-fns";
import { Box, Typography } from "@mui/material";
import { useCommonFunctions } from "../../fix-deposit/function";
import { useMutation, useQuery } from "react-query";
import {
  getAmountValidation,
  getTrxValidate,
} from "../../DailyTransaction/TRN001/api";
import i18n from "components/multiLanguage/languagesConfiguration";

export const CreditAccountForm = ({ saveScroll, parametres }) => {
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const { t } = useTranslation();
  let currentPath = useLocation().pathname;
  const docCD = getdocCD(currentPath, authState?.menulistdata);
  const { state, dispatch } = useContext(TRN001Context);
  const [disableButton, setDisableButton] = useState(false);
  const [cardData, setCardData] = useState<any>(null);
  const rowData = state?.rows?.[0];
  const customParameter = usePropertiesConfigContext();
  const { dynamicAmountSymbol, currencyFormat, decimalCount } = customParameter;
  const { focusRef, setFocus } = useCommonFunctions();

  const {
    data: paramData,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery<any, any>(["getTrxValidate"], () =>
    getTrxValidate({
      A_ENT_COMP_CD: authState?.companyID ?? "",
      A_ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
      A_COMP_CD: authState?.companyID ?? "",
      A_BRANCH_CD: rowData?.branch?.value ?? "",
      A_ACCT_TYPE: rowData?.accType?.value ?? "",
      A_ACCT_CD: rowData?.accNo ?? "",
      A_INST_DUE_DT: format(new Date(), "dd/MMM/yyyy"),
      A_TYPE_CD: "6   ",
      A_AC_TYPE_CD: rowData?.TYPE_CD ?? "",
      A_GD_DATE: authState?.workingDate ?? "",
      A_SCREEN_REF: docCD,
      A_LANG: i18n.resolvedLanguage ?? "",
      A_USER: authState?.user?.id ?? "",
      A_USER_LEVEL: authState?.role ?? "",
      unqID: rowData?.unqID,
      PREV_TYPE_CD: "",
      PREV_SCROLL: "",
      PARA_24: parametres?.[0]?.PARA_24 ?? "",
      SCROLL_TALLY: "Y",
    })
  );
  const getCreditValidation = useMutation(getAmountValidation, {
    onError: (error: any, variables: any) => {
      CloseMessageBox();
    },
  });

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getTrxValidate"]);
    };
  }, []);

  const handleButtonDisable = (disable) => {
    setDisableButton(disable);
  };
  const getCardColumnValue = (cardData) => {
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
      "SHADOW_CLEAR",
      "SHADOW_CL",
      "AVAILABLE_BAL",
    ];
    const cardValues = keys?.reduce((acc, key) => {
      const item: any = cardData?.find((entry: any) => entry?.COL_NAME === key);
      acc[key] = item?.COL_VALUE;
      return acc;
    }, {});
    return cardValues;
  };

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    _,
    endSubmit,
    __,
    ___,
    ____,
    optional
  ) => {
    endSubmit(true);
    const cardData: any = await getCardColumnValue(optional);

    const btnName = await MessageBox({
      messageTitle: "confirmation",
      message: "SaveData",
      buttonNames: ["Yes", "No"],
      defFocusBtnName: "Yes",
      loadingBtnName: ["Yes"],
      icon: "CONFIRM",
    });
    if (btnName === "Yes") {
      getCreditValidation.mutate(
        {
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: data?.BRANCH_CD ?? "",
          ACCT_TYPE: data?.ACCT_TYPE ?? "",
          ACCT_CD: data?.ACCT_CD ?? "",
          ACCT_NM: data?.ACCT_NM ?? "",
          TYPE_CD: "3   ",
          TRAN_CD: "",
          CHEQUE_NO: "",
          AVALIABLE_BAL: cardData?.AVAILABLE_BAL ?? "0",
          SHADOW_CL: cardData?.SHADOW_CL ?? "0",
          CONF_BAL: cardData?.CONF_BAL ?? "0",
          TRAN_BAL: cardData?.TRAN_BAL ?? "0",
          HOLD_BAL: cardData?.HOLD_BAL ?? "0",
          LEAN_AMT: cardData?.LIEN_AMT ?? "0",
          AGAINST_CLEARING: cardData?.AGAINST_CLEARING ?? "N",
          MIN_BALANCE: cardData?.MIN_BALANCE ?? "0",
          UNCL_BAL: cardData?.UNCL_BAL ?? "",
          LIMIT_AMOUNT: cardData?.LIMIT_AMOUNT ?? "0",
          DRAWING_POWER: cardData?.DRAWING_POWER ?? "0",
          AMOUNT: rowData?.debit ?? "",
          OD_APPLICABLE: cardData?.OD_APPLICABLE ?? "N",
          OP_DATE: cardData?.OP_DATE ?? "",
          INST_NO: cardData?.INST_NO ?? "0",
          INST_RS: cardData?.INST_RS ?? "0",
          STATUS: cardData?.STATUS ?? "",
          SCROLL1: "",
          PENDING_AMOUNT: cardData?.PENDING_AMOUNT ?? "0",
          TYPE: "C",
          SCREEN_REF: docCD ?? "",
          FLAG: "C",
        },
        {
          onSuccess: async (data: any, variables: any) => {
            const response: any = await handleDisplayMessages(data, MessageBox);
            if (response?.O_STATUS !== "0") return;
            const reqParam = {
              DETAILS_DATA: [
                {
                  ENTERED_BRANCH_CD: authState?.user?.branchCode ?? "",
                  ENTERED_COMP_CD: authState?.companyID ?? "",
                  COMP_CD: authState?.companyID ?? "",
                  BRANCH_CD: rowData?.branch?.value ?? "",
                  ACCT_TYPE: rowData?.accType?.value ?? "",
                  ACCT_CD: rowData?.accNo ?? "",
                  TYPE_CD: "6   ",
                  SCROLL1: paramData?.[0]?.SCROLL1 ?? "",
                  SDC: rowData?.sdc?.value ?? "",
                  REMARKS: `${rowData?.remark ?? ""} ${
                    authState?.companyID?.trim() ?? ""
                  }.${variables?.BRANCH_CD?.trim() ?? ""}.${
                    variables?.ACCT_TYPE?.trim() ?? ""
                  }.${variables?.ACCT_CD?.trim() ?? ""} ${
                    variables?.ACCT_NM?.trim() ?? ""
                  }`,
                  CHEQUE_NO: rowData?.cNo ? rowData?.cNo : "",
                  VALUE_DT: authState?.workingDate ?? "",
                  L_INST_DT: format(rowData?.date, "dd-MMM-yyyy"),
                  AMOUNT: rowData?.debit ?? "",
                  CURRENCY_CD: "00  ",
                  CONFIRMED: "0",
                  ENTERED_DATE: format(new Date(), "dd/MM/yyyy HH:mm:ss"),
                  TRN_FLAG: "BT",
                },
                {
                  ENTERED_BRANCH_CD: authState?.user?.branchCode ?? "",
                  ENTERED_COMP_CD: authState?.companyID ?? "",
                  COMP_CD: authState?.companyID ?? "",
                  BRANCH_CD: variables?.BRANCH_CD ?? "",
                  ACCT_TYPE: variables?.ACCT_TYPE ?? "",
                  ACCT_CD: variables?.ACCT_CD ?? "",
                  TYPE_CD: "3   ",
                  SCROLL1: paramData?.[0]?.SCROLL1 ?? "",
                  SDC: "3   ",
                  REMARKS: `${rowData?.remark ?? ""} ${
                    authState?.companyID?.trim() ?? ""
                  }.${rowData?.branch?.value?.trim() ?? ""}.${
                    rowData?.accType?.value?.trim() ?? ""
                  }.${rowData?.accNo?.trim() ?? ""} ${
                    rowData?.accName?.trim() ?? ""
                  }`,
                  CHEQUE_NO: "",
                  VALUE_DT: authState?.workingDate ?? "",
                  L_INST_DT: "",
                  AMOUNT: rowData?.debit ?? "",
                  CURRENCY_CD: "00  ",
                  CONFIRMED: "0",
                  ENTERED_DATE: format(new Date(), "dd/MM/yyyy HH:mm:ss"),
                  TRN_FLAG: "BT",
                },
              ],
              DENO_DTL: [],
              SCREEN_REF: docCD,
            };
            saveScroll.mutate(reqParam);
          },
        }
      );
    }
  };
  return (
    <>
      {isLoading ? (
        <LoaderPaperComponent />
      ) : (
        <div className="contraCreditForm">
          {(isError ||
            isError ||
            getCreditValidation?.isError ||
            saveScroll?.isError) && (
            <Alert
              severity="error"
              errorMsg={
                error?.error_msg ||
                getCreditValidation?.error?.error_msg ||
                saveScroll?.error?.error_msg ||
                t("Somethingwenttowrong")
              }
              errorDetail={
                error?.error_detail ||
                getCreditValidation?.error?.error_detail ||
                saveScroll?.error?.error_detail ||
                ""
              }
              color="error"
            />
          )}

          <FormWrapper
            key={"creditAccountDtl"}
            metaData={CreditAccountDtlMetadata as MetaDataType}
            initialValues={
              {
                COMP_CD: authState?.companyID ?? "",
                ACCT_TYPE: state?.rows?.[0]?.accType?.value ?? "",
                BRANCH_CD: state?.rows?.[0]?.branch?.value ?? "",
              } as InitialValuesType
            }
            onSubmitHandler={onSubmitHandler}
            formState={{
              MessageBox: MessageBox,
              docCD: docCD,
              handleButtonDisable: handleButtonDisable,
              setFocus: setFocus,
              setCardData,
              acctDtlReqPara: {
                ACCT_CD: {
                  ACCT_TYPE: "ACCT_TYPE",
                  BRANCH_CD: "BRANCH_CD",
                  SCREEN_REF: docCD ?? "",
                },
              },
            }}
            formStyle={{
              background: "white",
            }}
            controlsAtBottom={true}
          >
            {({ isSubmitting, handleSubmit }) => (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                }}
              >
                <Typography
                  component="span"
                  variant="h5"
                  style={{
                    fontSize: "16px",
                    fontWeight: "500",
                    color: "var(--theme-color1)",
                  }}
                >
                  {`Debit Account: ${rowData?.branch?.value?.trim() ?? ""}-${
                    rowData?.accType?.value?.trim() ?? ""
                  }-${
                    rowData?.accNo?.trim() ?? ""
                  }\u00A0\u00A0\u00A0\u00A0Transfer Amount: ${formatCurrency(
                    parseFloat(rowData?.debit || "0"),
                    getCurrencySymbol(dynamicAmountSymbol),
                    currencyFormat,
                    decimalCount
                  )}    `}
                </Typography>

                <Box>
                  <GradientButton
                    onClick={(e) => handleSubmit(e, "save", false, cardData)}
                    disabled={disableButton}
                    color={"primary"}
                    ref={focusRef}
                  >
                    {t("Ok")}
                  </GradientButton>
                  <GradientButton
                    onClick={() => {
                      dispatch({
                        type: "UPDATE_ROW",
                        payload: {
                          updUnqId: 0,
                          updateFn: (row) => ({
                            ...row,
                            isOpenContraCreditForm: false,
                          }),
                        },
                      });
                    }}
                  >
                    {t("Close")}
                  </GradientButton>
                </Box>
              </Box>
            )}
          </FormWrapper>
        </div>
      )}
    </>
  );
};
