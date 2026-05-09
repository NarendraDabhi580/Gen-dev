import { Dialog } from "@mui/material";
import { useSnackbar } from "notistack";
import { AuthContext } from "pages_audit/auth";
import { useContext, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation } from "react-query";
import { useLocation } from "react-router-dom";
import * as API from "../api";
import { CourtMasterFormMetadata } from "./metaData";

import {
  LoaderPaperComponent,
  usePopupContext,
  SubmitFnType,
  extractMetaData,
  utilFunction,
  FormWrapper,
  MetaDataType,
} from "@acuteinfo/common-base";
import { FormActionButtons } from "components/common/CommonButton";

const CourtMasterForm = ({
  isDataChangedRef,
  closeDialog,
  defaultView,
  gridData,
}) => {
  const { authState } = useContext(AuthContext);
  const { enqueueSnackbar } = useSnackbar();
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const isErrorFuncRef = useRef<any>(null);
  const { state: rows }: any = useLocation();
  const [formMode, setFormMode] = useState(defaultView);
  const { t } = useTranslation();

  const mutation = useMutation(API.updateCourtMasterData, {
    onError: async (error: any) => {
      await MessageBox({
        messageTitle: "ValidationFailed",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
    onSuccess: (msg, data) => {
      enqueueSnackbar(
        data?._isNewRow ? t("RecordInsertedMsg") : t("RecordUpdatedMsg"),
        {
          variant: "success",
        }
      );
      isDataChangedRef.current = true;
      CloseMessageBox();
      closeDialog();
    },
  });

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData: any,
    endSubmit,
    setFieldError
  ) => {
    // @ts-ignore
    endSubmit(true);

    let newData = { ...data };
    let oldData = {
      ...rows?.[0]?.data,
    };
    let upd = utilFunction.transformDetailsData(newData, oldData);
    isErrorFuncRef.current = {
      data: {
        ...newData,
        ...upd,
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user.branchCode,
        _isNewRow: defaultView === "new",
      },
      displayData,
      endSubmit,
      setFieldError,
    };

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
          ...isErrorFuncRef.current?.data,
        });
      }
    }
  };

  return (
    <FormWrapper
      key={"courtMasterForm" + formMode}
      metaData={
        extractMetaData(CourtMasterFormMetadata, formMode) as MetaDataType
      }
      displayMode={formMode}
      onSubmitHandler={onSubmitHandler}
      initialValues={{
        ...(rows?.[0]?.data ?? {}),
      }}
      formStyle={{
        background: "white",
        margin: "10px 0",
      }}
      formState={{
        MessageBox: MessageBox,
        PinCode: rows?.[0]?.data?.PIN_CODE,
        gridData: gridData,
        rows: rows?.[0]?.data,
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
            endIcon={true}
            handleOnEdit={() => setFormMode("edit")}
            handleOnCancel={() => setFormMode("view")}
          />
        </>
      )}
    </FormWrapper>
  );
};

export const CourtMasterWrapper = ({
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
          width: "100%",
          overflow: "auto",
        },
      }}
      maxWidth="lg"
    >
      {gridData ? (
        <CourtMasterForm
          isDataChangedRef={isDataChangedRef}
          closeDialog={closeDialog}
          defaultView={defaultView}
          gridData={gridData}
        />
      ) : (
        <LoaderPaperComponent />
      )}
    </Dialog>
  );
};
