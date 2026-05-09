import {
  ClearCacheProvider,
  queryClient,
  Alert,
  GridWrapper,
  GridMetaDataType,
  ActionTypes,
  usePopupContext,
} from "@acuteinfo/common-base";
import { useMutation, useQuery } from "react-query";
import {
  Fragment,
  useEffect,
  useContext,
  useRef,
  useCallback,
  useState,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import * as API from "./api";
import { UserReleaseGridMetaData } from "./gridMetadata";
import { useSnackbar } from "notistack";
import { AuthContext } from "pages_audit/auth";
import { UserBlockGridMetaData } from "./gridMetadataBlckUser";
import { UserFailAttempt } from "./userFailAttempt/userFailAttemptGrid";
import { useTranslation } from "react-i18next";
import { getdocCD } from "components/utilFunction/function";

const actionSequence = [
  {
    actionName: "loggedin",
    actionLabel: "Logged In Users",
    userFlagl1: "L",
    userFlagk2: "0",
    userFlago3: "0",
    callFrom: "GETUSERSESSDATA",
    allowRowSelection: true,
    gridMetadata: UserReleaseGridMetaData,
    releaseAction: "release",
    releaseActionLabel: "Release Users",
    gridLabel: "Logged in Users",
    multiple: true,
  },
  {
    actionName: "viewall",
    actionLabel: "View All Users",
    userFlagl1: "K",
    userFlagk2: "O",
    userFlago3: "L",
    callFrom: "GETUSERSESSDATA",
    allowRowSelection: true,
    gridMetadata: UserReleaseGridMetaData,
    releaseAction: "release",
    releaseActionLabel: "Release Users",
    gridLabel: "All Users",
    multiple: true,
  },
  {
    actionName: "releaseuser",
    actionLabel: "Blocked Users",
    userFlagl1: "0",
    userFlagk2: "0",
    userFlago3: "0",
    callFrom: "GETUSERBLOKDATA",
    allowRowSelection: true,
    gridMetadata: UserBlockGridMetaData,
    releaseAction: "releaseusers",
    releaseActionLabel: "Release Blocked Users",
    gridLabel: "Blocked Users",
    multiple: true,
  },
];

const actions: ActionTypes[] = [
  {
    actionName: "release",
    actionLabel: "Release Users",
    multiple: true,
    rowDoubleClick: true,
    alwaysAvailable: false,
  },
  {
    actionName: "viewall",
    actionLabel: "View All Users",
    multiple: undefined,
    rowDoubleClick: false,
    alwaysAvailable: true,
  },
  {
    actionName: "releaseuser",
    actionLabel: "Blocked Users",
    multiple: undefined,
    rowDoubleClick: false,
    alwaysAvailable: true,
  },
];

export const UserRelease = () => {
  const isDataChangedRef = useRef(false);
  const usrfailRef = useRef<any>(null);
  const { authState } = useContext(AuthContext);
  const [actionMenu, setActionMenu] = useState(actions);
  const [previousAction, setPreviousAction] = useState<any>(null);
  const [isOpendtl, setOpendtl] = useState(false);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [isUserflgl1, setUserflgl1] = useState("L");
  const [isUserflgk2, setUserflgk2] = useState("0");
  const [isUserflgo3, setUserflgo3] = useState("0");
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

  const [isGridmetadata, setGridmetadata] = useState<GridMetaDataType>(() => ({
    ...UserReleaseGridMetaData,
    gridConfig: {
      ...UserReleaseGridMetaData.gridConfig,
      gridLabel: `View User (${docCD}) (Logged in Users)`,
    },
  }));

  const [isCallfrom, setCallfrom] = useState("GETUSERSESSDATA");
  const { enqueueSnackbar } = useSnackbar();
  const { t } = useTranslation();
  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(["getUserReleaseGridData", isUserflgl1, isUserflgk2, isUserflgo3], () =>
    API.getUserReleaseGridData({
      compCode: authState.companyID,
      branchCode: authState.user?.branchCode,
      userName: authState.user?.id,
      userFlagl1: isUserflgl1,
      userFlagk2: isUserflgk2,
      userFlago3: isUserflgo3,
      callFrom: isCallfrom,
    })
  );

  const mutationRef = useMutation(API.updateSubUserdata, {
    onError: async (error: any) => {
      enqueueSnackbar(error?.error_msg ?? "", {
        variant: "error",
      });
      CloseMessageBox();
    },
    onSuccess: (data) => {
      isDataChangedRef.current = true;
      enqueueSnackbar(t("Userissuccessfullyreleased"), {
        variant: "success",
      });
      CloseMessageBox();
      refetch();
    },
  });

  const mutationRef1 = useMutation(API.updUsrGrpData, {
    onError: async (error: any) => {
      enqueueSnackbar(error?.error_msg ?? "", {
        variant: "error",
      });
      CloseMessageBox();
    },
    onSuccess: (data) => {
      isDataChangedRef.current = true;
      enqueueSnackbar(t("UserissuccessfullyUnbocked"), {
        variant: "success",
      });
      CloseMessageBox();
      refetch();
    },
  });

  const navigate = useNavigate();

  const setCurrentAction = useCallback(
    async (data) => {
      const { name, rows } = data;
      if (name === "release" || name === "releaseusers") {
        // for showing message of not allowed user
        // if (data?.rows?.some((row) => row?.data?.ALLOW_RELEASE === "N")) {
        //   return await MessageBox({
        //     messageTitle: "ValidationFailed",
        //     message: t("Youarenotauthorizedtoreleasethisuser"),
        //     buttonNames: ["OK"],
        //     icon: "ERROR",
        //   });
        // }
        const userFlag = rows?.[0]?.data?.USER_FLAG?.trim() ?? "";
        if (userFlag === "L" || name === "releaseusers") {
          const message =
            name === "release"
              ? "WouldyouliketoreleasetheselectedLoggedinUsers"
              : "WouldyouliketoreleasetheselectedBlockedUsers";
          const msgBtn = await MessageBox({
            messageTitle: "Confirmation",
            message: message,
            buttonNames: ["Yes", "No"],
            icon: "CONFIRM",
            loadingBtnName: ["Yes"],
          });

          if (msgBtn === "Yes") {
            if (name === "releaseusers") {
              const MapSelectedRecord = rows?.map((row) => {
                return row?.data?.USER_NAME ?? "";
              });
              mutationRef1.mutate({
                USER_NAME: MapSelectedRecord,
              });
            } else {
              const multipleData = {
                RELEASE_USERS:
                  rows?.map((row) => ({
                    USERNAME: row?.data?.USERNAME,
                    APP_TRAN_CD: row?.data?.APP_TRAN_CD,
                  })) ?? [],
              };
              mutationRef.mutate(multipleData);
            }
          }
        }
      } else {
        let currentAction;
        currentAction = actionSequence.find((a) => a.actionName === name);
        // }

        if (!currentAction) return;

        if (name === "releaseuser") {
          const loggedInAction: any = actionMenu.find(
            (a) => a.actionName === "loggedin" || a.actionName === "viewall"
          );
          setPreviousAction(
            actionSequence.find(
              (a) => a.actionName === loggedInAction.actionName
            )
          );
        }

        setUserflgl1(currentAction.userFlagl1);
        setUserflgk2(currentAction.userFlagk2);
        setUserflgo3(currentAction.userFlago3);
        setCallfrom(currentAction.callFrom);
        const newGridMetadata = {
          ...currentAction.gridMetadata,
          gridConfig: {
            ...currentAction.gridMetadata.gridConfig,
            allowRowSelection: currentAction.allowRowSelection,
            gridLabel: `View Users (${docCD}) (${currentAction.gridLabel}) `,
          },
        };
        setGridmetadata(newGridMetadata as GridMetaDataType);

        let newActions: ActionTypes[] = [
          {
            actionName: currentAction.releaseAction,
            actionLabel: currentAction.releaseActionLabel,
            multiple: currentAction.multiple,
            rowDoubleClick: true,
            alwaysAvailable: false,
          },
        ];

        if (name === "viewall") {
          newActions.push({
            actionName: "loggedin",
            actionLabel: "Logged In Users",
            multiple: undefined,
            rowDoubleClick: false,
            alwaysAvailable: true,
          });
          newActions.push({
            actionName: "releaseuser",
            actionLabel: "Blocked Users",
            multiple: undefined,
            rowDoubleClick: false,
            alwaysAvailable: true,
          });
        } else if (name === "loggedin") {
          newActions.push({
            actionName: "viewall",
            actionLabel: "View All Users",
            multiple: undefined,
            rowDoubleClick: false,
            alwaysAvailable: true,
          });
          newActions.push({
            actionName: "releaseuser",
            actionLabel: "Blocked Users",
            multiple: undefined,
            rowDoubleClick: false,
            alwaysAvailable: true,
          });
        } else if (name === "releaseuser") {
          const toggleAction: any = actionMenu.find(
            (a) => a.actionName === "viewall" || a.actionName === "loggedin"
          );
          newActions.push(toggleAction);
          // newActions.push({
          //   actionName: "back",
          //   actionLabel: "Back",
          //   multiple: false,
          //   rowDoubleClick: false,
          //   alwaysAvailable: true,
          // });
        }
        setActionMenu(newActions);
      }
    },
    [
      navigate,
      MessageBox,
      mutationRef,
      mutationRef1,
      actionMenu,
      previousAction,
    ]
  );

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getUserReleaseGridData"]);
    };
  }, []);

  return (
    <Fragment>
      {isError && (
        <Alert
          severity="error"
          errorMsg={error?.error_msg ?? "Something went to wrong.."}
          errorDetail={error?.error_detail}
          color="error"
        />
      )}
      <GridWrapper
        key={`UserReleaseGrid` + isUserflgl1 + isUserflgk2 + isUserflgo3}
        finalMetaData={isGridmetadata as GridMetaDataType}
        data={data ?? []}
        setData={() => null}
        loading={isLoading || isFetching}
        actions={actionMenu}
        setAction={setCurrentAction}
        refetchData={() => refetch()}
        onClickActionEvent={(index, id, data) => {
          setOpendtl(true);
          usrfailRef.current = data?.USER_NAME;
        }}
      />

      {isOpendtl && (
        <UserFailAttempt
          isOpen={isOpendtl}
          onCloseDialog={() => {
            setOpendtl(false);
          }}
          userName={usrfailRef.current}
        />
      )}
    </Fragment>
  );
};

export const UserReleaseGridWrapper = () => {
  return (
    <ClearCacheProvider>
      <UserRelease />
    </ClearCacheProvider>
  );
};
