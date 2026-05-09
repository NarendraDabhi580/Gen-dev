import { Dialog } from "@mui/material";
import { useSnackbar } from "notistack";
import { useContext, useRef, useState } from "react";
import { useMutation } from "react-query";
import { useLocation } from "react-router-dom";
import * as API from "../api";
import { NpaCategoryMasterFormMetadata } from "./metaData";
import { useTranslation } from "react-i18next";

import {
  LoaderPaperComponent,
  usePopupContext,
  SubmitFnType,
  extractMetaData,
  utilFunction,
  FormWrapper,
  MetaDataType,
} from "@acuteinfo/common-base";
import { AuthContext } from "pages_audit/auth";
import { FormActionButtons } from "components/common/CommonButton";

export const NpaCategoryMasterForm = ({
  isDataChangedRef,
  closeDialog,
  defaultView,
  gridData,
}) => {
  const { enqueueSnackbar } = useSnackbar();
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const isErrorFuncRef = useRef<any>(null);
  const { state: rows }: any = useLocation();
  const [formMode, setFormMode] = useState(defaultView);
  const { authState } = useContext(AuthContext);
  const { t } = useTranslation();

  const mutation = useMutation(API.updateNpaCategoryMasterData, {
    onError: async (error: any) => {
      await MessageBox({
        messageTitle: "ValidationFailed",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
      CloseMessageBox();
    },
    onSuccess: (msg, data: any) => {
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

    let newData = {
      ...data,
      SECURE_PROV_PERC: data?.SECURE_PROV_PERC?.trim()
        ? data?.SECURE_PROV_PERC
        : "0",
      UNSECURE_PROV_PERC: data?.UNSECURE_PROV_PERC?.trim()
        ? data?.UNSECURE_PROV_PERC
        : "0",
    };
    let oldData = { ...rows?.[0]?.data };
    let upd = utilFunction.transformDetailsData(newData, oldData);

    isErrorFuncRef.current = {
      data: {
        ...newData,
        ...upd,
        COMP_CD: authState?.companyID,
        BRANCH_CD:
          defaultView === "new"
            ? authState?.user?.branchCode
            : rows?.[0]?.data?.BRANCH_CD,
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
      key={"npaCategoryMasterForm" + formMode}
      metaData={
        extractMetaData(NpaCategoryMasterFormMetadata, formMode) as MetaDataType
      }
      displayMode={formMode}
      onSubmitHandler={onSubmitHandler}
      initialValues={{
        ...rows?.[0]?.data,
      }}
      formStyle={{
        background: "white",
        margin: "10px 0",
      }}
      formState={{
        gridData: gridData,
        rows: rows?.[0]?.data,
        MessageBox,
      }}
    >
      {({ isSubmitting, handleSubmit }) => (
        <FormActionButtons
          formMode={formMode}
          disable={isSubmitting}
          endIcon={true}
          handleOnSave={(event) => handleSubmit(event, "Save")}
          handleOnCancel={() => setFormMode("view")}
          handleOnEdit={() => setFormMode("edit")}
          handleOnClose={closeDialog}
        />
      )}
    </FormWrapper>
  );
};

export const NpaCategoryMasterWrapper = ({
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
      maxWidth="md"
    >
      {gridData ? (
        <NpaCategoryMasterForm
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
