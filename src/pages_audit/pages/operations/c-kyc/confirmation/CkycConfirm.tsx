import { AuthContext } from "pages_audit/auth";
import React, {
  useState,
  useEffect,
  useCallback,
  useContext,
  useMemo,
} from "react";
import { useQuery } from "react-query";
import * as API from "../api";
import { ckyc_pending_req_meta_data } from "../metadata";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import FormModal from "../formModal/formModal";
import { Grid } from "@mui/material";
import {
  usePopupContext,
  Alert,
  GridWrapper,
  ActionTypes,
  queryClient,
} from "@acuteinfo/common-base";
import TDSSExemptionComp from "../TDSExemption2/TDSExemptionComp";
import { cloneDeep } from "lodash";
import CkycUpdAuditDetails from "./auditDetails/AuditUpdDetails";
import useCkycConfirmRejectHook from "./useCkycConfirmRejectHook";
import CustUpdateDetails from "../formModal/customerUpdateDetails/customerUpdatedDetails";
import { useTranslation } from "react-i18next";

export const CkycConfirm = () => {
  const { authState } = useContext(AuthContext);
  const [auditData, setAuditData] = useState<any>({});
  const [openAuditDialog, setOpenAuditDialog] = useState(false);
  const [openDependencyDialog, setOpenDependencyDialog] = useState(false);
  const navigate = useNavigate();
  const { MessageBox } = usePopupContext();
  const { t } = useTranslation();

  const {
    data: PendingData,
    isError: isPendingError,
    isLoading: isPendingDataLoading,
    isFetching: isPendingDataFetching,
    refetch: PendingRefetch,
    error: PendingError,
  } = useQuery<any, any>(
    [
      "getConfirmPendingData",
      authState?.companyID ?? "",
      authState?.user?.branchCode ?? "",
      "P",
    ],
    () =>
      API.getPendingData({
        A_COMP_CD: authState?.companyID ?? "",
        A_BRANCH_CD: authState?.user?.branchCode ?? "",
        A_FLAG: "P",
      })
  );
  const { confirmMutation, validateCustConfirmation } =
    useCkycConfirmRejectHook({ PendingRefetch, setOpenAuditDialog });

  const actions: ActionTypes[] = [
    {
      actionName: "view-detail",
      actionLabel: "View Detail",
      multiple: false,
      rowDoubleClick: true,
    },
  ];
  const setCurrentAction = useCallback(
    async (data) => {
      const rowData = data?.rows?.[0]?.data;
      const maker = rowData?.MAKER;
      const loggedInUser = authState?.user?.id;

      if (maker === loggedInUser) {
        await API.showValidationMessage(MessageBox, "ConfirmRestrictMsg");
        return;
      }

      const flag = rowData?.UPD_TAB_FLAG_NM ?? "";
      const tab = rowData?.UPD_TAB_NAME ?? "";

      const actionMap = [
        { key: "T", field: "flag", route: "tds-exemption", state: data?.rows },
        { key: "A", field: "tab", route: "view-detail", state: data?.rows },
        { key: "M", field: "tab", route: "view-detail", state: data?.rows },
      ];

      const action = actionMap.find(({ key, field }) => {
        const value = field === "flag" ? flag : tab;
        return value === key || value.includes(key);
      });

      if (action) {
        navigate(action.route, { state: action.state });
      }

      // else {
      //   setRowsData(data?.rows);
      //   navigate(data?.name, { state: data?.rows });
      // }
    },
    [navigate]
  );

  const gridMetadataUpdate = useMemo(() => {
    const clonedMeta = cloneDeep(ckyc_pending_req_meta_data);
    clonedMeta.gridConfig.footerNote = "CkycCOnfirmationFooterNote";
    clonedMeta.gridConfig.footerNoteStyles = { whiteSpace: "break-spaces" };
    clonedMeta.gridConfig.occupiedHeight = {
      min: "225px",
      max: "225px",
    };

    clonedMeta.columns = [
      ...clonedMeta.columns,
      {
        columnName: "UpdatedDetails",
        componentType: "buttonRowCell",
        accessor: "AUDIT_DETAILS",
        sequence: 0,
        buttonLabel: "UpdateDetails",
        isVisible: true,
        width: 120,
        minWidth: 150,
        maxWidth: 200,
        shouldExclude(value, original, optionalPara1, optionalPara2) {
          return original?.REQ_FLAG === "F";
        },
      },
      {
        columnName: "",
        componentType: "buttonRowCell",
        accessor: "UPDATE_DETAILS",
        sequence: 8,
        buttonLabel: "X",
        alignment: "center",
        width: 100,
        minWidth: 100,
        maxWidth: 100,
        shouldExclude(_, original) {
          return !Boolean(original?.CUSTOMER_ID);
        },
      },
    ];

    return clonedMeta;
  }, []);
  useEffect(() => {
    return () => {
      queryClient.removeQueries([
        "getConfirmPendingData",
        authState?.companyID ?? "",
        authState?.user?.branchCode ?? "",
        "P",
      ]);
    };
  }, []);

  return (
    <Grid sx={{ p: "5px 10px" }}>
      {isPendingError && (
        <Alert
          severity={PendingError?.severity ?? "error"}
          errorMsg={PendingError?.error_msg ?? t("Somethingwenttowrong")}
          errorDetail={PendingError?.error_detail}
          color="error"
        />
      )}
      {!useLocation().pathname.includes("view-detail") && (
        <GridWrapper
          key={`ckycConfirmation`}
          finalMetaData={gridMetadataUpdate}
          data={PendingData ?? []}
          setData={() => null}
          loading={isPendingDataLoading || isPendingDataFetching}
          actions={actions}
          setAction={setCurrentAction}
          refetchData={() => PendingRefetch()}
          onClickActionEvent={(index, id, data) => {
            if (id === "AUDIT_DETAILS") {
              setOpenAuditDialog(true);
              setAuditData(data);
            } else if (id === "UPDATE_DETAILS") {
              setOpenDependencyDialog(true);
              setAuditData(data);
            }
          }}
          // ref={myGridRef}
        />
      )}
      {openAuditDialog && (
        <CkycUpdAuditDetails
          rowsData={auditData}
          isopen={openAuditDialog}
          onClose={() => setOpenAuditDialog(false)}
          confirmMutation={confirmMutation}
          validateCustConfirmation={validateCustConfirmation}
        />
      )}
      {openDependencyDialog && (
        <CustUpdateDetails
          open={openDependencyDialog}
          onClose={() => {
            setOpenDependencyDialog(false);
          }}
          formMode={"view"}
          custID={auditData?.CUSTOMER_ID ?? ""}
          gridMode={"view"}
        />
      )}
      <Routes>
        <Route
          path="view-detail/*"
          element={
            <FormModal
              onClose={() => navigate(".")}
              formmode={"view"}
              from={"confirmation-entry"}
            />
          }
        />
        <Route
          path="tds-exemption/*"
          element={
            <TDSSExemptionComp
              open={true}
              onClose={() => {
                navigate(".");
              }}
              viewMode={"view"}
              from={"confirmation-entry"}
            />
          }
        />
      </Routes>
    </Grid>
  );
};
