import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "react-query";
import * as API from "./api";
import { AuthContext } from "pages_audit/auth";
import {
  Alert,
  GridWrapper,
  queryClient,
  ActionTypes,
  ClearCacheProvider,
} from "@acuteinfo/common-base";
import {
  DialogProvider,
  useDialogContext,
} from "components/common/custom/DialogContext";
import { useEnter } from "components/custom/useEnter";
import {} from "components/common/custom/dateRetrievalParaForm/dateRetrievalPara";
import { DmsReqEntryForm } from "./dmsReqEntryForm";
import { gridMetadata } from "./gridMetadata";

const actions: ActionTypes[] = [
  {
    actionName: "add",
    actionLabel: "Add",
    alwaysAvailable: true,
    multiple: undefined,
  },
  {
    actionName: "view-details",
    actionLabel: "ViewDetail",
    multiple: false,
    rowDoubleClick: true,
  },
];

const DmsReqEntry = () => {
  const [gridData, setGridData] = useState([]);
  const [className, setClassName] = useState("main");
  const isDataChangedRef = useRef(false);
  const initialRender = useRef(true);
  const { authState } = useContext(AuthContext);
  const { commonClass, trackDialogClass, dialogClassNames } =
    useDialogContext();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const newData = commonClass ?? dialogClassNames ?? "main";
    setClassName(newData);
  }, [commonClass, dialogClassNames]);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(["getBranchreqData", authState?.user?.branchCode], () =>
    API.getBranchreqData({
      COMP_CD: authState?.companyID ?? "",
      BRANCH_CD: authState?.user?.branchCode ?? "",
      FROM_DT: authState?.workingDate ?? "",
      TO_DT: authState?.workingDate ?? "",
    })
  );

  useEffect(() => {
    return () => {
      queryClient.removeQueries([
        "getBranchreqData",
        authState?.user?.branchCode,
      ]);
    };
  }, []);

  useEffect(() => {
    if (initialRender.current) {
      initialRender.current = false;
      if (location.pathname === "/EnfinityCore/operation/dms-req-entry") {
        trackDialogClass("formDlg");
        navigate("add");
      }
    }
  }, [location.pathname, navigate]);

  const setCurrentAction = useCallback(
    (data) => {
      const { name, rows } = data || {};
      if (name === "add") {
        trackDialogClass("formDlg");
        navigate(name, { state: [] });
      } else {
        trackDialogClass("formDlg");
        navigate(name, { state: rows });
      }
    },
    [navigate, refetch]
  );

  const handleDialogClose = useCallback(() => {
    navigate(".");
    trackDialogClass("main");
    if (isDataChangedRef.current) {
      refetch();
    }
    isDataChangedRef.current = false;
  }, [navigate, refetch]);

  useEnter(className);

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
        key={`Branchbankingrequest${gridData}`}
        finalMetaData={gridMetadata}
        data={data ?? []}
        setData={setGridData}
        loading={isLoading || isFetching}
        actions={actions}
        setAction={setCurrentAction}
        refetchData={refetch}
        enableExport
      />
      <Routes>
        {[
          { path: "view-details/*", view: "view" },
          { path: "add/*", view: "new" },
        ].map(({ path, view }) => (
          <Route
            key={path}
            path={path}
            element={
              <DmsReqEntryForm
                isDataChangedRef={isDataChangedRef}
                closeDialog={handleDialogClose}
                defaultView={view}
              />
            }
          />
        ))}
      </Routes>
    </>
  );
};

export const dmsReqEntryMain = () => (
  <ClearCacheProvider>
    <DialogProvider>
      <div className="main">
        <DmsReqEntry />
      </div>
    </DialogProvider>
  </ClearCacheProvider>
);
