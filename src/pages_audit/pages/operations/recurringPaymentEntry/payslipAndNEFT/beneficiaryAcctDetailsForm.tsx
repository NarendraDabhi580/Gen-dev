import { AuthContext } from "pages_audit/auth";
import { forwardRef, useContext, useEffect, useMemo, useState } from "react";
import { useQuery } from "react-query";
import { AddNewBeneficiaryDetail } from "../../rtgsEntry/addNewBeneficiaryAcDetail";
import * as API from "./api";
import { BeneficiaryAcctDetailsFormMetaData } from "./metaData/beneficiaryAcctDetailsMetada";
import { useTranslation } from "react-i18next";

import {
  LoaderPaperComponent,
  extractMetaData,
  queryClient,
  InitialValuesType,
  FormWrapper,
  MetaDataType,
  usePopupContext,
  Alert,
  GradientButton,
} from "@acuteinfo/common-base";
import { CircularProgress } from "@mui/material";
import { cloneDeep } from "lodash";
export const BeneficiaryAcctDetailsForm = forwardRef<any, any>(
  (
    {
      accountDetailsForBen,
      onSubmitHandler,
      defaultView,
      handleDialogClose,
      hideHeader,
      handleDisableButton,
      disableBtn,
    },
    ref: any
  ) => {
    const { MessageBox } = usePopupContext();
    const { authState } = useContext(AuthContext);
    const [openAuditTrail, setOpenAuditTrail] = useState<boolean>(false);
    const [isBenAuditTrailData, setIsBenAuditTrailData] = useState({});
    const { t } = useTranslation();
    const [formMode, setFormMode] = useState(defaultView);

    const {
      data: NEFTFlagsData,
      isLoading,
      isError,
      error,
    } = useQuery<any, any>(["getNEFTFlags"], () =>
      API.getNEFTFlags({
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: authState?.user?.branchCode ?? "",
      })
    );

    const onClose = () => {
      setOpenAuditTrail(false);
    };

    const handleBeneficiarySuccess = () => {
      // Clear cached queries for beneficiary data to fetch fresh options
      queryClient.removeQueries(["getRtgsBenfDtlList"]);
      queryClient.invalidateQueries(["getRtgsBenfDtlList"]);
    };

    useEffect(() => {
      return () => {
        queryClient.removeQueries(["getNEFTFlags"]);
      };
    }, []);

    //Form Header title
    const clonedMetaData = useMemo(() => {
      const cloned = cloneDeep(BeneficiaryAcctDetailsFormMetaData);
      cloned.form.label = `${
        accountDetailsForBen?.SCREEN_NAME ?? ""
      } for A/C No.:\u00A0${accountDetailsForBen?.BRANCH_CD?.trim() ?? ""}-${
        accountDetailsForBen?.ACCT_TYPE.trim() ?? ""
      }-${accountDetailsForBen?.ACCT_CD.trim() ?? ""} `;
      return cloned;
    }, [accountDetailsForBen]);

    const CommonSaveButton = useMemo(() => {
      return forwardRef(
        ({ handleSubmit, isSubmitting, disableBtn }: any, ref: any) => (
          <GradientButton
            onClick={(e) => handleSubmit(e, "Save")}
            disabled={isSubmitting || disableBtn}
            endIcon={isSubmitting ? <CircularProgress size={20} /> : null}
            color="primary"
            ref={ref}
          >
            {t("Save")}
          </GradientButton>
        )
      );
    }, [t]);

    return (
      <>
        {isLoading ? (
          <LoaderPaperComponent />
        ) : isError ? (
          <Alert
            severity="error"
            errorMsg={error?.error_msg ?? t("Somethingwenttowrong")}
            errorDetail={error?.error_detail ?? ""}
            color="error"
          />
        ) : (
          <>
            <FormWrapper
              key={"beneficiaryAcctDetailsForm" + accountDetailsForBen}
              metaData={
                extractMetaData(clonedMetaData, defaultView) as MetaDataType
              }
              hideHeader={hideHeader ?? true}
              initialValues={
                {
                  ...accountDetailsForBen,
                } as InitialValuesType
              }
              onSubmitHandler={onSubmitHandler}
              ref={ref}
              formState={{
                MessageBox: MessageBox,
                NEFTFlagsData: NEFTFlagsData,
                accountDetailsForBen: accountDetailsForBen,
                handleDisableButton: handleDisableButton,
              }}
              onFormButtonClickHandel={async (action) => {
                if (action.slice(action.indexOf(".") + 1) === "BENEFICIARY") {
                  setOpenAuditTrail(true);
                  setIsBenAuditTrailData({
                    ACCT_CD: accountDetailsForBen?.ACCT_CD ?? "",
                    ACCT_TYPE: accountDetailsForBen?.ACCT_TYPE ?? "",
                    BRANCH_CD: accountDetailsForBen?.BRANCH_CD ?? "",
                    ENTRY_TYPE: accountDetailsForBen?.ENTRY_TYPE ?? "",
                    isRefetch: true,
                  });
                }
              }}
              formStyle={{
                background: "white",
              }}
              enableEnterToFocus={false}
            >
              {({ isSubmitting, handleSubmit }) => (
                <>
                  {formMode === "edit" ? (
                    <>
                      <CommonSaveButton
                        handleSubmit={handleSubmit}
                        isSubmitting={isSubmitting}
                        disableBtn={disableBtn}
                      />
                      <GradientButton
                        onClick={() => {
                          setFormMode("view");
                        }}
                        color={"primary"}
                      >
                        {t("Cancel")}
                      </GradientButton>
                    </>
                  ) : formMode === "new" ? (
                    <>
                      <CommonSaveButton
                        handleSubmit={handleSubmit}
                        isSubmitting={isSubmitting}
                        disableBtn={disableBtn}
                      />
                      <GradientButton
                        onClick={handleDialogClose}
                        color={"primary"}
                      >
                        {t("Close")}
                      </GradientButton>
                    </>
                  ) : (
                    <>
                      <GradientButton
                        onClick={() => {
                          setFormMode("edit");
                        }}
                        color={"primary"}
                      >
                        {t("Edit")}
                      </GradientButton>
                      <GradientButton
                        onClick={handleDialogClose}
                        color={"primary"}
                      >
                        {t("Close")}
                      </GradientButton>
                    </>
                  )}
                </>
              )}
            </FormWrapper>
          </>
        )}

        {openAuditTrail && (
          <AddNewBeneficiaryDetail
            onClose={onClose}
            isBenAuditTrailData={isBenAuditTrailData}
            isRefresh={handleBeneficiarySuccess}
          />
        )}
      </>
    );
  }
);
