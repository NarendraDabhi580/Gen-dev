import {
  ActionTypes,
  Alert,
  ClearCacheProvider,
  FormWrapper,
  LoaderPaperComponent,
  MetaDataType,
  RemarksAPIWrapper,
  extractMetaData,
  queryClient,
  usePopupContext,
} from "@acuteinfo/common-base";
import { AppBar, Dialog, DialogContent } from "@mui/material";
import { getdocCD } from "components/utilFunction/function";
import { format } from "date-fns";
import { t } from "i18next";
import { useSnackbar } from "notistack";
import { AuthContext } from "pages_audit/auth";
import {
  FC,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useMutation, useQuery } from "react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { getAccountSlipJoinDetail } from "../api";
import CtsOutWardTable from "../components/ctsOutwardTable";
import JointDetailsSection from "../components/JointDetailsSection";
import * as API from "./api";
import ChequeSignDialog from "./ChequeSignDialog";
import ConfHistoryDialogGrid from "./ConfHistoryDialogGrid";
import ConfirmationFormHeader from "./confirmationFormHeader";
import { CTSOutwardClearingConfirmMetaData } from "./ConfirmationMetadata";
import { setAgGridRowData } from "components/agGridTable/utils/helper";

const actions: ActionTypes[] = [
  {
    actionName: "close",
    actionLabel: t("Close"),
    multiple: undefined,
    rowDoubleClick: false,
    alwaysAvailable: true,
    shortcut: "alt",
    eventKey: "x",
  },
];

const CtsOutwardAndInwardReturnConfirm: FC<{
  zoneTranType: any;
  formMode?: any;
  rowsData?: any;
  onClose?: any;
  isDataChangedRef?: any;
  handlePrev?: any;
  handleNext?: any;
  currentIndex?: number;
  totalData?: number;
  formLabel?: any;
  chequeMicrVisible?: any;
  rowList?: any;
  selectedRowRef?: any;
}> = ({
  zoneTranType,
  formMode,
  rowsData,
  onClose,
  isDataChangedRef,
  handlePrev,
  handleNext,
  currentIndex = 1,
  totalData,
  formLabel,
  chequeMicrVisible,
  rowList,
  selectedRowRef,
}) => {
  const { authState } = useContext(AuthContext);
  const { enqueueSnackbar } = useSnackbar();
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [isDeleteRemark, SetDeleteRemark] = useState(false);
  const [isChequeSign, setIsChequeSign] = useState<any>(false);
  const [isConfHistory, setIsConfHistory] = useState<any>(false);
  const [isJointDtlExpand, setJointDtlExpand] = useState(false);
  const [localRowList, setLocalRowList] = useState<any[]>([]);

  const isInitializedRef = useRef(false);

  useEffect(() => {
    if (!isInitializedRef.current && Array.isArray(rowList)) {
      setLocalRowList(rowList);
      isInitializedRef.current = true;
    }
  }, [rowList]);

  let currentPath = useLocation().pathname;
  const docCD = getdocCD(currentPath, authState?.menulistdata);
  const gridApi = useRef();
  const formRef = useRef();

  //* upper form api
  const { data, isLoading, isFetching, isError, error } = useQuery<any, any>(
    ["getOutwardConfirmViewDetailData", rowsData?.TRAN_CD],
    () =>
      API.getOutwardConfirmViewDetailData({
        TRAN_CD: rowsData?.TRAN_CD,
        ENTERED_COMP_CD: rowsData?.ENTERED_COMP_CD ?? "",
        ENTERED_BRANCH_CD: rowsData?.ENTERED_BRANCH_CD ?? "",
        TRAN_TYPE: zoneTranType,
      })
  );
  useEffect(() => {
    if (gridApi.current && data?.length > 0) {
      const rowData = data?.map((item) => ({
        ...item,
        AMOUNT: item?.AMOUNT_D2,
      }));
      setAgGridRowData(gridApi, rowData);
    }
  }, [data, gridApi]);

  //* joint detail middle section api
  const { data: gridData, mutate }: any = useMutation(
    "getAccountSlipJoinDetail",
    getAccountSlipJoinDetail
  );

  //* in inward return entry cheque sign api
  const mutation: any = useMutation(
    "getInwardChequeSignFormData",
    API.getInwardChequeSignFormData,
    {
      onSuccess: (data) => {},
      onError: (error: any) => {},
    }
  );
  //* conf history button click grid api
  const confHistory: any = useMutation(
    "getConfirmHistoryData",
    API.getConfirmHistoryData,
    {
      onSuccess: (data) => {},
      onError: (error: any) => {},
    }
  );

  useEffect(() => {
    if (data?.length > 0) {
      let Apireq = {
        COMP_CD: authState?.companyID,
        ACCT_CD: data?.[0]?.ACCT_CD,
        ACCT_TYPE: data?.[0]?.ACCT_TYPE,
        BRANCH_CD: data?.[0]?.BRANCH_CD,
        GD_TODAY_DT: authState?.workingDate,
        SCREEN_REF: docCD,
      };
      mutate(Apireq);
    }
  }, [data]);

  const setCurrentAction = useCallback((data) => {
    if (data.name === "close") {
      setIsConfHistory(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getOutwardConfirmViewDetailData"]);
    };
  }, []);
  const isPending = (row) => row?.CONFIRMED !== "Y" && row?.REJECTED !== "Y";
  //* cts confirm button click api
  const confirmation: any = useMutation("ctsConfirmtion", API.ctsConfirmtion, {
    onSuccess: async (data) => {
      if (data[0]?.STATUS === "999") {
        await MessageBox({
          messageTitle: "ValidationFailed",
          message: data[0]?.MSG,
          buttonNames: ["Ok"],
          icon: "ERROR",
        });
      } else if (data[0]?.STATUS === "0") {
        enqueueSnackbar(t("ConfirmedSuccessfully"), {
          variant: "success",
        });
        isDataChangedRef.current = true;
        // ✅ 1. Create UPDATED list synchronously
        const updatedRowList = localRowList.map((row, idx) =>
          idx + 1 === currentIndex ? { ...row, CONFIRMED: "Y" } : row
        );

        // ✅ 2. Update state
        setLocalRowList(updatedRowList);

        // ✅ 3. Decide using UPDATED list (not state)
        const hasPending = updatedRowList.some(isPending);

        const hasPendingBeforeCurrent = updatedRowList
          .slice(0, currentIndex - 1)
          .some(isPending);

        if (!hasPending) {
          onClose(); // ✅ NOW IT WILL CLOSE
        } else if (hasPendingBeforeCurrent) {
          handlePrev();
        } else {
          handleNext();
        }
      }
      CloseMessageBox();
    },
    onError: (error: any) => {
      CloseMessageBox();
    },
  });

  //*  inward return confirm button click api
  const outWardAndInwardconfirmation: any = useMutation(
    "outWardAndInwardConfirmtion",
    API.outWardAndInwardConfirmtion,
    {
      onSuccess: async (data) => {
        enqueueSnackbar(data, {
          variant: "success",
        });
        isDataChangedRef.current = true;
        // ✅ 1. Create UPDATED list synchronously
        const updatedRowList = localRowList.map((row, idx) =>
          idx + 1 === currentIndex ? { ...row, CONFIRMED: "Y" } : row
        );

        // ✅ 2. Update state
        setLocalRowList(updatedRowList);

        // ✅ 3. Decide using UPDATED list (not state)
        const hasPending = updatedRowList.some(isPending);

        const hasPendingBeforeCurrent = updatedRowList
          .slice(0, currentIndex - 1)
          .some(isPending);

        if (!hasPending) {
          onClose(); // ✅ NOW IT WILL CLOSE
        } else if (hasPendingBeforeCurrent) {
          handlePrev();
        } else {
          handleNext();
        }
        CloseMessageBox();
      },
      onError: (error: any) => {
        CloseMessageBox();
      },
    }
  );
  const navigate = useNavigate();

  //* reject api call
  const deleteMutation: any = useMutation(API.outwardClearingConfigDML, {
    onError: (error: any) => {
      let errorMsg = "Unknown Error occured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      CloseMessageBox();
      SetDeleteRemark(false);
    },
    onSuccess: (data) => {
      enqueueSnackbar(t("RecordRemovedMsg"), {
        variant: "success",
      });
      isDataChangedRef.current = true;
      // ✅ 1. Create UPDATED list synchronously
      const updatedRowList = localRowList.map((row, idx) =>
        idx + 1 === currentIndex ? { ...row, REJECTED: "Y" } : row
      );

      // ✅ 2. Update state
      setLocalRowList(updatedRowList);

      // ✅ STEP 2: Remove from selectedRowRef + find index
      const rejectedTranCd = rowsData?.TRAN_CD;

      let removedIndex = -1;

      if (selectedRowRef?.current) {
        removedIndex = selectedRowRef.current.findIndex(
          (item) => item?.data?.TRAN_CD === rejectedTranCd
        );

        selectedRowRef.current = selectedRowRef.current.filter(
          (item) => item?.data?.TRAN_CD !== rejectedTranCd
        );
      }

      // ✅ STEP 3: If empty → close
      if (!selectedRowRef.current || selectedRowRef.current.length === 0) {
        onClose();
        CloseMessageBox();
        SetDeleteRemark(false);
        return;
      }

      // ✅ STEP 4: CALCULATE NEXT INDEX (NO indexRef)
      let nextIndex = currentIndex;

      if (removedIndex !== -1) {
        if (currentIndex > removedIndex + 1) {
          nextIndex = currentIndex - 1; // shift back
        }
        // if current deleted → same index (next item comes automatically)
      }

      // ✅ STEP 5: Boundaries fix
      if (nextIndex > selectedRowRef.current.length) {
        nextIndex = selectedRowRef.current.length;
      }

      if (nextIndex < 1) {
        nextIndex = 1;
      }

      // ✅ STEP 6: Navigate directly
      const nextRow = selectedRowRef.current[nextIndex - 1];

      navigate("view-detail", {
        state: {
          gridData: nextRow.data,
          index: nextIndex,
          formMode: "view",
        },
      });

      CloseMessageBox();
      SetDeleteRemark(false);
    },
  });

  const handleKeyDown = async (event) => {
    if (event.ctrlKey && (event.key === "D" || event.key === "d")) {
      event.preventDefault();
      if (rowsData?.CONFIRMED === "Y" && authState?.role < "2") {
        await MessageBox({
          messageTitle: t("ValidationFailed"),
          message: t("CannotDeleteConfirmedTransaction"),
          buttonNames: ["Ok"],
          icon: "ERROR",
        });
      } else if (
        new Date(rowsData?.TRAN_DT) < new Date(authState?.workingDate)
      ) {
        await MessageBox({
          messageTitle: t("ValidationFailed"),
          message: t("CannotDeleteBackDatedEntry"),
          buttonNames: ["Ok"],
          icon: "ERROR",
        });
      } else {
        SetDeleteRemark(true);
      }
    }
  };
  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
  }, []);

  const handleClickOnConfirmButton = async () => {
    if (authState?.user?.id === data?.[0]?.ENTERED_BY) {
      await MessageBox({
        messageTitle: t("InvalidConfirmation"),
        message: t("ConfirmRestrictMsg"),
        buttonNames: ["Ok"],
        icon: "ERROR",
      });
    } else {
      const buttonName = await MessageBox({
        messageTitle: t("Confirmation"),
        message:
          zoneTranType === "R" || zoneTranType === "W"
            ? "Return Reason(s):" +
              "\n" +
              data?.[0]?.REASON_CODE_DESCRIPTION +
              "\n" +
              t(
                t("DoYouWantToAllowTheTransaction") +
                  " - " +
                  "Slip No." +
                  data?.[0]?.SLIP_CD +
                  " " +
                  "?"
              )
            : t(
                t("DoYouWantToAllowTheTransaction") +
                  " - " +
                  "Slip No." +
                  data?.[0]?.SLIP_CD +
                  " " +
                  "?"
              ),
        buttonNames: ["Yes", "No"],
        loadingBtnName: ["Yes"],
        icon: "CONFIRM",
      });
      if (buttonName === "Yes") {
        if (zoneTranType === "S") {
          confirmation.mutate({
            ENTERED_COMP_CD: data?.[0]?.ENTERED_COMP_CD,
            ENTERED_BRANCH_CD: data?.[0]?.ENTERED_BRANCH_CD,
            BRANCH_CD: data?.[0]?.BRANCH_CD,
            TRAN_DT: data?.[0]?.TRAN_DT,
            TRAN_CD: data?.[0]?.TRAN_CD,
            ACCT_TYPE: data?.[0]?.ACCT_TYPE,
            ACCT_CD: data?.[0]?.ACCT_CD,
            ENTERED_BY: data?.[0]?.ENTERED_BY,
            AMOUNT: data?.[0]?.AMOUNT,
            SCREEN_REF: docCD,
          });
        } else {
          outWardAndInwardconfirmation.mutate({
            TRAN_CD: data?.[0]?.TRAN_CD,
            ENTERED_COMP_CD: data?.[0]?.ENTERED_COMP_CD,
            ENTERED_BRANCH_CD: data?.[0]?.ENTERED_BRANCH_CD,
          });
        }
      }
    }
  };

  const handleClickOnRejectButton = async () => {
    if (rowsData?.CONFIRMED === "Y" && authState?.role < "2") {
      await MessageBox({
        messageTitle: t("ValidationFailed"),
        message: t("CannotDeleteConfirmedTransaction"),
        buttonNames: ["Ok"],
        icon: "ERROR",
      });
    } else if (new Date(rowsData?.TRAN_DT) < new Date(authState?.workingDate)) {
      await MessageBox({
        messageTitle: t("ValidationFailed"),
        message: t("CannotDeleteBackDatedEntry"),
        buttonNames: ["Ok"],
        icon: "ERROR",
      });
    } else {
      SetDeleteRemark(true);
    }
  };

  //*
  const handleClickOnViewChequeButton = () => {
    mutation.mutate({
      COMP_CD: data?.[0]?.COMP_CD ?? authState?.companyID,
      ENTERED_BRANCH_CD: data?.[0]?.ENTERED_BRANCH_CD ?? "",
      BRANCH_CD: data?.[0]?.BRANCH_CD ?? "",
      ACCT_TYPE: data?.[0]?.ACCT_TYPE ?? "",
      ACCT_CD: data?.[0]?.ACCT_CD ?? "",
      TRAN_CD: data?.[0]?.CP_TRAN_CD ?? "",
      TRAN_DT: Boolean(data?.[0]?.TRAN_DT)
        ? format(new Date(data?.[0]?.TRAN_DT), "dd/MMM/yyyy")
        : "",
      WITH_SIGN: "N",
      WORKING_DATE: authState?.workingDate ?? "",
      USERNAME: authState?.user?.id ?? "",
      USERROLE: authState?.role ?? "",
      SCREEN_REF: docCD ?? "",
    });
    setIsChequeSign(true);
  };

  const handleClickOnConfHistory = () => {
    confHistory.mutate({
      TRAN_CD: rowsData?.TRAN_CD,
      ENTERED_COMP_CD: rowsData?.ENTERED_COMP_CD ?? "",
      ENTERED_BRANCH_CD: rowsData?.ENTERED_BRANCH_CD ?? "",
      TRAN_DT: rowsData?.TRAN_DT,
      SCREEN_REF: "OW_CLG",
    });
    setIsConfHistory(true);
  };

  const handleDeleteEntryOnYes = async (val, rows) => {
    const buttonName = await MessageBox({
      messageTitle: t("DeleteWarning"),
      message: t("DoYouWantDeleteRow"),
      buttonNames: ["Yes", "No"],
      defFocusBtnName: "Yes",
      loadingBtnName: ["Yes"],
      icon: "CONFIRM",
    });
    if (buttonName === "Yes") {
      deleteMutation.mutate({
        DAILY_CLEARING: {
          _isNewRow: false,
          _isDeleteRow: true,
          _isUpdateRow: false,
          ENTERED_COMP_CD: rowsData?.ENTERED_COMP_CD,
          ENTERED_BRANCH_CD: rowsData?.ENTERED_BRANCH_CD,
          TRAN_CD: rowsData?.TRAN_CD,
          CONFIRMED: rowsData?.CONFIRMED,
          ENTERED_BY: rowsData?.ENTERED_BY,
        },
        BRANCH_CD: data?.[0]?.BRANCH_CD,
        SR_CD: rowsData?.SR_NO,
        ACCT_TYPE: data?.[0]?.ACCT_TYPE,
        ACCT_CD: data?.[0]?.ACCT_CD,
        AMOUNT: data?.[0]?.AMOUNT,
        TRAN_DT: data?.[0]?.TRAN_DT,
        TRAN_CD: rowsData?.TRAN_CD,
        USER_DEF_REMARKS: val
          ? val
          : zoneTranType === "S"
          ? "WRONG ENTRY FROM CTS O/W CONFIRMATION (TRN/560)"
          : zoneTranType === "R"
          ? "WRONG ENTRY FROM INWARD RETURN CONFIRMATION(TRN/332)"
          : "WRONG ENTRY FROM OUTWARD RETURN CONFIRMATION(TRN/346)",

        ACTIVITY_TYPE:
          zoneTranType === "S"
            ? "CTS O/W CONFIRMATION (TRN/560)"
            : zoneTranType === "R"
            ? "INWARD RETURN CONFIRMATION(TRN/332)"
            : "OUTWARD RETURN CONFIRMATION(TRN/346)",
        DETAILS_DATA: {
          isNewRow: [],
          isDeleteRow: [
            {
              TRAN_CD: rowsData?.TRAN_CD,
            },
          ],
          isUpdatedRow: [],
        },
        _isDeleteRow: true,
      });
    }
  };

  return (
    <Fragment>
      <>
        <Dialog
          open={true}
          PaperProps={{
            style: {
              maxWidth: "90vw",
              overflowY: "hidden",
            },
          }}
          fullWidth
          onClose={onClose}
        >
          <ConfirmationFormHeader
            formLabel={formLabel}
            rowsData={rowsData}
            data={data}
            isLoading={isLoading}
            isFetching={isFetching}
            handleClickOnConfirmButton={handleClickOnConfirmButton}
            handleClickOnRejectButton={handleClickOnRejectButton}
            currentIndex={currentIndex}
            handlePrev={handlePrev}
            handleNext={handleNext}
            totalData={totalData}
            zoneTranType={zoneTranType}
            handleClickOnViewChequeButton={handleClickOnViewChequeButton}
            handleClickOnConfHistory={handleClickOnConfHistory}
            onClose={onClose}
            localRowList={localRowList}
          />
          <DialogContent sx={{ padding: "0px", maxHeight: "80vh" }}>
            {isLoading ? (
              <LoaderPaperComponent />
            ) : isError ||
              outWardAndInwardconfirmation?.isError ||
              deleteMutation?.isError ? (
              <>
                <div
                  style={{
                    paddingRight: "10px",
                    paddingLeft: "10px",
                    height: 100,
                    paddingTop: 10,
                  }}
                >
                  <AppBar position="relative" color="primary">
                    <Alert
                      severity="error"
                      errorMsg={
                        error?.error_msg ??
                        outWardAndInwardconfirmation?.error?.error_msg ??
                        deleteMutation?.error?.error_msg ??
                        "Unknow Error"
                      }
                      errorDetail={
                        error?.error_detail ??
                        outWardAndInwardconfirmation?.error_detail ??
                        deleteMutation?.error_detail ??
                        ""
                      }
                      color="error"
                    />
                  </AppBar>
                </div>
              </>
            ) : (
              <>
                <FormWrapper
                  key={"CTSOutwardClearingConfirm" + currentIndex}
                  metaData={
                    extractMetaData(
                      CTSOutwardClearingConfirmMetaData,
                      formMode
                    ) as MetaDataType
                  }
                  initialValues={data?.[0] ?? {}}
                  onSubmitHandler={() => {}}
                  //@ts-ignore
                  displayMode={formMode}
                  hideHeader={true}
                  formStyle={{
                    background: "white",
                    width: "100%",
                  }}
                  formState={{
                    ZONE_TRAN_TYPE: zoneTranType,
                  }}
                  ref={formRef}
                />
                <JointDetailsSection
                  actions={actions}
                  gridData={gridData?.[0]}
                  isJointDtlExpand={isJointDtlExpand}
                  mutationOutward={mutate}
                  setCurrentAction={setCurrentAction}
                  setJointDtlExpand={setJointDtlExpand}
                />

                <CtsOutWardTable
                  gridApi={gridApi}
                  defaultView={formMode}
                  authState={authState}
                  getOutwardClearingData={data}
                  zoneTranType={zoneTranType}
                  formState={formRef}
                  hiddenColumns={["DELETE_ROW"]}
                />

                {isDeleteRemark && (
                  <RemarksAPIWrapper
                    TitleText={
                      zoneTranType === "S"
                        ? t("EnterRemovalRemarksCTSOWCONFIRMATION", {
                            docCD: docCD,
                            interpolation: { escapeValue: false },
                          })
                        : zoneTranType === "R"
                        ? t("EnterRemovalRemarksINWARDRETURNCONFIRMATION", {
                            docCD: docCD,
                            interpolation: { escapeValue: false },
                          })
                        : t("EnterRemovalRemarksOUTWARDRETURNCONFIRMATION", {
                            docCD: docCD,
                            interpolation: { escapeValue: false },
                          })
                    }
                    label="RemovalRemarks"
                    isRequired={true}
                    onActionNo={() => SetDeleteRemark(false)}
                    onActionYes={handleDeleteEntryOnYes}
                    isEntertoSubmit={true}
                    AcceptbuttonLabelText="Ok"
                    CanceltbuttonLabelText="Cancel"
                    open={isDeleteRemark}
                    defaultValue={
                      zoneTranType === "S"
                        ? "WRONG ENTRY FROM CTS O/W CONFIRMATION (TRN/560)"
                        : zoneTranType === "R"
                        ? "WRONG ENTRY FROM INWARD RETURN CONFIRMATION(TRN/332)"
                        : "WRONG ENTRY FROM OUTWARD RETURN CONFIRMATION(TRN/346)"
                    }
                    rows={undefined}
                    preventSpecialChars={
                      sessionStorage.getItem("specialChar") || ""
                    }
                  />
                )}
              </>
            )}
            <>
              {isChequeSign ? (
                <ChequeSignDialog
                  onClose={onClose}
                  setIsChequeSign={setIsChequeSign}
                  mutation={mutation}
                />
              ) : null}
            </>
            <>
              {isConfHistory ? (
                <ConfHistoryDialogGrid
                  onClose={onClose}
                  confHistory={confHistory}
                  zoneTranType={zoneTranType}
                  actions={actions}
                  setCurrentAction={setCurrentAction}
                />
              ) : null}
            </>
          </DialogContent>
        </Dialog>
      </>
    </Fragment>
  );
};

export const CtsOutwardClearingConfirmForm = ({
  zoneTranType,
  handleDialogClose,
  isDataChangedRef,
  handlePrev,
  handleNext,
  currentIndexRef,
  totalData,
  formLabel,
  chequeMicrVisible,
  rowList,
  selectedRowRef,
}) => {
  const { state: rows } = useLocation();
  currentIndexRef.current = rows?.index;

  return (
    <ClearCacheProvider>
      <CtsOutwardAndInwardReturnConfirm
        zoneTranType={zoneTranType}
        formMode={rows?.formMode}
        rowsData={rows?.gridData}
        onClose={handleDialogClose}
        handlePrev={handlePrev}
        handleNext={handleNext}
        currentIndex={rows.index}
        isDataChangedRef={isDataChangedRef}
        totalData={totalData}
        formLabel={formLabel}
        chequeMicrVisible={chequeMicrVisible}
        rowList={rowList}
        selectedRowRef={selectedRowRef}
      />
    </ClearCacheProvider>
  );
};
