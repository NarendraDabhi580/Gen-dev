import {
  FC,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "pages_audit/auth";
import { useMutation, useQuery } from "react-query";
import { useTranslation } from "react-i18next";
import {
  usePopupContext,
  Alert,
  GridWrapper,
  ActionTypes,
  queryClient,
  ClearCacheProvider,
} from "@acuteinfo/common-base";
import StickyHeadTable from "pages_audit/pages/jasperReport/commonReport/retrieveComponent/multiSectionTable";
import { Dialog, Box } from "@mui/material";
import { DialogProvider } from "components/common/custom/DialogContext";
import { UserLoginOTPEntryGridMetaData } from "./mainGridMetaData";
import * as API from "./api";
import { UserLoginOTPEntryForm } from "./userLoginOTPEntryform/userLoginOPTEntryForm";
import EnfinityLoader from "components/common/loader/EnfinityLoader";
import CommonMutationError from "utils/commonFunction";

const UserLoginOTPEntry = ({
  openDisableLogin,
  rowData,
  setOpenDisableLogin,
}) => {
  const navigate = useNavigate();
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { t } = useTranslation();
  const [openDialog, setOpenDialog] = useState<boolean>(!openDisableLogin);
  const [selectedRowData, setSelectedRowData] = useState<any>(rowData ?? "");
  const formRef = useRef<any>(null);

  const actions: ActionTypes[] = useMemo(
    () => [
      {
        actionName: "retrieve",
        actionLabel: "Retrieve",
        multiple: undefined,
        alwaysAvailable: true,
        rowDoubleClick: false,
        shouldExclude: (rows) => {
          return openDisableLogin;
        },
        shortcut: "alt",
        eventKey: "r",
      },
      {
        actionName: "save",
        actionLabel: "Save",
        multiple: undefined,
        alwaysAvailable: true,
        rowDoubleClick: false,
        shouldExclude: (rows) => {
          return !selectedRowData;
        },
        shortcut: "alt",
        eventKey: "s",
      },
      {
        actionName: "close",
        actionLabel: "Close",
        multiple: undefined,
        alwaysAvailable: true,
        rowDoubleClick: false,
        shouldExclude: (rows) => {
          return !openDisableLogin;
        },
        shortcut: "alt",
        eventKey: "x",
      },
    ],
    [selectedRowData]
  );

  // Static column data for the table
  const topColumns = [
    { id: "USER_NAME", label: "UserName", minWidth: 100, align: "left" },
    { id: "DESCRIPTION", label: "Description", minWidth: 120, align: "left" },
    { id: "GROUP_NAME", label: "Group Name", minWidth: 120, align: "left" },
    { id: "ACTIVE_FLAG", label: "Flag", minWidth: 50, align: "left" },
  ];

  // Custom actions for the table
  const tableActions = [
    {
      buttonName: "OK",
      callback: (e: any, allData: any[], selectedData: any[]) => {
        setSelectedRowData(selectedData?.[0]);
        setOpenDialog(false);
      },
    },
    {
      buttonName: "Close",
      callback: (e: any, allData: any[], selectedData: any[]) => {
        setOpenDialog(false);
      },
    },
  ];

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(
    [
      "getUserLoginDisHDRData",
      authState?.companyID,
      authState?.workingDate,
      selectedRowData?.USER_NAME,
    ],
    () =>
      API.getUserLoginDisHDRData({
        COMP_CD: authState?.companyID ?? "",
        WORKING_DATE: authState?.workingDate ?? "",
        USER_NAME: selectedRowData?.USER_NAME ?? "",
      }),
    { enabled: Boolean(selectedRowData) }
  );

  const {
    data: securityUserData,
    isLoading: securityUserLoading,
    isFetching: securityUserFetching,
    isError: securityUserIsError,
    error: securityUserErrorDetails,
    refetch: refetchSecurityUser,
  } = useQuery<any, any>(["userListData"], API.userListData, {
    enabled: openDialog,
  });

  const setCurrentAction = useCallback(
    async (data) => {
      if (data?.name === "retrieve") {
        setSelectedRowData("");
        setOpenDialog(true);
        refetchSecurityUser();
      } else if (data?.name === "save") {
        let event: any = { preventDefault: () => {} };
        formRef?.current?.handleSubmit(event, "Save");
      } else if (data?.name === "close") {
        setOpenDisableLogin();
      } else {
        navigate(data?.name, {
          state: data?.rows,
        });
      }
    },
    [navigate, refetchSecurityUser]
  );

  const expireMutation = useMutation(API.userDisableOTPEntryExpire, {
    onError: (error: any) => {
      CloseMessageBox();
    },
    onSuccess: (msg, data) => {
      refetch();
      CloseMessageBox();
    },
  });

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["userListData"]);
      queryClient.removeQueries(["getUserLoginDisHDRData"]);
    };
  }, []);

  const mutationError = useMemo(() => {
    return <CommonMutationError errors={[error, expireMutation]} />;
  }, [isError, expireMutation?.isError]);

  return (
    <>
      {mutationError}
      <Box sx={{ height: "100%" }}>
        <GridWrapper
          key={"userLoginOTPEntryGrid" + selectedRowData}
          finalMetaData={UserLoginOTPEntryGridMetaData}
          data={data ?? []}
          setData={() => null}
          loading={isLoading || isFetching}
          actions={actions}
          setAction={setCurrentAction}
          refetchData={() => refetch()}
          onClickActionEvent={async (index, id, row) => {
            if (id === "EXPIRE") {
              const btn = await MessageBox({
                messageTitle: "Confirmation",
                message: "AreYouSureToForceExp",
                icon: "CONFIRM",
                buttonNames: ["Yes", "No"],
                loadingBtnName: ["Yes"],
              });
              if (btn === "Yes") {
                expireMutation.mutate({
                  isConfirmed: row?.CONFIRMED === "Y",
                  ENTERED_COMP_CD: row.ENTERED_COMP_CD ?? "",
                  ENTERED_BRANCH_CD: row.ENTERED_BRANCH_CD ?? "",
                  TRAN_CD: row.TRAN_CD ?? "",
                });
              }
            }
          }}
        />
        {selectedRowData && (
          <UserLoginOTPEntryForm
            selectedUserName={selectedRowData?.USER_NAME ?? ""}
            refetch={refetch}
            formRef={formRef}
          />
        )}
      </Box>

      {securityUserFetching || securityUserLoading ? (
        <EnfinityLoader loading={securityUserFetching || securityUserLoading} />
      ) : (
        <Dialog
          open={openDialog}
          maxWidth="md"
          PaperProps={{
            style: {
              width: "100%",
              padding: "8px",
            },
          }}
          onKeyUp={(event) => {
            if (event.key === "Escape") {
              setOpenDialog(false);
            }
          }}
        >
          {securityUserIsError && (
            <Alert
              severity="error"
              errorMsg={
                securityUserErrorDetails?.error_msg || t("Somethingwenttowrong")
              }
              errorDetail={securityUserErrorDetails?.error_detail || ""}
              color="error"
            />
          )}
          <StickyHeadTable
            rowData={securityUserData}
            columnData={topColumns}
            titleName="Parameters"
            actions={tableActions}
            isVisibleSelectAllBtn={false}
            controlsAtBottom={true}
            isHideHeader={false}
            isHideColumnHeader={false}
            isHideSelectedCount={true}
            isHideTotalRecords={false}
            onChangeValue={() => {}}
            onRowDoubleClick={(row) => {
              setSelectedRowData(row);
              setOpenDialog(false);
            }}
            tableStyle={{
              padding: "8px 8px 0px 8px",
              tableContainer: {
                maxHeight: "calc(90vh - 200px)",
                overflow: "auto",
              },
            }}
            buttonStyle={{
              margin: "0 -8px 0 0",
            }}
          />
        </Dialog>
      )}
    </>
  );
};

export const UserLoginOTPEntryMain: FC<{
  openDisableLogin?: any;
  rowData?: any;
  setOpenDisableLogin?: any;
}> = ({ openDisableLogin, setOpenDisableLogin, rowData }) => (
  <ClearCacheProvider>
    <DialogProvider>
      <UserLoginOTPEntry
        openDisableLogin={openDisableLogin}
        setOpenDisableLogin={setOpenDisableLogin}
        rowData={rowData}
      />
    </DialogProvider>
  </ClearCacheProvider>
);
