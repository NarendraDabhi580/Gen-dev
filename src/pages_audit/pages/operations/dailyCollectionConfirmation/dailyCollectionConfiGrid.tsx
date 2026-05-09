import { GridWrapper, ActionTypes } from "@acuteinfo/common-base";
import { dailyCollectionConfiGridMetadata } from "./dailyCollectionConfiGridMetadata";

interface CollectionDataGridProps {
  gridData: any[];
  setGridData: (data: any[]) => void;
  selectedAgent: any;
  onRowDoubleClick?: (rowData: any) => void;
  onOpenRetrieve?: () => void;
  onReject?: (rowData: any) => void;
  onConfirm?: (rowData: any) => void;
  loading?: boolean;
  refetchData?: () => void;
}

const actions: ActionTypes[] = [
  {
    actionName: "open-retrieve",
    actionLabel: "Retrieve",
    multiple: undefined,
    rowDoubleClick: false,
    alwaysAvailable: true,
    shortcut: "alt",
    eventKey: "r",
  },
  {
    actionName: "View Details",
    actionLabel: "ViewDetails",
    multiple: false,
    rowDoubleClick: true,
  },
];

const DailyCollectionConfiGrid = ({
  gridData,
  setGridData,
  selectedAgent,
  onRowDoubleClick,
  onOpenRetrieve,
  onReject,
  onConfirm,
  loading = false,
  refetchData,
}: CollectionDataGridProps) => {
  const setAction = (data: any) => {
    const actionName = data?.name;

    if (actionName === "open-retrieve" && onOpenRetrieve) {
      onOpenRetrieve();
    } else if (data?.rows?.[0]?.data && onRowDoubleClick) {
      onRowDoubleClick(data.rows[0].data);
    }
  };

  return (
    <GridWrapper
      key={`DailyCollectionConfiGrid-${selectedAgent?.AGENT_ID}`}
      finalMetaData={dailyCollectionConfiGridMetadata}
      data={gridData ?? []}
      setData={setGridData}
      actions={actions}
      setAction={setAction}
      loading={loading}
      refetchData={refetchData}
      onClickActionEvent={(_, action, rowdata) => {
        if (action === "CONFIRM_ENTRY" && rowdata && onConfirm) {
          onConfirm(rowdata);
        }
        if (action === "REJECT_ENTRY" && rowdata && onReject) {
          onReject(rowdata);
        }
      }}
    />
  );
};

export default DailyCollectionConfiGrid;
