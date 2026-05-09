import { useCallback, useContext, useEffect } from "react";
import { Dialog } from "@mui/material";
import { useQuery } from "react-query";
import { AuthContext } from "pages_audit/auth";
import {
  ActionTypes,
  Alert,
  GridMetaDataType,
  GridWrapper,
  queryClient,
} from "@acuteinfo/common-base";
import * as API from "./api";
import { GetAllUserKycMetadata } from "./metadata/GetAllUserKycMetadata";

interface ViewAllUserKycProps {
  onClose: (data?: any) => void;
}

const actions: ActionTypes[] = [
  {
    actionName: "close",
    actionLabel: "Close",
    multiple: undefined,
    rowDoubleClick: false,
    alwaysAvailable: true,
  },
  {
    actionName: "close-dbl",
    actionLabel: "Close",
    multiple: undefined,
    alwaysAvailable: false,
    rowDoubleClick: true,
  },
];

const ViewAllUserKycDetails: React.FC<ViewAllUserKycProps> = ({ onClose }) => {
  const { authState } = useContext(AuthContext);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(["getAlluserKycDetials"], () =>
    API.getAlluserKycDetials({
      COMP_CD: authState?.companyID ?? "",
    })
  );

  const handleAction = useCallback(
    (actionData: any) => {
      if (actionData?.name === "close") {
        onClose("");
      }
      if (actionData?.name === "close-dbl") {
        onClose(actionData?.rows?.[0]?.data);
      }
    },
    [onClose]
  );

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getAlluserKycDetials"]);
    };
  }, []);

  return (
    <>
      <Dialog
        open={true}
        PaperProps={{
          style: {
            width: "100%",
            overflow: "auto",
            padding: "10px",
          },
        }}
        maxWidth="md"
      >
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
          finalMetaData={GetAllUserKycMetadata as GridMetaDataType}
          data={data ?? []}
          setData={() => null}
          loading={isLoading || isFetching}
          actions={actions}
          setAction={handleAction}
          refetchData={() => refetch()}
        />
      </Dialog>
    </>
  );
};

export default ViewAllUserKycDetails;
