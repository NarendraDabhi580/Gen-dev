import React, { useEffect } from "react";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { ctsOutwardEditableTableMetaData } from "../allMetaData/ctsOutwardEditableTableMetaData";
import useCtsOutwardTable from "../Hooks/useCtsOutwardTable";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";

interface CtsOutWardTableProps {
  gridApi?: any;
  defaultView?: any;
  formState?: any;
  authState?: any;
  setOpenAddBankForm?: any;
  setBankData?: any;
  data?: any;
  getOutwardClearingData?: any;
  handleCustomCellKeyDown?: any;
  setCurrentRowIndex?: any;
  zoneTranType?: any;
  chequeReqData?: any;
  hiddenColumns?: string[];
  isLoading?: boolean;
  chequeDetailData?: any;
  currencyRef?: any;
}

const CtsOutWardTable: React.FC<CtsOutWardTableProps> = React.memo(
  ({
    gridApi,
    defaultView,
    formState,
    authState,
    setOpenAddBankForm,
    setBankData,
    data,
    getOutwardClearingData,
    handleCustomCellKeyDown,
    setCurrentRowIndex,
    zoneTranType,
    chequeReqData,
    hiddenColumns = [],
    isLoading,
    chequeDetailData,
    currencyRef,
  }) => {
    const { updatePinnedBottomRow, agGridProps, handleAddNewRow } =
      useCtsOutwardTable({
        gridApi,
        defaultView,
        formState,
        authState,
        setOpenAddBankForm,
        setBankData,
        data,
        getOutwardClearingData,
        setCurrentRowIndex,
        zoneTranType,
        chequeDetailData,
        currencyRef,
      });

    const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
    return (
      <AgGridTableWrapper
        focusScopeId="cts"
        agGridProps={agGridProps}
        gridConfig={ctsOutwardEditableTableMetaData.gridConfig}
        getGridApi={gridApi}
        autoSelectFirst={true}
        defaultView={defaultView}
        updatePinnedBottomRow={updatePinnedBottomRow}
        handleCustomCellKeyDown={handleCustomCellKeyDown}
        gridContext={{
          chequeReqData: chequeReqData,
          dateData: data,
          authState,
          gridApi,
          docCD,
        }}
        loading={isLoading}
        handleAddNewRow={handleAddNewRow}
        isNewButtonVisible={defaultView === "new" || defaultView === "edit"}
        newButtonLabel="Add Row"
        height={"calc(100vh - 550px)"}
        hiddenColumns={hiddenColumns}
      />
    );
  }
);

export default CtsOutWardTable;
