import { CircularProgress, Dialog } from "@mui/material";
import { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "pages_audit/auth";
import { useTranslation } from "react-i18next";
import { RetriveParameterFormMetaData } from "./formMetaData";
import {
  usePopupContext,
  SubmitFnType,
  GradientButton,
  FormWrapper,
  MetaDataType,
} from "@acuteinfo/common-base";
import { useMutation } from "react-query";
import * as API from "./api";
import i18n from "components/multiLanguage/languagesConfiguration";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
export const ResponseParametersForm = ({
  closeDialog,
  retrievalParaValues,
  screenFlag,
}) => {
  const { MessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const { t } = useTranslation();
  const retrieveDataRef = useRef<any>(null);
  const acctPhotoSignDataRef = useRef<any>(null);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const [disableBtn, setDisableBtn] = useState(false);

  const retrieveDataMutation = useMutation(API.getAcctPhotoSign, {
    onError: async (error: any) => {
      const btnName = await MessageBox({
        messageTitle: "ValidationFailed",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
    },
    onSuccess: (data) => {},
  });
  const getAcctHolderPhotoSignData = useMutation(API.getMultiscanSignGridData, {
    onError: (error: any) => {
      MessageBox({
        messageTitle: "ValidationFailed",
        message: error?.error_msg ?? "",
        icon: "ERROR",
      });
    },
    onSuccess: (data) => {},
  });
  const getAccountDetails: any = useMutation(
    "getCarousalCards",
    API.getCarousalCards,
    {
      onSuccess: (data) => {},
      onError: async (error: any) => {},
    }
  );
  const onSubmitHandler: SubmitFnType = (
    data: any,
    displayData,
    endSubmit,
    setFieldError
  ) => {
    if (Boolean(data)) {
      retrieveDataRef.current = data;
      const reqData: any = {
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user?.branchCode,
        ACCT_TYPE: data?.ACCT_TYPE,
        ACCT_CD: data?.ACCT_CD,
        WORKING_DATE: authState?.workingDate,
        USERNAME: authState?.user?.id ?? "",
        USERROLE: authState?.role ?? "",
        DOC_CD: docCD,
        DISPLAY_LANGUAGE: i18n.resolvedLanguage,
      };
      if (screenFlag === "CARDSCANING") {
        retrieveDataMutation.mutate(reqData);
      } else if (screenFlag === "MULTISCANPHOTO") {
        getAcctHolderPhotoSignData.mutate(reqData);
      }

      getAccountDetails.mutate({
        PARENT_TYPE: "",
        //@ts-ignore
        ACCT_TYPE: data?.ACCT_TYPE,
        //@ts-ignore
        ACCT_CD: data?.ACCT_CD,
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user?.branchCode,
      });
      endSubmit(true);
    }
  };

  useEffect(() => {
    if (!screenFlag || !getAccountDetails?.data) return;

    const dataMap: Record<"CARDSCANING" | "MULTISCANPHOTO", any[]> = {
      CARDSCANING: retrieveDataMutation?.data ?? [],
      MULTISCANPHOTO: getAcctHolderPhotoSignData?.data ?? [],
    };

    const dataToUse = dataMap[screenFlag as keyof typeof dataMap];

    if (dataToUse?.length) {
      const maxSizeKb =
        screenFlag === "MULTISCANPHOTO"
          ? acctPhotoSignDataRef?.current?.paylod?.[0]?.MAX_SIZE_KB ?? null
          : null;

      retrievalParaValues(
        dataToUse,
        getAccountDetails.data,
        retrieveDataRef?.current,
        maxSizeKb
      );

      closeDialog();
    }
  }, [
    screenFlag,
    retrieveDataMutation?.data,
    getAcctHolderPhotoSignData?.data,
    getAccountDetails?.data,
    retrievalParaValues,
    closeDialog,
  ]);

  return (
    <FormWrapper
      key={"responseParameterForm"}
      metaData={RetriveParameterFormMetaData as MetaDataType}
      initialValues={{ COMP_CD: authState?.companyID }}
      onSubmitHandler={onSubmitHandler}
      formStyle={{
        background: "white",
      }}
      controlsAtBottom={true}
      setDataOnFieldChange={async (action, paylod) => {
        if (action === "VALIDATE_SIZE") {
          acctPhotoSignDataRef.current = { paylod };
        }
      }}
      containerstyle={{ padding: "10px" }}
      formState={{
        MessageBox: MessageBox,
        acctDtlReqPara: {
          ACCT_CD: {
            ACCT_TYPE: "ACCT_TYPE",
            BRANCH_CD: "BRANCH_CD",
            SCREEN_REF: docCD ?? "",
          },
        },
        docCD: docCD,
        screenFlag,
        setDisableBtn: setDisableBtn,
      }}
    >
      {({ isSubmitting, handleSubmit }) => (
        <>
          <GradientButton
            onClick={(event) => {
              handleSubmit(event, "Save");
            }}
            color={"primary"}
            disabled={isSubmitting || disableBtn}
            endIcon={
              retrieveDataMutation?.isLoading ||
              getAccountDetails?.isLoading ? (
                <CircularProgress size={20} />
              ) : null
            }
            shortcut="alt"
            eventKey="o"
          >
            {t("Ok")}
          </GradientButton>
          <GradientButton
            onClick={closeDialog}
            disabled={isSubmitting}
            color={"primary"}
            shortcut="alt"
            eventKey="x"
          >
            {t("Close")}
          </GradientButton>
        </>
      )}
    </FormWrapper>
  );
};

export const ResponseParametersFormWrapper = ({
  closeDialog,
  retrievalParaValues,
  screenFlag,
}) => {
  return (
    <Dialog
      open={true}
      className="Retrieve"
      PaperProps={{
        style: {
          width: "100%",
          overflow: "auto",
        },
      }}
      maxWidth="sm"
    >
      <ResponseParametersForm
        closeDialog={closeDialog}
        retrievalParaValues={retrievalParaValues}
        screenFlag={screenFlag}
      />
    </Dialog>
  );
};
