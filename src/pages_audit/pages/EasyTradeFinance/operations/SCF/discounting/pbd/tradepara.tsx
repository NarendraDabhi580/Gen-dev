import { RetriveMetaData } from "./gridMetaData";
import {
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "react-query";
import * as API from "./api";
import { PurchaseContextWrapper } from "./context/PurchaseForm";
import { RetrieveForm } from "./retrivalPara";
import Steppers from "./scfStepper/stepper";
import { useLocation } from "react-router-dom";
import {
  ClearCacheContext,
  GridWrapper,
  GridMetaDataType,
  ActionTypes,
  FormWrapper,
  MetaDataType,
  usePopupContext,
  SubmitFnType,
  utilFunction,
  PDFViewer,
} from "@acuteinfo/common-base";
import { AuthContext } from "pages_audit/auth";
import { PurchaseDiscountingSearchDetailGrid } from "./scfPurchaseDiscount/purchaseBillDiscountSearch";
import { tradeParaMetaData } from "./discountingFormMetadata";
import { Dialog, Grid } from "@mui/material";
import { getdocCD } from "components/utilFunction/function";
import { format } from "date-fns";
import { enqueueSnackbar } from "notistack";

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

const TradePara = ({ functionID, docSubType }) => {
  const navigate = useNavigate();
  const { getEntries } = useContext(ClearCacheContext);
  const { authState } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const [intialAction, setintialAction] = useState(actions);
  const [isRetrieve, setRetrieve] = useState(false);
  const [disBillSearchDtl, setDisBillSearchDtl] = useState(false);
  const formInitialValuesRef = useRef<any>();
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const [openDisbMemo, setOpenDisbMemo] = useState(false);
  const [fileBlob, setFileBlob] = useState<any>(null);

  const formRef = useRef<any>();
  const { MessageBox } = usePopupContext();
  const [gridData, setGridData] = useState<any>([]);
  const getDiscountRetrieve = useMutation(API.getScfDispDiscountRetrieve);

  const getMutateData: any = useMutation(API.getScfDispRecentDiscount, {
    onSuccess: (data) => {
      setGridData(data);
    },
    onError: (error: any) => {
      console.log("err", error);
    },
  });
  const getDispMemo: any = useMutation(API.getScfDispDisMemo);

  useEffect(() => {
    getMutateData.mutate({
      A_COMP_CD: authState?.companyID ?? "",
      A_BRANCH_CD: authState?.user?.branchCode ?? "",
      A_DOC_SUB_TYPE: docSubType,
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
            ...data?.rows?.[0]?.data,
            docType: docSubType,
            function_id: functionID,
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
      queryClient.removeQueries(["getScfDispRecentDiscount"]);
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
      const REF_NO = data.REF_NO;
      const CUSTOMER_ID = data.CUSTOMER_ID;
      const branch_id = data.BRANCH_CD;
      const ACCT_TYPE = data.ACCT_TYPE;
      const ACCT_CD = data.ACCT_CD;
      const ACCOUNT_NAME = data.ACCT_NAME;

      const apiReq: any = {
        A_COMP_CD: authState?.companyID,
        A_BRANCH_CD: authState?.user?.branchCode,
        A_PARM: docSubType ?? "",
        A_REF_NO: REF_NO,
        A_CUST_ID: CUSTOMER_ID,
        A_DATE: authState?.workingDate,
        A_FUNC_TYPE: functionID ?? "",
      };

      getDiscountRetrieve.mutate(apiReq, {
        onSuccess: (data) => {
          // If API returned no records, show validation message
          if (!data || (Array.isArray(data) && data.length === 0)) {
            MessageBox({
              messageTitle: "Alert/Information",
              message: "ADBillNoNotFound",
              buttonNames: ["Ok"],
              icon: "INFO",
            });
            return;
          }

          navigate("add", {
            state: {
              FUNCTION_TYPE: functionID,
              function_id: functionID,
              docType: docSubType,
              ACCOUNT_NAME,
              ACCT_TYPE,
              ACCT_CD,
              PUR_ACCT_CD: ACCT_CD,
              PUR_ACCT_TYPE: ACCT_TYPE,
              PUR_BRANCH_CD: branch_id,
              ...data?.[0],
              TRAN_DT: format(
                new Date(authState?.workingDate ?? ""),
                "dd/MMM/yyyy"
              ),
            },
          });
        },
        onError: (error: any) => {
          let errorMsg = "Unknown Error occurred";
          if (typeof error === "object") {
            errorMsg = error?.error_msg ?? errorMsg;
          }
          enqueueSnackbar(errorMsg, { variant: "error" });
        },
      });
    }
  };

  return (
    <Fragment>
      <FormWrapper
        key={"purchaseEntry" + formInitialValuesRef.current?.REF_NO}
        metaData={tradeParaMetaData as MetaDataType}
        onSubmitHandler={onSubmitHandler}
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
          function_ID: functionID ?? "",
          doc_sub_type: docSubType ?? "",
          formInitialValuesRef: formInitialValuesRef,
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
            let e: any = { preventDefault: () => {} };
            formRef?.current?.handleSubmit(e, "", false);
          } else if (id === "BTN") {
            let formRefValue = await formRef.current.getFieldData();
            formInitialValuesRef.current = formRefValue;
            const branch_CD = dependentFields?.BRANCH_CD?.value ?? "";
            const ACType = dependentFields?.ACCT_TYPE?.value ?? "";
            const ACCd = dependentFields?.ACCT_CD?.value ?? "";
            const CUSTOMER_ID = dependentFields?.CUSTOMER_ID?.value ?? "";
            if (branch_CD === "" || ACType === "" || ACCd === "") {
              MessageBox({
                messageTitle: "DataValidationFailed",
                message: "PleaseEnterAcctNo",
                buttonNames: ["Ok"],
                icon: "ERROR",
              });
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
            setDisBillSearchDtl(true);
          }
        }}
        ref={formRef}
      />
      <Grid style={{ margin: "0px 13px 0px 13px" }}>
        <GridWrapper
          key={`TodayTransactionGrid` + intialAction}
          finalMetaData={RetriveMetaData as GridMetaDataType}
          data={gridData ?? []}
          actions={intialAction}
          loading={false}
          setData={() => null}
          setAction={setCurrentAction}
          refetchData={() => {}}
          onClickActionEvent={(index, id, row) => {
            if (id === "DISB_MEMO") {
              const req = {
                A_COMP_CD: authState?.companyID ?? "",
                A_BRANCH_CD: authState?.user?.branchCode ?? "",
                A_ENT_BRANCH_CD: row?.ENTERED_BRANCH_CD ?? "",
                A_ACCT_TYPE: row?.PUR_ACCT_TYPE ?? "",
                A_ACCT_CD: row?.PUR_ACCT_CD ?? "",
                A_TRAN_DT: row?.TRAN_DT
                  ? format(new Date(row?.TRAN_DT ?? ""), "dd/MMM/yyyy")
                  : "",
                A_TRAN_CD: row?.TRAN_CD ?? "",
                A_SR_CD: row?.SR_CD ?? "",
                SCREEN_REF: docCD,
              };

              getDispMemo.mutate(req, {
                onSuccess: (res) => {
                  let blobData = utilFunction.blobToFile(res, "");
                  if (blobData) {
                    setOpenDisbMemo(true);
                    setFileBlob(blobData);
                  }
                },
                onError: (err) => {
                  MessageBox({
                    messageTitle: "Error",
                    message: "Failed to load Disbursement Memo.",
                    icon: "ERROR",
                  });
                  setOpenDisbMemo(false);
                },
              });
            }
          }}
        />
        {openDisbMemo ? (
          <Dialog
            open={openDisbMemo}
            PaperProps={{
              style: {
                width: "100%",
                overflow: "auto",
                padding: "10px",
                height: "100%",
              },
            }}
            maxWidth="xl"
          >
            <PDFViewer
              blob={fileBlob}
              fileName={`${"Disbursement Memo"}`}
              onClose={() => setOpenDisbMemo(false)}
            />
          </Dialog>
        ) : null}
      </Grid>
      <RetrieveForm
        getData={getMutateData}
        onClose={(flag, rowsData) => setRetrieve(false)}
        open={isRetrieve}
        function_id={functionID}
        doc_sub_type={docSubType}
      />
      {disBillSearchDtl ? (
        <PurchaseDiscountingSearchDetailGrid
          isOpen={disBillSearchDtl}
          onClose={() => {
            setDisBillSearchDtl(false);
          }}
          onSelectRow={async (row) => {
            // Update the cached initial values
            formInitialValuesRef.current = {
              ...formInitialValuesRef.current,
              REF_NO: row?.REF_NO,
            };
            // setFormInitialValues(row);
          }}
          function_ID={functionID}
          doc_sub_type={docSubType}
        />
      ) : null}
    </Fragment>
  );
};

const ScfDiscountingWrapper = ({ docSubType, functionID }) => {
  return (
    <PurchaseContextWrapper>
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
    </PurchaseContextWrapper>
  );
};

export default ScfDiscountingWrapper;
