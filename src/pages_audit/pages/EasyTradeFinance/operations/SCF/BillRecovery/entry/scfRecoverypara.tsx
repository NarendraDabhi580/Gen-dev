import { RetriveMetaData } from "./metadata/metadataGrid";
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
import { SCFRecoveryContextWrapper } from "../context/SCFBillRecovery";
import { RetrieveForm } from "../../retrivalPara";
import { useLocation } from "react-router-dom";
import {
  ClearCacheContext,
  GridWrapper,
  GridMetaDataType,
  ActionTypes,
  FormWrapper,
  MetaDataType,
  usePopupContext,
} from "@acuteinfo/common-base";
import { AuthContext } from "pages_audit/auth";
import { tradeParaMetaData } from "./metadata/metadataForm";
import { Grid } from "@mui/material";
import { getdocCD } from "components/utilFunction/function";
import { ETFGeneralAPI } from "pages_audit/pages/EasyTradeFinance/generalAPI";
import Steppers from "./stepper/stepper";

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
    actionLabel: "Edit Detail",
    multiple: false,
    alwaysAvailable: false,
    rowDoubleClick: true,
  },
];

const TradePara = ({ docSubType, functionID }) => {
  const navigate = useNavigate();
  const { getEntries } = useContext(ClearCacheContext);
  const { authState } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const [intialAction, setintialAction] = useState(actions);
  const [isRetrieve, setRetrieve] = useState(false);
  const formInitialValuesRef = useRef<any>();

  const formRef = useRef<any>();
  let currentPath = useLocation().pathname;
  const docCD = getdocCD(currentPath, authState?.menulistdata);
  const { MessageBox } = usePopupContext();
  const [gridData, setGridData] = useState<any>([]);

  const { data } = useQuery<any, any>(["getTFParaValue"], (params) =>
    ETFGeneralAPI.getTFParaValue({
      COMP_CD: authState?.companyID,
      BRANCH_CD: authState?.user?.branchCode,
      PARA_CD: "88",
    })
  );
  const getScfCheckLodgment = useMutation(API.getScfCheckLodgment, {
    onSuccess: (data) => {},
    onError: (err: any) => {
      console.error("Retrieve error", err);
    },
  });

  const getMutateData: any = useMutation(API.getScfDispRecentRealize, {
    onSuccess: (data) => {
      setGridData(data);
    },
    onError: (error: any) => {
      console.log("err", error);
    },
  });

  useEffect(() => {
    getMutateData.mutate({
      A_COMP_CD: authState?.companyID ?? "",
      A_BRANCH_CD: authState?.user?.branchCode ?? "",
      A_PARM: docSubType,
      A_FUNCTION: functionID,
      A_FLAG: "D",
      A_REF_NO: "",
      A_TODATE: authState?.workingDate ?? "",
      A_FROMDATE: authState?.workingDate ?? "",
    });
  }, []);

  useEffect(() => {
    if (authState?.hoLogin !== "Y") {
      setintialAction([
        {
          actionName: "view",
          actionLabel: "Edit Detail",
          multiple: false,
          alwaysAvailable: false,
          rowDoubleClick: true,
        },
      ]);
    } else {
      setintialAction([
        {
          actionName: "add",
          actionLabel: "Retrieve",
          multiple: undefined,
          alwaysAvailable: true,
          rowDoubleClick: false,
        },
        {
          actionName: "view",
          actionLabel: "Edit Detail",
          multiple: false,
          alwaysAvailable: false,
          rowDoubleClick: true,
        },
      ]);
    }
  }, [actions]);

  const setCurrentAction = useCallback(
    (data) => {
      if (data.name === "retrieve") {
        setRetrieve(true);
      } else if (data.name === "view") {
        navigate("view", {
          state: {
            data: data?.rows?.[0]?.data,
            ENTERED_COMP_CD: data?.rows?.[0]?.ENTERED_COMP_CD,
            ENTERED_BRANCH_CD: data?.rows?.[0]?.ENTERED_BRANCH_CD,
            TRAN_CD: data?.rows?.[0]?.TRAN_CD,
            SR_CD: data?.rows?.[0]?.SR_CD,
            docType: "CHNF",
            function_id: functionID,
            mode: "view",
            ...data?.rows?.[0]?.data,
          },
        });
      } else {
        navigate(data.name, { state: data.rows });
      }
    },
    [navigate]
  );
  useEffect(() => {
    return () => {
      let entries = getEntries() as any[];
      if (Array.isArray(entries) && entries.length > 0) {
        entries.forEach((one) => {
          queryClient.removeQueries(one);
        });
      }
      queryClient.removeQueries(["getScfDispRecentRealize"]);
      queryClient.removeQueries(["getTFParaValue"]);
    };
  }, [getEntries]);

  return (
    <Fragment>
      <FormWrapper
        // key={`purchaseEntry`}
        key={"recoveryEntry" + formInitialValuesRef.current?.REF_NO}
        metaData={tradeParaMetaData as MetaDataType}
        onSubmitHandler={() => {}}
        initialValues={{
          ...formInitialValuesRef?.current,
          REF_NO: formInitialValuesRef?.current?.REF_NO,
        }}
        formStyle={{
          background: "white",
          maxHeight: "500px",
          overflowY: "auto",
          overflowX: "hidden",
        }}
        formState={{
          MessageBox: MessageBox,
          docCD: docCD,
          authState: authState,
          formInitialValuesRef: formInitialValuesRef,
          docSubType: docSubType,
          functionID: functionID,
          para88: data?.[0]?.PARA_VALUE,
          acctDtlReqPara: {
            ACCT_CD: {
              ACCT_TYPE: "ACCT_TYPE",
              BRANCH_CD: "BRANCH_CD",
              SCREEN_REF: docCD ?? "",
            },
          },
        }}
        onFormButtonClickHandel={async (id, dependentFields) => {
          if (id === "GO_BTN") {
            const isValid = await formRef.current?.handleSubmit?.(
              { preventDefault: () => {} },
              "GO_BTN"
            );
            if (!isValid) {
              return;
            }
            // formInitialValuesRef.current
            const REF_NO = dependentFields?.REF_NO.value ?? "";
            const branchID = dependentFields?.BRANCH_CD?.value ?? "";
            const acctType = dependentFields?.ACCT_TYPE?.value ?? "";
            const acctCD = dependentFields?.ACCT_CD?.value ?? "";
            const acctName = dependentFields?.ACCT_NAME?.value ?? "";
            if (
              branchID === "" ||
              acctType === "" ||
              acctCD === "" ||
              REF_NO === ""
            ) {
              return;
            }
            const apiReq: any = {
              A_COMP_CD: authState?.companyID,
              A_BRANCH_CD: authState?.user?.branchCode,
              A_PARM: docSubType,
              A_REF_NO: REF_NO,
              A_DATE: authState?.workingDate,
            };

            getScfCheckLodgment.mutate(apiReq, {
              onSuccess: (data) => {
                navigate("add", {
                  state: {
                    TRAN_CD: data?.[0]?.TRAN_CD,
                    RE_PENDING: data?.[0]?.RE_PENDING,
                    BILL_AMT: data?.[0]?.BILL_AMOUNT,
                    DISBURSED_AMT: data?.[0]?.DISBURSED_AMT,
                    CUSTOMER_ID: dependentFields?.CUSTOMER_ID?.value ?? "",
                    REMITTANCE_CCY: data?.[0]?.REMITTANCE_CCY,
                    REF_NO: data?.[0]?.REF_NO,
                    CUST_NM: acctName,
                    ACCOUNT_NAME: acctName,
                    BRANCH_CD: branchID,
                    ACCT_TYPE: acctType,
                    ACCT_CD: acctCD,
                    LAN_NO: data?.[0]?.LAN_NO,
                  },
                });
              },
            });
          } else if (id === "BTN") {
            let formRefValue = await formRef.current.getFieldData();
            formInitialValuesRef.current = formRefValue;
            const branch_CD = dependentFields?.BRANCH_CD?.value ?? "";
            const ACType = dependentFields?.ACCT_TYPE?.value ?? "";
            const ACCd = dependentFields?.ACCT_CD?.value ?? "";
            const CUSTOMER_ID = dependentFields?.CUSTOMER_ID?.value ?? "";

            if (branch_CD === "" || ACType === "" || ACCd === "") {
              return;
            }
            navigate("", {
              state: {
                CUSTOMER_ID: CUSTOMER_ID,
                BRANCH_CD: branch_CD,
                ACCT_TYPE: ACType,
                ACCT_CD: ACCd,
              },
            });
          }
        }}
        ref={formRef}
      />
      <Grid style={{ margin: "0px 13px 0px 13px" }}>
        <GridWrapper
          key={`RecoveryRecentGrid` + intialAction}
          finalMetaData={RetriveMetaData as GridMetaDataType}
          data={gridData ?? []}
          actions={intialAction}
          loading={false}
          setData={() => null}
          setAction={setCurrentAction}
          refetchData={() => {}}
        />
      </Grid>
      <RetrieveForm
        getData={getMutateData}
        onClose={(flag, rowsData) => setRetrieve(false)}
        open={isRetrieve}
        docSubType={docSubType}
        functionID={functionID}
      />
    </Fragment>
  );
};

const ScfBillRecoveryWrapper = ({ docSubType, functionID }) => {
  return (
    <SCFRecoveryContextWrapper>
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
        <Route
          path="/*"
          element={
            <TradePara docSubType={docSubType} functionID={functionID} />
          }
        />
      </Routes>
    </SCFRecoveryContextWrapper>
  );
};

export default ScfBillRecoveryWrapper;
