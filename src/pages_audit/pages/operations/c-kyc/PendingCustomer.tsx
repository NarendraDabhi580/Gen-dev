import { Grid } from "@mui/material";
import { AuthContext } from "pages_audit/auth";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQuery } from "react-query";
import * as API from "./api";
import { ckyc_pending_req_meta_data } from "./metadata";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import FormModal from "./formModal/formModal";

import {
  Alert,
  GridWrapper,
  ActionTypes,
  queryClient,
  RemarksAPIWrapper,
} from "@acuteinfo/common-base";
import useCkycConfirmRejectHook from "./confirmation/useCkycConfirmRejectHook";
import { getdocCD } from "components/utilFunction/function";
import { t } from "i18next";
import { CkycContext } from "./CkycContext";
import { ClonedCkycContext } from "./formModal/formDetails/formComponents/legalComps/ClonedCkycContext";
import { cloneDeep } from "lodash";
const PendingCustomer = ({ isModal }) => {
  const { authState } = useContext(AuthContext);
  const [filterMode, setFilterMode] = useState<string>("all");
  const { onDraftSavectx } = useContext(
    isModal ? ClonedCkycContext : CkycContext
  );
  const navigate = useNavigate();
  const [selectedRowForReject, setSelectedRowForReject] = useState<any>(null);
  const [isOpenRejectDialog, setIsOpenRejectDialog] = useState(false);
  const location: any = useLocation();
  const docCD = getdocCD(location.pathname, authState?.menulistdata);

  const routeLocation = useLocation();
  const path = routeLocation.pathname;
  const shouldHideMainUI = path.includes("view-detail");

  const pendingActions: ActionTypes[] = useMemo(() => {
    const baseActions: any = [
      {
        actionName: "view-detail",
        actionLabel: "ViewDetails",
        multiple: false,
        rowDoubleClick: true,
      },
    ];

    if (filterMode === "all") {
      baseActions.push({
        actionName: "SaveAsDraft",
        actionLabel: "SaveAsDraft",
        multiple: undefined,
        rowDoubleClick: false,
        alwaysAvailable: true,
        shortcut: "alt",
        eventKey: "s",
      });
    } else {
      baseActions.push({
        actionName: "All",
        actionLabel: "All",
        multiple: undefined,
        rowDoubleClick: false,
        alwaysAvailable: true,
      });
    }

    return baseActions;
  }, [filterMode]);

  const {
    data: PendingData,
    isError: isPendingError,
    isLoading: isPendingDataLoading,
    isFetching: isPendingDataFetching,
    refetch: PendingRefetch,
    error: PendingError,
  } = useQuery<any, any>(
    [
      "getPendingTabData",
      authState?.companyID ?? "",
      authState?.user?.branchCode ?? "",
      "A",
    ],
    () =>
      API.getPendingData({
        A_COMP_CD: authState?.companyID ?? "",
        A_BRANCH_CD: authState?.user?.branchCode ?? "",
        A_FLAG: "A",
      })
  );

  useEffect(() => {
    return () => {
      queryClient.removeQueries([
        "getPendingTabData",
        authState?.companyID ?? "",
        authState?.user?.branchCode ?? "",
        "A",
      ]);
    };
  }, []);

  const { confirmMutation } = useCkycConfirmRejectHook({
    PendingRefetch,
    setOpenAuditDialog: () => {
      setIsOpenRejectDialog(false);
      setSelectedRowForReject(null);
    },
  });

  const setCurrentAction = useCallback(
    (data) => {
      if (data?.name === "All") {
        setFilterMode("all");
      } else if (data?.name === "SaveAsDraft") {
        setFilterMode("draft");
      } else {
        const draftFlag = data?.rows?.[0]?.data?.SAVE_FLAG ?? "";
        if (draftFlag === "D") {
          onDraftSavectx();
        }
        navigate(data?.name, {
          state: data?.rows,
        });
      }
    },
    [navigate, onDraftSavectx]
  );

  const gridMetadataUpdate = useMemo(() => {
    const clonedMeta = cloneDeep(ckyc_pending_req_meta_data);
    clonedMeta.gridConfig.gridLabel = "CustomerSearching";
    clonedMeta.gridConfig.occupiedHeight = {
      min: "290px",
      max: "290px",
    };
    return clonedMeta;
  }, []);

  const filteredData =
    filterMode === "draft"
      ? (PendingData ?? []).filter((record: any) => record.SAVE_FLAG === "D")
      : PendingData ?? [];

  return (
    <Grid>
      {isPendingError && (
        <Alert
          severity={PendingError?.severity ?? "error"}
          errorMsg={PendingError?.error_msg ?? "Something went to wrong.."}
          errorDetail={PendingError?.error_detail}
          color="error"
        />
      )}
      <Grid item>
        {!shouldHideMainUI && (
          <GridWrapper
            key={`PendingCustEntrties` + PendingData + filterMode}
            finalMetaData={gridMetadataUpdate}
            data={filteredData}
            setData={() => null}
            loading={isPendingDataLoading || isPendingDataFetching}
            actions={pendingActions}
            setAction={setCurrentAction}
            refetchData={() => PendingRefetch()}
            onClickActionEvent={(index, id, data) => {
              if (id === "REJECT" && data?.SAVE_FLAG === "D") {
                setSelectedRowForReject(data);
                setIsOpenRejectDialog(true);
              }
            }}
            // ref={myGridRef}
          />
        )}
      </Grid>
      <Routes>
        <Route
          path="view-detail/*"
          element={
            <FormModal
              onClose={() => navigate(".")}
              formmode={"view"}
              from={"pending-entry"}
            />
          }
        />
      </Routes>
      {selectedRowForReject && (
        <RemarksAPIWrapper
          TitleText="RejectionReason"
          onActionNo={() => {
            setIsOpenRejectDialog(false);
            setSelectedRowForReject(null);
          }}
          defaultValue={`${t("RejectedBy")} ${
            authState?.user?.name?.toUpperCase() ?? ""
          } ON ${authState?.workingDate ?? ""}`}
          onActionYes={(val) => {
            confirmMutation.mutate(
              {
                REQUEST_CD: selectedRowForReject?.REQUEST_ID ?? "",
                REMARKS: val ?? "",
                CONFIRMED: "R",
                REQ_FLAG: selectedRowForReject?.REQ_FLAG ?? "",
                SCREEN_REF: docCD ?? "",
                CUSTOMER_ID: selectedRowForReject?.CUSTOMER_ID ?? "",
              },
              {
                onSuccess: () => {
                  setIsOpenRejectDialog(false);
                  setSelectedRowForReject(null);
                },
                onError: () => {
                  setIsOpenRejectDialog(false);
                  setSelectedRowForReject(null);
                },
              }
            );
          }}
          isLoading={confirmMutation.isLoading || confirmMutation.isFetching}
          isEntertoSubmit={true}
          AcceptbuttonLabelText={t("Reject")}
          CanceltbuttonLabelText="Cancel"
          open={isOpenRejectDialog}
          rows={{}}
          maxLength={300}
          showMaxLength={true}
          isRequired={true}
          label="ReasonOfRejection"
          placeholder="EnterReasonOfRejection"
        />
      )}
    </Grid>
  );
};

export default PendingCustomer;
