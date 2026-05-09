import {
  FC,
  useRef,
  // useCallback,
  useContext,
} from "react";
import { Button, Dialog } from "@mui/material";
import { AuthContext } from "../../../../../../auth";
import { format } from "date-fns";
import {
  SubmitFnType,
  FormWrapper,
  MetaDataType,
  ClearCacheProvider,
  usePopupContext,
  GradientButton,
} from "@acuteinfo/common-base";
import { RetrieveFormConfigMetaData } from "./discountingFormMetadata";

export const RetrievePara: FC<{
  getData: any;
  onClose?: any;
  open: boolean;
  function_ID: any;
  doc_sub_type: any;
}> = ({ onClose, getData, open, function_ID, doc_sub_type }) => {
  const { authState } = useContext(AuthContext);
  const formRef = useRef<any>(null);
  const { MessageBox } = usePopupContext();
  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag
  ) => {
    delete data["RETRIEVE"];
    if (actionFlag === "RETRIEVE") {
      if (Boolean(data["FROM_TRAN_DT"])) {
        data["A_FROMDATE"] = format(
          new Date(data["FROM_TRAN_DT"]),
          "dd/MMM/yyyy"
        );
      }
      if (Boolean(data["TO_TRAN_DT"])) {
        data["A_TODATE"] = format(new Date(data["TO_TRAN_DT"]), "dd/MMM/yyyy");
      }
      data["A_COMP_CD"] = authState?.companyID;
      data["A_BRANCH_CD"] = authState?.user?.branchCode;
      data["A_DOC_SUB_TYPE"] = doc_sub_type ?? "";
      data["A_FUNCTION"] = function_ID ?? "";
      data["A_FLAG"] = data["PARA_TYPE"];
      data["A_REF_NO"] = data["REF_NO"] || "";
      getData.mutate(data, {
        onSuccess: (res) => {
          if (!res || (Array.isArray(res) && res.length === 0)) {
            MessageBox({
              messageTitle: "ValidationFailed",
              message: "No Data Found",
              icon: "WARNING",
            });
          } else {
            onClose();
          }
        },
      });

      endSubmit(true);
      onClose();
    }
  };

  return (
    <>
      <>
        <Dialog
          open={open}
          PaperProps={{
            style: {
              overflow: "hidden",
            },
          }}
          maxWidth="xl"
        >
          <>
            <FormWrapper
              key={`retrieveForm`}
              metaData={RetrieveFormConfigMetaData as unknown as MetaDataType}
              initialValues={{
                FROM_TRAN_DT: authState.workingDate,
                TO_TRAN_DT: authState.workingDate,
              }}
              onSubmitHandler={onSubmitHandler}
              formStyle={{
                background: "white",
              }}
              onFormButtonClickHandel={(id, dependent) => {
                if (id === "RETRIEVE") {
                  let event: any = { preventDefault: () => {} };
                  // if (mutation?.isLoading) {
                  formRef?.current?.handleSubmit(event, "RETRIEVE");
                  // }
                }
              }}
              ref={formRef}
            >
              {({ isSubmitting, handleSubmit }) => (
                <>
                  <GradientButton onClick={onClose} color="primary">
                    {"Close"}
                  </GradientButton>
                </>
              )}
            </FormWrapper>
          </>
        </Dialog>
      </>
    </>
  );
};

export const RetrieveForm = ({
  getData,
  onClose,
  open,
  function_id,
  doc_sub_type,
}) => {
  return (
    <ClearCacheProvider>
      <RetrievePara
        getData={getData}
        onClose={onClose}
        open={open}
        function_ID={function_id}
        doc_sub_type={doc_sub_type}
      />
    </ClearCacheProvider>
  );
};
