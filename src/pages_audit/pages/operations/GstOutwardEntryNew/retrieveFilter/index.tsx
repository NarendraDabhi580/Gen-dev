import {
  FormWrapper,
  GradientButton,
  MetaDataType,
  SubmitFnType,
} from "@acuteinfo/common-base";
import { Box, CircularProgress, Dialog } from "@mui/material";
import { useContext, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { retrieveFilterMetadata } from "./retrieveFilterMetadata";
import { AuthContext } from "pages_audit/auth";

export const RetrieveFilter = ({ handleClose, submitFormRef, mutation }) => {
  const { t } = useTranslation();
  let formRef = useRef<any>();
  const { authState } = useContext(AuthContext);
  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit
  ) => {
    endSubmit(true);
    submitFormRef.current = data;
    mutation.mutate({ flagValue: "", fieldData: data });
    handleClose();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        formRef?.current?.handleSubmit({ preventDefault: () => {} }, "Save");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <Dialog
      open={true}
      PaperProps={{
        style: {
          maxWidth: "685px",
        },
      }}
      fullWidth={true}
      onKeyUp={(e) => {
        if (e.key === "Escape") {
          handleClose();
        }
      }}
    >
      <FormWrapper
        key={"retrieveCompoBMetadata"}
        metaData={retrieveFilterMetadata as MetaDataType}
        onSubmitHandler={onSubmitHandler}
        initialValues={{
          A_FROM_DT:
            submitFormRef?.current?.A_FROM_DT || authState?.workingDate,
          A_TO_DT: submitFormRef?.current?.A_TO_DT || authState?.workingDate,
        }}
        formState={{}}
        formStyle={{
          background: "white",
        }}
        ref={formRef}
        controlsAtBottom={true}
      >
        {({ isSubmitting, handleSubmit }) => (
          <Box
            sx={{
              width: "100%",
              marginTop: "10px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <GradientButton
              onClick={handleSubmit}
              disabled={isSubmitting}
              color={"primary"}
              endIcon={isSubmitting ? <CircularProgress size={20} /> : null}
              shortcut="alt"
              eventKey="o"
            >
              {t("Ok")}
            </GradientButton>
            <GradientButton
              onClick={() => handleClose()}
              shortcut="alt"
              eventKey="c"
            >
              {t("Close")}
            </GradientButton>
          </Box>
        )}
      </FormWrapper>
    </Dialog>
  );
};
