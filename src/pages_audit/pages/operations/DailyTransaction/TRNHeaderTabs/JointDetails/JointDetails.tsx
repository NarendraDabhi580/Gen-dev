import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "react-query";
import * as API from "./api";
import { JointDetailGridMetaData } from "./gridMetadata";

import {
  ActionTypes,
  Alert,
  GridMetaDataType,
  GridWrapper,
} from "@acuteinfo/common-base";
import { JointDetailsForm } from "./jointDetailsForm";
type JointDetailsCustomProps = {
  hideHeader?: any;
  reqData: any;
  height?: any;
  closeDialog?: any;
  scopeId?: any;
  handleRowClick?: any;
  handleFormClosw?: any;
};
export const JointDetails: React.FC<JointDetailsCustomProps> = ({
  reqData,
  hideHeader,
  height,
  closeDialog,
  scopeId,
  handleRowClick,
  handleFormClosw,
}) => {
  const [displayAction, setDisplayAction] = useState("P");
  const [updatedGridData, setUpdatedGridData] = useState<any>([]);
  const actions: ActionTypes[] = [
    {
      actionName: "ViewDetails",
      actionLabel: "ViewDetails",
      multiple: false,
      rowDoubleClick: true,
      alwaysAvailable: false,
    },
  ];
  const actions2: ActionTypes[] = [
    {
      actionName: "ViewDetails",
      actionLabel: "ViewDetails",
      multiple: false,
      rowDoubleClick: true,
      alwaysAvailable: false,
    },
    {
      actionName: displayAction === "P" ? "view-All" : "active",
      actionLabel: displayAction === "P" ? "View All" : "View Active",
      multiple: undefined,
      rowDoubleClick: false,
      alwaysAvailable: true,
    },
    {
      actionName: "close",
      actionLabel: "Close",
      multiple: undefined,
      rowDoubleClick: false,
      alwaysAvailable: true,
    },
  ];

  const [open, setOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0); // Index for navigation
  const hasRequiredFields = Boolean(
    reqData?.ACCT_CD && reqData?.ACCT_TYPE && reqData?.BRANCH_CD
  );

  // Fetch joint details from API
  const { data, isLoading, isFetching, refetch, error, isError } = useQuery<
    any,
    any
  >(
    ["getJointDetailsList", { reqData }],
    () => API.getJointDetailsList(reqData),
    {
      // enabled: !!reqData?.ACCT_CD, // Only fetch if ACCT_CD exists
      enabled: hasRequiredFields,
      onSuccess(data) {},
      onError(err) {},
    }
  );
  const handleRefetch = () => {
    if (hasRequiredFields) {
      refetch();
    }
  };

  // Action handler for grid
  const setCurrentAction = useCallback((data: any) => {
    if (data.name === "close") {
      closeDialog();
      localStorage.removeItem("commonClass");
    } else if (data.name === "view-All") {
      setDisplayAction("A");
    } else if (data.name === "active") {
      setDisplayAction("P");
    } else {
      const index = data?.rows?.[0]?.data?.index;
      if (index !== undefined) {
        setCurrentIndex(index);
        setOpen(true); // Open dialog after setting the current index
      }
    }
  }, []);

  //Grid Header title
  const memoizedMetadata = useMemo(() => {
    JointDetailGridMetaData.gridConfig.gridLabel = reqData?.custHeader
      ? `Joint Details of A/c No.: ${reqData?.BRANCH_CD?.trim() ?? ""}-${
          reqData?.ACCT_TYPE?.trim() ?? ""
        }-${reqData?.ACCT_CD?.trim() ?? ""} ${reqData?.ACCT_NM?.trim() ?? ""}`
      : reqData?.TAB_DISPL_NAME ?? "jointDetails";

    return JointDetailGridMetaData;
  }, [
    reqData?.custHeader,
    reqData?.BRANCH_CD,
    reqData?.ACCT_TYPE,
    reqData?.ACCT_CD,
    reqData?.TAB_DISPL_NAME,
    reqData?.ACCT_NM,
  ]);

  JointDetailGridMetaData.gridConfig.containerHeight = {
    min: height ? height : "21.4vh",
    max: height ? height : "21.4vh",
  };
  localStorage.setItem("commonClass", "joint");
  useEffect(() => {
    if (!data) return;

    if (displayAction === "P") {
      setUpdatedGridData(
        data.filter((item: any) => item?.DEFAULT_VIEW === "Y")
      );
    } else {
      setUpdatedGridData(data);
    }
  }, [data, displayAction]);

  return (
    <>
      {isError && (
        <Alert
          severity={error?.severity ?? "error"}
          errorMsg={error?.error_msg ?? "Something went to wrong."}
          errorDetail={error?.error_detail ?? ""}
        />
      )}
      <div className="joint">
        <GridWrapper
          key={`JointDetailGridMetaData` + displayAction}
          finalMetaData={memoizedMetadata as GridMetaDataType}
          data={updatedGridData ?? []}
          setData={() => null}
          hideHeader={hideHeader}
          actions={reqData?.BTN_FLAG === "Y" ? actions2 : actions}
          setAction={setCurrentAction}
          refetchData={handleRefetch}
          loading={isLoading || isFetching}
          enableExport={true}
          focusScopeId={scopeId}
          handleClickAction={handleRowClick}
        />
      </div>

      {open ? (
        <JointDetailsForm
          isOpen={open}
          reqData={reqData}
          index={currentIndex}
          data={data}
          closeDialog={() => {
            setOpen(false);
            handleFormClosw?.();
          }}
        />
      ) : null}
    </>
  );
};
