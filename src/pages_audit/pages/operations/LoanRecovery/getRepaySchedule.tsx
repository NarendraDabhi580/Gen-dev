import { useCallback, useEffect, useMemo, useState } from "react";
import { Dialog } from "@mui/material";
import { RepayScheduleGridMetaData } from "./metadata/repaySchedulemetadata";
import { useQuery } from "react-query";
import { useNavigate } from "react-router-dom";
import * as API from "./api";
import {
  Alert,
  GridWrapper,
  ActionTypes,
  ClearCacheProvider,
  Transition,
  queryClient,
  GridMetaDataType,
} from "@acuteinfo/common-base";
import RepayScheduleDetails from "./repayScheduleDTL";
import { cloneDeep } from "lodash";
import { t } from "i18next";
import { DialogProvider } from "components/common/custom/DialogContext";

const actions: ActionTypes[] = [
  {
    actionName: "close",
    actionLabel: "Close",
    multiple: undefined,
    rowDoubleClick: false,
    alwaysAvailable: true,
  },
  {
    actionName: "paydtl",
    actionLabel: "PaymentDetails",
    multiple: false,
    rowDoubleClick: true,
    actionTextColor: "var(--theme-color3)",
    alwaysAvailable: false,
    actionBackground: "inherit",
  },
];

const RepayScheduleDTL = ({
  open = false,
  onClose = () => {},
  from = "",
  reqData = {},
}) => {
  const navigate = useNavigate();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [rowsData, setRowsData] = useState({});

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(["getLoanSchedule"], () =>
    API.getLoanSchedule({
      ...reqData,
    })
  );

  const setCurrentAction = useCallback((data) => {
    if (data?.name === "close") {
      onClose();
    } else if (data?.name === "paydtl") {
      setRowsData(data);
      setDialogOpen(true);
    }
  }, []);

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getLoanSchedule"]);
    };
  }, []);

  let finalMetadata: any = cloneDeep(RepayScheduleGridMetaData);
  if (data?.[0]?.ACCT_NO) {
    finalMetadata.gridConfig.gridLabel =
      t("RepaymentScheduleofAc") + ": " + data?.[0]?.ACCT_NO;
  }

  return (
    <>
      <Dialog
        open={open}
        fullWidth={true}
        PaperProps={{
          style: {
            maxWidth: "100%",
          },
        }}
        maxWidth="xl"
        //@ts-ignore
        TransitionComponent={Transition}
      >
        {isError && (
          <Alert
            severity={error?.severity ?? "error"}
            errorMsg={error?.error_msg ?? "Something went to wrong.."}
            errorDetail={error?.error_detail}
            color="error"
          />
        )}
        <div style={{ padding: "10px 10px 10px 10px" }}>
          <GridWrapper
            key={"LoanScheduleGridsadsaddasd" + data?.[0]?.ACCT_NO}
            finalMetaData={finalMetadata}
            data={data ?? []}
            setData={() => {}}
            loading={isLoading || isFetching}
            actions={actions ?? []}
            setAction={setCurrentAction}
            headerToolbarStyle={{
              fontSize: "1.20rem",
            }}
            refetchData={refetch}
            enableExport
          />
        </div>
      </Dialog>
      {dialogOpen && (
        <RepayScheduleDetails
          data={rowsData}
          open={dialogOpen}
          handleCloseDialog={handleCloseDialog}
        />
      )}
    </>
  );
};

export const RepaySchedule = ({
  open = false,
  onClose = () => {},
  from = "",
  reqPara,
}) => {
  return (
    <ClearCacheProvider>
      <DialogProvider>
        <div className="main">
          <RepayScheduleDTL
            open={open}
            onClose={onClose}
            from={from}
            reqData={reqPara}
          />
        </div>
      </DialogProvider>
    </ClearCacheProvider>
  );
};
