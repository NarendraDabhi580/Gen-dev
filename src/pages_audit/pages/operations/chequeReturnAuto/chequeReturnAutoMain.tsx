import {
  ActionTypes,
  Alert,
  ClearCacheProvider,
  FileUploadControl,
  FormWrapper,
  GradientButton,
  GridMetaDataType,
  GridWrapper,
  MetaDataType,
  SubmitFnType,
  usePopupContext,
} from "@acuteinfo/common-base";
import { returnChequeFormMetaData } from "./chqReturnFormMetadata";
import { useCallback, useContext, useRef, useState } from "react";
import { AuthContext } from "pages_audit/auth";
import { useLocation } from "react-router-dom";
import {
  focusMetaField,
  getdocCD,
  handleDisplayMessages,
} from "components/utilFunction/function";
import { t } from "i18next";
import { Dialog, Box } from "@mui/material";
import { buildFileUploadFormData } from "utils/helper";
import { useMutation } from "react-query";
import { gridMetadata } from "./gridMetadata";
import { errLoggridMetadata } from "./errLogGridMetadata";
import { getGridData, saveprocceed, uploadFileData } from "./api";
import { CUSTOM_DATE_FORMAT } from "components/utilFunction/constant";
import { format } from "date-fns";
import { enqueueSnackbar } from "notistack";
import { isEmpty } from "lodash";

const actions: ActionTypes[] = [
  {
    actionName: "close",
    actionLabel: "close",
    alwaysAvailable: true,
    multiple: undefined,
    shortcut: "alt",
    eventKey: "c",
  },
];

const ChequeReturnAuto = () => {
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [isProceed, setIsProceed] = useState<boolean>(false);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const gridRef = useRef<any>();
  const [btnVisibility, setBtnVisibility] = useState<"Y" | "N">("N");
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isErrLogOpen, setIsErrLogOpen] = useState(false);
  const [data, setData] = useState<any>([]);

  const formRef = useRef<any>(null);

  /* -------------------- Mutation -------------------- */
  const gridData: any = useMutation(getGridData, {
    onSuccess: (data) => {},
  });
  const uploadMutation: any = useMutation(uploadFileData, {
    onError: async (error: any, variables: any) => {
      CloseMessageBox();
      setIsImportOpen(false);
      // setIsProceed(true);
    },
    onSuccess: async (data) => {
      setData(data);
      setIsImportOpen(false);
      CloseMessageBox();
      if (!data?.length) {
        await MessageBox({
          messageTitle: "NoDataFound",
          message: "NoRecordFound",
          icon: "INFO",
        });
      } else {
        MessageBox({
          messageTitle: "Success",
          message: "dataImportedSuccessfully",
          icon: "SUCCESS",
          buttonNames: ["Ok"],
        });
      }

      setIsProceed(true);
    },
  });
  const saveMutation: any = useMutation(saveprocceed, {
    onError: async (error: any, variables: any) => {
      CloseMessageBox();
    },
    onSuccess: async (data) => {
      if (data) {
        const msg: any = await handleDisplayMessages(data, MessageBox);
        if (!isEmpty(msg)) {
          const buttonName = await MessageBox({
            messageTitle: msg?.O_MSG_TITLE?.length
              ? msg?.O_MSG_TITLE
              : "Success",
            message: msg?.O_MESSAGE ?? "",
            icon: "SUCCESS",
          });
          if (buttonName === "Ok") {
            setIsProceed(false);
            setData([]);
            formRef.current?.handleFormReset?.(
              { preventDefault: () => {} },
              "Reset"
            );
          }
        }
      }
    },
  });

  /* -------------------- Helpers -------------------- */
  const showErrorAndFocus = async (field: string, msg: string) => {
    await MessageBox({
      messageTitle: "HOBranchValidMessageTitle",
      message: msg,
      icon: "ERROR",
      buttonNames: ["Ok"],
    });
    focusMetaField(returnChequeFormMetaData, field);
  };

  const uploadFile = async (base64Object: any) => {
    const reqPara = await formRef.current?.handleSubmit?.(
      { preventDefault: () => {} },
      "VALIDATE"
    );
    const { data } = reqPara;
    const formData = buildFileUploadFormData({
      base64Object,
      customRequestFields: {
        SCRIPT_TXT: base64Object?.[0]?.blob,
        FILE_FORMAT: base64Object?.[0]?.fileExt,
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user?.branchCode,
        TRAN_CD: btnVisibility,
        CLG_TRN_CD: data?.TRAN_CD,
        FROM_DATE: data?.FROM_DT,
        TO_DATE: data?.TO_DATE,
        CTS: btnVisibility,
        TRAN_TYPE_DESC: data?.CLEARING_TYPE,
        ...data,
      },
    });
    const btnName = await MessageBox({
      message: t("AreYouSureToInsertTheFileData"),
      messageTitle: "Confirmation",
      buttonNames: ["Yes", "No"],
      loadingBtnName: ["Yes"],
      icon: "CONFIRM",
    });
    if (btnName === "Yes") {
      uploadMutation.mutate(formData);
    }
  };

  /* -------------------- Handlers -------------------- */
  const onSubmitHandler: SubmitFnType = async (
    data: any,
    _,
    endSubmit,
    __,
    actionFlag
  ) => {
    data.MICR_PARA = data?.MICR_PARA === true ? "Y" : "N";
    data.FROM_DT = data?.FROM_DT
      ? format(
          new Date(data?.FROM_DT ?? ""),
          CUSTOM_DATE_FORMAT?.APP_DATE_FORMAT
        )
      : "";
    data.TO_DATE = data?.TO_DATE
      ? format(
          new Date(data?.TO_DATE ?? ""),
          CUSTOM_DATE_FORMAT?.APP_DATE_FORMAT
        )
      : "";
    endSubmit(true);

    if (actionFlag !== "VALIDATE" || btnVisibility === "Y") return;

    if (!data?.TRAN_CD)
      return showErrorAndFocus("TRAN_CD", "PleaseSelectConfi");

    if (!data?.TRAN_TYPE)
      return showErrorAndFocus("TRAN_TYPE", "selectTrntypeMsg");

    if (!data?.ZONE_CD)
      return showErrorAndFocus("ZONE_CD", "selectZoneToProcess");
  };

  const handleMainButton = async () => {
    const reqPara = await formRef.current?.handleSubmit?.(
      { preventDefault: () => {} },
      "VALIDATE"
    );
    if (
      btnVisibility === "N" &&
      reqPara?.data?.TRAN_CD &&
      reqPara?.data?.TRAN_TYPE &&
      reqPara?.data?.ZONE_CD
    ) {
      setIsImportOpen(true);
    }
    if (
      btnVisibility === "Y" &&
      reqPara?.data?.TRAN_CD &&
      reqPara?.data?.TRAN_TYPE &&
      reqPara?.data?.ZONE_CD
    ) {
      const { data } = reqPara;
      const formData = buildFileUploadFormData({
        base64Object: [
          {
            blob: "",
          },
        ],
        customRequestFields: {
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
          TRAN_CD: btnVisibility,
          CLG_TRN_CD: data?.TRAN_CD,
          FROM_DATE: data?.FROM_DT,
          TO_DATE: data?.TO_DATE,
          CTS: "Y",
          TRAN_TYPE_DESC: data?.CLEARING_TYPE,
          ...data,
        },
      });

      uploadMutation.mutate(formData);
    }
    if (data?.length && btnVisibility !== "Y") {
      setData([]);
    }
  };

  const setCurrentAction = useCallback((data) => {
    if (data?.name === "close") setIsErrLogOpen(false);
  }, []);

  const handleSave = async () => {
    const buttonName = await MessageBox({
      message: t("confirmGenerateOutwardReturnEntry"),
      messageTitle: "Confirmation",
      icon: "CONFIRM",
      loadingBtnName: ["Yes"],
      buttonNames: ["Yes", "No"],
    });
    if (buttonName !== "Yes") return;
    const reqPara = await formRef.current?.handleSubmit?.(
      { preventDefault: () => {} },
      "VALIDATE"
    );
    const modifiedData = data.map(({ TRAN_TYPE_DESC, ...rest }) => rest);

    let result = await gridRef?.current?.cleanData?.(true);

    const selectedRecords = (result || []).filter(
      (item) => item.SELECTED === "Y"
    );
    const payload = {
      CHEQUE_DATA: selectedRecords ?? [],
      COMP_CD: authState?.companyID,
      BRANCH_CD: authState?.user?.branchCode,
      SCREEN_REF: docCD,
      USER_LEVEL: authState?.role ?? "",
      ...reqPara?.data,
    };
    saveMutation.mutate({ ...payload });
  };
  const activeError = uploadMutation?.error || saveMutation?.error;
  const hasError = uploadMutation.isError || saveMutation.isError;
  return (
    <>
      <FormWrapper
        key={"cheque_return_auto_form"}
        ref={formRef}
        metaData={returnChequeFormMetaData as MetaDataType}
        initialValues={{}}
        formState={{
          clearData: () => {
            setData([]);
          },
        }}
        onSubmitHandler={onSubmitHandler}
        formStyle={{ background: "white" }}
        onFormDataChange={(_, field) =>
          field?.value &&
          setBtnVisibility(field?.optionData?.[0]?.CTS_APP ?? "N")
        }
      >
        {() => (
          <>
            <GradientButton onClick={handleMainButton}>
              {btnVisibility !== "Y" ? t("openFile") : t("fetchRetrieve")}
            </GradientButton>

            {isProceed && (
              <>
                <GradientButton
                  onClick={() => {
                    setIsErrLogOpen(true);
                    gridData?.mutate({
                      COMP_CD: authState?.companyID,
                      BRANCH_CD: authState?.user?.branchCode,
                      TRAN_CD: btnVisibility,
                    });
                  }}
                >
                  {t("errLog")}
                </GradientButton>

                <GradientButton disabled={!data?.length} onClick={handleSave}>
                  {t("Proceed")}
                </GradientButton>
              </>
            )}
          </>
        )}
      </FormWrapper>
      {hasError && (
        <Alert
          severity="error"
          color="error"
          errorMsg={activeError?.error_msg ?? t("SomethingWentWrong")}
          errorDetail={activeError?.error_detail}
        />
      )}

      <GridWrapper
        finalMetaData={gridMetadata as GridMetaDataType}
        data={data ?? []}
        setData={setData}
        loading={uploadMutation.isLoading}
        actions={[]}
        setAction={() => {}}
        variant="contained"
        ref={gridRef}
      />

      {/* -------- Import Dialog -------- */}
      <Dialog fullWidth maxWidth="md" open={isImportOpen}>
        <FileUploadControl
          editableFileName={false}
          allowMultipleFilesSelection={false}
          allowedExtensions={["txt", "csv", "TXT"]}
          maxAllowedSize={1024 * 1024 * 10}
          onClose={() => setIsImportOpen(false)}
          onUpload={(_, __, ___, base64) => uploadFile(base64)}
          gridProps={{}}
          defaultFileData={[]}
        />
      </Dialog>

      {/* -------- Error Log Dialog -------- */}
      <Dialog fullWidth maxWidth="lg" open={isErrLogOpen}>
        <Box padding={1}>
          <GridWrapper
            finalMetaData={errLoggridMetadata as GridMetaDataType}
            data={gridData?.data ?? []}
            setData={() => null}
            actions={actions}
            loading={gridData?.isloading}
            setAction={setCurrentAction}
            variant="contained"
            enableExport
          />
        </Box>
      </Dialog>
    </>
  );
};

export const ChequeReturnAutoMain = () => (
  <ClearCacheProvider>
    <ChequeReturnAuto />
  </ClearCacheProvider>
);
