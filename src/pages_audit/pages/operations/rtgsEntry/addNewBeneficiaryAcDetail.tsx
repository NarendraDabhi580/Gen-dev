import { FC, useEffect, useRef, useState, useContext } from "react";
import {
  SubmitFnType,
  usePopupContext,
  queryClient,
} from "@acuteinfo/common-base";
import { useMutation } from "react-query";
import * as API from "./api";
import { useSnackbar } from "notistack";
import { AuthContext } from "pages_audit/auth";
import { useTranslation } from "react-i18next";
import { useDialogContext } from "components/common/custom/DialogContext";
import BeneficiaryEntryFormModal from "../beneficiaryEntry/beneficiaryEntryFormModal";
import { useLocation } from "react-router-dom";
import { getdocCD } from "components/utilFunction/function";
import { useCommonFunctions } from "../fix-deposit/function";

export const AddNewBeneficiaryDetail: FC<{
  isOpen?: any;
  onClose?: any;
  isBenAuditTrailData?: any;
  isRefresh?: any;
}> = ({ isOpen, onClose, isBenAuditTrailData, isRefresh }) => {
  let currentPath = useLocation().pathname;
  const isErrorFuncRef = useRef<any>(null);
  const { enqueueSnackbar } = useSnackbar();
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(currentPath, authState?.menulistdata);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [retrieveData, setRetrieveData] = useState<any>({});
  const [retrieveDataRefresh, setRetrieveDataRefresh] = useState<any>(0);
  const [ifscAllList, setIfscAllList] = useState<any>(false);
  const { t } = useTranslation();
  const { trackDialogClass } = useDialogContext();
  const { showMessageBox } = useCommonFunctions();

  const getAuditDml: any = useMutation(API.getAuditDml, {
    onError: (error: any) => {
      CloseMessageBox();
    },

    onSuccess: (data) => {
      (isBenAuditTrailData?.SCREEN_REF === "MST/552" ||
        Boolean(isBenAuditTrailData?.isRefetch)) &&
        isRefresh();
      trackDialogClass("auditTrailGridDlg");
      enqueueSnackbar(data, {
        variant: "success",
      });
      onClose();
      CloseMessageBox();
    },
  });

  //Mutation for Validate Entry form handler
  const validateRtgsBenfryMutation: any = useMutation(API.validateRtgsBenfry, {
    onSuccess: () => {},
    onError: async (error: any) => {
      CloseMessageBox();
    },
  });

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag
  ) => {
    // @ts-ignore
    endSubmit(true);
    delete data["ACTIVE_FLAG"];
    delete data["INACTIVE"];

    isErrorFuncRef.current = {
      data: {
        _isNewRow: true,
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: isBenAuditTrailData?.BRANCH_CD ?? "",
        TRAN_CD: "",
        ACCT_TYPE: isBenAuditTrailData?.ACCT_TYPE ?? "",
        ACCT_CD:
          isBenAuditTrailData?.ACCT_CD.padStart(6, "0")?.padEnd(20, " ") ?? "",
        ...data,
        FLAG: data?.FLAG ? "Y" : "N",
      },
      displayData,
      endSubmit,
      setFieldError,
    };
    await validateRtgsBenfryMutation.mutate(
      {
        COMP_CD: authState?.companyID ?? "",
        TO_IFSCCODE: data?.TO_IFSCCODE ?? "",
        TO_CONTACT_NO: data?.TO_CONTACT_NO ?? "",
        TO_EMAIL_ID: data?.TO_EMAIL_ID ?? "",
        TO_LEI_NO: data?.TO_LEI_NO ?? "",
        ACTIVE_FLAG: data?.FLAG ? "Y" : "N",
        REMARKS: data?.REMARKS ?? "",
        USERNAME: authState?.user?.id ?? "",
        USERROLE: authState?.role ?? "",
      },
      {
        onSuccess: async (data) => {
          for (const obj of data) {
            const continueProcess = await showMessageBox(obj);
            if (!continueProcess) break;
            if (obj?.O_STATUS === "0") {
              const buttonName = await MessageBox({
                messageTitle: "Confirmation",
                message: "AreYouSaveThisRecord",
                buttonNames: ["Yes", "No"],
                loadingBtnName: ["Yes"],
                icon: "CONFIRM",
              });
              if (buttonName === "Yes") {
                getAuditDml.mutate(isErrorFuncRef?.current?.data);
              }
            }
          }
        },
      }
    );
  };

  return (
    <BeneficiaryEntryFormModal
      MessageBox={MessageBox}
      formMode={"new"}
      getIfscBenAcDetail={[]}
      gridData={[]}
      ifscAllList={ifscAllList}
      onSubmitHandler={onSubmitHandler}
      retrieveData={retrieveData}
      retrieveDataRefresh={retrieveDataRefresh}
      setIfscAllList={setIfscAllList}
      setRetrieveData={setRetrieveData}
      setRetrieveDataRefresh={setRetrieveDataRefresh}
      setisAddOpen={onClose}
      docCD={docCD}
      authState={authState}
      gridDataRef={isBenAuditTrailData}
      validateRtgsBenfryMutation={validateRtgsBenfryMutation}
      refetch={() => {}}
      getAuditDml={getAuditDml}
    />
  );
};
