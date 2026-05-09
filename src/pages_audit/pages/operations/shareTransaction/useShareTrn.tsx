import { getdocCD } from "components/utilFunction/function";
import { AuthContext } from "pages_audit/auth";
import { useContext, useRef, useState } from "react";
import { useMutation } from "react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { confirmOrRejectApi } from "./api";
import { usePopupContext, utilFunction } from "@acuteinfo/common-base";

const useShareTrn = () => {
  const { state, pathname }: any = useLocation();
  const rowData = state?.[0]?.data || {};
  const navigate = useNavigate();
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(pathname, authState?.menulistdata);
  const { MessageBox, CloseMessageBox } = usePopupContext();

  const shareTrnFormRef = useRef<any>();
  const [openPhotoSign, setOpenPhotoSign] = useState({
    isAcctPhotoSignOpen: false,
    isOppAcctPhotoSignOpen: false,
  });
  const [accountDetails, setAccountDetails] = useState<{
    requestData?: any;
    oppAcctData?: any;
    type_cd?: any;
  }>({});

  let maxHeight: string;

  if (window.innerHeight >= 900) {
    maxHeight = "92vh";
  } else if (window.innerHeight >= 700) {
    maxHeight = "90vh";
  } else {
    maxHeight = "90vh";
  }
  const label = utilFunction?.getDynamicLabel(
    pathname,
    authState?.menulistdata,
    true
  );

  const confirmRejectMutation: any = useMutation(confirmOrRejectApi, {
    onSuccess(data, variables, context) {
      CloseMessageBox();

      navigate("/EnfinityCore/operation/sharetrn-confirmation");
    },
    onError: () => {
      CloseMessageBox();
    },
  });

  const handleConfirmReject = async (flag) => {
    const btnName = await MessageBox({
      messageTitle: "Confirmation",
      message:
        flag === "Y"
          ? "DoYouWantToAllowTheTransaction"
          : "DoYouWantToRejectThisTransaction",
      buttonNames: ["Yes", "No"],
      loadingBtnName: ["Yes"],
    });
    if (btnName === "Yes") {
      confirmRejectMutation.mutate({
        TRAN_CD: rowData?.TRAN_CD,
        CONFIRMED: flag,
        ENTERED_BY: rowData?.ENTERED_BY,
        COMP_CD: rowData?.COMP_CD,
        BRANCH_CD: rowData?.BRANCH_CD,
        ENT_COMP_CD: rowData?.ENTERED_COMP_CD,
        ENT_BRANCH_CD: rowData?.ENTERED_BRANCH_CD,
      });
    } else {
      CloseMessageBox();
    }
  };

  return {
    maxHeight,
    label,
    setOpenPhotoSign,
    rowData,
    handleConfirmReject,
    navigate,
    shareTrnFormRef,
    confirmRejectMutation,
    accountDetails,
    setAccountDetails,
    openPhotoSign,
    docCD,
  };
};

export default useShareTrn;
