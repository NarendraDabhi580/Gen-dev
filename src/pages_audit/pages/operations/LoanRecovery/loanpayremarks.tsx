import { FC, useEffect, useRef, useState, useContext } from "react";
import { useMutation, useQuery } from "react-query";
import {
  queryClient,
  ClearCacheContext,
  Alert,
  ClearCacheProvider,
} from "@acuteinfo/common-base";
import { useSnackbar } from "notistack";
import { makeStyles } from "@mui/styles";
import { Theme, Dialog, Button, CircularProgress, AppBar } from "@mui/material";

import {
  SubmitFnType,
  FormWrapper,
  MetaDataType,
} from "@acuteinfo/common-base";
import { AuthContext } from "pages_audit/auth";
import { useTranslation } from "react-i18next";

export const LoanRepayRemarks = ({ isOpen, onClose }) => {
  const isErrorFuncRef = useRef<any>(null);
  const { t } = useTranslation();

  const onSubmitHandler: SubmitFnType = (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag
  ) => {
    // @ts-ignore
    endSubmit(true);

    isErrorFuncRef.current = {
      data: {
        ...data,
      },
      displayData,
      endSubmit,
      setFieldError,
    };
    onClose(isErrorFuncRef.current?.data);
  };

  return (
    <>
      <Dialog
        key="ClearingBankMasterDialog"
        open={isOpen}
        maxWidth="md"
        PaperProps={{
          style: {
            width: "100%",
            height: "auto",
          },
        }}
      >
        <FormWrapper
          key={"LoanRepayRemarksForm"}
          metaData={loanPayRemarksMetadata as MetaDataType}
          // displayMode={formMode}
          onSubmitHandler={onSubmitHandler}
          initialValues={[]}
          // hideHeader={true}
          formStyle={{
            background: "white",
          }}
        >
          {({ isSubmitting, handleSubmit }) => (
            <>
              <Button
                onClick={(event) => {
                  handleSubmit(event, "Ok");
                }}
                disabled={isSubmitting}
                color={"primary"}
              >
                {t("Save")}
              </Button>

              <Button
                onClick={() => {
                  onClose(null);
                }}
                //disabled={isSubmitting}
                color={"primary"}
              >
                {t("Close")}
              </Button>
            </>
          )}
        </FormWrapper>
      </Dialog>
      {/* )} */}
    </>
  );
};

export const LoanRecoveryDialog = ({ isOpen, onClose }) => {
  return (
    <ClearCacheProvider>
      <LoanRepayRemarks isOpen={isOpen} onClose={onClose} />
    </ClearCacheProvider>
  );
};

export const loanPayRemarksMetadata = {
  form: {
    name: "loanRecoveryPayeerInformation",
    label: "",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 4,
          md: 4,
        },
        container: {
          direction: "row",
          spacing: 1,
        },
      },
    },
    componentProps: {
      textField: {
        fullWidth: true,
      },
      numberFormat: {
        fullWidth: true,
      },
      textArea: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: {
        componentType: "textField",
      },
      name: "REPAYER_NAME",
      label: "Nameofthepersonwhopays",
      placeholder: "EnterPayerName",
      type: "text",
      isFieldFocused: true,
      required: true,
      GridProps: {
        xs: 12,
        sm: 9,
        md: 6,
        lg: 6,
        xl: 6,
      },
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["ThisFieldisrequired"] }],
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "REPAYER_MOBILE_NM",
      label: "PhoneNo",
      placeholder: "",
      type: "text",
      GridProps: {
        xs: 12,
        sm: 12,
        md: 6,
        lg: 6,
        xl: 6,
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "REPAY_IDENTI",
      label: "Identityofthepayer",
      type: "text",
      fullWidth: true,
      GridProps: { xs: 12, sm: 12, md: 6, lg: 6, xl: 6 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "REPAY_ADDRESS",
      label: "Address",
      placeholder: "EnterAddress",
      multiline: true,
      minRows: 3,
      maxRows: 3,
      type: "text",
      GridProps: {
        xs: 12,
        md: 12,
        sm: 6,
        lg: 6,
        xl: 6,
      },
    },
  ],
};
