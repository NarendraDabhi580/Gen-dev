import { usePopupContext } from "@acuteinfo/common-base";
import { getFormattedDate } from "components/agGridTable/utils/helper";
import { CUSTOM_DATE_FORMAT } from "components/utilFunction/constant";
import {
  getdocCD,
  handleDisplayMessages,
} from "components/utilFunction/function";
import { isEmpty } from "lodash";
import { AuthContext } from "pages_audit/auth";
import { useContext, useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "react-query";
import { useLocation } from "react-router-dom";
import { getShareAppPara } from "../../sharedAppEntry/api";
import { saveShareTrnApi, validateBeforeSaveApi } from "../api";

const useShareTrnForm = ({ setAccountDetails, mode, shareTrnFormRef }) => {
  const { state, pathname }: any = useLocation();
  const rowData = state?.[0]?.data || {};
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(pathname, authState?.menulistdata);
  const { MessageBox, CloseMessageBox } = usePopupContext();

  const popUpRef = useRef<any>({
    PAYSLIP: false,
    NEFT: false,
    data: {},
  });

  const [isOpenDDNeft, setIsOpenDDNeft] = useState(false);

  //* parameter API
  const shareTrnParameters = useQuery(
    ["getShareAppPara", authState?.companyID, authState?.user?.branchCode],
    () =>
      getShareAppPara({
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: authState?.user?.branchCode ?? "",
      }),
    {
      staleTime: 5 * 60 * 1000, // valid for 5 minutes
      cacheTime: 30 * 60 * 1000, // stays in cache for 30 minutes
      keepPreviousData: true, // ✅ prevents flicker + re-fetch spam
    }
  );

  const saveShareApp: any = useMutation(saveShareTrnApi, {
    async onSuccess(data, variables, context) {
      const btnName = await MessageBox({
        messageTitle: "Certificate No",
        message: `${data ?? ""}`,
        buttonNames: ["Ok"],
      });
      if (btnName === "Ok") {
        setAccountDetails({ requestData: {} });

        let event: any = { preventDefault: () => {} };

        shareTrnFormRef?.current?.handleFormReset(event, "Reset");
      } else {
        CloseMessageBox();
      }
    },
  });

  const validateShareAppTrn = useMutation(validateBeforeSaveApi);

  const toYN = (val) => (val === true ? "Y" : "N");
  const handleSubmitShareTrnForm = (data) => {
    const payload = {
      ...data,
      _isNewRow: true,
      CONFIRMED: shareTrnParameters?.data?.[0]?.CONFIRMED_SHTRN,
      COMP_CD: authState?.companyID ?? "",
      REV_COMP_CD: authState?.companyID ?? "",
      TRAN_DT: authState?.workingDate ?? "",
      ENTERED_COMP_CD: authState?.companyID,
      ENTERED_BRANCH_CD: authState?.user?.branchCode,
      CURRENCY_CD: "00",
      NEFT: toYN(data?.NEFT),
      PAYSLIP: toYN(data?.PAYSLIP),
      L_INST_DT:
        getFormattedDate(
          data?.L_INST_DT ?? "",
          CUSTOM_DATE_FORMAT.APP_DATE_FORMAT
        ) ?? "",
    };

    saveShareApp.mutate(payload);
  };

  const handleValidateShareTrnForm = (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag,
    hasError
  ) => {
    validateShareAppTrn.mutate(
      {
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user?.branchCode,
        ACCT_TYPE: data?.ACCT_TYPE,
        FROM_ACCT_CD: data?.ACCT_CD,
        REF_ACCT_CD: data?.REV_ACCT_CD,
        TYPE_CD: data?.TYPE_CD,
        RTGS_NEFT: toYN(data?.NEFT),
        PAYSLIP: toYN(data?.PAYSLIP),
        WORKING_DATE: authState?.workingDate,
        USERNAME: authState?.user?.id ?? "",
        USERROLE: authState?.role ?? "",
        SCREEN_REF: docCD,
      },
      {
        onSuccess: async (res, variables, context) => {
          const returnValue: any = await handleDisplayMessages(res, MessageBox);

          if (!isEmpty(returnValue)) {
            if (Boolean(data?.NEFT) || Boolean(data?.PAYSLIP)) {
              popUpRef.current = {
                NEFT: data?.NEFT,
                PAYSLIP: data?.PAYSLIP,
                data: {
                  ...data,
                  SCROLL1: returnValue?.SCROLL1,
                  TRAN_CD: returnValue?.TRAN_CD,
                  CERTI_NO: data?.SHARE_CERTI_NO,
                  TRN_FLAG: returnValue?.TRAN_FLAG,
                },
              };
              setIsOpenDDNeft(true);
            } else {
              handleSubmitShareTrnForm({
                ...data,
                SCROLL1: returnValue?.SCROLL1,
                TRAN_CD: returnValue?.TRAN_CD,
                CERTI_NO: data?.SHARE_CERTI_NO,
                TRN_FLAG: returnValue?.TRAN_FLAG,
              });
            }
          }
          endSubmit(true);
        },
      }
    );
  };

  const initialValues = useMemo(() => {
    if (mode === "view" && !isEmpty(rowData)) {
      setAccountDetails({
        requestData: {
          ACCT_CD: rowData?.ACCT_CD,
          BRANCH_CD: rowData?.BRANCH_CD ?? "",
          ACCT_TYPE: rowData?.ACCT_TYPE ?? "",
          COMP_CD: authState?.companyID ?? "",
          FROM_ACCT_CD: rowData?.ACCT_CD,
        },
        oppAcctData: {
          ACCT_CD: rowData?.REV_ACCT_TYPE ?? "",
          BRANCH_CD: rowData?.REV_BRANCH_CD ?? "",
          ACCT_TYPE: rowData?.REV_ACCT_TYPE ?? "",
          COMP_CD: authState?.companyID ?? "",
        },
      });
      return {
        ...rowData,
        NEFT: rowData?.NEFT === "Y" ? true : false,
        PAYSLIP: rowData?.PAYSLIP === "Y" ? true : false,
      };
    }
    return { WORKING_DT: authState?.workingDate };
  }, [rowData, mode]);

  const error =
    validateShareAppTrn?.error ||
    shareTrnParameters?.error ||
    saveShareApp?.error;

  const isError =
    validateShareAppTrn?.isError ||
    shareTrnParameters?.isError ||
    saveShareApp?.isError;

  const isLoadingOnSave =
    saveShareApp?.isLoading || validateShareAppTrn?.isLoading;

  return {
    shareTrnParameters,
    isError,
    error,
    handleValidateShareTrnForm,
    initialValues,
    docCD,
    MessageBox,
    authState,
    isOpenDDNeft,
    setIsOpenDDNeft,
    popUpRef,
    handleSubmitShareTrnForm,
    isLoadingOnSave,
  };
};

export default useShareTrnForm;
