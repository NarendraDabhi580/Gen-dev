import {
  Alert,
  ClearCacheProvider,
  extractMetaData,
  FormWrapper,
  GradientButton,
  InitialValuesType,
  MetaDataType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import { TDSAddNewFormMetadata } from "./TDSAddNewFormMetadata";
import { t } from "i18next";
import { useContext } from "react";
import { AuthContext } from "pages_audit/auth";
import { format } from "date-fns";
import { useMutation } from "react-query";
import { SaveTDSExemption } from "../api";
import { enqueueSnackbar } from "notistack";
import { ClonedCkycContext } from "../formModal/formDetails/formComponents/legalComps/ClonedCkycContext";
import { CkycContext } from "../CkycContext";

const TdsExemptionForm = ({
  defaultView,
  closeForm,
  referenceData,
  rowData,
  setFormmode,
  isModal,
  from,
  allowForEdit,
}) => {
  const { state, handleReqCDctx } = useContext(
    isModal ? ClonedCkycContext : CkycContext
  );
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const updateMutation: any = useMutation(SaveTDSExemption, {
    onSuccess: (data) => {
      enqueueSnackbar(`${t("DataSaveSuccessfully")} Req-Cd :- ${data[0]}`, {
        variant: "success",
      });
      closeForm(data[0]);
      handleReqCDctx(data[0]);
      CloseMessageBox();
    },
    onError: (error: any) => {
      CloseMessageBox();
    },
  });

  const onFormSubmit = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag,
    hasError
  ) => {
    const oldData = rowData ? [rowData] : [];

    const newData = [
      {
        ...data,
        ACTIVE:
          data?.ACTIVE === true
            ? "Y"
            : data?.ACTIVE === false
            ? "N"
            : data?.ACTIVE,
        COMP_CD: authState?.companyID ?? "",
        // BRANCH_CD: authState?.user?.branchCode ?? "",
        ENTERED_COMP_CD: authState?.companyID ?? "",
        // ENTERED_BRANCH_CD: authState?.user?.branchCode ?? "",
        CUSTOMER_ID: referenceData?.CUSTOMER_ID ?? "",
        FORM_EXPIRY_DATE: data?.FORM_EXPIRY_DATE
          ? format(new Date(data?.FORM_EXPIRY_DATE), "dd/MMM/yyyy")
          : "",
        RECEIVED_DT: data?.RECEIVED_DT
          ? format(new Date(data?.RECEIVED_DT), "dd/MMM/yyyy")
          : "",
        EFFECTIVE_DT: data?.EFFECTIVE_DT
          ? format(new Date(data?.EFFECTIVE_DT), "dd/MMM/yyyy")
          : "",
      },
    ];
    const transformedData = utilFunction.transformDetailDataForDML(
      oldData ?? [],
      newData ?? [],
      ["TRAN_CD"]
    );
    const payload = {
      IsNewRow: defaultView === "new",
      REQ_CD: state?.req_cd_ctx ?? "",
      REQ_FLAG: referenceData?.CUSTOMER_ID ? "E" : "F",
      ENTRY_TYPE: "",
      COMP_CD: authState?.companyID ?? "",
      SAVE_FLAG: "F",
      CUSTOMER_ID: referenceData?.CUSTOMER_ID ?? "",
      IS_FROM_TDS_EXEMPTION: state?.req_cd_ctx ? "N" : "Y",
      TDS_EXEMPTION: {
        DETAILS_DATA: transformedData,
        IsNewRow: defaultView === "new",
        REQ_CD: state?.req_cd_ctx ?? "",
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: authState?.user?.branchCode ?? "",
      },
    };
    const btnName = await MessageBox({
      message: "AreYouSureToProceed",
      messageTitle: "Confirmation",
      buttonNames: ["Yes", "No"],
      loadingBtnName: ["Yes"],
      icon: "CONFIRM",
    });
    if (btnName === "Yes") {
      updateMutation.mutate({
        ...payload,
      });
    }
    endSubmit(true);
  };

  const renderButtons = (isSubmitting: boolean, handleSubmit: any) => {
    switch (defaultView) {
      case "edit":
        return (
          <>
            <GradientButton
              onClick={(e) => handleSubmit(e, "Save")}
              color="primary"
              shortcut="alt"
              eventKey="s"
            >
              {t("Save")}
            </GradientButton>
            <GradientButton
              onClick={() => setFormmode("view")}
              color="primary"
              shortcut="alt"
              eventKey="c"
            >
              {t("Cancel")}
            </GradientButton>
          </>
        );
      case "new":
        return (
          <>
            <GradientButton
              onClick={(e) => handleSubmit(e, "Save")}
              color="primary"
              shortcut="alt"
              eventKey="s"
            >
              {t("Save")}
            </GradientButton>
            <GradientButton
              onClick={() => closeForm()}
              color="primary"
              shortcut="alt"
              eventKey="c"
            >
              {t("Close")}
            </GradientButton>
          </>
        );
      default:
        return (
          <>
            {rowData?.CONFIRMED === "Y" &&
              rowData?.ACTIVE === "Y" &&
              defaultView === "view" &&
              from !== "confirmation-entry" &&
              allowForEdit && (
                <GradientButton
                  onClick={() => setFormmode("edit")}
                  color="primary"
                  shortcut="alt"
                  eventKey="m"
                >
                  {t("edit")}
                </GradientButton>
              )}
            <GradientButton
              onClick={() => closeForm()}
              color="primary"
              shortcut="alt"
              eventKey="c"
            >
              {t("Close")}
            </GradientButton>
          </>
        );
    }
  };

  return (
    <Dialog
      open
      maxWidth="xl"
      PaperProps={{
        style: {
          width: "100%",
          overflow: "auto",
        },
      }}
      onKeyUp={(event) => {
        if (event.key === "Escape") {
          closeForm();
        }
      }}
    >
      {updateMutation?.isError && (
        <Alert
          severity="error"
          errorMsg={
            updateMutation?.error?.error_msg ?? t("Somethingwenttowrong")
          }
          errorDetail={updateMutation?.error?.error_detail}
          color="error"
        />
      )}
      <FormWrapper
        key={"TDSAddNewForm" + defaultView}
        metaData={
          extractMetaData(TDSAddNewFormMetadata, defaultView) as MetaDataType
        }
        onSubmitHandler={onFormSubmit}
        initialValues={
          defaultView === "new"
            ? {}
            : ({
                ...rowData,
                ACTIVE:
                  rowData?.ACTIVE === "Y"
                    ? true
                    : rowData?.ACTIVE === "N"
                    ? false
                    : rowData?.ACTIVE,
              } as InitialValuesType)
        }
        displayMode={defaultView}
        formStyle={{
          height: "auto",
          overflow: "scroll",
        }}
        formState={{
          WORKING_DATE: authState?.workingDate,
          MessageBox,
          rowData,
          ACTIVE: rowData?.ACTIVE,
          defaultView,
          state,
        }}
      >
        {({ isSubmitting, handleSubmit }) =>
          renderButtons(isSubmitting, handleSubmit)
        }
      </FormWrapper>
    </Dialog>
  );
};

export const TdsExemptionFormMain = ({
  closeForm,
  defaultView,
  referenceData,
  rowData,
  setFormmode,
  isModal,
  from,
  allowForEdit,
}) => (
  <ClearCacheProvider>
    <TdsExemptionForm
      closeForm={closeForm}
      defaultView={defaultView}
      referenceData={referenceData}
      rowData={rowData}
      setFormmode={setFormmode}
      isModal={isModal}
      from={from}
      allowForEdit={allowForEdit}
    />
  </ClearCacheProvider>
);
