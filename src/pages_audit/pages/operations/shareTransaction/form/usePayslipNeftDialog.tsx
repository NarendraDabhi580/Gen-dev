import { SubmitFnType, usePopupContext } from "@acuteinfo/common-base";
import { handleDisplayMessages } from "components/utilFunction/function";
import { isEmpty } from "lodash";
import { useRef, useState } from "react";
import { useMutation } from "react-query";
import { neftDDValidation } from "../../ACCloseProcess/api";

const usePayslipNeftDialog = ({
  popUpRef,
  authState,
  docCD,
  setIsOpenDDNeft,
  handleSubmitShareTrnForm,
}) => {
  const payslipAndDDRef = useRef<any>();
  const beneficiaryAcctRef = useRef<any>(null);

  const [disableButton, setDisableButton] = useState(false);

  const { MessageBox, CloseMessageBox } = usePopupContext();

  //Collection of required data for Payslip Form
  const accountDetailsForPayslip = {
    PAYSLIPDD: [{ FROM_CERTI_NO: "" }],
    INSTRUCTION_REMARKS: `${popUpRef?.current?.data?.SDC_DISPLAY}:-${
      popUpRef?.current?.data?.BRANCH_CD?.trim() ?? ""
    }-${popUpRef?.current?.data?.ACCT_TYPE?.trim() ?? ""}-${
      popUpRef?.current?.data?.ACCT_CD?.trim() ?? ""
    }`,
    PAYMENT_AMOUNT: popUpRef?.current?.data?.AMOUNT ?? 0,
    COMP_CD: authState?.companyID ?? "",
    ACCT_TYPE: popUpRef?.current?.data?.ACCT_TYPE ?? "",
    BRANCH_CD: popUpRef?.current?.data?.BRANCH_CD ?? "",
    ACCT_CD: popUpRef?.current?.data?.ACCT_CD ?? "",
    SCREEN_REF: docCD,
    DEFAULT_INFAVOUR_OF: popUpRef?.current?.data?.ACCT_NM ?? "",
  };

  //Collection of required data for Beneficiary Form
  const accountDetailsForBen = {
    BENEFIACCTDTL: [
      {
        AMOUNT: popUpRef?.current?.data?.AMOUNT ?? 0,
      },
    ],
    DEFAULT_REMARKS: `Share Surrender:-${
      popUpRef?.current?.data?.BRANCH_CD?.trim() ?? ""
    }-${popUpRef?.current?.data?.ACCT_TYPE?.trim() ?? ""}-${
      popUpRef?.current?.data?.ACCT_CD?.trim() ?? ""
    } Certi No.:${popUpRef?.current?.data?.SHARE_CERTI_NO ?? ""}`,
    PAYMENT_AMOUNT: popUpRef?.current?.data?.AMOUNT ?? 0,
    ACCT_TYPE: popUpRef?.current?.data?.ACCT_TYPE ?? "",
    COMP_CD: authState?.companyID ?? "",
    BRANCH_CD: popUpRef?.current?.data?.BRANCH_CD ?? "",
    ACCT_CD: popUpRef?.current?.data?.ACCT_CD ?? "",
    ENTRY_TYPE: "NEFT",
  };

  const handleButtonDisable = (disable) => {
    setDisableButton(disable);
  };

  // NEFT/DD entry validation
  const neftDDValidationMutation: any = useMutation(
    "neftDDValidation",
    neftDDValidation,
    {
      onSuccess: async (data: any) => {
        const returnValue: any = await handleDisplayMessages(data, MessageBox);
        if (!isEmpty(returnValue)) {
          setIsOpenDDNeft(false);
          handleSubmitShareTrnForm(popUpRef?.current?.data);
        }

        CloseMessageBox();
      },
      onError: async (error: any) => {
        CloseMessageBox();
      },
    }
  );

  const payslipNEFTSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag
  ) => {
    if (popUpRef?.current?.NEFT)
      neftDDValidationMutation.mutate({
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: popUpRef?.current?.data?.BRANCH_CD ?? "",
        ACCT_TYPE: popUpRef?.current?.data?.ACCT_TYPE ?? "",
        ACCT_CD: popUpRef?.current?.data?.ACCT_CD ?? "",
        TRAN_CD: popUpRef?.current?.data?.TRAN_CD ?? "",
        PAY_SLIP_NEFT_DTL: [...data?.BENEFIACCTDTL],
        COMM_TYPE_CD: popUpRef?.current?.data?.TYPE_CD ?? "",
        TOT_DD_NEFT_AMT: data?.PAYMENT_AMOUNT ?? "",
        PAY_FOR: "",
        SDC: popUpRef?.current?.data?.SDC ?? "",
        REMARKS: "",
        DD_NEFT: "NEFT",
        DD_NEFT_PAY_AMT: data?.TOTAL_AMOUNT ?? "",
        SCROLL1: popUpRef?.current?.data?.SCROLL_NO ?? "",
        REQUEST_CD: "0",
        SCREEN_REF: docCD,
      });
    if (popUpRef?.current?.PAYSLIP)
      neftDDValidationMutation.mutate({
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: data?.BRANCH_CD ?? "",
        ACCT_TYPE: data?.ACCT_TYPE ?? "",
        ACCT_CD: data?.ACCT_CD ?? "",
        PAY_SLIP_NEFT_DTL: [...(data?.PAYSLIPDD ?? [])],

        TRAN_CD: popUpRef?.current?.data?.TRAN_CD ?? "",

        COMM_TYPE_CD: popUpRef?.current?.data?.TYPE_CD ?? "",
        TOT_DD_NEFT_AMT: data?.PAYMENT_AMOUNT ?? "",
        PAY_FOR: "",
        SDC: popUpRef?.current?.data?.SDC ?? "",
        REMARKS: "",
        DD_NEFT: "DD",
        DD_NEFT_PAY_AMT: data?.TOTAL_AMOUNT ?? "",
        SCROLL1: popUpRef?.current?.data?.SCROLL_NO ?? "",
        REQUEST_CD: "0",
        SCREEN_REF: docCD,
      });
    endSubmit(true);
  };

  const handleCloseNEFTDDForm = () => {
    setIsOpenDDNeft(false);
  };

  const handleSave = (e) => {
    (popUpRef?.current?.NEFT && beneficiaryAcctRef.current?.handleSubmit(e)) ||
      (popUpRef?.current?.PAYSLIP && payslipAndDDRef.current?.handleSubmit(e));
  };

  return {
    neftDDValidationMutation,
    handleSave,
    disableButton,
    handleCloseNEFTDDForm,
    beneficiaryAcctRef,
    payslipNEFTSubmitHandler,
    accountDetailsForBen,
    handleButtonDisable,
    payslipAndDDRef,
    accountDetailsForPayslip,
  };
};

export default usePayslipNeftDialog;
