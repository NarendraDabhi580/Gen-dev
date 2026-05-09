import { RetriveMetaData } from "./metadata/metadataGrid";
import {
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "react-query";
import * as API from "./api";
import { SCFReturnContextWrapper } from "../context/SCFBillReturn";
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
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [gridData, setGridData] = useState<any>([]);

  const getChnfCheckLodg = useMutation(API.getChnfCheckLodg, {
    onSuccess: (data) => {},
    onError: (err: any) => {
      console.error("Retrieve error", err);
    },
  });

  const getMutateData: any = useMutation(API.getTraderecentRealize, {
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
    (data, selectedRows) => {
      if (data.name === "retrieve") {
        setRetrieve(true);
      } else if (data.name === "view") {
        navigate("view", {
          state: {
            ...data?.rows?.[0]?.data,
            docType: docSubType ?? "",
            function_id: functionID ?? "",
            mode: "view",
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
      queryClient.removeQueries(["getTraderecentRealize", "getTFParaValue"]);
    };
  }, [getEntries]);

  return (
    <Fragment>
      <FormWrapper
        // key={`purchaseEntry`}
        key={"returnEntry" + formInitialValuesRef.current?.REF_NO}
        metaData={tradeParaMetaData as MetaDataType}
        onSubmitHandler={() => {}}
        initialValues={{
          ...formInitialValuesRef?.current,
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
            const REF_NO = dependentFields?.REF_NO?.value ?? "";
            const ACCT_CD = dependentFields?.ACCT_CD?.value ?? "";
            const ACCT_TYPE = dependentFields?.ACCT_TYPE?.value ?? "";
            const TRAN_DT = dependentFields?.TRAN_DT?.value ?? "";
            const branch_id = dependentFields?.BRANCH_CD?.value ?? "";
            const acctName = dependentFields?.ACCT_NAME?.value ?? "";

            if (
              branch_id === "" ||
              ACCT_TYPE === "" ||
              ACCT_CD === "" ||
              REF_NO === ""
            ) {
              return;
            }
            const apiReq: any = {
              A_COMP_CD: authState?.companyID,
              A_BRANCH_CD: authState?.user?.branchCode,
              A_PARM: docSubType ?? "",
              A_REF_NO: REF_NO ?? "",
              A_DATE: authState?.workingDate,
            };

            getChnfCheckLodg.mutate(apiReq, {
              onSuccess: (data: any) => {
                navigate("add", {
                  state: {
                    CUSTOMER_ID: data?.[0]?.CUSTOMER_ID ?? "",
                    CUST_NM: data?.[0]?.CUST_NM ?? "",
                    ACCOUNT_NAME: acctName,
                    REF_NO: data?.[0]?.REF_NO ?? "",
                    PENDING_AMT: data?.[0]?.RE_PENDING ?? "",
                    DISBURSED_AMT: data?.[0]?.DISBURSED_AMT ?? "",
                    TRAN_CD: data?.[0]?.TRAN_CD ?? "",
                    BILL_AMOUNT: data?.[0]?.BILL_AMOUNT ?? "",
                    BRANCH_CD: branch_id,
                    FUNCTION_TYPE: functionID,
                    docType: docSubType,
                    ACCT_TYPE,
                    ACCT_CD,
                    TRAN_DT,
                  },
                });
              },
            });
          }
        }}
        ref={formRef}
      />
      <Grid style={{ margin: "0px 13px 0px 13px" }}>
        <GridWrapper
          key={`ReturnRecentGrid` + intialAction}
          finalMetaData={RetriveMetaData as GridMetaDataType}
          data={gridData ?? []}
          actions={intialAction}
          loading={false}
          setData={() => null}
          setAction={setCurrentAction}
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

const ScfBillReturnWrapper = ({ docSubType, functionID }) => {
  return (
    <SCFReturnContextWrapper>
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
    </SCFReturnContextWrapper>
  );
};

export default ScfBillReturnWrapper;
