import {
  Alert,
  FormWrapper,
  GradientButton,
  InitialValuesType,
  LoaderPaperComponent,
  MetaDataType,
  queryClient,
  SubmitFnType,
  usePopupContext,
} from "@acuteinfo/common-base";
import { Grid } from "@mui/material";
import { AuthContext } from "pages_audit/auth";
import { useContext, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { lockerVisitEntry } from "./lockerVisitEntryMetadata";
import { useMutation, useQuery } from "react-query";
import * as API from "./api";
import { format } from "date-fns";
import { enqueueSnackbar } from "notistack";

export const LockerVisitEntry = () => {
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const { t } = useTranslation();
  const { data, isError, error } = useQuery<any, any>(
    ["signatureButtonStauts"],
    () =>
      API.signatureButtonStauts({
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user?.branchCode ?? "",
        WORKING_DATE: authState?.workingDate ?? "",
      })
  );
  const visitEntryValidation = useMutation(
    "visitEntryValidation",
    API.visitEntryCheckInRequest,
    {
      onSuccess: (data) => {
        enqueueSnackbar(data?.[0]?.MESSAGE, {
          variant: "success",
        });
        CloseMessageBox();
      },
      onError: (error: any) => {
        CloseMessageBox();
      },
    }
  );

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag
  ) => {
    endSubmit(true);

    const payload = {
      COMP_CD: authState?.companyID ?? "",
      BRANCH_CD: authState?.user?.branchCode ?? "",
      REMARKS: data?.REMARKS,
      OPER_STATUS: data?.OPER_STATUS,
    };
    const isNewRow = data?.OPER_STATUS === "I";
    const request = {
      _isNewRow: isNewRow,
      LOCK_ROOM_VISITOR_ENTRY: {
        isNewRow: isNewRow
          ? [
              {
                ...payload,
                TRAN_DT: format(new Date(), "dd/MMM/yyyy"),
                PERSON_NAME: data?.PERSON_NAME,
                ST_TIME: format(new Date(), "dd-MMM-yyyy HH:mm:ss"),
              },
            ]
          : [],
        isUpdatedRow: isNewRow
          ? []
          : [
              {
                ...payload,
                CL_TIME: format(new Date(), "dd-MMM-yyyy HH:mm:ss"),
                TRAN_CD: data?.TRAN_CD,
                _UPDATEDCOLUMNS: ["REMARKS", "OPER_STATUS", "CL_TIME"],
                _OLDROWVALUE: {
                  REMARKS: data?.OLDREMARKS,
                  OPER_STATUS: data?.OLDOPERSTATUS,
                },
              },
            ],
        isDeleteRow: [],
      },
    };
    const buttonName = await MessageBox({
      messageTitle: "Confirmation",
      message: "ProceedData",
      buttonNames: ["Yes", "No"],
      icon: "CONFIRM",
      loadingBtnName: ["Yes"],
    });
    if (buttonName === "Yes") {
      visitEntryValidation?.mutate(request);
    }
  };

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["signatureButtonStauts"]);
    };
  }, []);

  return (
    <>
      {((error && isError) || visitEntryValidation?.isError) && (
        <Alert
          severity="error"
          errorMsg={
            error?.error_msg ||
            visitEntryValidation?.error?.error_msg ||
            t("Somethingwenttowrong")
          }
          errorDetail={
            error?.error_detail || visitEntryValidation?.error?.error_detail
          }
          color="error"
        />
      )}

      {visitEntryValidation?.isLoading ? (
        <Grid item lg={12} md={12} xl={12} xs={12}>
          <LoaderPaperComponent />
        </Grid>
      ) : (
        <FormWrapper
          key={`lockerVisitEntryForm`}
          metaData={lockerVisitEntry as MetaDataType}
          initialValues={
            {
              TRAN_DT: authState?.workingDate ?? "",
              CL_TIME: format(new Date(), "HH:mm:ss"),
              ST_TIME: format(new Date(), "HH:mm:ss"),
            } as InitialValuesType
          }
          onSubmitHandler={onSubmitHandler}
          formState={{
            MessageBox: MessageBox,
            flag: data?.[0]?.VISIBLE_SIGNBTN ?? "",
          }}
          formStyle={{ background: "white", padding: "15px" }}
        >
          {({ isSubmitting, handleSubmit }) => (
            <>
              <GradientButton
                onClick={(event) => {
                  handleSubmit(event, "Save");
                }}
                color="primary"
                shortcut="alt"
                eventKey="s"
              >
                {t("Save")}
              </GradientButton>
            </>
          )}
        </FormWrapper>
      )}
    </>
  );
};
