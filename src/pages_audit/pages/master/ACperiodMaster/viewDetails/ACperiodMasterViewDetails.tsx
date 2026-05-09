import { useContext, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { metaData } from "./metaData";
import { Dialog } from "@mui/material";
import { useMutation } from "react-query";
import { AuthContext } from "pages_audit/auth";
import * as API from "../api";
import { enqueueSnackbar } from "notistack";
import { t } from "i18next";
import {
  LoaderPaperComponent,
  usePopupContext,
  GradientButton,
  SubmitFnType,
  extractMetaData,
  utilFunction,
  FormWrapper,
  MetaDataType,
} from "@acuteinfo/common-base";
import { FormActionButtons } from "components/common/CommonButton";

const AcPeriodMasterForm = ({
  isDataChangedRef,
  closeDialog,
  defaultView,
  gridData,
}) => {
  const [formMode, setFormMode] = useState(defaultView);
  const isErrorFuncRef = useRef<any>(null);
  const { state: rows }: any = useLocation();
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const mutation = useMutation(
    API.updateInstallmentPeriodData,

    {
      onError: (error: any) => {
        let errorMsg = t("Unknownerroroccured");
        if (typeof error === "object") {
          errorMsg = error?.error_msg ?? errorMsg;
        }
        enqueueSnackbar(errorMsg, {
          variant: "error",
        });
        CloseMessageBox();
      },
      onSuccess: (data) => {
        enqueueSnackbar(t("RecordInsertedMsg"), {
          variant: "success",
        });
        isDataChangedRef.current = true;
        closeDialog();
        CloseMessageBox();
      },
    }
  );

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData: any,
    endSubmit,
    setFieldError
  ) => {
    endSubmit(true);

    let newData = {
      ...data,
    };
    let oldData = {
      ...rows?.[0]?.data,
    };
    let upd = utilFunction.transformDetailsData(newData, oldData);

    isErrorFuncRef.current = {
      data: {
        ...newData,
        ...upd,
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user?.branchCode,
        _isNewRow: defaultView === "add",
      },
      displayData,
      endSubmit,
      setFieldError,
    };

    const duplicateIndex = gridData.findIndex(
      (obj) =>
        obj &&
        obj.INST_NO + obj.INSTALLMENT_TYPE ===
          data.INST_NO + data.INSTALLMENT_TYPE
    );

    if (duplicateIndex !== -1) {
      await MessageBox({
        message: `${t(`acPeriodMstValidationMsg`, {
          rowNumber: duplicateIndex + 1,
        })}`,
        messageTitle: "ValidationFailed",
        buttonNames: ["OK"],
        icon: "ERROR",
      });
      return;
    }

    if (isErrorFuncRef.current?.data?._UPDATEDCOLUMNS.length === 0) {
      setFormMode("view");
    } else {
      const btnName = await MessageBox({
        message: "SaveData",
        messageTitle: "Confirmation",
        buttonNames: ["Yes", "No"],
        loadingBtnName: ["Yes"],
        icon: "CONFIRM",
      });
      if (btnName === "Yes") {
        mutation.mutate({
          data: { ...isErrorFuncRef.current?.data },
        });
      }
    }
  };

  if (!gridData) return <LoaderPaperComponent />;

  return (
    <FormWrapper
      key={"acperiodMasterForm" + formMode}
      metaData={extractMetaData(metaData, formMode) as MetaDataType}
      initialValues={{
        ...rows?.[0]?.data,
      }}
      displayMode={formMode}
      onSubmitHandler={onSubmitHandler}
      formState={{
        gridData: gridData,
        rows: rows?.[0]?.data,
      }}
      formStyle={{
        background: "white",
      }}
      formHeaderStyle={{
        cursor: "move",
      }}
    >
      {({ isSubmitting, handleSubmit }) => (
        <>
          <FormActionButtons
            formMode={formMode}
            handleOnSave={(event) => {
              handleSubmit(event, "Save");
            }}
            handleOnClose={closeDialog}
            isSubmitting={isSubmitting}
            disable={isSubmitting}
            handleOnEdit={() => setFormMode("edit")}
            handleOnCancel={() => setFormMode("view")}
          />
        </>
      )}
    </FormWrapper>
  );
};

export const AcPeriodMasterFormWrapper = ({
  isDataChangedRef,
  closeDialog,
  defaultView,
  gridData,
}) => {
  return (
    <Dialog
      open={true}
      PaperProps={{
        style: {
          width: "60%",
          overflow: "auto",
        },
      }}
      maxWidth="lg"
    >
      <AcPeriodMasterForm
        closeDialog={closeDialog}
        defaultView={defaultView}
        gridData={gridData}
        isDataChangedRef={isDataChangedRef}
      />
    </Dialog>
  );
};
