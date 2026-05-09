import { retrievePayslip } from "./retrieveMetadata";
import { useMutation, useQuery } from "react-query";
import * as API from "./api";
import { t } from "i18next";
import { useCallback, useContext, useRef, useState } from "react";
import { AuthContext } from "pages_audit/auth";
import { RetrieveGridMetadata } from "./retrieveGridMetadata";
import { format } from "date-fns";
import { useLocation, useNavigate } from "react-router-dom";
import PlaySlipDraftPrintingNew from "./ddPrinting/payslipDraftPrinting";
import i18n from "components/multiLanguage/languagesConfiguration";
import {
  usePopupContext,
  GridWrapper,
  FormWrapper,
  MetaDataType,
  ActionTypes,
  SubmitFnType,
  GridMetaDataType,
  utilFunction,
} from "@acuteinfo/common-base";
const actions: ActionTypes[] = [
  {
    actionName: "print",
    actionLabel: "Print",
    multiple: true,
    rowDoubleClick: true,
    alwaysAvailable: false,
  },
  {
    actionName: "view-all",
    actionLabel: "View All",
    multiple: undefined,
    rowDoubleClick: false,
    alwaysAvailable: true,
  },
];
const PlaySlipRetrieve = () => {
  const { authState } = useContext(AuthContext);
  const [gridData, setGridData] = useState<any>([]);
  const viewAllRef = useRef<any>([]);
  const formRef = useRef<any>(null);
  const [selectedRowsData, setSelectedRowsData] = useState([]);
  const navigate = useNavigate();
  const paraRef = useRef<any>([]);
  const [dilogueOpen, setDilogueOpen] = useState(false);
  const [componentToShow, setComponentToShow] = useState("");
  const { MessageBox } = usePopupContext();
  const [printingData, setPrintingData] = useState([]);
  let currentPath = useLocation().pathname;
  const updateFnWrapper =
    (update) =>
    async ({ data }) => {
      return update({
        ...data,
      });
    };
  const {
    data: para,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery<any, any>(
    ["getDDPrintPara"],
    () =>
      API.getDDPrintPara({
        comp_cd: authState?.companyID,
        branch_cd: authState?.user?.branchCode,
        user_level: authState?.role,
      }),
    {
      onSuccess: (data) => {
        paraRef.current = data;
      },
    }
  );
  const mutation: any = useMutation(
    "getPaySlipRetrieveData",
    updateFnWrapper(API.retrieveData),
    {
      onSuccess: (data, { endSubmit }: any) => {
        if (data?.length === 0) {
          endSubmit(
            false,
            MessageBox({
              message: "No Transaction Found!",
              messageTitle: "Validation",
              buttonNames: ["Ok"],
            })
          );
          setGridData([]);
        } else if (Array.isArray(data) && data?.length > 0) {
          const filteredData = data.filter(
            (item) => item?.DEFAULT_VIEW === "Y"
          );
          setGridData(filteredData);
          viewAllRef.current = data;
        }
      },
      onError: (error: any, { endSubmit }: any) => {
        let errorMsg = t("UnknownErrorOccured");
        if (typeof error === "object") {
          errorMsg = error?.error_msg ?? errorMsg;
        }
        endSubmit(false, errorMsg, error?.error_detail ?? "");
      },
    }
  );
  const printingDTL = useMutation(
    "getPayslipPrintConfigDTL",
    API.getPayslipPrintConfigDTL,
    {
      onSuccess: async (data: any) => {
        if (data?.length > 0) {
          setPrintingData(data);
        } else {
          const btnMsg = await MessageBox({
            message: t("NoDataFound"),
            messageTitle: t("Information"),
            buttonNames: ["Ok"],
            icon: "INFO",
          });
          if (btnMsg === "Ok") {
            setDilogueOpen(false);
          }
        }
      },
      onError: (error: any, { endSubmit }: any) => {
        endSubmit(
          false,
          error?.error_msg ?? t("UnknownErrorOccured"),
          error?.error_detail ?? ""
        );
      },
    }
  );
  const setCurrentAction = useCallback(
    async (data) => {
      if (data.name === "print") {
        const confirmedRows: any = [];

        for (const item of data?.rows || []) {
          const userResponse = await MessageBox({
            message: item?.data?.MSG,
            messageTitle: `Confirmation for ${item?.data?.PAYSLIP_NO}`,
            buttonNames: ["Yes", "Cancel"],
            icon: "CONFIRM",
          });

          if (userResponse === "Yes") {
            confirmedRows.push(item);
          }
        }
        // Now use only the confirmedRows in your mapping
        if (confirmedRows.length > 0) {
          const MapSelectedRecord = confirmedRows?.map((row) => {
            const transactionDate = row?.data?.TRAN_DT ?? "";
            return {
              TRAN_DT: transactionDate
                ? format(new Date(transactionDate), "dd/MMM/yyyy")
                : "",
              TRAN_CD: row?.data?.TRAN_CD ?? "",
              SR_CD: row?.data?.SR_CD ?? "",
            };
          });
          const CommTypeCD = data.rows.map((row) => {
            return {
              A_COMM_TYPE_CD: row?.data?.COMM_TYPE_CD,
            };
          });
          setComponentToShow("ViewDetail");
          setDilogueOpen(true);
          setSelectedRowsData(confirmedRows);
          printingDTL.mutate({
            A_ENT_COMP_CD: authState?.companyID ?? "",
            A_ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
            A_COMM_TYPE_CD: CommTypeCD?.[0].A_COMM_TYPE_CD,
            A_PRINT_DTL_CLOB: [...MapSelectedRecord],
          });
        }
      } else if (data.name === "view-all") {
        setGridData(viewAllRef.current);
      } else {
        navigate(data?.name, {
          state: data?.rows,
        });
      }
    },
    [navigate]
  );
  const onSubmitHandler: SubmitFnType = (data: any, displayData, endSubmit) => {
    let apiReq = {
      COMP_CD: authState?.companyID,
      BRANCH_CD: authState?.user?.branchCode,
      DEF_TRAN_CD: data?.TYPE,
      FROM_DT: data?.FROM ? format(new Date(data?.FROM), "dd-MMM-yyyy") : "",
      TO_DT: data?.TO ? format(new Date(data?.TO), "dd-MMM-yyyy") : "",
      USER_LEVEL: authState?.role,
      ALLOW_DUPLICATE: paraRef?.current?.[0]?.ALLOW_DUPLICATE ?? "",
      A_LANG: i18n.resolvedLanguage,
      WORKING_DATE: authState?.workingDate
        ? format(new Date(authState?.workingDate), "dd-MMM-yyyy")
        : "",
    };
    mutation.mutate({
      data: apiReq,
      endSubmit,
    });
    // viewAllRef.current = [];
    endSubmit(true);
  };
  const handleClose = () => {
    setDilogueOpen(false);
  };
  retrievePayslip.form.label = utilFunction.getDynamicLabel(
    currentPath,
    authState?.menulistdata,
    true
  );
  return (
    <>
      <FormWrapper
        key={`retrieve-Form`}
        metaData={retrievePayslip as MetaDataType}
        initialValues={[]}
        onSubmitHandler={onSubmitHandler}
        formStyle={{
          background: "white",
        }}
        formState={{ para: para }}
        onFormButtonClickHandel={() => {
          let event: any = { preventDefault: () => {} };
          formRef?.current?.handleSubmit(event, "BUTTON_CLICK");
        }}
        ref={formRef}
      >
        {({ isSubmitting, handleSubmit }) => <></>}
      </FormWrapper>
      <GridWrapper
        key={`retrieve-grid`}
        finalMetaData={RetrieveGridMetadata as GridMetaDataType}
        data={gridData ?? []}
        setData={() => null}
        loading={mutation?.isLoading || printingDTL?.isLoading}
        actions={actions}
        setAction={setCurrentAction}
        headerToolbarStyle={{
          fontSize: "1.20rem",
        }}
      />
      {componentToShow === "ViewDetail" &&
      Boolean(dilogueOpen) &&
      printingDTL?.data?.length > 0 ? (
        <PlaySlipDraftPrintingNew
          handleClose={handleClose}
          PrintingData={printingData}
          OpenDialog={printingDTL?.isLoading}
          selectedRowsData={selectedRowsData}
          formRef={formRef}
        />
      ) : null}
    </>
  );
};
export default PlaySlipRetrieve;
