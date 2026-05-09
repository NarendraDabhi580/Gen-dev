import { useCallback, useContext, useMemo, useRef } from "react";
import { Dialog } from "@mui/material";
import {
  FormWrapper,
  GridWrapper,
  ActionTypes,
  MetaDataType,
  usePopupContext,
} from "@acuteinfo/common-base";
import { AuthContext } from "pages_audit/auth";
import { useCommonFunctions } from "../fix-deposit/function";
import {
  AgentRetrieveFormMetadata,
  AgentRetrieveGridMetaData,
} from "./agentRetrieveMetadata";
import { GeneralAPI } from "registry/fns/functions";
import { format } from "date-fns";
import { t } from "i18next";
import { useQuery } from "react-query";
import { getAgentList } from "./api";
import CommonMutationError from "utils/commonFunction";

interface AgentRetrievalDialogProps {
  onClose: () => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  onAgentSelect: (formData: any) => void;
  docCD: string;
  setIsAcctValidating?: any;
  skipAccountValidation?: boolean;
  openRetrieval?: () => void;
}

export const AgentRetrievalDialog = ({
  onClose,
  selectedDate,
  setSelectedDate,
  onAgentSelect,
  docCD,
  setIsAcctValidating,
  skipAccountValidation = false,
  openRetrieval,
}: AgentRetrievalDialogProps) => {
  const { authState } = useContext(AuthContext);
  const { MessageBox } = usePopupContext();
  const { showMessageBox } = useCommonFunctions();
  const formRef = useRef<any>(null);

  // Query for agent list data
  const { data, isLoading, error } = useQuery<any, any>(
    [
      "getAgentList",
      authState?.companyID,
      authState?.user?.branchCode,
      authState?.workingDate,
    ],
    () =>
      getAgentList({
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: authState?.user?.branchCode ?? "",
        WORKING_DATE: authState?.workingDate ?? "",
      }),
    {
      refetchOnMount: "always",
      cacheTime: 0,
    }
  );

  const buildAgentFormData = (
    agent: any,
    tranDate: string,
    overrides?: { account?: string }
  ) => ({
    TRAN_DT: tranDate ?? "",
    AGENT_CD: agent?.AGENT_NM ?? "",
    AGENT_ACCT_TYPE: agent?.AGENT_TYPE_CD ?? "",
    AGENT_ACCT_CD: overrides?.account ?? agent?.AGENT_ACCT_CD ?? "",
    AMOUNT: agent?.AMOUNT ?? "",
    CURRENCY_CD: agent?.CURRENCY_CD ?? "",
    REMARKS: "AUTO DEPOSIT",
    AGENT_ID: agent?.AGENT_CD ?? "",
    COMP_CD: agent?.COMP_CD ?? "",
    AGENT_BRANCH_CD: agent?.AGENT_BRANCH_CD ?? "",
    LAST_ENTERED_BY: agent?.LAST_ENTERED_BY ?? "",
    PIGMY_CONF_TRAN_CD: agent?.PIGMY_CONF_TRAN_CD ?? "",
  });

  const validateAgentAccount = useCallback(
    async (agent: any) => {
      const params = {
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: agent?.AGENT_BRANCH_CD ?? "",
        ACCT_TYPE: agent?.AGENT_TYPE_CD ?? "",
        ACCT_CD: agent?.AGENT_ACCT_CD ?? "",
        SCREEN_REF: docCD ?? "",
        GD_TODAY_DT: agent?.GD_TODAY_DT
          ? format(new Date(agent.GD_TODAY_DT), "dd/MMM/yyyy")
          : "",
      };

      const response = await GeneralAPI.getAccNoValidation(params);

      for (const msg of response?.MSG ?? []) {
        const proceed = await showMessageBox(msg);
        if (!proceed) return null;
        if (msg?.O_STATUS === "0") return response;
      }
      return null;
    },
    [authState, docCD, showMessageBox]
  );

  const actions: ActionTypes[] = useMemo(
    () => [
      {
        actionName: "select-agent",
        actionLabel: t("SelectAgent"),
        rowDoubleClick: true,
        multiple: false,
      },
      {
        actionName: "close",
        actionLabel: t("Close"),
        rowDoubleClick: false,
        multiple: undefined,
        alwaysAvailable: true,
      },
    ],
    []
  );

  const handleGridAction = useCallback(
    async ({ name, rows }: any) => {
      if (name === "close") {
        onClose();
        return;
      }

      const agent = rows?.[0]?.data;
      if (!agent) return;

      const submitResult = await formRef.current?.handleSubmit({
        preventDefault() {},
      });

      if (!submitResult?.data?.SELECTED_DATE) {
        const btn = await MessageBox({
          messageTitle: "ValidationFailed",
          message: "PleaseSelectDateFirst",
          icon: "ERROR",
        });
        if (btn === "Ok") {
          // Focus on the date field after validation error
          setTimeout(() => {
            const dateField = document.getElementById(
              "agentRetrievalForm/SELECTED_DATE"
            );
            if (dateField) {
              dateField?.focus();
            }
          }, 100);
          return;
        }
      }
      if (submitResult?.hasError || !agent) return;
      const tranDate = submitResult?.data?.SELECTED_DATE;
      setSelectedDate(
        tranDate ? format(new Date(tranDate), "dd/MMM/yyyy") : ""
      );
      onClose();

      if (!agent?.AGENT_TYPE_CD || !agent?.AGENT_ACCT_CD) {
        onAgentSelect(buildAgentFormData(agent, tranDate));
        return;
      }

      // Skip account validation for confirmation screen
      if (skipAccountValidation) {
        onAgentSelect(buildAgentFormData(agent, tranDate));
        return;
      }

      setIsAcctValidating(true);
      const validate = await validateAgentAccount({
        ...agent,
        GD_TODAY_DT: tranDate,
      });
      setIsAcctValidating(false);

      // If validation failed, reopen the retrieval dialog
      if (!validate) {
        openRetrieval?.();
        return;
      }

      // Validation succeeded - set form data
      onAgentSelect(
        buildAgentFormData(agent, tranDate, {
          account: agent?.AGENT_ACCT_CD,
        })
      );
    },
    [
      MessageBox,
      onClose,
      onAgentSelect,
      setSelectedDate,
      validateAgentAccount,
      skipAccountValidation,
      setIsAcctValidating,
      openRetrieval,
    ]
  );

  const mutationError = useMemo(() => {
    return <CommonMutationError errors={[error]} />;
  }, [error]);

  return (
    <Dialog
      open={true}
      maxWidth="sm"
      fullWidth
      onKeyUp={(event) => {
        if (event.key === "Escape") {
          onClose();
        }
      }}
      PaperProps={{
        sx: {
          width: "100%",
          padding: "0 8px 8px 8px",
        },
      }}
    >
      <FormWrapper
        ref={formRef}
        metaData={AgentRetrieveFormMetadata as MetaDataType}
        initialValues={{ SELECTED_DATE: selectedDate }}
        onSubmitHandler={(data, displayData, endSubmit: any, setFieldError) => {
          endSubmit(true);
        }}
        formState={{ workingDate: authState?.workingDate }}
        hideHeader
        formStyle={{
          background: "white",
          paddingTop: 0,
        }}
      />
      {mutationError}
      <GridWrapper
        finalMetaData={AgentRetrieveGridMetaData}
        data={data ?? []}
        setData={() => null}
        loading={isLoading}
        actions={actions}
        setAction={handleGridAction}
        refetchData={() => {}}
        enableExport={false}
      />
    </Dialog>
  );
};
