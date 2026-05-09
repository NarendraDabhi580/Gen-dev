import {
  ActionTypes,
  Alert,
  GridMetaDataType,
  GridWrapper,
} from "@acuteinfo/common-base";
import { CUSTOM_DATE_FORMAT } from "components/utilFunction/constant";
import { format } from "date-fns";
import { AuthContext } from "pages_audit/auth";
import { Fragment, useCallback, useContext, useRef, useState } from "react";
import { useMutation } from "react-query";
import { Route, Routes, useNavigate } from "react-router-dom";
import { GstOutwardMasterDetailFormNew } from "../../GstOutwardEntryNew/GstOutwardEntry/gstOutWardMasterDetailFormNew";
import { RetrieveFilter } from "../../GstOutwardEntryNew/retrieveFilter";
import * as API from "./api";
import { gstOutwardEntryConfirmationGrid } from "./gstConfirmationGridMetaData";
const actions: ActionTypes[] = [
  {
    actionName: "view-details",
    actionLabel: "ViewDetails",
    multiple: false,
    rowDoubleClick: true,
  },
  // {
  //   actionName: "view-all",
  //   actionLabel: "View All",
  //   multiple: false,
  //   alwaysAvailable: true,
  //   rowDoubleClick: false,
  // },
  // {
  //   actionName: "retrieve",
  //   actionLabel: "Retrieve",
  //   multiple: false,
  //   alwaysAvailable: true,
  //   rowDoubleClick: false,
  // },
];
export const GstOutwardConfirmationGrid = ({ screenFlag }) => {
  const { authState } = useContext(AuthContext);
  const navigate = useNavigate();
  const myGridRef = useRef<any>(null);

  const [gridData, setGridData] = useState([]);
  const [openRetrievalDialog, setOpenRetrievalDialog] = useState(true);
  const submitFormRef = useRef<any>(null);
  const isDataChangedRef = useRef(false);

  const confirmationGrid = (flagValue: string = "", fieldData?: any) => {
    return API.getGstOutwardHeaderRetrive({
      comp_cd: authState?.companyID,
      branch_cd: authState?.user?.branchCode,
      flag: flagValue,
      gd_date: authState?.workingDate,
      user_level: authState?.role,
      user_name: authState?.user?.name,
      from_dt: authState?.workingDate,
      to_dt: authState?.workingDate,
    });
  };

  const mutation = useMutation(
    (params?: { flagValue?: string; fieldData?: any }) => {
      const flag = params?.flagValue ?? "";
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

  const setCurrentAction = useCallback(
    (data) => {
      navigate(data?.name, {
        state: data?.rows,
      });
    },
    [navigate]
  );

  const handleDialogClose = () => {
    if (isDataChangedRef.current === true) {
      isDataChangedRef.current = true;
      mutation.mutate({ flagValue: "" });
      isDataChangedRef.current = false;
    }
    navigate(".");
  };

  return (
    <Fragment>
      {mutation?.isError && (
        <Alert
          severity="error"
          errorMsg={
            mutation?.error?.error_msg ??
            mutation?.error?.error_msg ??
            "Something went to wrong.."
          }
          errorDetail={
            mutation?.error?.error_detail ?? mutation?.error?.error_detail
          }
          color="error"
        />
      )}
      <GridWrapper
        key={`GstOutwardgridConfirmation`}
        finalMetaData={gstOutwardEntryConfirmationGrid as GridMetaDataType}
        data={gridData ?? []}
        setData={() => null}
        loading={mutation?.isLoading}
        actions={actions}
        setAction={setCurrentAction}
        refetchData={() => mutation.mutate({ flagValue: "" })}
        ref={myGridRef}
      />

      <Routes>
        <Route
          path="view-details"
          element={
            <GstOutwardMasterDetailFormNew
              ClosedEventCall={handleDialogClose}
              defaultView={"view"}
              screenFlag={screenFlag}
              refetchData={() => mutation.mutate({ flagValue: "" })}
            />
          }
        />
      </Routes>
    </Fragment>
  );
};
export default GstOutwardConfirmationGrid;
