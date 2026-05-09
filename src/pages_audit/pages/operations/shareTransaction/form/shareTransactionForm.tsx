import { Alert, FormWrapper, MetaDataType } from "@acuteinfo/common-base";
import { Box, Grid } from "@mui/material";
import EnfinityLoader from "components/common/loader/EnfinityLoader";
import { t } from "i18next";
import PayslipNeftDialog from "./payslipNeftDialog";
import { shareTransactionFormMetaData } from "./shareTransactionFormMetaData";
import useShareTrnForm from "./useShareTrnForm";

const ShareTransactionForm = ({
  shareTrnFormRef,
  setAccountDetails,
  mode,
  result,
}) => {
  const {
    shareTrnParameters,
    isError,
    error,
    handleValidateShareTrnForm,
    initialValues,
    docCD,
    MessageBox,
    authState,
    isOpenDDNeft,
    setIsOpenDDNeft,
    popUpRef,
    handleSubmitShareTrnForm,
    isLoadingOnSave,
  } = useShareTrnForm({ setAccountDetails, mode, shareTrnFormRef });

  return (
    <>
      <Box sx={{ position: "relative" }}>
        <EnfinityLoader
          loading={shareTrnParameters?.isLoading || isLoadingOnSave}
        />
        {isError && (
          <Grid item xs={12}>
            <Alert
              severity="error"
              errorMsg={(error as any)?.error_msg ?? t("Somethingwenttowrong")}
              errorDetail={(error as any)?.error_detail ?? ""}
              color="error"
            />
          </Grid>
        )}
        <FormWrapper
          ref={shareTrnFormRef}
          onSubmitHandler={handleValidateShareTrnForm}
          initialValues={initialValues}
          key={"acct-mst-main-tab-form" + shareTrnParameters?.data}
          metaData={shareTransactionFormMetaData as MetaDataType}
          formStyle={{}}
          formState={{
            ALLOW_EDITBRANCH: shareTrnParameters?.data?.[0]?.ALLOW_EDITBRANCH,
            docCD,
            MessageBox,
            acctDtlReqPara: {
              ACCT_CD: {
                ACCT_TYPE: "ACCT_TYPE",
                BRANCH_CD: "BRANCH_CD",
                SCREEN_REF: docCD ?? "",
              },
              REV_ACCT_CD: {
                ACCT_TYPE: "REV_ACCT_TYPE",
                BRANCH_CD: "REV_BRANCH_CD",
                SCREEN_REF: docCD ?? "",
              },
            },
          }}
          hideHeader={true}
          displayMode={mode}
          controlsAtBottom={false}
          setDataOnFieldChange={async (action, payload, ...data) => {
            if (action === "ACCT_DATA") {
              setAccountDetails((prev) => {
                console.log({ prev });
                return {
                  ...prev,
                  requestData: payload?.requestData,
                };
              });
            } else if (action === "OPP_ACCT_DATA") {
              setAccountDetails((prev) => {
                console.log({ prev });
                return {
                  ...prev,
                  oppAcctData: payload?.oppAcctData,
                };
              });
            } else if (action === "TYPE_CD") {
              setAccountDetails((prev) => {
                console.log({ prev });
                return {
                  ...prev,
                  type_cd: payload?.type_CD,
                };
              });
            }
          }}
        />

        {/* Open NEFT/DD form */}
        <PayslipNeftDialog
          authState={authState}
          docCD={docCD}
          isOpenDDNeft={isOpenDDNeft}
          setIsOpenDDNeft={setIsOpenDDNeft}
          popUpRef={popUpRef}
          handleSubmitShareTrnForm={handleSubmitShareTrnForm}
        />
      </Box>
    </>
  );
};

export default ShareTransactionForm;
