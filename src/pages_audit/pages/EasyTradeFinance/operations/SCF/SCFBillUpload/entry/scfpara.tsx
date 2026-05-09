import { SCFBillRecentQueue } from "./metadata/metaDataGrid";
import {
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "react-query";
import * as API from "./api";
//import { SecurityContextWrapper } from "./context/SecuityForm";
import { RetrieveForm } from "../../retrivalPara";
import Steppers from "./stepper/stepper";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import {
  ClearCacheContext,
  Alert,
  GridWrapper,
  GridMetaDataType,
  ActionTypes,
  FormWrapper,
  MetaDataType,
  usePopupContext,
  SubmitFnType,
} from "@acuteinfo/common-base";
import { t } from "i18next";
import { AuthContext } from "pages_audit/auth";
import { tradeParaMetaData } from "./metadata/meteDataForm";
import { SCFBillContextWrapper } from "../context/SCFBillForm";
import { ETFGeneralAPI } from "pages_audit/pages/EasyTradeFinance/generalAPI";

const actions: ActionTypes[] = [
  {
    actionName: "retrieve",
    actionLabel: "Retrieve",
    multiple: undefined,
    alwaysAvailable: true,
    rowDoubleClick: false,
  },
  {
    actionName: "view",
    actionLabel: "View Detail",
    multiple: false,
    alwaysAvailable: false,
    rowDoubleClick: true,
  },
];

const ScfPara = () => {
  const navigate = useNavigate();
  const { getEntries } = useContext(ClearCacheContext);
  const { authState } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const [intialAction, setintialAction] = useState(actions);
  const [isRetrieve, setRetrieve] = useState(false);
  const formRef = useRef<any>(null);

  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

  const { MessageBox, CloseMessageBox } = usePopupContext();

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(["getSCFBILLRecentQueue"], (params) =>
    API.getSCFBILLRecentQueue({
      A_COMP_CD: authState?.companyID,
      A_BRANCH_CD: authState?.user?.branchCode,
      A_PARM: "CHNF",
      A_FLAG: "D",
      A_FROMDATE: authState?.workingDate,
      A_TODATE: authState?.workingDate,
      A_REF_NO: "",
    })
  );

  const [gridData, setGridData] = useState<any>(data);
  const getMutateData: any = useMutation(API.getSCFBILLRecentQueue, {
    onSuccess: (data) => {
      setGridData(data);
    },
    onError: (error: any) => {
      console.log("err", error);
    },
  });

  useEffect(() => {
    if (!gridData && data) {
      setGridData(data);
    }
  }, [data]);

  const setCurrentAction = useCallback((data) => {
    if (data.name === "retrieve") {
      setRetrieve(true);
    } else if (data.name === "view") {
      navigate("view", {
        state: {
          FUNCTION_TYPE: "BLU",
          CUSTOMER_ID: data?.rows?.[0]?.data?.CUSTOMER_ID,
          ACCT_NM: data?.rows?.[0]?.data?.CUST_NM,
          BRANCH_CD: data?.rows?.[0]?.data?.BRANCH_CD,
          ACCT_TYPE: data?.rows?.[0]?.data?.ACCT_TYPE,
          ACCT_CD: data?.rows?.[0]?.data?.ACCT_CD,
          DOC_SUB_TYPE: data?.rows?.[0]?.data?.DOC_SUB_TYPE,
          TRAN_BAL: data?.rows?.[0]?.data?.WITH_BAL,
          docTranCode: data?.rows?.[0]?.data?.DOCTRANCD,
          REMITTANCE_CCY: data?.rows?.[0]?.data?.REMITTANCE_CCY,
          PAYMENT_TYPE: data?.rows?.[0]?.data?.PAYMENT_TYPE,
          AD_BILL_NO: data?.rows?.[0]?.data?.AD_BILL_NO,
          TRAN_DT: data?.rows?.[0]?.data?.TRAN_DT,
          TRAN_CD: data?.rows?.[0]?.data?.TRAN_CD,
          ENTERED_BY: data?.rows?.[0]?.data?.ENTERED_BY ?? "",
          VERIFIED_BY: data?.rows?.[0]?.data?.VERIFIED_BY ?? "",
          ACTIVE: data?.rows?.[0]?.data?.ACTIVE ?? "",
          ...data?.rows?.[0]?.data,
        },
      });
    }
    const queriesForClear = ["getSCFBILLRecentQueue"];
    queriesForClear.forEach((key) => {
      queryClient.removeQueries(key);
    });
  }, []);
  useEffect(() => {
    return () => {
      let entries = getEntries() as any[];
      if (Array.isArray(entries) && entries.length > 0) {
        entries.forEach((one) => {
          queryClient.removeQueries(one);
        });
      }
      queryClient.removeQueries(["getSCFBILLRecentQueue"]);
    };
  }, [getEntries]);

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag,
    hasError
  ) => {
    endSubmit(true);
    if (hasError) {
      return;
    } else {
      const FUNCTION_TYPE = data.FUNCTION_TYPE;
      const branch_id = data.BRANCH_CD;
      const acct_type = data.ACCT_TYPE;
      const ACCT_CD = data.ACCT_CD;
      const TRAN_BAL = data.TRAN_BAL;
      const REMITTANCE_CCY = data.REMITTANCE_CCY;
      const docTranCode = await ETFGeneralAPI.getDocTrancd({
        A_COMP_CD: authState?.companyID,
        A_BRANCH_CD: authState?.user?.branchCode,
        A_PARM: "CHNF",
      });
      const PAYMENT_TYPE = String(data.PAYMENT_TYPE).trim();
      if (docTranCode?.[0]?.TRAN_CD === "" && FUNCTION_TYPE != "V") {
        if (docTranCode?.[0]?.TRAN_CD === "") {
          const okButton = await MessageBox({
            messageTitle: "Alert/Information",
            message: "TradeConfigurationTrancodeNotFound",
            buttonNames: ["Ok"],
            icon: "INFO",
          });
          CloseMessageBox();
        }
        return; // Stop further execution
      }

      navigate("add", {
        state: {
          FUNCTION_TYPE: FUNCTION_TYPE,
          CUSTOMER_ID: data.CUSTOMER_ID,
          ACCT_NM: data.ACCT_NAME,
          BRANCH_CD: branch_id,
          ACCT_TYPE: acct_type,
          ACCT_CD: ACCT_CD,
          DOC_SUB_TYPE: "CHNF",
          TRAN_BAL: TRAN_BAL,
          docTranCode: docTranCode?.[0]?.TRAN_CD,
          REMITTANCE_CCY: REMITTANCE_CCY,
          PAYMENT_TYPE: PAYMENT_TYPE,
          ACTIVE: "Y",
        },
      });
    }
  };

  return (
    //need to add here form wrapper
    <Fragment>
      {isError && (
        <Alert
          severity="error"
          errorMsg={error?.error_msg ?? t("Somethingwenttowrong")}
          errorDetail={error?.error_detail}
          color="error"
        />
      )}
      <div style={{ padding: "8px" }}>
        <FormWrapper
          metaData={tradeParaMetaData as MetaDataType}
          onSubmitHandler={onSubmitHandler}
          ref={formRef}
          formStyle={{
            background: "white",
          }}
          initialValues={{
            FUNCTION_TYPE: "BLU",
          }}
          formState={{
            MessageBox: MessageBox,
            docCD: docCD,
            acctDtlReqPara: {
              ACCT_CD: {
                ACCT_TYPE: "ACCT_TYPE",
                BRANCH_CD: "BRANCH_CD",
                SCREEN_REF: docCD ?? "",
              },
            },
          }}
          onFormButtonClickHandel={(id) => {
            if (id === "GO_BTN") {
              let e: any = { preventDefault: () => {} };
              formRef?.current?.handleSubmit(e, "", false);
            }
          }}
        />

        <GridWrapper
          key={`SCFRecentQueueGrid`}
          finalMetaData={SCFBillRecentQueue as GridMetaDataType}
          data={gridData ?? []}
          actions={intialAction}
          loading={isFetching || isLoading}
          setData={() => null}
          setAction={setCurrentAction}
          refetchData={() => refetch()}
        />
      </div>
      <RetrieveForm
        getData={getMutateData}
        onClose={() => setRetrieve(false)}
        open={isRetrieve}
        docSubType={"CHNF"}
        functionID={"R"}
      />
    </Fragment>
  );
};

const SCFBILLWrapper = ({ docSubType, functionID }) => {
  return (
    <SCFBillContextWrapper>
      <Routes>
        <Route
          path="add"
          element={
            <Steppers
              defaultView={"new"}
              flag={"addMode"}
              docSubType={docSubType}
              functionID={functionID}
            />
          }
        />
        <Route
          path="view"
          element={
            <Steppers
              defaultView={"view"}
              flag={"viewMode"}
              docSubType={docSubType}
              functionID={functionID}
            />
          }
        />
        <Route path="/*" element={<ScfPara />} />
      </Routes>
    </SCFBillContextWrapper>
  );
};

export default SCFBILLWrapper;
