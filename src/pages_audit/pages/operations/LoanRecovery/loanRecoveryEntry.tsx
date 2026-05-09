import { CircularProgress, Dialog } from "@mui/material";
import { useContext, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "pages_audit/auth";
import { useMutation, useQuery } from "react-query";
import { enqueueSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import * as API from "./api";
import { format } from "date-fns";
import { LoanRecoveryDialog } from "./loanpayremarks";
import {
  ImageViewer,
  RemarksAPIWrapper,
  GradientButton,
  usePopupContext,
  utilFunction,
  SubmitFnType,
  MetaDataType,
  FormWrapper,
  LoaderPaperComponent,
  PDFViewer,
  Alert,
  ClearCacheProvider,
  extractMetaData,
} from "@acuteinfo/common-base";
import { getdocCD } from "components/utilFunction/function";
import { LoanRecoveryFormMetadata } from "./loanRecoverymetadata";
import { EN } from "ace-builds-internal/lib/bidiutil";
import { da } from "date-fns/locale";
import is from "date-fns/esm/locale/is/index.js";
import { RepaySchedule } from "./getRepaySchedule";

const LoanRecovery = (closeDialog) => {
  const isErrorFuncRef = useRef<any>(null);
  const myFormRef = useRef<any>(null);
  const { state: rows }: any = useLocation();
  const { authState } = useContext(AuthContext);
  const { t } = useTranslation();
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [formMode, setFormMode] = useState("new");
  const [disableButton, setDisableButton] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [openForm, setOpenForm] = useState(false);
  const tempRef = useRef<unknown>(null);
  const navigate = useNavigate();

  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const formData =
    rows?.retrieveData && Object.keys(rows?.retrieveData).length > 0
      ? rows?.retrieveData
      : rows?.[0]?.data || {};

  const mutation = useMutation(API.loanRecoveryEntryDML, {
    onError: (error: any) => {
      let errorMsg = t("Unknownerroroccured");
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
      setFormMode("new");
      CloseMessageBox();
    },
    onSuccess: async (data, variables) => {
      enqueueSnackbar(data, {
        variant: "success",
      });
      const okButton = await MessageBox({
        messageTitle: "Alert/Information",
        message: "LoanRecoveryDoneSuccessfully",
        buttonNames: ["Ok"],
        icon: "INFO",
      });
      CloseMessageBox();
      const anotherEntryButton = await MessageBox({
        messageTitle: "Confirmation",
        message: "DoYouWantToDoAnotherEntry",
        buttonNames: ["Yes", "No"],
        icon: "CONFIRM",
      });

      if (anotherEntryButton === "Yes") {
        myFormRef?.current?.handleFormReset(
          {
            preventDefault: () => {},
            stopPropagation: () => {},
          },
          "Reset"
        );
        isErrorFuncRef?.current?.endSubmit(false);
      } else {
        navigate("/dashboard");
      }
    },
  });

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag
  ) => {
    //@ts-ignore
    endSubmit(true);
    //setLoadingAction(actionFlag);
    if (Boolean(data["CHEQUE_DT"])) {
      data["CHEQUE_DT"] = format(new Date(data["CHEQUE_DT"]), "dd/MMM/yyyy");
    }
    if (Boolean(data["TRAN_DT"])) {
      data["TRAN_DT"] = format(new Date(data["TRAN_DT"]), "dd/MMM/yyyy");
    }
    if (Boolean(data["CHEQUE_AMT"])) {
      data["CHEQUE_AMT"] = data["CHEQUE_AMT"].endsWith(".00")
        ? parseInt(data["CHEQUE_AMT"]).toString()
        : data["CHEQUE_AMT"].toString();
    }
    let newData = {
      ...data,
    };
    let oldData = {
      ...formData,
    };
    let upd = utilFunction.transformDetailsData(newData, oldData);

    if (upd._UPDATEDCOLUMNS.length > 0) {
      upd._UPDATEDCOLUMNS = upd._UPDATEDCOLUMNS.filter(
        (field) => field !== "VIEW"
      );
    }

    if (newData?.VIEW) {
      delete newData["CMP_AMT"];
      delete newData["ACCT_NM"];
      delete newData["DISBURSEMENT_DT"];
    }

    isErrorFuncRef.current = {
      data: {
        ...newData,
        ...upd,
        COMP_CD: authState?.companyID ?? "",
        TRAN_DT:
          formMode === "new"
            ? authState?.workingDate ?? ""
            : newData?.TRAN_DT ?? "",
        CONFIRMED: formMode === "new" ? "N" : data.CONFIRMED ?? "",
        ENTERED_BY: formData?.ENTERED_BY ?? authState?.user?.id ?? "",
        ENTERED_DATE:
          formData?.ENTERED_DATE ?? format(new Date(), "dd/MMM/yyyy"),
        LAST_MODIFIED_BY: authState?.user?.id ?? "",
        LAST_MODIFIED_DATE: format(new Date(), "dd/MMM/yyyy"),
      },
      displayData,
      endSubmit,
      setFieldError,
    };
    if (actionFlag === "Save") {
      const btnName = await MessageBox({
        message: "SaveData",
        messageTitle: "Confirmation",
        buttonNames: ["Yes", "No"],
        loadingBtnName: ["Yes"],
        icon: "CONFIRM",
      });
      if (btnName === "Yes") {
        CloseMessageBox();
        setOpenDialog(true);
      } else if (btnName === "No") {
        endSubmit(true);
      }
    }
  };
  const handleButtonDisable = (disable) => {
    setDisableButton(disable);
  };

  return (
    <>
      <FormWrapper
        key={"loanRecoveryEntryForm"}
        metaData={
          extractMetaData(LoanRecoveryFormMetadata, formMode) as MetaDataType
        }
        displayMode={formMode}
        onSubmitHandler={onSubmitHandler}
        initialValues={{
          ...formData,
          // PAYMENT_DT: authState?.workingDate,
          VALUE_DT: authState?.workingDate,
        }}
        formStyle={{
          background: "white",
          padding: "16px",
        }}
        formState={{
          formMode: "new",
          MessageBox: MessageBox,
          docCD: docCD,
          handleButtonDisable: handleButtonDisable,
          acctDtlReqPara: {
            ACCT_CD: {
              ACCT_TYPE: "ACCT_TYPE",
              BRANCH_CD: "BRANCH_CD",
              SCREEN_REF: docCD ?? "",
            },
          },
        }}
        onFormButtonClickHandel={(id, dependentFields) => {
          if (id === "scheduleDTL") {
            tempRef.current = {
              COMP_CD: authState?.companyID,
              BRANCH_CD: dependentFields?.BRANCH_CD?.value,
              ACCT_TYPE: dependentFields?.ACCT_TYPE?.value,
              ACCT_CD: dependentFields?.ACCT_CD?.value,
            };

            setOpenForm(true);
          }
        }}
        ref={myFormRef}
      >
        {({ isSubmitting, handleSubmit }) => (
          <>
            {
              <>
                <GradientButton
                  onClick={(event) => {
                    handleSubmit(event, "Save");
                  }}
                  color={"primary"}
                  disabled={disableButton}
                >
                  {t("Save")}
                </GradientButton>

                {/* <GradientButton
                  onClick={closeDialog}
                  color={"primary"}
                >
                  {t("Close")}
                </GradientButton> */}
              </>
            }
          </>
        )}
      </FormWrapper>
      <LoanRecoveryDialog
        isOpen={openDialog}
        onClose={(data: any) => {
          if (data) {
            mutation.mutate({
              ...{ ...isErrorFuncRef.current?.data, ...(data ?? {}) },
              _isNewRow: formMode === "new" ? true : false,
            });
          } else {
            isErrorFuncRef.current?.endSubmit(true);
          }
          setOpenDialog(false);
        }}
      />
      {openForm && (
        <RepaySchedule
          open={openForm}
          onClose={() => setOpenForm(false)}
          reqPara={tempRef.current}
        />
      )}
    </>
  );
};

export default LoanRecovery;

export const LoanRecoveryEntry = (closeDialog) => {
  return (
    <ClearCacheProvider>
      <LoanRecovery closeDialog={closeDialog} />
    </ClearCacheProvider>
  );
};
