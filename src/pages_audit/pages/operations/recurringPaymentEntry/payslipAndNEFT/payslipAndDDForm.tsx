import { forwardRef, useMemo, useState } from "react";
import { PayslipAndDDFormMetaData } from "./metaData/payslipAndDDMetaData";
import {
  InitialValuesType,
  extractMetaData,
  FormWrapper,
  MetaDataType,
  usePopupContext,
  GradientButton,
} from "@acuteinfo/common-base";
import { CircularProgress } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useCommonFunctions } from "../../fix-deposit/function";
import { cloneDeep } from "lodash";

export const PayslipAndDDForm = forwardRef<any, any>(
  (
    {
      defaultView,
      accountDetailsForPayslip,
      onSubmitHandler,
      handleDialogClose,
      hideHeader,
      handleDisableButton,
      disableBtn,
    },
    ref: any
  ) => {
    const { MessageBox } = usePopupContext();
    const [formMode, setFormMode] = useState(defaultView);
    const { t } = useTranslation();
    const { showMessageBox } = useCommonFunctions();

    //Form Header title
    const clonedMetaData = useMemo(() => {
      const cloned = cloneDeep(PayslipAndDDFormMetaData);
      cloned.form.label = `${
        accountDetailsForPayslip?.SCREEN_NAME ?? ""
      } for A/C No.:\u00A0${
        accountDetailsForPayslip?.BRANCH_CD?.trim() ?? ""
      }-${accountDetailsForPayslip?.ACCT_TYPE.trim() ?? ""}-${
        accountDetailsForPayslip?.ACCT_CD.trim() ?? ""
      } `;
      return cloned;
    }, [accountDetailsForPayslip]);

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
      <FormWrapper
        key={"payslipAndDDForm" + accountDetailsForPayslip}
        metaData={extractMetaData(clonedMetaData, defaultView) as MetaDataType}
        hideHeader={hideHeader ?? true}
        initialValues={{ ...accountDetailsForPayslip } as InitialValuesType}
        onSubmitHandler={onSubmitHandler}
        ref={ref}
        formState={{
          MessageBox: MessageBox,
          accountDetailsForPayslip: accountDetailsForPayslip,
          showMessageBox: showMessageBox,
          handleDisableButton,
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

                <GradientButton onClick={handleDialogClose} color={"primary"}>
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
                <GradientButton onClick={handleDialogClose} color={"primary"}>
                  {t("Close")}
                </GradientButton>
              </>
            )}
          </>
        )}
      </FormWrapper>
    );
  }
);
