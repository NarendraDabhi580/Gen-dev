import {
  ActionTypes,
  Alert,
  GridMetaDataType,
  GridWrapper,
  queryClient,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import { Form60GHEntryGridMetaData } from "./metaDataGrid";
import { useCallback, useEffect } from "react";
import { useQuery } from "react-query";
import { t } from "i18next";
import * as API from "../api";
import { useNavigate } from "react-router-dom";

const actions: ActionTypes[] = [
  {
    actionName: "view-details",
    actionLabel: "View Detail",
    multiple: true,
    rowDoubleClick: true,
  },
  {
    actionName: "close",
    actionLabel: "Close",
    multiple: false,
    alwaysAvailable: true,
    shortcut: "alt",
    eventKey: "c",
  },
];
const RetrievalGrid = ({
  open,
  close,
  setFormMode,
  params,
}: {
  open: any;
  close: any;
  setFormMode: any;
  params: any;
}) => {
  const navigate = useNavigate();
  console.log(params);
  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(["getForm60GridData"], () =>
    API.getForm60GridData({
      ...params,
    })
  );

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getForm60GridData"]);
    };
  }, []);

  const setCurrentAction = useCallback(
    async (data) => {
      if (data?.name === "close") {
        close();
      } else if (data?.name === "view-details") {
        navigate(data?.name, {
          state: data?.rows?.[0]?.data,
        });
        setFormMode("view");
        close();
      }
    },
    [navigate]
  );

  return (
    <>
      <Dialog open={open} maxWidth="xl" onClose={close} fullWidth>
        {isError && (
          <Alert
            severity="error"
            errorMsg={error?.error_msg ?? t("Somethingwenttowrong")}
            errorDetail={error?.error_detail}
            color="error"
          />
        )}
        <GridWrapper
          key={"form60Grid"}
          finalMetaData={Form60GHEntryGridMetaData as GridMetaDataType}
          data={data ?? []}
          setData={() => null}
          actions={actions}
          loading={isLoading || isFetching}
          refetchData={refetch}
          setAction={setCurrentAction}
        />
      </Dialog>
    </>
  );
};
export default RetrievalGrid;
