import {
  ActionTypes,
  Alert,
  GridWrapper,
  queryClient,
  RemarksAPIWrapper,
  usePopupContext,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "react-query";
import { useLocation, useNavigate } from "react-router-dom";
import * as API from "../api";
import { AuthContext } from "pages_audit/auth";
import { tds_exemption_dtl_grid_meta_data } from "./gridMetadata";
import { TdsExemptionFormMain } from "./TdsExemptionForm";
import { enqueueSnackbar } from "notistack";
import { t } from "i18next";
import {
  getdocCD,
  handleDisplayMessages,
} from "components/utilFunction/function";
import { CkycContext } from "../CkycContext";
import { ClonedCkycContext } from "../formModal/formDetails/formComponents/legalComps/ClonedCkycContext";

const TDSSExemptionComp = ({
  open,
  onClose,
  viewMode,
  isModal,
  from,
  allowForEdit,
}: any) => {
  const { authState } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const selectedRow = location?.state?.[0]?.data;
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [isOpen, setIsOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<any>(null);
  const [newReqCd, setNewReqCd] = useState("");
  const gridRef = useRef<any>(null);
  const reqCdRef = useRef<any>(null);
  const [curRow, setCurRow] = useState<any>({});
  const [formMode, setFormMode] = useState<any>(viewMode ?? "");
  const { state } = useContext(isModal ? ClonedCkycContext : CkycContext);
  const [isAddNewFormVisible, setIsAddNewFormVisible] =
    useState<boolean>(false);
  const actions: ActionTypes[] = [
    {
      actionName: "add",
      actionLabel: "Add",
      multiple: undefined,
      rowDoubleClick: false,
      alwaysAvailable: true,
      shouldExclude: () => !allowForEdit || from === "confirmation-entry",
    },
    {
      actionName: "view-details",
      actionLabel: "View Detail",
      multiple: false,
      rowDoubleClick: true,
    },
    {
      actionName: "Delete",
      actionLabel: "Delete",
      multiple: false,
      shouldExclude: (...arg: any) => {
        return (
          !allowForEdit ||
          from === "confirmation-entry" ||
          arg?.[0]?.[0]?.data?.ACTION !== "ADD"
        );
      },
    },
    {
      actionName: "confirm",
      actionLabel: "Confirm",
      multiple: undefined,
      alwaysAvailable: true,
      shortcut: "alt",
      eventKey: "c",
      shouldExclude: () => from !== "confirmation-entry",
    },
    {
      actionName: "Raise_Query",
      actionLabel: "RaiseQuery",
      multiple: undefined,
      alwaysAvailable: true,
      shouldExclude: () => from !== "confirmation-entry",
    },
    {
      actionName: "reject",
      actionLabel: "Reject",
      multiple: undefined,
      alwaysAvailable: true,
      shouldExclude: () => from !== "confirmation-entry",
    },
    {
      actionName: "close",
      actionLabel: "Close",
      multiple: undefined,
      rowDoubleClick: false,
      alwaysAvailable: true,
      shortcut: "alt",
      eventKey: "x",
    },
  ];
  const {
    data: TDSExemptionData,
    isError: isTDSExemptionError,
    isLoading: isTDSExemptionLoading,
    isFetching: isTDSExemptionFetching,
    refetch: TDSExemptionRefetch,
    error: TDSExemptionError,
  } = useQuery<any, any>(
    ["TDSExemptionDTL", newReqCd || location?.state?.[0]?.data?.REQUEST_ID],
    () =>
      API.TDSExemptionDTL({
        COMP_CD: authState?.companyID ?? "",
        CUSTOMER_ID: isModal
          ? state?.customerIDctx
          : location?.state?.[0]?.data?.CUSTOMER_ID ?? "",
        USERNAME: authState?.user?.id ?? "",
        BRANCH_CD: authState?.user?.branchCode ?? "",
        REQ_CD: location?.state?.[0]?.data?.REQUEST_ID
          ? location?.state?.[0]?.data?.REQUEST_ID
          : state?.req_cd_ctx || newReqCd,
        WORKING_DATE: authState?.workingDate ?? "",
      }),
    {
      enabled: !!(state?.req_cd_ctx || newReqCd),
    }
  );
  const validateCustConfirmation: any = useMutation(
    API.validateCustConfirmation,
    {
      onError: (error: any) => {
        setIsOpen(false);
        setConfirmAction(null);
      },
    }
  );
  const confirmMutation: any = useMutation(API.ConfirmPendingCustomers, {
    onSuccess: async (data, variables) => {
      setIsOpen(false);
      const confirmed: string = variables?.CONFIRMED;
      const customerID = location?.state?.[0]?.data?.CUSTOMER_ID ?? "";

      const reqId =
        variables?.REQUEST_CD && parseInt(variables?.REQUEST_CD)
          ? parseInt(variables?.REQUEST_CD)
          : state?.req_cd_ctx && parseInt(state?.req_cd_ctx)
          ? parseInt(state?.req_cd_ctx)
          : "";
      const message =
        confirmed === "Y"
          ? `${t("ConfirmedSuccessfully")} Customer ID - ${customerID}`
          : confirmed === "M"
          ? `${t("SentForModificationSuccessfully")} Request ID - ${reqId}`
          : confirmed === "R"
          ? `${t("RejectedSuccessfully")} Request ID - ${reqId}`
          : "No Message";
      const buttonName = await MessageBox({
        messageTitle: "SUCCESS",
        message: message,
        icon: "SUCCESS",
        buttonNames: ["Ok"],
      });
      if (buttonName === "Ok") {
        onClose();
        queryClient.refetchQueries([
          "getConfirmPendingData",
          authState?.companyID ?? "",
          authState?.user?.branchCode ?? "",
          "P",
        ]);

        CloseMessageBox();
        queryClient.invalidateQueries({
          queryKey: ["ckyc", "getConfirmPendingData"],
        });
      }
    },
    onError: (error: any) => {
      setIsOpen(false);
      setConfirmAction(null);
    },
  });
  const openActionDialog = (state: string) => {
    setIsOpen(true);
    setConfirmAction(state);
  };
  const setCurrentAction = useCallback(
    async (data) => {
      setCurRow(data?.rows?.[0]?.data);
      if (data?.name === "add") {
        setFormMode("new");
        setIsAddNewFormVisible(true);
      } else if (data?.name === "view-details") {
        setFormMode("view");
        setIsAddNewFormVisible(true);
      } else if (data?.name === "close") {
        onClose();
      } else if (data?.name === "Delete") {
        const active = data?.rows?.[0]?.data?.ACTIVE;
        if (active === "N") {
          await MessageBox({
            message: "TDSExemptionDeleteRestrictMsg",
            messageTitle: "Not Allowed",
            icon: "ERROR",
          });
        } else {
          const payload = {
            IsNewRow: formMode === "new",
            REQ_CD: reqCdRef.current,
            REQ_FLAG: location?.state?.[0]?.data?.CUSTOMER_ID ? "E" : "F",
            ENTRY_TYPE: "",
            COMP_CD: authState?.companyID ?? "",
            SAVE_FLAG: "F",
            CUSTOMER_ID: location?.state?.[0]?.data?.CUSTOMER_ID ?? "",
            IS_FROM_TDS_EXEMPTION: reqCdRef.current === "" ? "Y" : "N",
            TDS_EXEMPTION: {
              DETAILS_DATA: {
                isNewRow: [],
                isUpdatedRow: [],
                isDeleteRow: [{ ...data?.rows?.[0]?.data }],
              },
              IsNewRow: formMode === "new",
              REQ_CD: reqCdRef.current,
              COMP_CD: authState?.companyID ?? "",
              BRANCH_CD: authState?.user?.branchCode ?? "",
            },
          };

          const btnName = await MessageBox({
            message: "deleteTitle",
            messageTitle: "Confirmation",
            buttonNames: ["Yes", "No"],
            icon: "CONFIRM",
            loadingBtnName: ["Yes"],
          });
          if (btnName === "Yes") {
            updateMutation.mutate({
              ...payload,
            });
          }
        }
      } else if (data?.name === "confirm") {
        openActionDialog("Y");
      } else if (data?.name === "reject") {
        openActionDialog("R");
      } else if (data?.name === "Raise_Query") {
        openActionDialog("M");
      }
    },
    [navigate]
  );

  useEffect(() => {
    if (newReqCd) {
      TDSExemptionRefetch();
    }
  }, [newReqCd]);
  useEffect(() => {
    TDSExemptionRefetch();
  }, []);
  const updateMutation: any = useMutation(API.SaveTDSExemption, {
    onSuccess: (data) => {
      setIsAddNewFormVisible(false);
      enqueueSnackbar(t("DataDeletedSuccessfully"), { variant: "success" });
      CloseMessageBox();
      TDSExemptionRefetch();
    },
    onError: (error: any) => {
      CloseMessageBox();
    },
  });
  useEffect(() => {
    const isEmpty = (value) =>
      value === null || value === undefined || value === "";

    reqCdRef.current = isEmpty(newReqCd) ? state?.req_cd_ctx : newReqCd;
  }, [newReqCd, state?.req_cd_ctx]);

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["TDSExemptionDTL"]);
    };
  }, []);

  const closeForm = (reqCd?: string) => {
    setIsAddNewFormVisible(false);
    if (reqCd) {
      setNewReqCd(reqCd);
      reqCdRef.current = reqCd;
      TDSExemptionRefetch();
    }
  };
  const renderErrorAlert = (error) => {
    if (!error) return null;

    return (
      <Alert
        severity={error.severity ?? "error"}
        errorMsg={error.error_msg ?? t("Somethingwenttowrong")}
        errorDetail={error.error_detail}
        color="error"
      />
    );
  };

  return (
    <Dialog
      open={open}
      maxWidth="xl"
      PaperProps={{
        style: {
          width: "100%",
          overflow: "auto",
        },
      }}
    >
      {isTDSExemptionError && (
        <Alert
          severity="error"
          errorMsg={TDSExemptionError?.error_msg ?? t("Somethingwenttowrong")}
          errorDetail={TDSExemptionError?.error_detail}
          color="error"
        />
      )}
      {isTDSExemptionError && renderErrorAlert(TDSExemptionError)}
      {confirmMutation.isError && renderErrorAlert(confirmMutation.error)}
      <GridWrapper
        key={"TDSExeptionGrid" + JSON.stringify(actions)}
        ref={gridRef}
        finalMetaData={tds_exemption_dtl_grid_meta_data}
        data={TDSExemptionData ?? []}
        setData={() => {}}
        loading={isTDSExemptionLoading || isTDSExemptionFetching}
        actions={actions}
        setAction={setCurrentAction}
        refetchData={() => TDSExemptionRefetch()}
      />
      {isAddNewFormVisible && (
        <TdsExemptionFormMain
          closeForm={closeForm}
          defaultView={isModal ? "view" : formMode}
          referenceData={location?.state?.[0]?.data}
          rowData={curRow}
          setFormmode={setFormMode}
          isModal={isModal}
          from={from}
          allowForEdit={allowForEdit}
        />
      )}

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
            setIsOpen(false);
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
                  REQ_CD: selectedRow?.REQUEST_ID ?? "",
                  REQ_FLAG: selectedRow?.REQ_FLAG ?? "",
                  CUSTOMER_ID: selectedRow?.CUSTOMER_ID ?? "",
                  CATEG_CD: selectedRow?.CATEG_CD ?? "",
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
                        confirmMutation.mutate({
                          REQUEST_CD: selectedRow?.REQUEST_ID ?? "",
                          REMARKS: val ?? "",
                          CONFIRMED: confirmAction,
                          REQ_FLAG: selectedRow?.REQ_FLAG ?? "",
                          SCREEN_REF: docCD ?? "",
                        });
                    }
                  },
                }
              );
            } else {
              confirmMutation.mutate({
                REQUEST_CD: selectedRow?.REQUEST_ID ?? "",
                REMARKS: val ?? "",
                CONFIRMED: confirmAction,
                REQ_FLAG: selectedRow?.REQ_FLAG ?? "",
                SCREEN_REF: docCD ?? "",
              });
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
          open={isOpen}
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
    </Dialog>
  );
};

export default TDSSExemptionComp;
