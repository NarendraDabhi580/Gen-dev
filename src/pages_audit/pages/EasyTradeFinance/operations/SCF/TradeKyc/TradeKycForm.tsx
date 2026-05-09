import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { t } from "i18next";
import { AuthContext } from "pages_audit/auth";
import {
  extractMetaData,
  FormWrapper,
  GradientButton,
  MetaDataType,
  SubmitFnType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import {
  EffectiveDateAgGridMetadata,
  TradeKycFormMetadata,
} from "./metadata/TradeKycFormMetadata";
import { getdocCD } from "components/utilFunction/function";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { useMutation } from "react-query";
import * as API from "./api";
import ChannelRetrival from "./ChannelRetrivalForm";
import {
  getGridRowData,
  setAgGridRowData,
  validateGridAndGetData,
} from "components/agGridTable/utils/helper";
import { TradeKycFormData } from "./types";
import { enqueueSnackbar } from "notistack";

const allowedKeys = [
  "SR_CD",
  "EFFECTIVE_DT",
  "COMMERCIAL_RATE",
  "DISB_DAYS",
  "TENOR_DAYS",
  "INT_TYPE",
];

const TrandeKycForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const effGridRef = useRef<any>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [retrieveData, setRerieveData] = useState<boolean>(false);
  const [gridData, setGridData] = useState([{}]);
  const [formData, setFormData] = useState<TradeKycFormData>({
    CUSTOMER_ID: "",
    CUST_NM: "",
    formMode: "new",
    TRAN_CD: "",
  });

  const docCD = useMemo(
    () => getdocCD(location.pathname, authState?.menulistdata),
    [location.pathname]
  );

  const gridFormState = useMemo(
    () => ({
      authState,
      formState: {
        workingDate: authState?.workingDate ?? "",
      },
      formMode: formData?.formMode,
    }),
    [authState, formData?.formMode]
  );

  const effectiveGridProps = useMemo(
    () => ({
      id: "EffectiveDateAgGrid",
      columnDefs: EffectiveDateAgGridMetadata.columns?.(gridFormState) ?? [],
      rowData: gridData,
    }),
    [gridFormState]
  );

  const mutation = useMutation(API.AddScfKycdata, {
    onError: (error: any) => {
      CloseMessageBox();
      enqueueSnackbar(error?.error_msg ?? t("DataUpdationFailed"), {
        variant: "error",
      });
    },
    onSuccess: async (data, variables) => {
      for (let i = 0; i < data?.[0]?.MSG?.length; i++) {
        if (data?.[0]?.MSG[i]?.O_STATUS === "999") {
          await MessageBox({
            messageTitle: data?.[0]?.MSG[i]?.O_MSG_TITLE ?? "ValidationFailed",
            message: data?.[0]?.MSG[i]?.O_MESSAGE,
            icon: "ERROR",
          });
        } else if (data?.[0]?.MSG[i]?.O_STATUS === "0") {
          setGridData([{}]);
          setFormData((prev) => ({
            ...prev,
            CUST_NM: "",
            CUSTOMER_ID: "",
            formMode: "new",
          }));
          enqueueSnackbar(t(data?.[0]?.MSG[i]?.O_MESSAGE), {
            variant: "success",
          });
        }
      }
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
    endSubmit(true);
    try {
      const result = validateGridAndGetData(effGridRef);
      const isError = result?.isError ?? false;
      if (isError) {
        await MessageBox({
          message: "gridRequired",
          messageTitle: "Validation Error",
          icon: "ERROR",
        });
        return;
      }
      let currentGridData: any = getGridRowData(effGridRef);
      if (formData?.formMode === "new") {
        currentGridData = currentGridData?.map((item: any, index: number) => ({
          ...item,
          SR_CD: index + 1,
        }));
      }

      const formattedData = currentGridData?.map((item) =>
        Object.fromEntries(
          Object.entries(item)?.filter(([key]) => allowedKeys?.includes(key))
        )
      );

      let reqData = utilFunction.transformDetailDataForDML(
        formData?.formMode === "edit" ? gridData : [],
        formattedData ?? [],
        ["SR_CD"]
      );

      const reqPayload = {
        CUSTOMER_ID: data?.CUSTOMER_ID,
        BRANCH_CD: data?.BRANCH_CD,
        TRAN_CD: formData?.TRAN_CD,
        CONFIRMED: "Y",
        details: reqData,
      };

      const action = await MessageBox({
        message: "SaveData",
        messageTitle: "Confirmation",
        buttonNames: ["Yes", "No"],
        icon: "CONFIRM",
        loadingBtnName: ["Yes"],
      });

      if (action !== "Yes") return;

      mutation.mutate(reqPayload);
    } catch (error) {
      console.log("error", error);
    } finally {
      endSubmit(false);
    }
  };

  const handleCloseRetrieval = useCallback(
    (data: any) => {
      if (Array.isArray(data) && data?.length === 0) {
        setRerieveData(false);
        setGridData([{}]);
        setFormData((prev) => ({
          ...prev,
          CUSTOMER_ID: "",
          CUSTOMER_NAME: "",
        }));
        return;
      }
      const responseData = JSON.parse(data?.KYC_DTL);
      setRerieveData(false);
      setFormData((prev) => ({
        ...prev,
        CUSTOMER_ID: responseData?.CUSTOMER_ID,
        CUST_NM: responseData?.CUST_NM ?? "",
        TRAN_CD: responseData?.TRAN_CD ?? "",
        formMode: "view",
      }));

      const rowData = responseData?.details?.map((item: any) => ({
        SR_CD: item?.SR_CD,
        EFFECTIVE_DT: item?.EFF_DT,
        COMMERCIAL_RATE: item?.subDetails?.[0]?.COMMERCIAL_RATE ?? "",
        DISB_DAYS: item?.subDetails?.[0]?.DISB_DAYS ?? "",
        TENOR_DAYS: item?.subDetails?.[0]?.TENOR_DAYS ?? "",
        INT_TYPE: item?.subDetails?.[0]?.INT_TYPE ?? "",
      }));
      setGridData(rowData);
    },
    [retrieveData, gridData]
  );

  const handleAddNewRow = useCallback(() => {
    const effApi = effGridRef.current?.api || effGridRef.current;
    const result = validateGridAndGetData(effGridRef);
    const isError = result?.isError ?? false;
    if (isError) return;
    if (!effApi) return;

    effApi.applyTransaction({
      add: [
        {
          EFFECTIVE_DT: "",
          COMMERCIAL_RATE: "",
          DISB_DAYS: "",
          TENOR_DAYS: "",
          INT_TYPE: "",
          __isNew: true,
        },
      ],
    });
  }, []);

  useEffect(() => {
    if (gridData?.length > 0 && effGridRef.current) {
      setAgGridRowData(effGridRef, gridData);
    }
  }, [gridData]);

  return (
    <>
      <FormWrapper
        key={`Trade_KYC_Entry_${formData?.CUSTOMER_ID} ${formData?.formMode}`}
        metaData={
          extractMetaData(
            TradeKycFormMetadata,
            formData?.formMode
          ) as MetaDataType
        }
        initialValues={{
          ...formData,
        }}
        ref={formRef}
        displayMode={formData?.formMode}
        onSubmitHandler={onSubmitHandler}
        formStyle={{
          background: "white",
        }}
        formState={{
          MessageBox: MessageBox,
          docCD: docCD,
          formMode: formData?.formMode,
          acctDtlReqPara: {
            ACCT_CD: {
              ACCT_TYPE: "ACCT_TYPE",
              BRANCH_CD: "BRANCH_CD",
              SCREEN_REF: docCD ?? "",
            },
          },
        }}
      >
        {({ isSubmitting, handleSubmit }) => (
          <>
            <GradientButton
              onClick={(event) => handleSubmit(event, "Save")}
              disabled={isSubmitting}
              color="primary"
            >
              {t("Save")}
            </GradientButton>
            <GradientButton
              onClick={() => {
                setRerieveData(true);
              }}
            >
              {t("Retrieve")}
            </GradientButton>
            {formData?.formMode === "view" && (
              <GradientButton
                onClick={() => {
                  setFormData((prev) => ({ ...prev, formMode: "edit" }));
                }}
              >
                {t("new")}
              </GradientButton>
            )}
            <GradientButton onClick={() => navigate("/dashboard")}>
              {t("Close")}
            </GradientButton>
          </>
        )}
      </FormWrapper>

      <AgGridTableWrapper
        agGridProps={effectiveGridProps}
        gridConfig={EffectiveDateAgGridMetadata.GridMetaDataType}
        getGridApi={effGridRef}
        autoSelectFirst={true}
        defaultView={formData?.formMode}
        height={"calc(100vh - 60vh)"}
        isNewButtonVisible
        handleAddNewRow={handleAddNewRow}
        buttons={
          formData?.formMode === "view"
            ? [
                {
                  label: "Edit",
                  onClick: () => {
                    setFormData((prev) => ({
                      ...prev,
                      formMode: "edit",
                    }));
                  },
                },
              ]
            : []
        }
      />
      {retrieveData && (
        <ChannelRetrival
          closeDialog={handleCloseRetrieval}
          setRerieveData={setRerieveData}
        />
      )}
    </>
  );
};

export default TrandeKycForm;
