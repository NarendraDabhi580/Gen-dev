import { useCallback, useState } from "react";
import { t } from "i18next";
import { useMutation } from "react-query";
import { CircularProgress, Dialog } from "@mui/material";
import {
  FormWrapper,
  GradientButton,
  MetaDataType,
  SubmitFnType,
  usePopupContext,
} from "@acuteinfo/common-base";
import * as API from "./api";
import { ChannelRetrivalMetadata } from "./metadata/ChannelRetrivalMetadata";
import ViewAllUserKycDetails from "./ViewAllUserkyc";

interface ChannelRetrivalProps {
  closeDialog: (data: any[]) => void;
  setRerieveData: React.Dispatch<React.SetStateAction<boolean>>;
}

const ChannelRetrival: React.FC<ChannelRetrivalProps> = ({
  closeDialog,
  setRerieveData,
}) => {
  const { CloseMessageBox } = usePopupContext();
  const [viewDetails, setViewDetails] = useState<boolean>(false);
  const [customerId, setCustomerId] = useState<string>("");

  const submitMutation = useMutation(API.getScfKycData, {
    onSuccess: (responseData) => {
      if (Array.isArray(responseData) && responseData.length === 0) {
        closeDialog([]);
        CloseMessageBox();
        return;
      }
      closeDialog(responseData[0]);
      CloseMessageBox();
    },
    onError: (error: any) => {
      let errorMsg = t("Unknownerroroccured");
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      CloseMessageBox();
    },
  });

  const onSubmitHandler: SubmitFnType = useCallback(
    async (data: any, displayData, endSubmit, setFieldError, actionFlag) => {
      endSubmit(true);
      const reqObj: any = {
        A_CUSTOMER_ID: data?.CUSTOMER_ID,
      };
      submitMutation?.mutate(reqObj);
      endSubmit(false);
    },
    [submitMutation]
  );
  const handleViewUserDetails = useCallback(() => {
    setViewDetails(true);
  }, []);

  return (
    <>
      <Dialog
        open={true}
        PaperProps={{
          style: {
            width: "100%",
            overflow: "auto",
          },
        }}
        maxWidth="sm"
      >
        <FormWrapper
          key={"channel retrival metadata" + customerId}
          metaData={ChannelRetrivalMetadata as MetaDataType}
          initialValues={{ CUSTOMER_ID: customerId }}
          onSubmitHandler={onSubmitHandler}
          formStyle={{ height: "auto" }}
          onFormButtonClickHandel={(id) => {
            if (id === "RETRIEVE") {
              let event: any = { preventDefault: () => {} };
              handleViewUserDetails();
            }
          }}
        >
          {({ isSubmitting, handleSubmit }) => {
            return (
              <>
                <GradientButton
                  onClick={(event) => {
                    handleSubmit(event);
                  }}
                  endIcon={isSubmitting ? <CircularProgress size={20} /> : null}
                  disabled={isSubmitting}
                  color={"primary"}
                >
                  {t("Ok")}
                </GradientButton>
                <GradientButton
                  onClick={() => {
                    setRerieveData(false);
                  }}
                  disabled={isSubmitting || submitMutation?.isLoading}
                  color={"primary"}
                >
                  {t("Close")}
                </GradientButton>
              </>
            );
          }}
        </FormWrapper>
      </Dialog>
      {viewDetails && (
        <ViewAllUserKycDetails
          onClose={(selectedRow) => {
            setCustomerId(selectedRow?.CUSTOMER_ID ?? "");
            setViewDetails(false);
          }}
        />
      )}
    </>
  );
};

export default ChannelRetrival;
