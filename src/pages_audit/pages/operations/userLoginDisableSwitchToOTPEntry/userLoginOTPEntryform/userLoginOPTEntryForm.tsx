import { useContext, useMemo, useRef } from "react";
import { UserLoginOTPEntryFormMetaData } from "./metaData";
import { AuthContext } from "pages_audit/auth";
import {
  usePopupContext,
  SubmitFnType,
  FormWrapper,
  MetaDataType,
  utilFunction,
} from "@acuteinfo/common-base";
import { useMutation } from "react-query";
import * as API from "../api";
import { t } from "i18next";
import { format } from "date-fns";
import CommonMutationError from "utils/commonFunction";
import { enqueueSnackbar } from "notistack";
import { useCommonFunctions } from "../../fix-deposit/function";

export const UserLoginOTPEntryForm = ({
  selectedUserName,
  refetch,
  formRef,
}) => {
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { showMessageBox } = useCommonFunctions();

  const getFormattedDate = (date) => {
    if (!date || !utilFunction.isValidDate(date)) return "";
    return format(new Date(date), "dd/MMM/yyyy");
  };

  const entryValidateMutation = useMutation(API.validateUserLoginDisData, {
    onError: (error: any) => {
      CloseMessageBox();
    },
    onSuccess: (msg, data) => {},
  });
  const userDisableOTPEntry = useMutation(API.userDisableOTPEntry, {
    onError: (error: any) => {
      CloseMessageBox();
    },
    onSuccess: (msg, data) => {
      enqueueSnackbar(t("EntrySavedSuccessfully"), { variant: "success" });
      refetch();
      let event: any = { preventDefault: () => {} };
      formRef?.current?.handleFormReset(event, "Reset");
      CloseMessageBox();
    },
  });

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData: any,
    endSubmit,
    setFieldError
  ) => {
    endSubmit(true);

    let formatedData = {
      ...data,
      FROM_DT: getFormattedDate(data?.FROM_DT),
      TO_DT: getFormattedDate(data?.TO_DT),
    };
    const btnName = await MessageBox({
      messageTitle: "Confirmation",
      message: "Proceed?",
      buttonNames: ["Yes", "No"],
      loadingBtnName: ["Yes"],
      icon: "CONFIRM",
    });
    if (btnName === "Yes") {
      entryValidateMutation.mutate(
        {
          ...formatedData,
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          WORKING_DATE: authState?.workingDate ?? "",
        },
        {
          onSuccess: async (data) => {
            for (const obj of data) {
              const continueProcess = await showMessageBox(obj);
              if (!continueProcess) {
                break;
              }
              if (obj?.O_STATUS === "0") {
                userDisableOTPEntry.mutate({
                  ...formatedData,
                  ENTERED_COMP_CD: authState?.companyID ?? "",
                  ENTERED_BRANCH_CD: authState?.user?.branchCode ?? "",
                });
              }
            }
          },
        }
      );
    }
  };

  const mutationError = useMemo(() => {
    return (
      <CommonMutationError
        errors={[entryValidateMutation, userDisableOTPEntry]}
      />
    );
  }, [entryValidateMutation?.isError, userDisableOTPEntry?.isError]);

  return (
    <>
      {mutationError}
      <FormWrapper
        key={"userLoginOTPEntryForm" + selectedUserName}
        metaData={UserLoginOTPEntryFormMetaData as MetaDataType}
        onSubmitHandler={onSubmitHandler}
        initialValues={{ USER_NAME: selectedUserName }}
        formState={{
          workingDate: authState?.workingDate ?? "",
        }}
        ref={formRef}
        hideHeader={true}
        formStyle={{
          background: "white",
        }}
      />
    </>
  );
};
