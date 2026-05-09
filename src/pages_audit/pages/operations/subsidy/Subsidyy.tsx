import {
  ActionTypes,
  Alert,
  ClearCacheProvider,
  GridMetaDataType,
  GridWrapper,
  queryClient,
} from "@acuteinfo/common-base";
import { useEnter } from "components/custom/useEnter";
import { AuthContext } from "pages_audit/auth";
import React, {
  lazy,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useQuery } from "react-query";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  DialogProvider,
  useDialogContext,
} from "components/common/custom/DialogContext";
import * as API from "./api";
import { t } from "i18next";
import { SubsidyMasterMetaData } from "./SubsidyMasterMetaData";
import { Box } from "@mui/material";
const SubsidyMasterFormMain = lazy(() => import("./SubsidyMasterForm"));

const actions: ActionTypes[] = [
  {
    actionName: "add",
    actionLabel: "Add",
    alwaysAvailable: true,
    multiple: undefined,
    shortcut: "alt",
    eventKey: "n",
  },
  {
    actionName: "view-details",
    actionLabel: "ViewDetail",
    multiple: false,
    rowDoubleClick: true,
  },
];
const Subsidyy: React.FC = () => {
  const [gridData, setGridData] = useState([]);
  const [className, setClassName] = useState("main");
  const [isDataRetrieved, setIsDataRetrieved] = useState(false);
  const isDataChangedRef = useRef(false);
  const initialRender = useRef(true);
  const retrievalParaRef = useRef<any>(null);
  const { authState } = useContext(AuthContext);
  const { commonClass, trackDialogClass, dialogClassNames } =
    useDialogContext();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const newData = commonClass ?? dialogClassNames ?? "main";
    setClassName(newData);
  }, [commonClass, dialogClassNames]);

  const {
    data: initialData,
    isLoading: loading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery<any, any>(["retrievedata", authState?.user?.branchCode], () =>
    API.retrievedata({
      BRANCH_CD: authState?.user?.branchCode ?? "",
      COMP_CD: authState?.companyID ?? "",
    })
  );

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["retrievedata", authState?.user?.branchCode]);
    };
  }, []);

  useEffect(() => {
    if (initialRender.current) {
      initialRender.current = false;
      if (location.pathname === "/EnfinityCore/operation/subsidy-entry") {
        trackDialogClass("formDlg");
        navigate("add");
      }
    }
  }, [location.pathname, navigate]);

  useEffect(() => {
    if (initialData && !loading && !isFetching) {
      setGridData(initialData);
      setIsDataRetrieved(false);
    }
  }, [initialData, loading, isFetching]);

  const setCurrentAction = useCallback(
    (data) => {
      const { name, rows } = data || {};
      if (name === "add") {
        trackDialogClass("formDlg");
        navigate(name, { state: [] });
        if (retrievalParaRef.current) {
          retrievalParaRef.current = null;
          setIsDataRetrieved(false);
          refetch();
        }
      } else {
        trackDialogClass("formDlg");
        navigate(name, { state: rows });
      }
    },
    [navigate]
  );

  const handleDialogClose = useCallback(() => {
    navigate(".");
    trackDialogClass("main");
    if (isDataChangedRef.current) {
      refetch();
    }
    isDataChangedRef.current = false;
  }, [navigate, refetch, isDataRetrieved]);

  useEnter(className);
  return (
    <>
      {isError && (
        <Alert
          severity="error"
          errorMsg={error?.error_msg ?? t("Somethingwenttowrong")}
          errorDetail={error?.error_detail}
          color="error"
        />
      )}
      <GridWrapper
        key={`subsidy-retrieve-grid`}
        finalMetaData={SubsidyMasterMetaData as GridMetaDataType}
        data={gridData ?? []}
        setData={setGridData}
        loading={loading || isFetching}
        actions={actions}
        setAction={setCurrentAction}
        refetchData={refetch}
        enableExport={false}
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
              <SubsidyMasterFormMain
                closeDialog={handleDialogClose}
                isDataChangedRef={isDataChangedRef}
                defaultView={view}
                loading={loading}
                refresh={refetch}
              />
            }
          />
        ))}
      </Routes>
    </>
  );
};

export const SubsidyyMain = () => (
  <ClearCacheProvider>
    <DialogProvider>
      <Box sx={{ margin: "10px" }}>
        <div className="main">
          <Subsidyy />
        </div>
      </Box>
    </DialogProvider>
  </ClearCacheProvider>
);
