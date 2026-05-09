import { useCallback, useContext, useEffect } from "react";
import { useQuery } from "react-query";
import { Route, Routes, useNavigate } from "react-router-dom";
import { AuthContext } from "pages_audit/auth";
import * as API from "../api";
import {
  ActionTypes,
  Alert,
  GridMetaDataType,
  GridWrapper,
  queryClient,
} from "@acuteinfo/common-base";
import { channelKycConfirmFormMetaData } from "./metadata/confirmMetadata";
import { ChannelKycDetailData } from "./viewDetails";

const actions: ActionTypes[] = [
  {
    actionName: "view-details",
    actionLabel: "ViewDetails",
    multiple: false,
    rowDoubleClick: true,
  },
];

export const ChannelKycConfirmationDetail = () => {
  const { authState } = useContext(AuthContext);
  const navigate = useNavigate();

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(["getChannelUserKycDtl", authState?.user?.branchCode ?? ""], () =>
    API.getChannelUserKycDetails()
  );

  const setCurrentAction = useCallback(
    async (data) => {
      if (data?.name === "view-details") {
        navigate(data?.name, {
          state: data?.rows,
        });
      }
    },
    [navigate]
  );

  const handleDialogClose = useCallback((id) => {
    if (id === "Close") {
      refetch();
    }
    navigate(".");
  }, []);

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getChannelUserKycDtl"]);
    };
  }, []);

  return (
    <div style={{ padding: "5px 10px" }}>
      {isError && (
        <Alert
          severity="error"
          errorMsg={error?.error_msg ?? "Somethingwenttowrong"}
          errorDetail={error?.error_detail}
          color="error"
        />
      )}

      <GridWrapper
        key={"dynGridConfigGrid"}
        finalMetaData={channelKycConfirmFormMetaData as GridMetaDataType}
        data={data ?? []}
        setData={() => null}
        loading={isLoading || isFetching}
        actions={actions}
        setAction={setCurrentAction}
        refetchData={() => refetch()}
      />
      <Routes>
        <Route
          path="view-details"
          element={
            <ChannelKycDetailData
              closeDialog={handleDialogClose}
              defaultView={"view"}
              gridData={data}
            />
          }
        />
      </Routes>
    </div>
  );
};
