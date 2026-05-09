import {
  ClearCacheProvider,
  extractMetaData,
  FormWrapper,
  GradientButton,
  LoaderPaperComponent,
  MetaDataType,
  queryClient,
  RemarksAPIWrapper,
  SubmitFnType,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { Dialog, Paper } from "@mui/material";
import {
  getGridRowData,
  validateGridAndGetData,
} from "components/agGridTable/utils/helper";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { DialogProvider } from "components/common/custom/DialogContext";
import { getdocCD } from "components/utilFunction/function";
import { t } from "i18next";
import { enqueueSnackbar } from "notistack";
import { AuthContext } from "pages_audit/auth";
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useMutation, useQuery } from "react-query";
import { useLocation } from "react-router-dom";
import * as API from "./api";
import { RejectConfirmation, setParentContext } from "./subsidyHelper";
import {
  SubsidyEntryAgGridMetadata,
  SubsidyEntryMasterFormMetaData,
} from "./SubsidyMasterFormMetaData";

const SubsidyMasterForm = ({
  closeDialog,
  defaultView,
  loading,
  isDataChangedRef,
  refresh,
}) => {
  const [formMode, setFormMode] = useState<string>(defaultView);
  const [isDeleteRemark, SetIsDeleteRemark] = useState(false);
  const [gridLoading, setGridLoading] = useState(false);
  const gridApiRef = useRef<any>();
  const formRef = useRef<any>(null);
  const isErrorFuncRef = useRef<any>(null);
  let currentPath = useLocation().pathname;
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const { state: rows }: any = useLocation();
  const [deletedRowsWithMsg, setdeletedRowsWithMsg] = useState<any[]>([]);
  const formData =
    rows?.retrieveData && Object.keys(rows?.retrieveData).length > 0
      ? rows?.retrieveData
      : rows?.[0]?.data || {};
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const label =
    utilFunction.getDynamicLabel(currentPath, authState?.menulistdata, true) ??
    "";

  const collectDeleteMsg = useCallback((SR_CD, val) => {
    setdeletedRowsWithMsg((prev) => {
      const updated = [...prev, { SR_CD, msg: val }];
      return updated;
    });
  }, []);

  const savemutation = useMutation(API.submitdata, {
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
    onSuccess: (data, variables) => {
      if (variables._isDeleteRow === true) {
        enqueueSnackbar(t("deleteSuccessfully"), {
          variant: "success",
        });
      } else {
        const message =
          defaultView === "new"
            ? t("RecordInsertedMsg")
            : t("RecordUpdatedMsg");
        enqueueSnackbar(message, {
          variant: "success",
        });
        CloseMessageBox();
      }
      refresh?.();
      isErrorFuncRef.current?.endSubmit(true);
      isDataChangedRef.current = true;
      closeDialog();
    },
  });
  const {
    data: initialData,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery<any, any>(
    ["getGriddata", authState?.user?.branchCode],
    async () =>
      await API.getGriddata({
        BRANCH_CD: formData?.BRANCH_CD ?? "",
        COMP_CD: formData?.COMP_CD ?? "",
        ACCT_TYPE: formData?.ACCT_TYPE ?? "",
        ACCT_CD: formData?.ACCT_CD ?? "",
      }),
    {
      enabled: false,
    }
  );

  // To reject all entry of subsidy
  const RejectAll = async (val, row) => {
    setGridLoading(true);
    const allData = getGridRowData(gridApiRef);
    // For grid flag boolean to Y/N conversion
    const GridData = allData?.map((row) => {
      return {
        ...row,
        ACTIVE_FLAG: row?.ACTIVE_FLAG ? "Y" : "N",
        CR_TO_PARTY: row?.CR_TO_PARTY ? "Y" : "N",
        USER_DEF_REMARKS: val,
      };
    });
    // Req payload creation
    const requestData = {
      ACTION: "",
      DETAILS_DATA: {
        isDeleteRow: [...GridData],
        isNewRow: [],
        isUpdatedRow: [],
      },
    };

    savemutation?.mutate({
      ...requestData,
    });
    setGridLoading(false);
  };

  // Submit event handler
  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit,
    setFieldError,
    actionFlag,
    _,
    deletedRowsWithMsg
  ) => {
    endSubmit(true);
    const result = validateGridAndGetData(gridApiRef);
    const isError = result?.isError ?? false;
    // No api call if grid has error or no data in new mode
    if (
      (defaultView === "new" &&
        (!result?.rowData || result?.rowData?.length === 0)) ||
      isError
    ) {
      return;
    }

    // Arent obj creation
    const parentData = {
      COMP_CD: authState?.companyID,
      BRANCH_CD: data?.BRANCH_CD,
      ACCT_TYPE: data?.ACCT_TYPE,
      ACCT_CD: data?.ACCT_CD,
      OTH_COMP_CD: authState?.companyID,
      OTH_BRANCH_CD: data.BRANCH_CD,
      OTH_ACCT_TYPE: data.ACCT_TYPE,
      OTH_ACCT_CD: data.ACCT_CD,
    };

    // Child obj creation with boolean to Y/N conversion for active and cr_to_party flag
    const GridData = result?.rowData?.map((row) => {
      return {
        TRF_BRANCH_CD: row?.TRF_BRANCH_CD,
        TRF_ACCT_TYPE: row?.TRF_ACCT_TYPE,
        TRF_COMP_CD: authState?.companyID,
        TRF_ACCT_CD: row?.TRF_ACCT_CD,
        TRF_ACCT_NM: row?.TRF_ACCT_NM,
        AMOUNT: row?.AMOUNT,
        REMARKS: row?.REMARKS,
        EFFECTIVE_DT: row?.EFFECTIVE_DT,
        EXPIRY_DT: row?.EXPIRY_DT,
        ACTIVE_FLAG: formMode === "edit" ? (row?.ACTIVE_FLAG ? "Y" : "N") : "Y",
        CR_TO_PARTY: formMode === "edit" ? (row?.CR_TO_PARTY ? "Y" : "N") : "N",

        SP_CD: "SUB ",
        ...parentData,
        ...(formMode === "edit" && row?.SR_CD
          ? {
              ENTERED_BY: row?.ENTERED_BY,
              SR_CD: row?.SR_CD,
              TYPE_CD: row?.TYPE_CD,
              _displaySequence: row?._displaySequence,
              CONFIRMED: row?.CONFIRMED,
            }
          : {}),
      };
    });
    // Old / New row comparison and devided into the updated, isnew, and deleted rows
    const updPara2 = utilFunction.transformDetailDataForDML(
      initialData ?? [],
      GridData ?? [],
      ["SR_CD"]
    );
    // 🔥 Direct logic to attach message into deleted rows
    if (updPara2?.isDeleteRow?.length && deletedRowsWithMsg?.length) {
      updPara2.isDeleteRow = updPara2?.isDeleteRow?.map((row) => {
        const found = deletedRowsWithMsg?.find(
          (d) => String(d?.SR_CD)?.trim() === String(row?.SR_CD)?.trim()
        );
        return found ? { ...row, USER_DEF_REMARKS: found?.msg } : row;
      });
    }
    // Api payload creation
    const requestData = {
      ACTION: formMode === "new" ? "INSERT" : "",
      _isNewRow: (updPara2?.isNewRow?.length ?? 0) > 0,
      ...parentData,
      DETAILS_DATA: {
        ...updPara2,
      },
    };

    isErrorFuncRef.current = {
      data: requestData,
      displayData,
      endSubmit,
      setFieldError,
    };

    // Confirmation popup
    const btnName = await MessageBox({
      message: "SaveData",
      messageTitle: "Confirmation",
      buttonNames: ["Yes", "No"],
      icon: "CONFIRM",
      loadingBtnName: ["Yes"],
    });

    // Api call on confirmation
    if (btnName === "Yes") {
      await savemutation?.mutate({
        ...requestData,
      });
      setGridLoading(false);
    }
  };

  // Data default setup on data load
  const updatedData = useMemo(() => {
    const source: any =
      formMode !== "new"
        ? initialData
        : [
            {
              TRF_BRANCH_CD: authState?.user?.branchCode ?? "",
              ACTIVE_FLAG: true,
            },
          ];

    return source?.map((item) => {
      const normalizeFlag = (value: any) =>
        value === "Y" ? true : value === "N" ? false : value;
      return {
        ...item,
        ...(formMode !== "new"
          ? {
              ACTIVE_FLAG: normalizeFlag(item?.ACTIVE_FLAG),
              CR_TO_PARTY: normalizeFlag(item?.CR_TO_PARTY),
            }
          : {}),
      };
    });
  }, [initialData, formMode === "view" ? "view" : null]);

  // AG Grid props setup
  const agGridProps = useMemo(
    () => ({
      id: `SubsidyGrid`,
      columnDefs:
        SubsidyEntryAgGridMetadata?.columns?.({
          authState,
          formState: {
            workingDate: authState?.workingDate ?? "",
            docCD: docCD ?? "",
            MessageBox,
          },
          formMode,
          updatedData,
          SetIsDeleteRemark,
        }) ?? [],
      rowData: updatedData,
    }),
    [authState, updatedData]
  );

  // To add new row in the grid
  const handleAddNewRow = () => {
    const result = validateGridAndGetData(gridApiRef);
    const isError = result?.isError ?? false;
    if (isError) {
      return;
    } else {
      gridApiRef?.current?.applyTransaction?.({
        add: [
          {
            TRF_BRANCH_CD: authState?.user?.branchCode ?? "",
            ACTIVE_FLAG: true,
          },
        ],
      });
    }
  };

  SubsidyEntryMasterFormMetaData.form.label = utilFunction.getDynamicLabel(
    currentPath,
    authState?.menulistdata,
    true
  );

  useEffect(() => {
    if (formData?.ROW_CD) {
      refetch();
    }
  }, [formData?.ROW_CD]);

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getGriddata", authState?.user?.branchCode]);
    };
  }, []);

  return (
    <Dialog
      open={true}
      PaperProps={{
        style: {
          overflow: "auto",
          width: "100%",
          height: "auto",
        },
      }}
      maxWidth="xl"
    >
      {!loading ? (
        <>
          <FormWrapper
            key={"subsidy-entry" + formMode}
            metaData={
              extractMetaData(
                SubsidyEntryMasterFormMetaData,
                formMode
              ) as MetaDataType
            }
            initialValues={{
              ...formData,
            }}
            onSubmitHandler={onSubmitHandler}
            displayMode={formMode}
            formStyle={{
              background: "white",
            }}
            ref={formRef}
            formState={{
              MessageBox: MessageBox,
              formMode: formMode,
              docCD: docCD,
              acctDtlReqPara: {
                ACCT_CD: {
                  ACCT_TYPE: "ACCT_TYPE",
                  BRANCH_CD: "BRANCH_CD",
                  SCREEN_REF: docCD ?? "",
                },
              },
            }}
          >
            {({ isSubmitting, handleSubmit }) => (
              <>
                {(formMode === "new" || formMode === "edit") && (
                  <GradientButton
                    onClick={(e) =>
                      handleSubmit(e, "Save", true, deletedRowsWithMsg)
                    }
                    color="primary"
                    shortcut="alt"
                    eventKey="s"
                  >
                    {t("Save")}
                  </GradientButton>
                )}

                {formMode === "view" && (
                  <GradientButton
                    onClick={() => setFormMode("edit")}
                    color="primary"
                    shortcut="alt"
                    eventKey="m"
                  >
                    {t("Edit")}
                  </GradientButton>
                )}

                {formMode === "view" && (
                  <GradientButton
                    onClick={() => {
                      setParentContext(null);
                      RejectConfirmation(SetIsDeleteRemark, MessageBox);
                    }}
                    color="primary"
                    shortcut="alt"
                    eventKey="r"
                  >
                    {t("Reject")}
                  </GradientButton>
                )}
                {isDeleteRemark && (
                  <RemarksAPIWrapper
                    TitleText={t("EnterRemovalRemarks", {
                      label,
                      interpolation: { escapeValue: false },
                    })}
                    onActionNo={() => SetIsDeleteRemark(false)}
                    onActionYes={(val, row) => RejectAll(val, row)}
                    isEntertoSubmit={true}
                    AcceptbuttonLabelText="Ok"
                    CanceltbuttonLabelText="Cancel"
                    open={isDeleteRemark}
                    rows={undefined}
                    isRequired={true}
                    defaultValue={t("WrongEntry", {
                      label: label?.toUpperCase(),
                      interpolation: { escapeValue: false },
                    })}
                    isLoading={gridLoading}
                    maxLength={300}
                  />
                )}
                <GradientButton
                  onClick={() => {
                    if (formMode === "edit") {
                      setFormMode("view");
                      setdeletedRowsWithMsg([]);
                    } else {
                      closeDialog();
                    }
                  }}
                  color="primary"
                  shortcut="alt"
                  eventKey="x"
                >
                  {formMode === "edit" ? t("Cancel") : t("Close")}
                </GradientButton>
              </>
            )}
          </FormWrapper>

          <AgGridTableWrapper
            agGridProps={agGridProps}
            gridConfig={SubsidyEntryAgGridMetadata?.GridMetaDataType}
            getGridApi={gridApiRef}
            autoSelectFirst={true}
            defaultView={"new"}
            newButtonLabel="Add Row"
            height={"calc(130vh - 85vh)"}
            gridContext={{
              docCD,
              screenRef: docCD,
              mode: formMode,
              authState,
              formRef,
              gridApiRef,
              acctDtlReqPara: {
                TRF_ACCT_CD: {
                  ACCT_TYPE: "TRF_ACCT_TYPE",
                  BRANCH_CD: authState?.user?.branchCode ?? "",
                  SCREEN_REF: docCD ?? "",
                },
              },
            }}
            loading={gridLoading}
            handleAddNewRow={handleAddNewRow}
            isNewButtonVisible={formMode !== "view"}
            hideHeader={formMode === "view"}
            // handleCustomCellKeyDown={() => {
            //   return true;
            // }}
          />
        </>
      ) : (
        <Paper sx={{ display: "flex", justifyContent: "center" }}>
          <LoaderPaperComponent />
        </Paper>
      )}
    </Dialog>
  );
};

const SubsidyMasterFormMain = ({
  closeDialog,
  defaultView,
  loading,
  isDataChangedRef,
  refresh,
}) => {
  return (
    <ClearCacheProvider>
      <DialogProvider>
        <div className="main">
          <SubsidyMasterForm
            isDataChangedRef={isDataChangedRef}
            defaultView={defaultView}
            closeDialog={closeDialog}
            loading={loading}
            refresh={refresh}
          />
        </div>
      </DialogProvider>
    </ClearCacheProvider>
  );
};
export default SubsidyMasterFormMain;
