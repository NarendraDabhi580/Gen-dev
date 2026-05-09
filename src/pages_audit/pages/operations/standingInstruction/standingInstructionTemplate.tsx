import { useContext, useMemo, useRef, useState } from "react";
import { StandingInstructionMainMetaData } from "./metaData/metaData";
import { AuthContext } from "pages_audit/auth";
import { CircularProgress } from "@mui/material";
import {
  GradientButton,
  usePopupContext,
  extractMetaData,
  utilFunction,
  MetaDataType,
  FormWrapper,
  Alert,
  ClearCacheProvider,
  SubmitFnType,
} from "@acuteinfo/common-base";
import { useMutation, useQuery } from "react-query";

import * as API from "./api";
import { format } from "date-fns/esm";
import { enqueueSnackbar } from "notistack";
import { t } from "i18next";
import {
  getdocCD,
  handleDisplayMessages,
} from "components/utilFunction/function";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import SIAsExcutedGrid from "./siAsExcuted";
import SearchGrid from "./searchGrid";
import { StandingInstructionGridWrapper } from "./standingInsructionGrid";
import { cloneDeep } from "lodash";

const StandingInstruction = ({ defaultView }) => {
  const { authState } = useContext(AuthContext);
  const navigate = useNavigate();
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [siDetails] = useState<any>({
    SI_SDT: [{ COMP_CD: authState?.companyID }],
  });
  const isErrorFuncRef = useRef<any>(null);
  const formRef = useRef<any>(null);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  let currentPath = useLocation().pathname;
  const [disableButton, setDisableButton] = useState(false);
  const countRef = useRef(false);
  const validDataMutation = useMutation(API.validateStandingInstructionData, {
    onSuccess: async (data) => {
      if (data?.[0]?.O_STATUS === "0") {
        const btnName = await MessageBox({
          message: t("SaveData"),
          messageTitle: t("Confirmation"),
          buttonNames: ["Yes", "No"],
          icon: "CONFIRM",
          loadingBtnName: ["Yes"],
        });
        if (btnName === "Yes") {
          mutation.mutate({
            ...isErrorFuncRef.current?.data,
          });
        }
      } else if (data?.[0]?.O_STATUS === "999") {
        await handleDisplayMessages(data, MessageBox, {
          onYes: async () => {},
          onNo: () => {
            isErrorFuncRef.current?.endSubmit(true);
            return {};
          },
        });
        // const messages = data.map((item) => item.O_MESSAGE).join("\n");
        // MessageBox({
        //   messageTitle: t("ValidationFailed"),
        //   message: messages,
        //   icon: "ERROR",
        // });
      }
    },
    onError: (error: any) => {},
  });

  const mutation = useMutation(API.addStandingInstructionTemplate, {
    onError: (error: any) => {
      let errorMsg = t("Unknownerroroccured");
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
      CloseMessageBox();
    },
    onSuccess: (data) => {
      enqueueSnackbar(t("SIschedulegeneratedsuccessfully"), {
        variant: "success",
      });
      CloseMessageBox();
      formRef?.current?.handleFormReset({
        preventDefault: () => {},
      });
      countRef.current = !countRef?.current;
    },
  });

  const onSubmitHandler: SubmitFnType = (
    data: any,
    displayData: any,
    endSubmit,
    setFieldError
  ) => {
    endSubmit(true);

    const newData = data.SI_SDT;
    const oldData = [];
    const updatedNewData = newData
      ? newData.map((item) => {
          const selectedDate = new Date(item?.VALID_UPTO);
          selectedDate.setHours(new Date().getHours());
          selectedDate.setMinutes(new Date().getMinutes());
          selectedDate.setSeconds(new Date().getSeconds());
          const formattedDate = format(selectedDate, "dd/MM/yyyy HH:mm:ss");

          return {
            ...item,
            COMP_CD: authState?.companyID,
            VALID_UPTO: formattedDate,
          };
        })
      : [];

    let updPara2 = utilFunction.transformDetailDataForDML(
      oldData || [],
      updatedNewData || [],
      ["TRAN_CD"]
    );

    isErrorFuncRef.current = {
      data: {
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user?.branchCode,
        DEF_TRAN_CD: data.COMM_TYPE_DESC,
        DESCRIPTION: data.DESCRIPTION,
        _isNewRow: defaultView === "new",
        SI_SDT: {
          ...updPara2,
        },
      },
      displayData,
      endSubmit,
      setFieldError,
    };

    validDataMutation.mutate({
      START_DT: format(new Date(data.SI_SDT[0].START_DT), "dd/MMM/yyyy") ?? "",
      EXECUTE_DAY: data.SI_SDT[0].EXECUTE_DAY ?? "",
      SI_AMOUNT: data.SI_SDT[0].SI_AMOUNT ?? "",
      VALID_UPTO:
        format(new Date(data.SI_SDT[0].VALID_UPTO), "dd/MMM/yyyy") ?? "",
      WORKING_DATE: authState?.workingDate ?? "",
      USERNAME: authState?.user?.id ?? "",
      USERROLE: authState?.role ?? "",
    });
  };

  // Form label transformation for confirmation mode
  const transformedMetaData = useMemo(() => {
    const cloned: any = cloneDeep(StandingInstructionMainMetaData);
    let label = utilFunction.getDynamicLabel(
      currentPath,
      authState?.menulistdata,
      true
    );
    cloned.form.label = label ?? "";
    return cloned;
  }, [currentPath, authState?.menulistdata]);
  const handleButonDisable = (disable) => {
    setDisableButton(disable);
  };
  const disableBranchPara = useQuery<any, any>(
    ["getDisableDrBranchParams"],
    () =>
      API?.getDisableDrBranchParams({
        branchCD: authState?.user?.branchCode,
        companyID: authState?.access_token?.companyID,
      })
  );

  return (
    <>
      {validDataMutation?.error && (
        <Alert
          severity="error"
          errorMsg={
            validDataMutation?.error?.error_msg ?? t("Somethingwenttowrong")
          }
          errorDetail={validDataMutation?.error?.error_detail ?? ""}
          color="error"
        />
      )}
      <FormWrapper
        key={"standingInstructionForm" + defaultView + countRef.current}
        metaData={
          extractMetaData(transformedMetaData, defaultView) as MetaDataType
        }
        subHeaderLabel={`${t("EnteredBy")} : ${authState?.user?.id}`}
        displayMode={defaultView}
        onSubmitHandler={onSubmitHandler}
        initialValues={
          // data ?? {} ,
          defaultView === "new"
            ? {
                ...siDetails,
              }
            : { ...siDetails?.[0]?.data }
        }
        formStyle={{
          background: "white",
          height: "calc(100vh - 200px)",
          overflowY: "auto",
          overflowX: "hidden",
        }}
        formState={{
          MessageBox: MessageBox,
          docCd: docCD,
          authState: authState,
          handleButonDisable: handleButonDisable,
          ALLOW_EDITDRBRANCH:
            disableBranchPara?.data?.[0]?.ALLOW_EDITDRBRANCH ?? "Y",
          acctDtlReqPara: {
            CR_ACCT_CD: {
              ACCT_TYPE: "SI_SDT.CR_ACCT_TYPE",
              BRANCH_CD: "SI_SDT.CR_BRANCH_CD",
              SCREEN_REF: docCD,
            },
            DR_ACCT_CD: {
              ACCT_TYPE: "SI_SDT.DR_ACCT_TYPE",
              BRANCH_CD: "SI_SDT.BRANCH_CD",
              SCREEN_REF: docCD,
            },
          },
        }}
        ref={formRef}
      >
        {({ isSubmitting, handleSubmit }) => (
          <>
            <GradientButton
              onClick={(event) => {
                handleSubmit(event, "Save");
              }}
              disabled={isSubmitting || disableButton}
              endIcon={
                validDataMutation.isLoading ? (
                  <CircularProgress size={20} />
                ) : null
              }
              color={"primary"}
              shortcut="alt"
              eventKey="s"
            >
              {t("Save")}
            </GradientButton>
            <GradientButton
              onClick={(event) => {
                navigate("retrieve");
              }}
              disabled={isSubmitting}
              endIcon={
                validDataMutation.isLoading ? (
                  <CircularProgress size={20} />
                ) : null
              }
              color={"primary"}
              shortcut="alt"
              eventKey="r"
            >
              {t("Retrieve")}
            </GradientButton>
            <GradientButton
              onClick={(event) => {
                navigate("search");
              }}
              disabled={isSubmitting}
              endIcon={
                validDataMutation.isLoading ? (
                  <CircularProgress size={20} />
                ) : null
              }
              color={"primary"}
              shortcut="alt"
              eventKey="s"
            >
              {t("Search")}
            </GradientButton>
            <GradientButton
              onClick={(event) => {
                navigate("si-as-executed");
              }}
              disabled={isSubmitting}
              endIcon={
                validDataMutation.isLoading ? (
                  <CircularProgress size={20} />
                ) : null
              }
              color={"primary"}
            >
              {t("SIasExecuted")}
            </GradientButton>
          </>
        )}
      </FormWrapper>
      <Routes>
        <Route
          path="si-as-executed/*"
          element={
            <SIAsExcutedGrid open={true} onClose={() => navigate(".")} />
          }
        />
        <Route
          path="search/*"
          element={
            <SearchGrid
              open={true}
              onClose={() => navigate(".")}
              mainRefetch={{}}
            />
          }
        />
        <Route
          path="retrieve"
          element={
            <StandingInstructionGridWrapper
              closeDialog={() => navigate(".")}
              ALLOW_EDITDRBRANCH={
                disableBranchPara?.data?.[0]?.ALLOW_EDITDRBRANCH ?? ""
              }
            />
          }
        />
      </Routes>
    </>
  );
};

export const StandingInstructionFormWrapper = ({ defaultView = "new" }) => {
  return (
    <ClearCacheProvider>
      <StandingInstruction defaultView={defaultView} />
    </ClearCacheProvider>
  );
};
