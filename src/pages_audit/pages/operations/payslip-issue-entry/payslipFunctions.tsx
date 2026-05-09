import { Dialog } from "@mui/material";
import JointDetails from "./JointDetails";
import { useTranslation } from "react-i18next";
import { PayslipState } from "./PayslipIsuueEntryform";
import {
  ImageViewer,
  RemarksAPIWrapper,
  utilFunction,
} from "@acuteinfo/common-base";
import { useMutation } from "react-query";
import { savePayslipEntry } from "./api";
import { enqueueSnackbar } from "notistack";
import { getdocCD } from "components/utilFunction/function";
import { useContext } from "react";
import { AuthContext } from "pages_audit/auth";
import { useLocation } from "react-router-dom";
import { format } from "date-fns";
import { CUSTOM_DATE_FORMAT } from "components/utilFunction/constant";

export interface PayslipFunctionsProps {
  payslipState: PayslipState;
  updatePayslipState: (updates: Partial<PayslipState>) => void;
  MessageBox: any;
  CloseMessageBox: any;
  jointDetailLoading: boolean;
  acctDtlData: Record<string, any>[];
  draftDtlData: Record<string, any>[];
  slipdataRefetch: any;
  closeForm: () => void;
  rows: Record<string, any>[];
}

export const PayslipFunctions = ({
  payslipState,
  updatePayslipState,
  MessageBox,
  CloseMessageBox,
  jointDetailLoading,
  acctDtlData,
  draftDtlData,
  slipdataRefetch,
  closeForm,
  rows,
}: PayslipFunctionsProps) => {
  const { t } = useTranslation();
  const deleteMutation = useMutation(savePayslipEntry, {
    onError: async (error: any) => {
      CloseMessageBox();
    },
    onSuccess: (data) => {
      enqueueSnackbar(t("RecordRemovedMsg"), {
        variant: "success",
      });
      slipdataRefetch();
      CloseMessageBox();
      closeForm();
    },
  });
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const label =
    utilFunction.getDynamicLabel(
      useLocation().pathname,
      authState?.menulistdata,
      true
    ) ?? "";
  return (
    <>
      {/* Joint Details */}
      <Dialog open={payslipState?.jointDtl} fullWidth maxWidth="lg">
        <JointDetails
          data={payslipState?.jointDtlData}
          loading={jointDetailLoading}
          onClose={() => updatePayslipState({ jointDtl: false })}
          hideHeader={false}
        />
      </Dialog>

      {/* Signature */}
      <Dialog
        open={payslipState.OpenSignature}
        PaperProps={{
          style: { height: "50%", width: "50%", overflow: "auto" },
        }}
        maxWidth="lg"
      >
        <ImageViewer
          blob={payslipState?.signBlob}
          fileName="Payslip Issue Entry"
          onClose={() => updatePayslipState({ OpenSignature: false })}
        />
      </Dialog>

      {/* Delete Remarks */}
      {payslipState?.openDltDialogue && (
        <RemarksAPIWrapper
          TitleText={t("EnterRemovalRemarks", {
            label,
            interpolation: { escapeValue: false },
          })}
          onActionNo={() => updatePayslipState({ openDltDialogue: false })}
          onActionYes={async (val, rows) => {
            const buttonName = await MessageBox({
              messageTitle: t("Confirmation"),
              message: t("DoYouWantDeleteRow"),
              buttonNames: ["Yes", "No"],
              icon: "CONFIRM",
              defFocusBtnName: "Yes",
              loadingBtnName: ["Yes"],
            });

            if (buttonName === "Yes") {
              let deleteReqPara = {
                REQ_FLAG: "D",
                TRAN_TYPE: "Delete",
                COMP_CD: acctDtlData[0].ENTERED_COMP_CD ?? "",
                BRANCH_CD: acctDtlData[0].ENTERED_BRANCH_CD ?? "",
                ACCT_CD: rows[0]?.data?.ACCT_CD ?? "",
                ACCT_TYPE: rows[0]?.data?.ACCT_TYPE ?? "",
                AMOUNT: `${rows[0].data?.TOTAL_AMT ?? ""}`,
                REMARKS: acctDtlData[0].REMARKS ?? "",
                SCREEN_REF: docCD,
                CONFIRMED: rows[0]?.data?.CONFIRMED ?? "",
                USER_DEF_REMARKS: val ?? "",
                TRAN_CD: rows[0]?.data?.TRAN_CD ?? "",
                ENTERED_BY: draftDtlData[0].ENTERED_BY ?? "",
                PAYSLIP_NO: rows[0]?.data?.PAYSLIP_NO ?? "",
                DRAFT_MST_DATA: [
                  { COMP_CD: "", BRANCH_CD: "", ACCT_CD: "", ACCT_TYPE: "" },
                ],
                PAYSLIP_HDR_DTL: [
                  {
                    TRAN_CD: rows?.[0]?.data?.TRAN_CD,
                    PAYSLIP_NO: rows?.[0]?.data?.PAYSLIP_NO,
                    CONFIRMED: rows?.[0]?.data?.CONFIRMED,
                    ISSUE_DT: rows?.[0]?.data?.ISSUE_DT,
                    BRANCH_CD: acctDtlData[0].ENTERED_BRANCH_CD ?? "",
                    ACCT_TYPE: rows?.[0]?.data?.ACCT_TYPE,
                    TRAN_DT: rows?.[0]?.data?.TRAN_DT
                      ? format(
                          new Date(rows?.[0]?.data?.TRAN_DT),
                          CUSTOM_DATE_FORMAT?.APP_DATE_FORMAT
                        )
                      : "",
                    ACCT_CD: rows?.[0]?.data?.ACCT_CD,
                    SLIP_CD: rows?.[0]?.data?.SLIP_CD,
                    TRAN_AMOUNT: `${rows[0].data?.TOTAL_AMT ?? ""}`,
                    ENTERED_BY: rows?.[0]?.data?.ENTERED_BY,
                    USER_DEF_REMARKS: val,
                    ACTIVITY_TYPE: "D",
                  },
                ],
                ADD_DRAFT_DATA: "N",
                _isNewRow: false,
              };

              deleteMutation.mutate(deleteReqPara);
            }
          }}
          isEntertoSubmit={true}
          AcceptbuttonLabelText="Ok"
          CanceltbuttonLabelText="Cancel"
          open={payslipState?.openDltDialogue}
          defaultValue={t("WrongEntry", {
            label: label?.toUpperCase(),
            interpolation: { escapeValue: false },
          })}
          rows={rows}
        />
      )}
    </>
  );
};
