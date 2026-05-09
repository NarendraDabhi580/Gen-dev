import {
  ActionTypes,
  Alert,
  GridMetaDataType,
  GridWrapper,
  queryClient,
} from "@acuteinfo/common-base";
import { useCallback, useContext, useEffect, useRef } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import { Fragment } from "react/jsx-runtime";
import * as API from "./api";
import { useQuery } from "react-query";
import { AuthContext } from "pages_audit/auth";
import { UnplannedEmailgridmetadata } from "./UnplannedEmailEntryMetadata";
import { t } from "i18next";
import { UnplannedEmailMasterFormWrapper } from "./UnplannedEmailStatementEntry";

let actions: ActionTypes[] = [
  {
    actionName: "add",
    actionLabel: "Add",
    multiple: undefined,
    rowDoubleClick: false,
    alwaysAvailable: true,
    shortcut: "alt",
    eventKey: "n",
  },
  {
    actionName: "view-details",
    actionLabel: "ViewDetails",
    multiple: false,
    rowDoubleClick: true,
  },
];

const UnplannedEmailGrid = () => {
  const navigate = useNavigate();
  const { authState } = useContext(AuthContext);
  const isDataChangedRef = useRef(false);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(["getquickemaildata"], () =>
    API.getquickemaildata({
      companyID: authState?.companyID,
      branchCode: authState?.user?.branchCode,
    })
  );
  const setCurrentAction = useCallback(
    async (data) => {
      if (data?.name === "add") {
        navigate(data?.name, {
          state: [],
        });
      } else {
        navigate(data?.name, {
          state: data?.rows,
        });
      }
    },
    [navigate]
  );
  const handleDialogClose = useCallback(() => {
    navigate(".");
    if (isDataChangedRef.current === true) {
      refetch();
      isDataChangedRef.current = false;
    }
  }, [navigate]);
  useEffect(() => {
    return () => {
      queryClient.removeQueries([
        "getquickemaildata",
        authState?.companyID,
        authState?.user?.branchCode,
      ]);
    };
  }, []);
  return (
    <Fragment>
      {isError && (
        <Alert
          severity="error"
          errorMsg={error?.error_msg ?? t("Somethingwenttowrong")}
          errorDetail={error?.error_detail}
          color="error"
        />
      )}
      <GridWrapper
        key={"UnplannedEmailGrid"}
        finalMetaData={UnplannedEmailgridmetadata as GridMetaDataType}
        data={data ?? []}
        setData={{}}
        loading={isLoading || isFetching}
        actions={actions}
        setAction={setCurrentAction}
        refetchData={() => refetch()}
        enableExport={true}
      />
      <Routes>
        <Route
          path="add/*"
          element={
            <UnplannedEmailMasterFormWrapper
              isDataChangedRef={isDataChangedRef}
              closeDialog={handleDialogClose}
              defaultView={"new"}
              gridData={data}
            />
          }
        />
        <Route
          path="view-details/*"
          element={
            <UnplannedEmailMasterFormWrapper
              isDataChangedRef={isDataChangedRef}
              closeDialog={handleDialogClose}
              defaultView={"view"}
              gridData={data}
            />
          }
        />
      </Routes>
    </Fragment>
  );
};
export default UnplannedEmailGrid;
