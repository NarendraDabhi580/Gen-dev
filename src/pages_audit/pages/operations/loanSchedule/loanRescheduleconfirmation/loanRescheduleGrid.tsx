import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import { AuthContext } from "pages_audit/auth";
import { useQuery } from "react-query";
import { LoanRescheduleGridMetadata } from "./gridMetadata";
import { getRescheduleConfData } from "../api";
import { LoanRescheduleConfForm } from "./loanRescheduleConfForm";
import {
  ActionTypes,
  Alert,
  ClearCacheProvider,
  GridMetaDataType,
  GridWrapper,
  queryClient,
} from "@acuteinfo/common-base";
import { DialogProvider } from "components/common/custom/DialogContext";
import { Dialog } from "@mui/material";
import AcctMSTProvider from "../../acct-mst/AcctMSTContext";
import AcctModal from "../../acct-mst/AcctModal";

const actions: ActionTypes[] = [
  {
    actionName: "view-details",
    actionLabel: "ViewDetail",
    multiple: false,
    rowDoubleClick: true,
  },
];

const LoanRescheduleConfirmationGridMain = () => {
  const isDataChangedRef = useRef(false);
  const { authState } = useContext(AuthContext);
  const [gridData, setGridData] = useState<any>([]);
  const [isAcctMstOpen, setIsAcctMstOpen] = useState<any>(false);
  const rowDataRef = useRef<any>(null);
  const navigate = useNavigate();

  const setCurrentAction = useCallback(
    async (data) => {
      if (data?.name === "view-details") {
        navigate(data?.name, {
          state: data?.rows,
        });
      } else if (data?.name === "_rowChanged") {
        rowDataRef.current = data?.rows?.[0]?.data;
      }
    },
    [navigate]
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "F6") {
        event.preventDefault();
        setIsAcctMstOpen(true);
      }
      if (event.key === "Tab") {
        event.preventDefault();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const { isLoading, isFetching, isError, error, refetch } = useQuery<any, any>(
    ["getRescheduleConfData", authState?.user?.branchCode],
    () =>
      getRescheduleConfData({
        BRANCH_CD: authState?.user?.branchCode ?? "",
        COMP_CD: authState?.companyID ?? "",
      }),
    {
      onSuccess(data) {
        if (Array.isArray(data) && data.length > 0) {
          const updatedData = data.map((item) => ({
            ...item,
            INT_RATE: Number(item?.INT_RATE ?? 0).toFixed(2),
          }));
          setGridData(updatedData);
        } else {
          setGridData([]);
        }
      },
    }
  );

  useEffect(() => {
    return () => {
      queryClient.removeQueries([
        "getRescheduleConfData",
        authState?.user?.branchCode,
      ]);
    };
  }, []);

  const handleDialogClose = useCallback(() => {
    navigate(".");
    if (isDataChangedRef.current === true) {
      refetch();
      isDataChangedRef.current = false;
    }
  }, [navigate]);

  return (
    <>
      {isError && (
        <Alert
          severity="error"
          errorMsg={error?.error_msg ?? "Something went to wrong.."}
          errorDetail={error?.error_detail}
          color="error"
        />
      )}
      <GridWrapper
        key={`LoanRescheduleConfirmationGrid`}
        finalMetaData={LoanRescheduleGridMetadata as GridMetaDataType}
        data={gridData ?? []}
        setData={setGridData}
        loading={isLoading || isFetching}
        actions={actions}
        setAction={setCurrentAction}
        refetchData={() => refetch()}
        enableEnterToFocus={false}
        disableMultipleRowSelect={true}
        defaultSelectedRowId={
          gridData?.[0]?.UNIQUE_ROWID ? gridData?.[0].UNIQUE_ROWID : ""
        }
      />
      <Routes>
        <Route
          path="view-details/*"
          element={
            <LoanRescheduleConfForm
              closeDialog={handleDialogClose}
              isDataChangedRef={isDataChangedRef}
            />
          }
        />
      </Routes>

      {isAcctMstOpen && (
        <Dialog
          open={true}
          maxWidth="xl"
          PaperProps={{
            style: {
              width: "100%",
              padding: 10,
            },
          }}
          onKeyUp={(event) => {
            if (event.key === "Escape") {
              setIsAcctMstOpen(false);
            }
          }}
        >
          <AcctMSTProvider>
            <AcctModal
              onClose={() => setIsAcctMstOpen(false)}
              asDialog={false}
              rowData={rowDataRef.current}
              formmodeState="view"
              fromState="pending-entry"
            />
          </AcctMSTProvider>
        </Dialog>
      )}
    </>
  );
};

export const LoanRescheduleConfirmationGrid = () => {
  return (
    <ClearCacheProvider>
      <DialogProvider>
        <div className="main">
          <LoanRescheduleConfirmationGridMain />
        </div>
      </DialogProvider>
    </ClearCacheProvider>
  );
};
