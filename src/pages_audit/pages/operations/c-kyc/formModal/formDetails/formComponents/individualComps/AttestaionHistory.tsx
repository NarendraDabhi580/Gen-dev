import {
  Alert,
  GridMetaDataType,
  GridWrapper,
  queryClient,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import { useCallback, useContext, useEffect } from "react";
import { attest_history_meta_data } from "../../metadata/individual/attestationdetails";
import { useQuery } from "react-query";
import * as API from "../../../../api";
import { AuthContext } from "pages_audit/auth";
import { ClonedCkycContext } from "../legalComps/ClonedCkycContext";
import { CkycContext } from "../../../../CkycContext";
import { t } from "i18next";

const actions = [
  {
    actionName: "close",
    actionLabel: "Close",
    multiple: undefined,
    rowDoubleClick: false,
    alwaysAvailable: true,
    shortcut: "alt",
    eventKey: "x",
  },
];

export const AttestHistory = ({ open, onClose, isModal }) => {
  const { state } = useContext(isModal ? ClonedCkycContext : CkycContext);
  const { authState } = useContext(AuthContext);

  const { data, isError, isLoading, error, refetch } = useQuery<any, any>(
    ["getAttestHistory"],
    () =>
      API.getAttestHistory({
        COMP_CD: authState?.companyID ?? "",
        CUSTOMER_ID: state?.customerIDctx,
      })
  );
  const setCurrentAction = useCallback((data) => {
    if (data.name === "close") {
      onClose();
    }
  }, []);
  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getAttestHistory"]);
    };
  }, []);
  return (
    <Dialog
      open={open}
      maxWidth="lg"
      onKeyUp={(event) => {
        if (event.key === "Escape") {
          onClose();
        }
      }}
      PaperProps={{
        style: {
          width: "100%",
          overflow: "auto",
        },
      }}
    >
      {" "}
      {isError && (
        <Alert
          severity="error"
          errorMsg={error?.error_msg ?? t("Somethingwenttowrong")}
          errorDetail={error?.error_detail ?? ""}
          color="error"
        />
      )}
      <GridWrapper
        key={`AttestHistoryGrid`}
        finalMetaData={attest_history_meta_data as GridMetaDataType}
        data={data ?? []}
        setData={() => null}
        loading={isLoading}
        actions={actions}
        setAction={setCurrentAction}
        refetchData={() => refetch()}
      />
    </Dialog>
  );
};
