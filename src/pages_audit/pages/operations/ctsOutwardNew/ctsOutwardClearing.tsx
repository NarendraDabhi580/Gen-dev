import { FC, Fragment } from "react";
import { CTSOutwardClearingFormMetaData } from "./allMetaData/metaData";

import {
  ActionTypes,
  Alert,
  ClearCacheProvider,
  extractMetaData,
  FormWrapper,
  LoaderPaperComponent,
  MetaDataType,
  RemarksAPIWrapper,
} from "@acuteinfo/common-base";
import { t } from "i18next";
import { AddNewBankMasterForm } from "./components/addNewBank";
import CtsOutWardTable from "./components/ctsOutwardTable";
import JointDetailsSection from "./components/JointDetailsSection";
import { RetrieveClearingForm } from "./components/retrieveClearing";
import useCtsOutwardEntry from "./Hooks/useCtsOutwardEntry";
import { getGridRowData } from "components/agGridTable/utils/helper";

const actions: ActionTypes[] = [
  {
    actionName: "view-details",
    actionLabel: t("ViewDetail"),
    multiple: undefined,
    rowDoubleClick: true,
  },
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

const CtsOutwardClearingForm: FC<{
  zoneTranType: any;
}> = ({ zoneTranType }) => {
  const {
    data,
    slipData,
    isLoading,
    isSlipLoading,
    isFetching,
    getOutwardClearingData,
    isError,
    deleteMutation,
    error,
    formMode,
    mutationOutward,
    initialValue,
    slipFormDataRef,
    wrapperSubmitHandler,
    setDataOnFieldChange,
    MessageBox,
    handleDisableButton,
    docCD,
    gridApi,
    myFormRef,
    gridData,
    isJointDtlExpand,
    setCurrentAction,
    setJointDtlExpand,
    authState,
    setOpenAddBankForm,
    setBankData,
    handleCustomCellKeyDown,
    setCurrentRowIndex,
    chequeReqData,
    chequeDetailData,
    isOpenAddBankForm,
    bankData,
    handleCloseAddBankModal,
    isOpenRetrieve,
    handleCloseRetriveClearing,
    isDeleteRemark,
    SetDeleteRemark,
    handleDeleteRemarkClose,
    ActionBTNs,
    currentRowIndex,
    currencyRef,
  } = useCtsOutwardEntry({ zoneTranType });
  return (
    <Fragment>
      {!data ||
      !slipData ||
      isLoading ||
      isSlipLoading ||
      isFetching ||
      getOutwardClearingData.isLoading ? (
        // {isLoading || isFetching || getOutwardClearingData.isLoading ? (
        <div style={{ height: 100, paddingTop: 10 }}>
          <div style={{ padding: 10 }}>
            <LoaderPaperComponent />
          </div>
        </div>
      ) : (
        <>
          {(isError ||
            getOutwardClearingData?.isError ||
            deleteMutation.isError) && (
            <Alert
              severity="error"
              errorMsg={
                error?.error_msg ??
                getOutwardClearingData?.error?.error_msg ??
                deleteMutation?.error?.error_msg ??
                "Unknow Error"
              }
              errorDetail={
                error?.error_detail ??
                getOutwardClearingData?.error?.error_detail ??
                deleteMutation?.error?.error_detail ??
                ""
              }
              color="error"
            />
          )}
          <FormWrapper
            focusScopeId="cts"
            key={
              "CTSOutwardForm" +
              formMode +
              mutationOutward?.isSuccess +
              zoneTranType
            }
            metaData={
              extractMetaData(
                CTSOutwardClearingFormMetaData,
                formMode
              ) as MetaDataType
            }
            initialValues={initialValue}
            onSubmitHandler={async (data: any, _, endSubmit, __, action) => {
              //@ts-ignore
              endSubmit(true);
              slipFormDataRef.current = data;
              if (action === "CHEQUEDTL") {
                await wrapperSubmitHandler(false);
                let totalAmount = 0;
                let totalSlipAmount = parseFloat(data?.AMOUNT ?? 0);
                const rowData = getGridRowData(gridApi);

                // Calculate total entered amount in the grid
                gridApi.current.forEachNode((node) => {
                  totalAmount += parseFloat(node.data?.AMOUNT ?? 0);
                });
                const totalPendingAmount = Number(
                  (totalSlipAmount - totalAmount).toFixed(2)
                );

                if (totalPendingAmount > 0 && rowData?.[0]?.AMOUNT) {
                  const btn = await MessageBox({
                    message: t("PleaseCheckAmount"),
                    messageTitle: t("ValidationFailed"),
                    icon: "ERROR",
                    buttonNames: ["Ok"],
                  });
                  if (btn === "Ok") {
                    const element = document.getElementById(
                      "ctsOWClearing/AMOUNT"
                    );
                    if (element) {
                      setTimeout(() => {
                        (element as HTMLInputElement)?.focus();
                      }, 300);
                    }
                  }
                }
              }
            }}
            setDataOnFieldChange={setDataOnFieldChange}
            //@ts-ignore
            displayMode={formMode}
            formStyle={{
              background: "white",
              width: "100%",
              padding: "05px",
            }}
            formState={{
              ZONE_TRAN_TYPE: zoneTranType,
              MessageBox: MessageBox,
              handleDisableButton: handleDisableButton,
              docCD: docCD,
              gridApi: gridApi,
              acctDtlReqPara: {
                ACCT_CD: {
                  ACCT_TYPE: "ACCT_TYPE",
                  BRANCH_CD: "BRANCH_CD",
                  SCREEN_REF: docCD ?? "",
                },
              },
            }}
            ref={myFormRef}
          >
            {({ isSubmitting }) => ActionBTNs(isSubmitting)}
          </FormWrapper>

          {formMode === "new" ? (
            <JointDetailsSection
              actions={actions}
              gridData={gridData}
              isJointDtlExpand={isJointDtlExpand}
              mutationOutward={mutationOutward}
              setCurrentAction={setCurrentAction}
              setJointDtlExpand={setJointDtlExpand}
            />
          ) : null}
          <div>
            <CtsOutWardTable
              gridApi={gridApi}
              defaultView={formMode}
              formState={myFormRef}
              authState={authState}
              setOpenAddBankForm={setOpenAddBankForm}
              setBankData={setBankData}
              data={data}
              getOutwardClearingData={getOutwardClearingData}
              handleCustomCellKeyDown={handleCustomCellKeyDown}
              setCurrentRowIndex={setCurrentRowIndex}
              zoneTranType={zoneTranType}
              chequeReqData={chequeReqData}
              isLoading={isLoading}
              chequeDetailData={chequeDetailData}
              currencyRef={currencyRef}
            />
          </div>
          {isOpenAddBankForm ? (
            <AddNewBankMasterForm
              docCD={docCD}
              zoneTranType={zoneTranType}
              isOpen={isOpenAddBankForm}
              bankData={bankData}
              onClose={handleCloseAddBankModal}
              gridApi={gridApi}
              currentRowIndex={currentRowIndex}
            />
          ) : null}
          {isOpenRetrieve ? (
            <RetrieveClearingForm
              zoneTranType={zoneTranType}
              onClose={handleCloseRetriveClearing}
              bussinesDateData={data}
            />
          ) : null}
          {isDeleteRemark && (
            <RemarksAPIWrapper
              TitleText={
                zoneTranType === "S"
                  ? t("EnterRemovalRemarksForCTSOWCLEARING", {
                      docCD: docCD,
                      interpolation: { escapeValue: false },
                    })
                  : t("EnterRemovalRemarksINWARDRETURNENTRY", {
                      docCD: docCD,
                      interpolation: { escapeValue: false },
                    })
              }
              onActionNo={() => SetDeleteRemark(false)}
              onActionYes={handleDeleteRemarkClose}
              isEntertoSubmit={true}
              AcceptbuttonLabelText="Ok"
              CanceltbuttonLabelText="Cancel"
              open={isDeleteRemark}
              defaultValue={
                zoneTranType === "S"
                  ? "WRONG ENTRY FROM CTS O/W CLEARING (TRN/559)"
                  : "WRONG ENTRY FROM INWARD RETURN ENTRY (TRN/028)"
              }
              rows={undefined}
            />
          )}
        </>
      )}
    </Fragment>
  );
};

export const CtsOutwardClearingFormWrapper = ({ zoneTranType }) => {
  return (
    <ClearCacheProvider>
      <CtsOutwardClearingForm
        key={zoneTranType + "-CtsOutwardClearingForm"}
        zoneTranType={zoneTranType}
      />
    </ClearCacheProvider>
  );
};
