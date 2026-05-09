import { gstOutwardEntryGrid } from "./gridMetaData";
import {
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useMutation, useQuery } from "react-query";
import * as API from "../gstOutwardEntry/gstOutwardEntryConfirmation/api";
import { AuthContext } from "pages_audit/auth";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  ClearCacheContext,
  queryClient,
  ActionTypes,
  Alert,
  GridWrapper,
  GridMetaDataType,
} from "@acuteinfo/common-base";
import { GstOutwardMasterDetailFormNew } from "../GstOutwardEntryNew/GstOutwardEntry/gstOutWardMasterDetailFormNew";
import { RetrieveFilter } from "../GstOutwardEntryNew/retrieveFilter";
import { format } from "date-fns";
import { CUSTOM_DATE_FORMAT } from "components/utilFunction/constant";

const actions: ActionTypes[] = [
  {
    actionName: "view-details",
    actionLabel: "ViewDetails",
    multiple: false,
    rowDoubleClick: true,
  },
  {
    actionName: "add",
    actionLabel: "Add",
    multiple: undefined,
    rowDoubleClick: true,
    alwaysAvailable: true,
    shortcut: "alt",
    eventKey: "n",
  },
  {
    actionName: "retrieve",
    actionLabel: "Retrieve",
    multiple: false,
    alwaysAvailable: true,
    rowDoubleClick: false,
    shortcut: "alt",
    eventKey: "r",
  },
];
export const GstOutwardGrid = ({ screenFlag }) => {
  const { authState } = useContext(AuthContext);
  const navigate = useNavigate();
  const myGridRef = useRef<any>(null);
  const { getEntries } = useContext(ClearCacheContext);
  const location = useLocation();
  const initialRender = useRef(true);
  const isDataChangedRef = useRef(false);
  const [openRetrievalDialog, setOpenRetrievalDialog] = useState(false);
  const submitFormRef = useRef<any>(null);
  const [gridData, setGridData] = useState([]);

  const confirmationGrid = (flagValue: string = "A", fieldData?: any) => {
    const dateFrom = fieldData?.A_FROM_DT
      ? format(
          new Date(fieldData?.A_FROM_DT),
          CUSTOM_DATE_FORMAT.APP_DATE_FORMAT
        )
      : format(
          new Date(authState?.workingDate),
          CUSTOM_DATE_FORMAT.APP_DATE_FORMAT
        );
    const dateTo = fieldData?.A_TO_DT
      ? format(new Date(fieldData?.A_TO_DT), CUSTOM_DATE_FORMAT.APP_DATE_FORMAT)
      : format(
          new Date(authState?.workingDate),
          CUSTOM_DATE_FORMAT.APP_DATE_FORMAT
        );

    return API.getGstOutwardHeaderRetrive({
      comp_cd: authState?.companyID,
      branch_cd: authState?.user?.branchCode,
      flag: "A",
      gd_date: authState?.workingDate,
      user_level: authState?.role,
      user_name: authState?.user?.name,
      from_dt: dateFrom,
      to_dt: dateTo,
    });
  };

  const mutation = useMutation(
    (params?: { flagValue?: string; fieldData?: any }) => {
      const flag = params?.flagValue ?? "A";
      const fieldData = params?.fieldData ?? submitFormRef?.current;

      return confirmationGrid(flag, fieldData);
    },
    {
      onError: async (error: any) => {
        let errorMsg;
        if (typeof error === "object") {
          errorMsg = error?.error_msg ?? errorMsg;
        }
      },
      onSuccess: (data: any) => {
        setGridData(data);
      },
    }
  );

  useEffect(() => {
    if (initialRender.current) {
      initialRender.current = false;
      if (location.pathname === "/EnfinityCore/operation/gst-outward-entry") {
        navigate("add");
      }
    }
  }, [location.pathname, navigate]);
  const setCurrentAction = useCallback(
    (data) => {
      if (data?.name === "retrieve") {
        setOpenRetrievalDialog(true);
      } else {
        navigate(data?.name, {
          state: data?.rows,
        });
      }
    },
    [navigate]
  );
  const handleDialogClose = () => {
    if (isDataChangedRef.current === true) {
      isDataChangedRef.current = true;
      mutation.mutate({ flagValue: "A" });
      isDataChangedRef.current = false;
    }
    navigate(".");
  };
  useEffect(() => {
    return () => {
      let entries = getEntries() as any[];
      if (Array.isArray(entries) && entries.length > 0) {
        entries.forEach((one) => {
          queryClient.removeQueries(one);
        });
      }
      queryClient.removeQueries(["getGstOutwardHeaderRetrive"]);
    };
  }, [getEntries]);
  return (
    <Fragment>
      {mutation?.isError && (
        <Alert
          severity="error"
          errorMsg={mutation?.error?.error_msg ?? "Something went to wrong.."}
          errorDetail={mutation?.error?.error_detail}
          color="error"
        />
      )}
      <GridWrapper
        key={`GstOutwardgrid`}
        finalMetaData={gstOutwardEntryGrid as GridMetaDataType}
        data={gridData ?? []}
        setData={() => null}
        loading={mutation?.isLoading}
        actions={actions}
        setAction={setCurrentAction}
        refetchData={() => mutation.mutate({ flagValue: "A" })}
        ref={myGridRef}
      />
      {openRetrievalDialog && (
        <RetrieveFilter
          handleClose={() => setOpenRetrievalDialog(false)}
          submitFormRef={submitFormRef}
          mutation={mutation}
        />
      )}
      <Routes>
        <Route
          path="add"
          element={
            <GstOutwardMasterDetailFormNew
              ClosedEventCall={handleDialogClose}
              screenFlag={screenFlag}
              defaultView={"new"}
              refetchData={() => mutation.mutate({ flagValue: "A" })}
            />
          }
        />
        <Route
          path="view-details"
          element={
            <GstOutwardMasterDetailFormNew
              ClosedEventCall={handleDialogClose}
              defaultView={"edit"}
              screenFlag={screenFlag}
              refetchData={() => mutation.mutate({ flagValue: "A" })}
            />
          }
        />
      </Routes>
    </Fragment>
  );
};
export default GstOutwardGrid;
