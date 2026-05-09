import {
  ClearCacheContext,
  queryClient,
  Transition,
  usePopupContext,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import { makeStyles } from "@mui/styles";
import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "react-query";
import * as API from "./api";
import { ScfRecoveryPending } from "./metadata/metadataGrid";
import { useTranslation } from "react-i18next";
import { AuthContext } from "pages_audit/auth";
import { useLocation } from "react-router-dom";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { cloneDeep } from "lodash";

export const useDialogStyles = makeStyles({
  topScrollPaper: {
    alignItems: "center",
  },
  topPaperScrollBody: {
    verticalAlign: "top",
  },
  title: {
    flex: "1 1 100%",
    color: "var(--white)",
    letterSpacing: "1px",
    fontSize: "1.5rem",
  },
});
export const SCFRecoveryPending = ({
  isOpen,
  onSelectRow,
  onClose,
  docSubType,
  functionId,
  // reqDataRef,
}) => {
  const classes = useDialogStyles();
  const [girdData, setGridData] = useState<any>([]);
  const { getEntries } = useContext(ClearCacheContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const { t } = useTranslation();
  const { state: row } = useLocation();

  const gridApiRef = React.useRef<any>(null);
  const formRef = useRef<any>(null);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(["getScfRecoveryPending", {}], () =>
    API.getScfRecoveryPending({
      A_COMP_CD: authState?.companyID,
      A_BRANCH_CD: authState?.user?.branchCode,
      A_PARM: docSubType,
      A_ACCT_BRANCH: row?.BRANCH_CD,
      A_ACCT_TYPE: row?.ACCT_TYPE,
      A_ACCT_CD: row?.ACCT_CD,
      A_DATE: authState?.workingDate,
    })
  );

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getScfRecoveryPending", {}]);
    };
  }, [getEntries]);
  useEffect(() => {
    if (Array.isArray(data)) {
      setGridData(data);
    } else {
      setGridData([]);
    }
  }, [data]);

  const handleOkClick = () => {
    const selectedRows = gridApiRef.current?.getSelectedRows();

    if (selectedRows && selectedRows.length > 0) {
      const selectedRow = selectedRows[0];

      if (selectedRow?.CONFIRM === "N") {
        MessageBox({
          messageTitle: "Message",
          message: `Confirmation Pending`,
          icon: "WARNING",
        });
        return;
      }

      onSelectRow?.(selectedRow);
      onClose();
    }
  };

  const handleRowDoubleClick = (params: any) => {
    const selectedRow = params.data;

    if (selectedRow?.CONFIRM === "N") {
      MessageBox({
        messageTitle: "Message",
        message: `Confirmation Pending`,
        icon: "WARNING",
      });
      return;
    }

    onSelectRow?.(selectedRow);
    onClose();
  };

  const formMetadataUpdate = useMemo(() => {
    let finalMetadata: any = cloneDeep(ScfRecoveryPending?.GridMetaDataType);
    finalMetadata.gridLabel =
      "Recovery Pending for A/C.No.: " +
      row?.BRANCH_CD.trim() +
      row?.ACCT_TYPE.trim() +
      row?.ACCT_CD.trim();
    return finalMetadata;
  }, []);

  const agGridProps = {
    id: `transactionGrid`,
    columnDefs: ScfRecoveryPending?.columns(),
    rowData: girdData,
    rowSelection: "single",
    onRowDoubleClicked: handleRowDoubleClick,
  };
  return (
    <Dialog
      open={isOpen}
      //@ts-ignore
      TransitionComponent={Transition}
      PaperProps={{
        style: {
          width: "100%",
          height: "auto",
        },
      }}
      maxWidth="lg"
      classes={{
        scrollPaper: classes.topScrollPaper,
        paperScrollBody: classes.topPaperScrollBody,
      }}
    >
      {/* <div style={{ padding: "10px" }}> */}

      <AgGridTableWrapper
        agGridProps={agGridProps}
        gridConfig={formMetadataUpdate} //{ScfRecoveryPending?.GridMetaDataType}
        getGridApi={gridApiRef}
        isNewButtonVisible={false}
        // gridContext={{ mode: formMode, authState }}
        hideHeader={false}
        buttons={[
          {
            label: "OK",
            onClick: () => {
              handleOkClick();
            },
          },
          {
            label: "Close",
            onClick: () => {
              onClose();
            },
          },
        ]}
      />
      {/* </div> */}
    </Dialog>
  );
};
