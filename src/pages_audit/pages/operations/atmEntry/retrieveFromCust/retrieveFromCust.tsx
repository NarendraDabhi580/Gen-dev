import {
  FC,
  useRef,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useMutation } from "react-query";
import { Box, Dialog } from "@mui/material";
import { AuthContext } from "pages_audit/auth";
import {
  Alert,
  GradientButton,
  ActionTypes,
  SubmitFnType,
  FormWrapper,
  MetaDataType,
  ClearCacheProvider,
  usePopupContext,
} from "@acuteinfo/common-base";
import { useTranslation } from "react-i18next";
import { atmCustGridMetadata } from "./retrieveGridMetadata";
import { retrieveFormMetaData } from "./retrieveFormMetadata";
import { getRetrieveFromCust } from "../api";
import AgGridTableWrapper from "components/AgGridTableWrapper";

export const RetrieveFromCustCustom = ({
  parameter,
  navigate,
  setIsData,
  docCD,
  retrieveFromCustRef,
}) => {
  const { authState } = useContext(AuthContext);
  const formRef = useRef<any>(null);
  const gridApiRef = useRef<any>(null);
  const { t } = useTranslation();
  const { MessageBox } = usePopupContext();
  const retrieveFromref = useRef<any>({});
  const mutation: any = useMutation("getRetrieveFromCust", getRetrieveFromCust);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        formRef?.current?.handleSubmit({ preventDefault: () => {} }, "Save");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const agGridProps = {
    id: "atmEntryGrid",
    columnDefs: atmCustGridMetadata.columns({
      parameter,
      retrieveFromref,
    }),
    rowData: mutation.data,
  };

  return (
    <Dialog
      open={true}
      PaperProps={{
        style: {
          overflow: "hidden",
          maxWidth: "80vw",
        },
      }}
      fullWidth
    >
      <FormWrapper
        key={`AtmCustretrieveForm`}
        metaData={retrieveFormMetaData as MetaDataType}
        initialValues={{}}
        onSubmitHandler={(data: any, displayData, endSubmit) => {
          endSubmit(true);
          mutation.mutate({
            CUSTOMER_ID: data?.CUSTOMER_ID,
            PARA_311: parameter?.PARA_311,
            PARA_946: parameter?.PARA_946,
          });
        }}
        formState={{ parameter, docCD, MessageBox, gridApiRef }}
        formStyle={{}}
        setDataOnFieldChange={(action, payload) => {
          if (action === "VALIDATE") {
            retrieveFromref.current.validate = payload;
          }
        }}
        onFormButtonClickHandel={(id) => {
          if (id === "POPULATE") {
            let event: any = { preventDefault: () => {} };
            formRef?.current?.handleSubmit(event, "RETRIEVE");
          }
        }}
        ref={formRef}
      >
        {({ isSubmitting, handleSubmit }) => (
          <>
            <GradientButton
              onClick={() => {
                retrieveFromCustRef.current = {
                  ...retrieveFromref.current?.validate,
                  ...retrieveFromref.current?.result,
                };
                navigate(-1);
                setIsData((old) => ({ ...old, formRefresh: Date.now() }));
              }}
            >
              {t("Ok")}
            </GradientButton>
            <GradientButton
              onClick={() => {
                navigate(-1);
              }}
            >
              {t("Close")}
            </GradientButton>
          </>
        )}
      </FormWrapper>
      <Box p={"10px"}>
        {mutation.isError && (
          <Alert
            severity="error"
            errorMsg={mutation.error?.error_msg ?? "Something went to wrong.."}
            errorDetail={mutation.error?.error_detail}
            color="error"
          />
        )}

        <AgGridTableWrapper
          agGridProps={agGridProps}
          gridConfig={atmCustGridMetadata.GridMetaDataType}
          getGridApi={gridApiRef}
          gridContext={{
            gridApiRef,
            authState,
            docCD,
            acctDtlReqPara: {
              FROM_ACCT_CD: {
                ACCT_TYPE: "FROM_ACCT_TYPE",
                BRANCH_CD: authState?.user?.branchCode ?? "",
                SCREEN_REF: docCD ?? "",
              },
            },
          }}
          defaultView={"view"}
          loading={mutation.isLoading || mutation.isFetching}
          isNewButtonVisible={false}
          hideHeader
          handleCustomCellKeyDown={() => true}
        />
      </Box>
    </Dialog>
  );
};

export const RetrieveFromCust = ({
  parameter,
  navigate,
  setIsData,
  docCD,
  retrieveFromCustRef,
}) => {
  return (
    <ClearCacheProvider>
      <RetrieveFromCustCustom
        parameter={parameter}
        navigate={navigate}
        setIsData={setIsData}
        docCD={docCD}
        retrieveFromCustRef={retrieveFromCustRef}
      />
    </ClearCacheProvider>
  );
};
