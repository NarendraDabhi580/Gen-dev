import { useContext } from "react";
import { useMutation } from "react-query";
import * as API from "../api";
import { t } from "i18next";
import { queryClient, usePopupContext } from "@acuteinfo/common-base";
import { CkycContext } from "../CkycContext";

const useCkycConfirmRejectHook = ({ PendingRefetch, setOpenAuditDialog }) => {
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { state } = useContext(CkycContext);
  const closeForm = () => {
    setOpenAuditDialog(false);
    PendingRefetch();
  };

  // confirm acount entry
  const confirmMutation: any = useMutation(API.ConfirmPendingCustomers, {
    onSuccess: async (data, variables: any) => {
      const confirmed: string = variables?.CONFIRMED;
      const customerID = parseInt(variables?.CUSTOMER_ID ?? "");

      const reqId = parseInt(variables?.REQUEST_CD ?? "");
      const messages = {
        Y: `${t("ConfirmedSuccessfully")} Customer ID - ${customerID}`,
        M: `${t("SentForModificationSuccessfully")} Request ID - ${reqId}`,
        R: `${t("RejectedSuccessfully")} Request ID - ${reqId}`,
      };

      const message = messages[confirmed] ?? "No Message";

      const buttonName = await MessageBox({
        messageTitle: "SUCCESS",
        message: message,
        icon: "SUCCESS",
        buttonNames: ["Ok"],
      });
      if (buttonName === "Ok") {
        closeForm();
        CloseMessageBox();
        queryClient.invalidateQueries({
          queryKey: ["ckyc", "getConfirmPendingData"],
        });
      }
      closeForm();
    },
    onError: (error: any) => {},
  });
  const validateCustConfirmation: any = useMutation(
    API.validateCustConfirmation,
    {
      onError: (error: any) => {},
    }
  );

  return {
    confirmMutation,
    validateCustConfirmation,
  };
};

export default useCkycConfirmRejectHook;
