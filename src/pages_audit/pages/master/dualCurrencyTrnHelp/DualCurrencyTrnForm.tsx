import {
  ClearCacheProvider,
  FormWrapper,
  GradientButton,
  InitialValuesType,
  MetaDataType,
  usePopupContext,
} from "@acuteinfo/common-base";
import React, { Fragment, useRef } from "react";
import { DualCurrencyTrnMetaData } from "./DualCurrencyTrnMetaData";
import { t } from "i18next";

const DualCurrencyTrnForm = () => {
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const formRef = useRef<any>();

  const resetFormAndState = () => {
    formRef?.current?.handleFormReset({ preventDefault: () => {} });
  };

  return (
    <Fragment>
      <FormWrapper
        key={"dual-currency-MetaData"}
        metaData={DualCurrencyTrnMetaData as MetaDataType}
        initialValues={{} as InitialValuesType}
        onSubmitHandler={() => {}}
        formStyle={{
          background: "white",
        }}
        ref={formRef}
        formState={{
          MessageBox: MessageBox,
        }}
      >
        {({ isSubmitting, handleSubmit }) => (
          <>
            <GradientButton onClick={resetFormAndState}>
              {t("Reset")}
            </GradientButton>
          </>
        )}
      </FormWrapper>
    </Fragment>
  );
};

export const DualCurrencyTrnFormEntry = () => {
  return (
    <ClearCacheProvider>
      <DualCurrencyTrnForm />
    </ClearCacheProvider>
  );
};
