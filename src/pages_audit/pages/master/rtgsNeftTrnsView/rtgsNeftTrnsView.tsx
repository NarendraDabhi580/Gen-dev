import {
  ActionTypes,
  Alert,
  ClearCacheProvider,
  GridMetaDataType,
  GridWrapper,
  queryClient,
} from "@acuteinfo/common-base";
import * as API from "./api";
import { useCallback, useEffect, useState } from "react";
import { useMutation } from "react-query";
import { t } from "i18next";
import { RtgsNeftTrnsHdrGridMetadata } from "./RtgsNeftTrnsHdrGridMetadata";
import { Route, Routes, useNavigate } from "react-router-dom";
import { RtgsNeftTrnsFormView } from "./RtgsNeftTrnsFormView";
import { rtgsNeftTrnsRetrievalMetadata } from "./retrievalMetadata";
import RetrieveCompoD from "pages_audit/pages/jasperReport/commonReport/retrieveComponent/retrieveCompoD";

const actions: ActionTypes[] = [
  {
    actionName: "retrive",
    actionLabel: "Retrieve",
    alwaysAvailable: true,
    multiple: undefined,
    shortcut: "alt",
    eventKey: "r",
  },
  {
    actionName: "view-details",
    actionLabel: "View Detail",
    multiple: false,
    rowDoubleClick: true,
  },
];

const RtgsNeftTrnsViewMain = () => {
  const navigate = useNavigate();
  const [rtgsTrnsAppState, setRtgsTrnsAppAppState] = useState({
    retrievalMode: false,
    retrivalReqData: {} as Record<string, any>,
  });
  useEffect(() => {
    setRtgsTrnsAppAppState((prev) => ({
      ...prev,
      retrievalMode: true,
    }));
  }, []);

  const setCurrentAction = useCallback(
    async (data) => {
      if (data.name === "retrive") {
        setRtgsTrnsAppAppState((prev) => ({
          ...prev,
          retrievalMode: true,
        }));
      }
      navigate(data?.name, {
        state: data?.rows,
      });
    },
    [navigate]
  );

  const handleClose = () => {
    setRtgsTrnsAppAppState((prev) => ({
      ...prev,
      retrievalMode: false,
    }));
  };

  const mutation: any = useMutation(API.getRtgsNeftTrnsHdrData);

  const handleRetrievalSubmit = (data: any[]) => {
    const result = data.reduce<Record<string, string>>((acc, item) => {
      let val = item.value?.value;
      acc[item.id] = val;
      return acc;
    }, {});

    setRtgsTrnsAppAppState((prev) => ({
      ...prev,
      retrivalReqData: result,
    }));
    mutation?.mutate({
      BRANCH_CD: result.BRANCH_CD,
      FROM_DT: result.FROM_DT,
      TO_DT: result.TO_DT,
    });

    handleClose();
  };

  useEffect(() => {
    setRtgsTrnsAppAppState((prev) => ({
      ...prev,
      retrivalReqData: {},
    }));
    return () => {
      queryClient.removeQueries(["getRtgsNeftTrnsHdrData"]);
    };
  }, []);

  const ClosedEventCall = () => {
    navigate(".");
  };

  return (
    <>
      {mutation?.isError && (
        <Alert
          severity="error"
          errorMsg={mutation?.error?.error_msg ?? t("Somethingwenttowrong")}
          errorDetail={mutation?.error?.error_detail}
          color="error"
        />
      )}
      <GridWrapper
        key={"RtgsNeftTrnsHdrGridMetadata"}
        finalMetaData={RtgsNeftTrnsHdrGridMetadata as GridMetaDataType}
        data={mutation?.data ?? []}
        setData={() => null}
        actions={actions ?? []}
        loading={mutation?.isLoading}
        setAction={setCurrentAction}
        defaultSortOrder={[{ id: "LEAN_CD", desc: false }]}
      />
      <Routes>
        <Route
          path="view-details/*"
          element={
            <RtgsNeftTrnsFormView
              closeDialouge={ClosedEventCall}
              setRtgsTrnsAppAppState={setRtgsTrnsAppAppState}
            />
          }
        />
      </Routes>
      {rtgsTrnsAppState.retrievalMode && (
        <RetrieveCompoD
          open={rtgsTrnsAppState.retrievalMode}
          handleClose={handleClose}
          metaData={rtgsNeftTrnsRetrievalMetadata}
          retrievalParaValues={handleRetrievalSubmit}
          defaultData={rtgsTrnsAppState?.retrivalReqData}
        />
      )}
    </>
  );
};
export const RtgsNeftTrnsView = () => {
  return (
    <ClearCacheProvider>
      <RtgsNeftTrnsViewMain />
    </ClearCacheProvider>
  );
};
