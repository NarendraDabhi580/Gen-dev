import { FC, useRef, useCallback, useContext } from "react";
import { useMutation } from "react-query";
import * as API from "./api";
import { Dialog } from "@mui/material";
import { t } from "i18next";
import {
  ActionTypes,
  ClearCacheProvider,
  usePopupContext,
} from "@acuteinfo/common-base";
import { useLocation, useNavigate } from "react-router-dom";
import { PaySlipIssueEntry } from "../paySlipIssueEntryGrid";
import { Payslipissueconfirmation } from "../../payslipissueconfirmation/payslipissueconfirmationGrid";
import { RetrievalDefaultContent } from "./retrievalScreen";
import { getdocCD } from "components/utilFunction/function";
import { AuthContext } from "pages_audit/auth";

type RetriveGridFormProps = {
  screenFlag: string;
  trans_type: string;
};

export const RetriveGridForm: FC<RetriveGridFormProps> = ({
  screenFlag,
  trans_type,
}) => {
  const formRef = useRef<any>(null);
  const indexRef = useRef(0);
  const navigate = useNavigate();
  const { MessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

  const setCurrentAction = useCallback((data) => {
    if (data?.name === "view-detail") {
      indexRef.current = Number(data?.rows?.[0].id);
      navigate("view-detail", {
        state: {
          gridData: data?.rows?.[0]?.data,
          index: indexRef.current,
          formMode: "view",
        },
      });
    }
  }, []);

  const mutation: any = useMutation(API.retRiveGridData, {
    onSuccess: () => {},
    onError: async (error: any) => {
      await MessageBox({
        message: error?.error_msg,
        messageTitle: "Error",
        icon: "ERROR",
        buttonNames: ["Ok"],
      });
    },
  });

  const handlePrev = useCallback(() => {
    if (indexRef.current > 1) {
      indexRef.current -= 1;
      const index = indexRef.current;
      setTimeout(() => {
        setCurrentAction({
          name: "view-detail",
          rows: [{ data: mutation?.data[index - 1], id: String(index) }],
        });
      }, 0);
      navigate(".");
    }
  }, [mutation?.data]);

  const handleNext = useCallback(() => {
    const index = indexRef.current++;
    setTimeout(() => {
      setCurrentAction({
        name: "view-detail",
        rows: [{ data: mutation?.data[index], id: String(index + 1) }],
      });
    }, 0);
  }, [mutation?.data]);

  return (
    <RetrievalDefaultContent
      formRef={formRef}
      mutation={mutation}
      setCurrentAction={setCurrentAction}
      screenFlag={screenFlag}
      indexRef={indexRef}
      handlePrev={handlePrev}
      handleNext={handleNext}
      apiReqFlag={docCD}
      trans_type={trans_type}
    />
  );
};

export const PayslipDDTransactions: FC<RetriveGridFormProps> = (props) => (
  <ClearCacheProvider>
    <RetriveGridForm key={props?.screenFlag} {...props} />
  </ClearCacheProvider>
);
