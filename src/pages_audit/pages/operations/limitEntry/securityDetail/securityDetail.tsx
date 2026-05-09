import { Dialog } from "@mui/material";
import React, { useContext } from "react";
import {
  FormWrapper,
  MetaDataType,
  GradientButton,
  usePopupContext,
  ClearCacheProvider,
} from "@acuteinfo/common-base";
import { useTranslation } from "react-i18next";
import { securityDetailMetaData } from "./securityDetailFormMetaData";
import { getdocCD } from "components/utilFunction/function";
import { AuthContext } from "pages_audit/auth";
import { useLocation } from "react-router-dom";
import { DialogProvider } from "components/common/custom/DialogContext";

const SecurityDetailFormCustom = ({
  navigate,
  reqDataRef,
  myDynRef,
  setIsData,
}) => {
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { t } = useTranslation();
  const { state: dynFormData }: any = useLocation();

  return (
    <Dialog
      open={true}
      fullWidth={true}
      PaperProps={{
        style: {
          maxWidth: "1150px",
        },
      }}
    >
      <FormWrapper
        key={"security-detail"}
        metaData={securityDetailMetaData as MetaDataType}
        initialValues={{
          ...dynFormData,
          ...reqDataRef.current.securityDetails,
        }}
        onSubmitHandler={(data: any, displayData, endSubmit) => {
          myDynRef?.current?.handleFormReset({ preventDefault: () => {} });
          reqDataRef.current.securityDetails = data;
          reqDataRef.current.initialValues = {
            ...dynFormData,
            ...data,
          };
          navigate(".");
          //@ts-ignore
          endSubmit(true);
          setIsData((prev) => ({ ...prev, formRefresh: Date.now() }));
        }}
        formState={{
          MessageBox: MessageBox,
          CloseMessageBox: CloseMessageBox,
          docCD: docCD,
          reqData: dynFormData,
        }}
        formStyle={{}}
      >
        {({ isSubmitting, handleSubmit }) => {
          return (
            <>
              <GradientButton
                color="primary"
                onClick={(e) => handleSubmit(e, "Save")}
                shortcut="alt"
                eventKey="s"
              >
                {t("Save")}
              </GradientButton>
              <GradientButton
                color="primary"
                onClick={() => navigate(".")}
                shortcut="alt"
                eventKey="c"
              >
                {t("close")}
              </GradientButton>
            </>
          );
        }}
      </FormWrapper>
    </Dialog>
  );
};

export const SecurityDetailForm = ({
  navigate,
  reqDataRef,
  myDynRef,
  setIsData,
}) => {
  return (
    <ClearCacheProvider>
      <DialogProvider>
        <SecurityDetailFormCustom
          navigate={navigate}
          reqDataRef={reqDataRef}
          myDynRef={myDynRef}
          setIsData={setIsData}
        />
      </DialogProvider>
    </ClearCacheProvider>
  );
};
