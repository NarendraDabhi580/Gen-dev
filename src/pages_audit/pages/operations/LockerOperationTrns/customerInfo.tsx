import {
  GridMetaDataType,
  GridWrapper,
  Alert,
  queryClient,
  ActionTypes,
  usePopupContext,
} from "@acuteinfo/common-base";
import { useCallback, useContext, useEffect } from "react";
import { useMutation, useQuery } from "react-query";
import * as API from "./api";
import { AuthContext } from "pages_audit/auth";
import { t } from "i18next";
import { useEnter } from "components/custom/useEnter";
import { customerLockerInfoMetadata } from "./gridMetaData";
import { Dialog } from "@mui/material";
import { enqueueSnackbar } from "notistack";
import { handleDisplayMessages } from "components/utilFunction/function";
import { isEmpty } from "lodash";
const actions: ActionTypes[] = [
  {
    actionName: "close",
    actionLabel: "Close",
    shortcut: "alt",
    eventKey: "c",
    multiple: undefined,
    alwaysAvailable: true,
  },
];
const CustomerInfo = ({ open, closeDialog }) => {
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(["getCustomerLockerInfo"], () =>
    API.getCustomerLockerInfo({
      WORKING_DATE: authState?.workingDate,
      BRANCH_CD: authState?.user?.branchCode,
      COMP_CD: authState?.companyID,
    })
  );
  const setCurrentAction = useCallback(async (data) => {
    if (data?.name === "close") {
      closeDialog();
    }
  }, []);
  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getCustomerLockerInfo"]);
    };
  }, []);
  const saveOperationMutation: any = useMutation(API.saveLockerOperationEntry, {
    onSuccess: () => {
      enqueueSnackbar("Success", { variant: "success" });
      refetch();
    },
  });
  const validateOperation: any = useMutation(API.validateLockerOperation, {
    onSuccess: (data) => {
      CloseMessageBox();
    },
  });
  useEnter("main");
  const hasError = isError || saveOperationMutation?.isError;
  const errorMsg =
    (error?.error_msg || saveOperationMutation?.error?.error_msg) ??
    t("Somethingwenttowrong");
  const errorDetail =
    error?.error_detail || saveOperationMutation?.error?.error_detail;

  const handleLockerOut = async (currentDataItem) => {
    const btnName = await MessageBox({
      messageTitle: "Confirmation",
      message: t("lockerOutConfmMsg", {
        lockerNumber: currentDataItem?.LOCKER_NO,
      }),
      icon: "CONFIRM",
      buttonNames: ["Yes", "No"],
      loadingBtnName: ["Yes"],
      defFocusBtnName: "Yes",
    });

    if (btnName !== "Yes") return;

    const validateData = await validateOperation?.mutateAsync({
      BRANCH_CD: authState?.user?.branchCode ?? "",
      COMP_CD: authState?.companyID ?? "",
      ACCT_TYPE: currentDataItem?.ACCT_TYPE ?? "",
      ACCT_CD: currentDataItem?.ACCT_CD ?? "",
      OPER_STATUS: "O",
      WORKING_DT: authState?.workingDate ?? "",
    });

    if (!validateData) return;

    const messageResult = await handleDisplayMessages(
      validateData?.[0]?.MSG,
      MessageBox
    );

    if (!isEmpty(messageResult)) {
      saveOperationMutation.mutate({
        ...currentDataItem,
        OPER_STATUS: "O",
        _isNewRow: true,
      });
    }
  };
  return (
    <div className="main">
      <Dialog
        open={true}
        PaperProps={{
          style: {
            width: "100%",
            overflow: "auto",
          },
        }}
        maxWidth="xl"
      >
        {hasError && (
          <Alert
            severity="error"
            errorMsg={errorMsg}
            errorDetail={errorDetail}
            color="error"
          />
        )}

        <GridWrapper
          key={"getCustomerLockerInfo"}
          finalMetaData={customerLockerInfoMetadata as GridMetaDataType}
          data={data ?? []}
          setData={() => null}
          actions={actions ?? []}
          loading={isLoading || isFetching}
          onClickActionEvent={async (index, id, currentDataItem) => {
            if (id === "LOCKER_OUT") {
              await handleLockerOut(currentDataItem);
            }
          }}
          setAction={setCurrentAction}
          refetchData={() => refetch()}
        />
      </Dialog>
    </div>
  );
};

export default CustomerInfo;
