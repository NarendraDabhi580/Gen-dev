import { useQuery } from "react-query";
import { useEffect, useRef, useCallback } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import * as API from "./api";
import { DynamicReportConfigGridMData } from "./gridMetadata";
import { DynamicReportConfigWrapper } from "./dynamicReportConfigCrud";
import { DynamicReportAccessRightsGrid } from "./dynamicReportAccessRights/dynRptAccessRightsGrid";
import {
  ActionTypes,
  Alert,
  GridWrapper,
  queryClient,
} from "@acuteinfo/common-base";
const actions: ActionTypes[] = [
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
  {
    actionName: "access-rights",
    actionLabel: "AccessRights",
    multiple: false,
    rowDoubleClick: false,
  },
];
export const DynamicReportConfig = () => {
  const isDataChangedRef = useRef(false);
  const myGridRef = useRef<any>(null);
  const navigate = useNavigate();
  const setCurrentAction = useCallback(
    (data) => {
      navigate(data?.name, {
        state: data?.rows,
      });
    },
    [navigate]
  );
  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(["getDynamicReportConfigGridData"], () =>
    API.getDynamicReportConfigGridData()
  );
  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getDynamicReportConfigGridData"]);
    };
  }, []);

  const ClosedEventCall = useCallback(() => {
    navigate(".");
    if (isDataChangedRef.current === true) {
      myGridRef.current?.refetch?.();
      isDataChangedRef.current = false;
    }
  }, [navigate]);

  return (
    <div style={{ padding: "10px" }}>
      {isError && (
        <Alert
          severity="error"
          errorMsg={error?.error_msg ?? "Somethingwenttowrong"}
          errorDetail={error?.error_detail}
          color="error"
        />
      )}
      <GridWrapper
        key={"dynRptConfigGrid"}
        finalMetaData={DynamicReportConfigGridMData}
        data={data ?? []}
        setData={() => null}
        loading={isLoading || isFetching}
        actions={actions}
        setAction={setCurrentAction}
        refetchData={() => refetch()}
        ref={myGridRef}
        defaultSortOrder={[{ id: "TRAN_CD", desc: true }]}
      />
      <Routes>
        <Route
          path="add/*"
          element={
            <DynamicReportConfigWrapper
              isDataChangedRef={isDataChangedRef}
              closeDialog={ClosedEventCall}
              defaultView={"add"}
            />
          }
        />
        <Route
          path="view-details/*"
          element={
            <DynamicReportConfigWrapper
              isDataChangedRef={isDataChangedRef}
              closeDialog={ClosedEventCall}
              defaultView={"view"}
            />
          }
        />
        <Route
          path="access-rights/*"
          element={
            <DynamicReportAccessRightsGrid closeDialog={ClosedEventCall} />
          }
        />
      </Routes>
    </div>
  );
};
