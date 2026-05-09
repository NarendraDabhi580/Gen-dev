import {
  ClearCacheContext,
  queryClient,
  Transition,
  usePopupContext,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import { makeStyles } from "@mui/styles";
import React, { useContext, useEffect, useRef, useState } from "react";
import { useQuery } from "react-query";
import * as API from "../api";
import { ScfPurchaseEntry } from "./gridMetaData";
import { useTranslation } from "react-i18next";
import { AuthContext } from "pages_audit/auth";
import { useLocation } from "react-router-dom";
import AgGridTableWrapper from "components/AgGridTableWrapper";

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
export const PurchaseDiscountingSearchDetailGrid = ({
  isOpen,
  onSelectRow,
  onClose,
  function_ID,
  doc_sub_type,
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
  >(["getScfDispdiscount", {}], () =>
    API.getScfDispdiscount({
      A_COMP_CD: authState?.companyID,
      A_BRANCH_CD: authState?.user?.branchCode,
      A_PARM: doc_sub_type,
      A_FUNCTION: function_ID,
      CUST_ID: row?.CUSTOMER_ID,
      A_TRAN_DT: authState?.workingDate,
      A_ACCT_BRANCH: row?.BRANCH_CD,
      A_ACCT_TYPE: row?.ACCT_TYPE,
      A_ACCT_CD: row?.ACCT_CD,
    })
  );

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getScfDispdiscount", {}]);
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
    } else {
      MessageBox({
        messageTitle: "Alert/Information",
        message: "PleaseSelectAtLeastOneRow",
        buttonNames: ["Ok"],
        icon: "INFO",
      });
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

  const agGridProps = {
    id: `transactionGrid`,
    columnDefs: ScfPurchaseEntry?.columns(),
    rowData: girdData,
    rowSelection: "single",
    onRowDoubleClicked: handleRowDoubleClick,
    pagination: true,
    paginationAutoPageSize: true,
  };
  return (
    <Dialog
      open={isOpen}
      //@ts-ignore
      TransitionComponent={Transition}
      PaperProps={{
        style: {
          width: "95%",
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
        gridConfig={ScfPurchaseEntry?.GridMetaDataType}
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
