import { Box, Dialog } from "@mui/material";
import { CkycAuditMetadata } from "./AuditUpdDtlGridMetadata";
import { getCustUpdDtl } from "./api";
import i18n from "components/multiLanguage/languagesConfiguration";
import {
  Alert,
  GradientButton,
  LayoutReport,
  RemarksAPIWrapper,
  usePopupContext,
} from "@acuteinfo/common-base";
import { t } from "i18next";
import { useContext, useState } from "react";
import { AuthContext } from "pages_audit/auth";
import { useLocation } from "react-router-dom";
import {
  getdocCD,
  handleDisplayMessages,
} from "components/utilFunction/function";

const CkycUpdAuditDetails = ({
  isopen,
  rowsData,
  onClose,
  confirmMutation,
  validateCustConfirmation,
}) => {
  const location: any = useLocation();
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(location.pathname, authState?.menulistdata);
  const [confirmAction, setConfirmAction] = useState<any>(null);
  const [isOpenConfirmation, setIsOpenConfirmation] = useState(false);
  const { MessageBox } = usePopupContext();
  const handleClose = () => {
    confirmMutation?.reset?.();
    validateCustConfirmation?.reset?.();
    onClose();
  };
  return (
    <>
      <Dialog
        open={isopen}
        className="acctUpdDetailGrid"
        id="draggable-dialog-title"
        aria-labelledby="draggable-dialog-title"
        PaperProps={{
          style: {
            width: "90%",
          },
        }}
        onKeyDown={(event) => {
          if (event?.key === "Escape") {
            handleClose();
          }
        }}
        maxWidth="lg"
      >
        <div id="draggable-dialog-title" style={{ cursor: "move" }}>
          {(confirmMutation.isError || validateCustConfirmation.isError) && (
            <Alert
              severity={
                (confirmMutation.error?.severity ||
                  validateCustConfirmation.error?.severity) ??
                "error"
              }
              errorMsg={
                (confirmMutation.error?.error_msg ||
                  validateCustConfirmation.error?.error_msg) ??
                "Something went wrong.."
              }
              errorDetail={
                confirmMutation.error?.error_detail ||
                validateCustConfirmation.error?.error_detail
              }
              color="error"
            />
          )}
          <Box
            sx={{
              "&>.layout-report-parent tbody td": { whiteSpace: "pre-line" },
            }}
          >
            <LayoutReport
              key={"CkycConfirmAuditDetails"}
              title={`Confirmation Column Detail for Customer ID: ${rowsData?.CUSTOMER_ID}`}
              metaData={CkycAuditMetadata}
              reportID="/enfinityCommonServiceAPI/GETDYNAMICDATA/GETCUSTUPDDTL"
              dataFetcher={getCustUpdDtl}
              columns={CkycAuditMetadata.columns}
              groups={CkycAuditMetadata.groups}
              autoFetch
              otherAPIRequestPara={{
                COMP_CD: rowsData?.COMP_CD ?? "",
                BRANCH_CD: rowsData?.BRANCH_CD ?? "",
                CUSTOMER_ID: rowsData?.CUSTOMER_ID ?? "",
                REQ_CD: rowsData?.REQUEST_ID ?? "",
                DISPLAY_LANGUAGE: i18n.resolvedLanguage ?? "",
                MAKER: rowsData?.MAKER ?? [],
              }}
              onClose={handleClose}
              allowRefetch
            />
          </Box>
        </div>
        <Box
          sx={{
            display: "flex",
            gap: 1,
            justifyContent: "end",
            padding: "0 1rem 1rem 1rem",
            position: "sticky",
            bottom: 0,
          }}
        >
          <GradientButton
            onClick={() => {
              setConfirmAction("Y");
              setIsOpenConfirmation(true);
            }}
            sx={{
              display:
                rowsData?.MAKER === authState?.user?.id ? "none" : "flex",
            }}
            color="primary"
          >
            {t("Confirm")}
          </GradientButton>
          <GradientButton
            onClick={() => {
              setConfirmAction("M");
              setIsOpenConfirmation(true);
            }}
            color="primary"
            sx={{
              display:
                rowsData?.MAKER === authState?.user?.id ? "none" : "flex",
            }}
          >
            {t("RaiseQuery")}
          </GradientButton>
          <GradientButton
            onClick={() => {
              setConfirmAction("R");
              setIsOpenConfirmation(true);
            }}
            color="primary"
            sx={{
              display:
                rowsData?.MAKER === authState?.user?.id ? "none" : "flex",
            }}
            shortcut="alt"
            eventKey="r"
          >
            {t("Reject")}
          </GradientButton>
          <GradientButton
            onClick={() => {
              handleClose();
            }}
            color="primary"
            shortcut="alt"
            eventKey="c"
          >
            {t("Close")}
          </GradientButton>
        </Box>
      </Dialog>
      {Boolean(confirmAction) && (
        <RemarksAPIWrapper
          TitleText={
            confirmAction === "Y"
              ? "Confirm"
              : confirmAction === "M"
              ? "RaiseQuery"
              : confirmAction === "R" && "RejectionReason"
          }
          onActionNo={() => {
            setIsOpenConfirmation(false);
            setConfirmAction(null);
          }}
          defaultValue={`${
            confirmAction === "Y"
              ? t("ApprovedBy")
              : confirmAction === "M"
              ? t("QueryRaisedBy")
              : confirmAction === "R"
              ? t("RejectedBy")
              : ""
          } ${authState?.user?.name?.toUpperCase() ?? ""} ON ${
            authState?.workingDate ?? ""
          }`}
          preventSpecialChars={sessionStorage.getItem("specialChar") || ""}
          onActionYes={(val, rows) => {
            if (confirmAction === "Y") {
              validateCustConfirmation.mutate(
                {
                  COMP_CD: authState?.companyID ?? "",
                  BRANCH_CD: authState?.user?.branchCode ?? "",
                  REQ_CD: rowsData?.REQUEST_ID ?? "",
                  REQ_FLAG: rowsData?.REQ_FLAG ?? "",
                  CUSTOMER_ID: rowsData?.CUSTOMER_ID ?? "",
                  CATEG_CD: rowsData?.CATEG_CD ?? "",
                },
                {
                  onSuccess: async (data) => {
                    const validateRespose = data?.[0]?.MSG ?? [];
                    if (validateRespose?.length > 0) {
                      const response = await handleDisplayMessages(
                        validateRespose,
                        MessageBox
                      );

                      Object.keys(response).length > 0 &&
                        confirmMutation.mutate(
                          {
                            REQUEST_CD: rowsData?.REQUEST_ID ?? "",
                            REMARKS: val ?? "",
                            CONFIRMED: confirmAction,
                            REQ_FLAG: rowsData?.REQ_FLAG ?? "",
                            SCREEN_REF: docCD ?? "",
                            CUSTOMER_ID: rowsData?.CUSTOMER_ID ?? "",
                          },
                          {
                            onSuccess: () => {
                              setIsOpenConfirmation(false);
                              setConfirmAction(null);
                            },
                            onError: () => {
                              setIsOpenConfirmation(false);
                              setConfirmAction(null);
                            },
                          }
                        );
                    }
                  },
                  onError: () => {
                    setIsOpenConfirmation(false);
                    setConfirmAction(null);
                  },
                }
              );
            } else {
              confirmMutation.mutate(
                {
                  REQUEST_CD: rowsData?.REQUEST_ID ?? "",
                  REMARKS: val ?? "",
                  CONFIRMED: confirmAction,
                  REQ_FLAG: rowsData?.REQ_FLAG ?? "",
                  SCREEN_REF: docCD ?? "",
                  CUSTOMER_ID: rowsData?.CUSTOMER_ID ?? "",
                },
                {
                  onSuccess: (response) => {
                    setIsOpenConfirmation(false);
                    setConfirmAction(null);
                  },
                  onError: (error) => {
                    setIsOpenConfirmation(false);
                    setConfirmAction(null);
                  },
                }
              );
            }
          }}
          isLoading={
            confirmMutation.isLoading ||
            confirmMutation.isFetching ||
            validateCustConfirmation?.isLoading
          }
          isEntertoSubmit={true}
          AcceptbuttonLabelText={`${
            confirmAction === "Y"
              ? t("Confirm")
              : confirmAction === "M"
              ? t("RaiseQuery")
              : confirmAction === "R"
              ? t("Reject")
              : "Ok"
          }`}
          CanceltbuttonLabelText="Cancel"
          open={isOpenConfirmation}
          rows={{}}
          maxLength={300}
          showMaxLength={true}
          isRequired={confirmAction !== "Y"}
          label={confirmAction === "R" ? "ReasonOfRejection" : "Remarks"}
          placeholder={
            confirmAction === "R" ? "EnterReasonOfRejection" : "EnterRemarks"
          }
        />
      )}
    </>
  );
};
export default CkycUpdAuditDetails;
