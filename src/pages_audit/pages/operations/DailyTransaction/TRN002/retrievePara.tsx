import {
  Alert,
  FormWrapper,
  GradientButton,
  LoaderPaperComponent,
  MetaDataType,
  SubmitFnType,
  usePopupContext,
} from "@acuteinfo/common-base";
import { retrieveParaFormMetadata } from "./retrieveParaMetaData";
import { t } from "i18next";
import { getTRN003List, getTRN003ParaList } from "./api";
import { useMutation, useQuery } from "react-query";
import { useContext, useRef } from "react";
import { AuthContext } from "pages_audit/auth";
import { CircularProgress } from "@mui/material";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";

const RetrieveParaForm = ({ gridData, onClose, tabData, cardData }) => {
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  let currentPath = useLocation()?.pathname;
  const docCD = getdocCD(currentPath, authState?.menulistdata);
  const formRef = useRef<any>();
  const { data, isLoading, isFetching, isError, error } = useQuery<any, any>(
    [
      "getTRN003ParaList",
      authState?.companyID,
      authState?.user?.branchCode,
      docCD,
      authState?.user?.id,
    ],
    () =>
      getTRN003ParaList({
        ENT_COMP_CD: authState?.companyID ?? "",
        ENT_BRANCH_CD: authState?.user?.branchCode ?? "",
        SCREEN_REF: docCD ?? "",
        USERROLE: authState?.user?.id ?? "",
      })
  );

  const fetchTRN003List = useMutation(getTRN003List, {
    onSuccess: async (data: any, varieble: any) => {
      console.log({ data, varieble }, formRef);
      if (data?.length === 0) {
        await MessageBox({
          messageTitle: "invalidVoucherNo",
          message:
            varieble?.FLAG === "V" ? "voucherNonotFound" : "ChequeNonotFound",
          icon: "INFO",
        });
        formRef?.current?.handleFormReset({ preventDefault: () => {} });
        gridData([]);
        tabData([]);
        cardData([]);
      } else if (data?.length > 0) {
        if (data?.[0]?.CONFIRMED === "Y" || data?.[0]?.CONFIRMED === "N") {
          await MessageBox({
            messageTitle: "Confirmed",
            message:
              data?.[0]?.CONFIRMED === "Y"
                ? "VoucherAlreadyConfirmed"
                : data?.[0]?.CONFIRMED === "N"
                ? "VoucherAlreadyDeleted"
                : "",
            icon: "INFO",
          });
          gridData(data);
          formRef?.current?.handleFormReset({ preventDefault: () => {} });
        } else {
          gridData(data);
          onClose();
        }
      }
    },
    onError: (error: any) => {
      CloseMessageBox();
    },
  });

  const onSubmitHandler: SubmitFnType = (
    data: any,
    displayData: any,
    endSubmit,
    setFieldError
  ) => {
    fetchTRN003List.mutate({
      COMP_CD: authState?.companyID ?? "",
      BRANCH_CD: authState?.user?.branchCode ?? "",
      FLAG: data?.FLAG ?? "",
      TRAN_CD: data?.TRAN_CD ?? "",
    });
    // @ts-ignore
    endSubmit(true);
  };
  const showError = isError || fetchTRN003List?.isError;
  const errorMsg =
    error?.error_msg ||
    fetchTRN003List?.error?.error_msg ||
    t("Somethingwenttowrong");
  const errorDetail =
    error?.error_detail || fetchTRN003List?.error?.error_detail || "";
  return (
    <>
      {showError && (
        <Alert
          severity="error"
          errorMsg={errorMsg}
          errorDetail={errorDetail}
          color="error"
        />
      )}
      {isFetching || isLoading ? (
        <LoaderPaperComponent />
      ) : (
        <FormWrapper
          key={"retrieveF10ParaForm"}
          metaData={retrieveParaFormMetadata as MetaDataType}
          displayMode={""}
          onSubmitHandler={onSubmitHandler}
          initialValues={{ FLAG: data?.[0]?.PARA_724 }}
          formStyle={{
            background: "white",
            margin: "10px 0",
          }}
          ref={formRef}
        >
          {({ isSubmitting, handleSubmit }) => (
            <>
              <GradientButton
                onClick={(event) => {
                  handleSubmit(event, "save");
                }}
                disabled={fetchTRN003List?.isLoading}
                endIcon={
                  fetchTRN003List?.isLoading ? (
                    <CircularProgress size={20} />
                  ) : null
                }
                color={"primary"}
                shortcut="alt"
                eventKey="o"
              >
                {t("Ok")}
              </GradientButton>

              <GradientButton
                onClick={() => onClose()}
                color={"primary"}
                shortcut="alt"
                eventKey="c"
              >
                {t("Cancel")}
              </GradientButton>
            </>
          )}
        </FormWrapper>
      )}
    </>
  );
};

export default RetrieveParaForm;
