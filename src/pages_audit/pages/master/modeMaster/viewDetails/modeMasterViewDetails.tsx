import {
  FormWrapper,
  MetaDataType,
  extractMetaData,
  utilFunction,
  InitialValuesType,
  SubmitFnType,
  usePopupContext,
  LoaderPaperComponent,
} from "@acuteinfo/common-base";
import React, { useContext, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { metaData } from "./metaData";
import { Dialog } from "@mui/material";
import { useMutation } from "react-query";
import { AuthContext } from "pages_audit/auth";
import * as API from "../api";
import { enqueueSnackbar } from "notistack";
import { t } from "i18next";
import { FormActionButtons } from "components/common/CommonButton";

const ModeMasterForm = ({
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
    API.updateModeMasterData,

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

  const codeArr = gridData?.map((ele: any) => ele?.MODE_CD);
  const filterNumbers = codeArr?.filter((ele) => !isNaN(ele));
  const codeIncrement =
    filterNumbers?.length > 0 ? Math.max(...filterNumbers) + 1 : "";
  const codeIncreByOne =
    String(codeIncrement)?.length < 5 ? String(codeIncrement) : "";

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData: any,
    endSubmit,
    setFieldError
  ) => {
    endSubmit(true);
    data &&
      (data.MIN_NO_OF_JOINT =
        data.MIN_NO_OF_JOINT === "" ? "0" : data.MIN_NO_OF_JOINT);

    let newData = {
      ...data,
      MODE_TYPE: "S",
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
        _isNewRow: defaultView === "add" ? true : false,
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
          data: { ...isErrorFuncRef.current?.data },
        });
      }
    }
  };

  return (
    <>
      {!gridData ? (
        <LoaderPaperComponent />
      ) : (
        <FormWrapper
          key={"modeMasterForm" + formMode}
          metaData={extractMetaData(metaData, formMode) as MetaDataType}
          displayMode={formMode}
          onSubmitHandler={onSubmitHandler}
          formState={{
            gridData: gridData,
            rows: rows?.[0]?.data,
            authState: authState,
          }}
          initialValues={
            formMode === "add"
              ? {
                  ...rows?.[0]?.data,
                  MODE_CD: codeIncreByOne,
                }
              : { ...(rows?.[0]?.data as InitialValuesType) }
          }
          formStyle={{
            background: "white",
          }}
        >
          {({ isSubmitting, handleSubmit }) => (
            <FormActionButtons
              formMode={formMode}
              disable={isSubmitting}
              endIcon={true}
              handleOnSave={(event) => handleSubmit(event, "save")}
              handleOnCancel={() => setFormMode("view")}
              handleOnEdit={() => setFormMode("edit")}
              handleOnClose={closeDialog}
            />
          )}
        </FormWrapper>
      )}
    </>
  );
};

export const ModeMasterFormWrapper = ({
  isDataChangedRef,
  closeDialog,
  defaultView,
  gridData = [],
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
      <ModeMasterForm
        closeDialog={closeDialog}
        defaultView={defaultView}
        gridData={gridData}
        isDataChangedRef={isDataChangedRef}
      />
    </Dialog>
  );
};
