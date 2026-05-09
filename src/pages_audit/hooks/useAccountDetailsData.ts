import { useEffect } from "react";
import { useMutation } from "react-query";
import { getCarousalCards } from "../pages/operations/AcctCardScaningEntry/api";
import { getTabsByParentType } from "../pages/operations/denomination/api";

export const useAccountDetailsData = (
  dialogsState,
  acctData,
  authState,
  MessageBox,
  CloseMessageBox
) => {
  const getAccountDetails: any = useMutation(getCarousalCards, {
    onError: async (error: any) => {
      await MessageBox({
        messageTitle: "ERROR",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
  });

  const getTabDetails: any = useMutation(getTabsByParentType, {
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
    if (dialogsState?.isAcctDtlOpen && acctData) {
      getTabDetails.mutate({ reqData: acctData });
      getAccountDetails.mutate({
        PARENT_TYPE: "",
        ACCT_TYPE: acctData?.ACCT_TYPE,
        ACCT_CD: acctData?.ACCT_CD,
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user?.branchCode,
      });
    }
  }, [dialogsState?.isAcctDtlOpen]);

  return { getAccountDetails, getTabDetails };
};
