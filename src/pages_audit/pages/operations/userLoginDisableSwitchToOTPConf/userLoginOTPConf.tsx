import { useContext, useEffect, useMemo } from "react";
import { AuthContext } from "pages_audit/auth";
import { useMutation, useQuery } from "react-query";
import { useTranslation } from "react-i18next";
import {
  usePopupContext,
  GridWrapper,
  queryClient,
  ClearCacheProvider,
} from "@acuteinfo/common-base";
import { DialogProvider } from "components/common/custom/DialogContext";
import { UserLoginOTPConfGridMetaData } from "./mainGridMetaData";
import * as API from "./api";
import { enqueueSnackbar } from "notistack";
import CommonMutationError from "utils/commonFunction";

const UserLoginOTPConfirmation = () => {
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { t } = useTranslation();

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(
    [
      "getUserLoginDisConfData",
      authState?.companyID,
      authState?.user?.branchCode,
    ],
    () =>
      API.getUserLoginDisConfData({
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: authState?.user?.branchCode ?? "",
      })
  );

  const confirmRejectMutation = useMutation(API.userDisableOTPConfirmReject, {
    onError: (error: any) => {},
    onSuccess: (msg, data) => {},
  });

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getUserLoginDisConfData"]);
    };
  }, []);

  const mutationError = useMemo(() => {
    return <CommonMutationError errors={[error, confirmRejectMutation]} />;
  }, [isError, confirmRejectMutation?.isError]);

  return (
    <>
      {mutationError}
      <GridWrapper
        key={"userLoginOTPConfGrid"}
        finalMetaData={UserLoginOTPConfGridMetaData}
        data={data ?? []}
        setData={() => null}
        loading={isLoading || isFetching}
        actions={[]}
        setAction={() => null}
        refetchData={() => refetch()}
        onClickActionEvent={async (index, id, row) => {
          if (id === "CONF_REJ") {
            if (row?.ENTERED_BY === authState?.user?.id) {
              await MessageBox({
                messageTitle: "InvalidConfirmation",
                message: "PositivePayConfirmRestictionMessage",
                buttonNames: ["Ok"],
                icon: "WARNING",
              });
            } else {
              const btn = await MessageBox({
                messageTitle: "Confirmation",
                message: "ConfirmOrRejectEntryMsg",
                icon: "CONFIRM",
                buttonNames: ["Confirm", "Reject", "Cancel"],
                loadingBtnName: ["Confirm", "Reject"],
              });

              if (btn === "Confirm" || btn === "Reject") {
                const isReject = btn === "Reject";

                confirmRejectMutation.mutate(
                  {
                    isConfirmed: isReject ? false : true,
                    ENTERED_COMP_CD: row?.ENTERED_COMP_CD ?? "",
                    ENTERED_BRANCH_CD: row?.ENTERED_BRANCH_CD ?? "",
                    TRAN_CD: row?.TRAN_CD ?? "",
                    ...(isReject
                      ? { EXPIRY_FLAG: row?.EXPIRY_FLAG ?? "" }
                      : {}),
                  },
                  {
                    onSuccess: () => {
                      enqueueSnackbar(
                        t(isReject ? "EntryRejectedMsg" : "EntryConfirmedMsg"),
                        { variant: "success" }
                      );
                      CloseMessageBox();
                      refetch();
                    },
                    onError: (error: any) => {
                      CloseMessageBox();
                    },
                  }
                );
              }
            }
          }
        }}
      />
    </>
  );
};

export const UserLoginOTPConfirmationMain = () => (
  <ClearCacheProvider>
    <DialogProvider>
      <UserLoginOTPConfirmation />
    </DialogProvider>
  </ClearCacheProvider>
);
