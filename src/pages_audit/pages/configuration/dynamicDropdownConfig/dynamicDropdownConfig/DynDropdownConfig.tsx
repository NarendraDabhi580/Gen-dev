import { useContext, useEffect, useRef, useState } from "react";
import { useMutation } from "react-query";
import { Dialog } from "@mui/material";
import { useSnackbar } from "notistack";
import { useLocation } from "react-router-dom";
import { AuthContext } from "pages_audit/auth";
import * as API from "../api";
import { DynamicDropdownConfigMetaData } from "./metaData";
import {
  GradientButton,
  utilFunction,
  PopupMessageAPIWrapper,
  SubmitFnType,
  FormWrapper,
  MetaDataType,
  queryClient,
} from "@acuteinfo/common-base";

export const DynamicDropdownConfig = ({
  isDataChangedRef,
  closeDialog,
  defaultView,
  data: reqData,
}) => {
  const { authState } = useContext(AuthContext);
  const { enqueueSnackbar } = useSnackbar();
  const [isOpenSave, setIsOpenSave] = useState(false);
  const isErrorFuncRef = useRef<any>(null);
  const [formMode, setFormMode] = useState(defaultView);

  const mutation = useMutation(API.dynamiDropdownConfigDML, {
    onError: (error: any, { endSubmit }) => {
      let errorMsg = "Unknown Error occured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      endSubmit(false, errorMsg, error?.error_detail ?? "");
      enqueueSnackbar(errorMsg, { variant: "error" });
      onActionCancel();
    },
    onSuccess: (data) => {
      enqueueSnackbar(data, {
        variant: "success",
      });

      isDataChangedRef.current = true;
      closeDialog();
    },
  });

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["dynamiDropdownConfigDML"]);
    };
  }, []);

  const convertJsonToParse = reqData?.[0]?.data.DDW_OPTION;
  const parsedDDWOption =
    convertJsonToParse && convertJsonToParse.trim() !== ""
      ? JSON.parse(convertJsonToParse)
      : [];

  const updatedReqData = {
    ...(reqData?.[0]?.data ?? {}),
    DDW_OPTION: parsedDDWOption,
  };

  const onSubmitHandler: SubmitFnType = (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag
  ) => {
    // @ts-ignore
    endSubmit(true);

    let oldData = reqData?.[0]?.data;
    let newData = data;

    if (newData?.DDW_OPTION) {
      let newDataString = JSON.stringify(newData?.DDW_OPTION);
      newData.DDW_OPTION = newDataString;
    }
    let updatedValue: any = utilFunction.transformDetailsData(
      newData,
      oldData ?? {}
    );

    isErrorFuncRef.current = {
      data: {
        ...newData,
        ...updatedValue,
        COMP_CD: authState.companyID,
        BRANCH_CD: authState.user.branchCode,
        TRAN_CD: reqData?.[0]?.data?.TRAN_CD ?? "",
        _isNewRow: formMode === "add" ? true : false,
      },
      displayData,
      endSubmit,
      setFieldError,
    };
    setIsOpenSave(true);
  };

  const onPopupYes = (rows) => mutation.mutate(rows);
  const onActionCancel = () => setIsOpenSave(false);

  const renderButtons = (isSubmitting: boolean, handleSubmit: any) => {
    const commonProps = {
      color: "primary" as const,
      disabled: isSubmitting,
    };

    switch (formMode) {
      case "edit":
        return (
          <>
            <GradientButton
              {...commonProps}
              onClick={(e) => handleSubmit(e, "Save")}
              shortcut="alt"
              eventKey="s"
            >
              Save
            </GradientButton>
            <GradientButton
              {...commonProps}
              onClick={() => setFormMode("view")}
              shortcut="alt"
              eventKey="c"
            >
              Cancel
            </GradientButton>
          </>
        );

      case "add":
        return (
          <>
            <GradientButton
              {...commonProps}
              onClick={(e) => handleSubmit(e, "Save")}
              shortcut="alt"
              eventKey="s"
            >
              Save
            </GradientButton>
            <GradientButton
              color="primary"
              onClick={closeDialog}
              shortcut="alt"
              eventKey="c"
            >
              Close
            </GradientButton>
          </>
        );

      default:
        return (
          <>
            <GradientButton
              color="primary"
              onClick={() => setFormMode("edit")}
              shortcut="alt"
              eventKey="m"
            >
              Edit
            </GradientButton>
            <GradientButton
              color="primary"
              onClick={closeDialog}
              shortcut="alt"
              eventKey="c"
            >
              Close
            </GradientButton>
          </>
        );
    }
  };

  if (DynamicDropdownConfigMetaData.form.label) {
    DynamicDropdownConfigMetaData.form.label =
      formMode !== "add"
        ? "Flexible Dropdown Configuration" +
          " For " +
          (reqData?.[0]?.data?.DDLB_NAME ?? "")
        : "Flexible Dropdown Configuration";
  }
  return (
    <>
      <Dialog
        fullWidth
        maxWidth="lg"
        open={true}
        PaperProps={{
          style: {
            width: "100%",
            height: "100%",
          },
        }}
        key="PropsFormDialog"
      >
        <FormWrapper
          key={"DynamicDropdownConfigMetaData" + formMode}
          metaData={DynamicDropdownConfigMetaData as unknown as MetaDataType}
          displayMode={formMode}
          onSubmitHandler={onSubmitHandler}
          initialValues={{
            ...(reqData?.[0]?.data ?? {}),
            ...updatedReqData,
          }}
          // hideHeader={true}
          formStyle={{
            background: "white",
          }}
        >
          {({ isSubmitting, handleSubmit }) =>
            renderButtons(isSubmitting, handleSubmit)
          }
        </FormWrapper>
        {isOpenSave && (
          <PopupMessageAPIWrapper
            MessageTitle="Confirmation"
            Message="Do you want to save this Request?"
            onActionYes={(rowVal) => onPopupYes(rowVal)}
            onActionNo={() => onActionCancel()}
            rows={isErrorFuncRef.current?.data}
            open={isOpenSave}
            loading={mutation.isLoading}
          />
        )}
      </Dialog>
    </>
  );
};

export const DynamicDropdownConfigWrapper = ({
  isDataChangedRef,
  closeDialog,
  defaultView,
}) => {
  const { state: data }: any = useLocation();
  return (
    <Dialog
      open={true}
      // fullScreen={true}
      PaperProps={{
        style: {
          width: "100%",
          // height: "110vh",
          overflow: "auto",
        },
      }}
      maxWidth="lg"
    >
      <DynamicDropdownConfig
        isDataChangedRef={isDataChangedRef}
        closeDialog={closeDialog}
        defaultView={defaultView}
        data={data}
      />
    </Dialog>
  );
};
