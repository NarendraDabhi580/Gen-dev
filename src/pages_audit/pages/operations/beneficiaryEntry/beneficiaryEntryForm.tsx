import {
  ActionTypes,
  Alert,
  ClearCacheProvider,
  FormWrapper,
  GridWrapper,
  MetaDataType,
  queryClient,
  SubmitFnType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { AuthContext } from "pages_audit/auth";
import { useEffect, useCallback, useContext, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AddNewBenfiDetailGridMetadata,
  accountFindmetaData,
} from "./gridMetaData";
import * as API from "./api";
import { useMutation, useQuery } from "react-query";
import { enqueueSnackbar } from "notistack";
import { t } from "i18next";
import { useLocation } from "react-router-dom";
import { getdocCD } from "components/utilFunction/function";
import BeneficiaryEntryFormModal from "./beneficiaryEntryFormModal";
import { validateRtgsBenfry } from "../rtgsEntry/api";
import { useCommonFunctions } from "../fix-deposit/function";

const actions: ActionTypes[] = [
  {
    actionName: "add",
    actionLabel: t("Add"),
    multiple: undefined,
    rowDoubleClick: false,
    alwaysAvailable: true,
    shortcut: "alt",
    eventKey: "n",
  },
  {
    actionName: "view-detail",
    actionLabel: t("ViewDetails"),
    multiple: undefined,
    rowDoubleClick: true,
  },
];

export const BeneficiaryEnrtyForm = () => {
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const [isBenGridData, setIsBenGridData] = useState<any>([]);
  const { t } = useTranslation();
  const [gridData, setGridData] = useState<any>({});
  const [isAddOpen, setisAddOpen] = useState<any>(false);
  const controllerRef = useRef<AbortController>();
  const previousRowData = useRef<any>(null);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const { showMessageBox } = useCommonFunctions();
  const [formMode, setFormMode] = useState<any>("new");
  const isErrorFuncRef = useRef<any>(null);
  const gridDataRef = useRef<any>({});
  const [reqPara, setReqPara] = useState<any>(null);

  let currentPath = useLocation().pathname;
  const [retrieveData, setRetrieveData] = useState<any>({});
  const [retrieveDataRefresh, setRetrieveDataRefresh] = useState<any>(0);
  const [ifscAllList, setIfscAllList] = useState<any>(false);

  const { data, isLoading, isFetching, refetch, error, isError } = useQuery<
    any,
    any
  >(
    ["getBenficiaryDtlData"],
    () =>
      API.getBenficiaryDtlData({
        BRANCH_CD: gridDataRef.current?.BRANCH_CD ?? "",
        ACCT_CD: gridDataRef.current?.ACCT_CD ?? "",
        ACCT_TYPE: gridDataRef.current?.ACCT_TYPE ?? "",
        FLAG: "D",
        COMP_CD: authState?.companyID ?? "",
        WORKING_DATE: authState?.workingDate ?? "",
      }),
    {
      enabled: false, // The query only runs when isOpenRetrieve is true
      onSuccess: (data) => {
        if (data?.length === 0) {
          MessageBox({
            messageTitle: "Information",
            message: "NoRecordsFound",
            icon: "INFO",
          });
        }
      },
    }
  );
  useEffect(() => {
    if (Array.isArray(data) && reqPara) {
      setIsBenGridData(data);
    } else {
      setIsBenGridData([]);
    }
  }, [data, reqPara]);

  const getIfscBenAcDetail: any = useMutation(API.getIfscBenDetail, {
    onError: (error: any) => {
      let errorMsg = "Unknown Error occured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
    },

    onSuccess: (data) => {
      if (data?.[0]?.O_STATUS === "999") {
        MessageBox({
          messageTitle: "Alert",
          message: data?.[0]?.O_MESSAGE,
          icon: "WARNING",
        });
      }
    },
  });
  const getAuditDml: any = useMutation(API.getAuditDml, {
    onError: (error: any) => {
      let errorMsg = "Unknown Error occured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
      CloseMessageBox();
    },

    onSuccess: (data) => {
      setisAddOpen(false);
      refetch();
      // Clear cached queries for beneficiary data to fetch fresh options
      queryClient.removeQueries(["getRtgsBenfDtlList"]);
      queryClient.invalidateQueries(["getRtgsBenfDtlList"]);
      enqueueSnackbar(data, {
        variant: "success",
      });
      CloseMessageBox();
    },
  });

  //Mutation for Validate Entry form handler
  const validateRtgsBenfryMutation: any = useMutation(validateRtgsBenfry, {
    onSuccess: () => {},
    onError: async (error: any) => {
      await MessageBox({
        messageTitle: "ERROR",
        message: error?.error_msg ?? "Unknownerroroccured",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
  });
  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag
  ) => {
    // @ts-ignore
    endSubmit(true);
    if (formMode === "new") {
      delete data["ACTIVE_FLAG"];
      delete data["INACTIVE"];
    } else {
      data["ACTIVE_FLAG"] = data["ACTIVE_FLAG"] ? "Y" : "N";
    }
    isErrorFuncRef.current = {
      data: {
        _isNewRow: formMode === "new",
        COMP_CD: formMode === "new" ? authState?.companyID : gridData?.COMP_CD,
        BRANCH_CD:
          formMode === "new"
            ? gridDataRef.current?.BRANCH_CD
            : gridData?.BRANCH_CD,
        TRAN_CD: formMode === "new " ? "" : gridData?.TRAN_CD,
        ACCT_TYPE:
          formMode === "new"
            ? gridDataRef.current?.ACCT_TYPE ?? ""
            : gridData?.ACCT_TYPE,
        ACCT_CD:
          formMode === "new"
            ? gridDataRef.current?.ACCT_CD ?? ""
            : gridData?.ACCT_CD,
        ...data,
        FLAG: data["FLAG"] ? "Y" : "N",
      },
      displayData,
      endSubmit,
      setFieldError,
    };

    await validateRtgsBenfryMutation.mutate(
      {
        COMP_CD: authState?.companyID ?? "",
        TO_IFSCCODE: data?.TO_IFSCCODE ?? "",
        TO_CONTACT_NO: data?.TO_CONTACT_NO ?? "",
        TO_EMAIL_ID: data?.TO_EMAIL_ID ?? "",
        TO_LEI_NO: data?.TO_LEI_NO ?? "",
        ACTIVE_FLAG: data?.FLAG ? "Y" : "N",
        REMARKS: data?.REMARKS ?? "",
        USERNAME: authState?.user?.id ?? "",
        USERROLE: authState?.role ?? "",
      },
      {
        onSuccess: async (data) => {
          for (const obj of data) {
            const continueProcess = await showMessageBox(obj);
            if (!continueProcess) break;
            if (obj?.O_STATUS === "0") {
              const buttonName = await MessageBox({
                messageTitle: t("Confirmation"),
                message:
                  formMode === "new"
                    ? t("AreYouSaveThisRecord")
                    : t("AreYouSureInactiveThisRecord"),
                buttonNames: ["Yes", "No"],
                loadingBtnName: ["Yes"],
                icon: "CONFIRM",
              });
              if (buttonName === "Yes") {
                getAuditDml.mutate(isErrorFuncRef?.current?.data);
              }
            }
          }
        },
      }
    );
  };

  const setCurrentAction = useCallback((data) => {
    if (
      data?.name === "add" &&
      Object.entries(gridDataRef.current).length > 0
    ) {
      setisAddOpen(true);
      setFormMode("new");
    } else if (data?.name === "view-detail") {
      if (controllerRef.current) {
        controllerRef.current.abort();
      }
      controllerRef.current = new AbortController();
      let rowsData = data?.rows?.[0]?.data;
      setGridData(rowsData);
      if (
        Boolean(rowsData) &&
        JSON.stringify(rowsData) !== JSON.stringify(previousRowData?.current)
      ) {
        previousRowData.current = rowsData;
        getIfscBenAcDetail.mutate({
          IFSC_CODE: rowsData?.TO_IFSCCODE ?? "",
          ENTRY_TYPE: "",
          USERNAME: authState?.user?.id ?? "",
          USERROLE: authState?.role ?? "",
        });
      }
      setFormMode("edit");
      setisAddOpen(true);
    }
  }, []);

  accountFindmetaData.form.label = utilFunction.getDynamicLabel(
    currentPath,
    authState?.menulistdata,
    true
  );
  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getBenficiaryDtlData"]);
    };
  }, []);
  return (
    <>
      <FormWrapper
        key={"recAccountFindmetaData"}
        metaData={accountFindmetaData as MetaDataType}
        formStyle={{
          height: "100px",
        }}
        controlsAtBottom={true}
        onSubmitHandler={() => {}}
        formState={{
          MessageBox: MessageBox,
          setIsBenGridData: setIsBenGridData,
          acctDtlReqPara: {
            ACCT_CD: {
              ACCT_TYPE: "ACCT_TYPE",
              BRANCH_CD: "BRANCH_CD",
              SCREEN_REF: docCD ?? "",
            },
          },
        }}
        setDataOnFieldChange={(action, payload) => {
          if (action === "API_REQ") {
            gridDataRef.current = payload;
            setReqPara(payload);
            if (payload?.BRANCH_CD && payload?.ACCT_CD) {
              refetch(); // Manually trigger the API call
            }
          } else if (action === "GRID_DETAIL") {
            setIsBenGridData([]);
          }
        }}
      />

      <>
        {isError ? (
          <div style={{ width: "100%", paddingTop: "10px" }}>
            <Alert
              severity={error?.severity ?? "error"}
              errorMsg={error?.error_msg ?? "Error"}
              errorDetail={error?.error_detail ?? ""}
            />
          </div>
        ) : null}
        <GridWrapper
          key={`AddNewBenfiDetailGrid` + reqPara}
          finalMetaData={AddNewBenfiDetailGridMetadata}
          data={Object.keys(reqPara || {}).length === 0 ? [] : data}
          setData={() => null}
          actions={actions}
          setAction={setCurrentAction}
          loading={isLoading || isFetching}
          refetchData={refetch}
        />
      </>
      {isAddOpen ? (
        <BeneficiaryEntryFormModal
          MessageBox={MessageBox}
          formMode={formMode}
          getIfscBenAcDetail={getIfscBenAcDetail}
          gridData={gridData}
          ifscAllList={ifscAllList}
          onSubmitHandler={onSubmitHandler}
          retrieveData={retrieveData}
          retrieveDataRefresh={retrieveDataRefresh}
          setIfscAllList={setIfscAllList}
          setRetrieveData={setRetrieveData}
          setRetrieveDataRefresh={setRetrieveDataRefresh}
          setisAddOpen={setisAddOpen}
          docCD={docCD}
          authState={authState}
          gridDataRef={gridDataRef}
          validateRtgsBenfryMutation={validateRtgsBenfryMutation}
          refetch={refetch}
          getAuditDml={getAuditDml}
        />
      ) : null}
    </>
  );
};
export const BeneficiaryEnrtyFormWrapper = () => {
  return (
    <ClearCacheProvider>
      <BeneficiaryEnrtyForm />
    </ClearCacheProvider>
  );
};
