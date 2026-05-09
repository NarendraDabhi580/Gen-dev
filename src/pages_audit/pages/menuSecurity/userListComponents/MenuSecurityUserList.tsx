import {
  ActionTypes,
  Alert,
  GridMetaDataType,
  GridWrapper,
} from "@acuteinfo/common-base";
import { t } from "i18next";
import { cloneDeep } from "lodash";
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useQuery } from "react-query";
import { useNavigate } from "react-router-dom";
import { userListData } from "../../profile/api";
import { getUserGroupList } from "../api";
import { menuUserList } from "./userListMetaData";

const actions = [
  {
    actionName: "add",
    actionLabel: "Add",
    multiple: undefined,
    alwaysAvailable: false,
    rowDoubleClick: true,
  },
  {
    actionName: "group",
    actionLabel: "Group",
    multiple: undefined,
    alwaysAvailable: true,
    rowDoubleClick: true,
  },
];

const MenuSecurityUserList = () => {
  const navigate = useNavigate();
  const [toggleButton, setToggleButton] = useState("U");
  const [actionsState, setActionsState] = useState<ActionTypes[]>(actions);
  const userListRef = useRef([]);

  const groupListRef = useRef([]);

  // ---------------------- USER LIST API ----------------------
  const { data, isLoading, isFetching, isError, error } = useQuery<any, any>({
    queryKey: ["userListData"],
    queryFn: () => userListData(),
    staleTime: 5 * 60 * 1000,
    cacheTime: 30 * 60 * 1000,
    onSuccess(data) {
      userListRef.current = data;
    },
  });

  // ---------------------- GROUP LIST API ----------------------
  const groupApi = useQuery<any, any>({
    queryKey: ["getUserGroupList"],
    queryFn: () => getUserGroupList(),
    staleTime: 5 * 60 * 1000,
    cacheTime: 30 * 60 * 1000,
    onSuccess(data) {
      groupListRef.current = data;
    },
  });

  // ------------------------------------------------
  // HANDLE ACTION CLICK
  // ------------------------------------------------
  const setCurrentAction = useCallback(
    (data) => {
      // ADD USER
      if (data.name === "add") {
        navigate("./screen-rights", {
          state: { ...data, ...(data?.rows?.[0]?.data ?? {}) },
        });
      }

      // GROUP → USERS (toggle)
      else if (data.name === "group") {
        setToggleButton("G");

        setActionsState((prev) =>
          prev.map((item) =>
            item.actionName === "group"
              ? { ...item, actionName: "users", actionLabel: "USERS" }
              : item
          )
        );
      }

      // USERS → GROUP (toggle)
      else if (data.name === "users") {
        setToggleButton("U");
        setActionsState((prev) =>
          prev.map((item) =>
            item.actionName === "users"
              ? { ...item, actionName: "group", actionLabel: "Group" }
              : item
          )
        );
      }
    },
    [toggleButton, navigate]
  );

  const updatedMetaData = useMemo(() => {
    const metaData = cloneDeep(menuUserList);

    metaData.gridConfig.rowIdColumn =
      toggleButton === "U" ? "USER_NAME" : "GROUP_NAME";

    return metaData;
  }, [toggleButton]);

  useEffect(() => {
    if (data?.length > 0) {
      userListRef.current = data;
    }
    if (groupApi?.data?.length > 0) {
      groupListRef.current = groupApi?.data;
    }
  }, [data, groupApi?.data]);

  return (
    <Fragment>
      {isError && (
        <Alert
          severity="error"
          errorMsg={error?.error_msg ?? t("Somethingwenttowrong")}
          errorDetail={error?.error_detail}
          color="error"
        />
      )}

      <GridWrapper
        key={
          "SecurityUserGrid-" +
          toggleButton +
          menuUserList.gridConfig.rowIdColumn
        } // force refresh on toggle
        finalMetaData={updatedMetaData as GridMetaDataType}
        data={
          toggleButton === "U" ? userListRef?.current : groupListRef?.current
        }
        actions={actionsState}
        loading={isFetching || isLoading}
        setData={() => null}
        setAction={setCurrentAction}
        enableExport={
          toggleButton === "U"
            ? userListRef?.current?.length > 0
            : groupListRef?.current?.length > 0
        }
      />
    </Fragment>
  );
};

export default MenuSecurityUserList;
