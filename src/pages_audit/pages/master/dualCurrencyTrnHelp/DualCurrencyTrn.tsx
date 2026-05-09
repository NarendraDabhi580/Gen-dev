import {
  ClearCacheProvider,
  GridMetaDataType,
  GridWrapper,
} from "@acuteinfo/common-base";
import React, { Fragment, useContext, useMemo, useRef } from "react";
import { DualCurrencyTrnGridMetaData } from "./DualCurrencyTrnMetaData";
import { useQuery } from "react-query";
import { AuthContext } from "pages_audit/auth";
import * as API from "./api";
import { DualCurrencyTrnFormEntry } from "./DualCurrencyTrnForm";

const DualCurrencyTrnEntry = () => {
  const { authState } = useContext(AuthContext);

  const entryFormRef = useRef<JSX.Element | null>(null);

  if (!entryFormRef.current) {
    entryFormRef.current = <DualCurrencyTrnFormEntry />;
  }

  const {
    data: initialData,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery<any, any>(
    ["retrievedata", authState?.companyID, authState?.user?.branchCode],
    () =>
      API.getGriddata({
        BRANCH_CD: authState?.user?.branchCode ?? "",
        COMP_CD: authState?.companyID ?? "",
      })
  );

  return (
    <Fragment>
      <div style={{ padding: "10px" }}>
        <GridWrapper
          key={`dual-currencyGrid${initialData}`}
          finalMetaData={DualCurrencyTrnGridMetaData as GridMetaDataType}
          data={initialData ?? []}
          setData={{}}
          loading={isLoading || isFetching}
          refetchData={refetch}
          enableExport={true}
        />
      </div>

      {/* ✅ Dual Currency Form rendered only once */}
      {entryFormRef.current}
    </Fragment>
  );
};

export const DualCurrencyTrn = () => {
  return (
    <ClearCacheProvider>
      <DualCurrencyTrnEntry />
    </ClearCacheProvider>
  );
};
