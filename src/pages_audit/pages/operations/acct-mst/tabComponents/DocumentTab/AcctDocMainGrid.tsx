import { Fragment, useState } from "react";
import TabNavigate from "../../TabNavigate";
import { AcctDocMainGridMetaData } from "./AcctDocMainGridMetaData";
import AcctModalGridUpload from "./AcctModalGridUpload";
import useAcctMainGrid from "./Hooks/useAcctMainGrid";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { t } from "i18next";
import {
  getGridRowData,
  setAgGridRowData,
} from "components/agGridTable/utils/helper";

const AcctDocMainGrid = () => {
  const {
    isModalOpen,
    currentRowData,
    loading,
    displayMode,
    handleSave,
    handleAddNewRow,
    agGridProps,
    updatePinnedBottomRow,
    gridApiRef,
    authState,
    setIsModalOpen,
    docTemplatePayload,
    docTemplateMutation,
    validateDocuments,
    AcctMSTState,
    activeButton,
    setActiveButton,
    handleClickOnActiveButton,
    handleUpdateRetriveDocs,
  } = useAcctMainGrid();

  const customOnCellEditingStopped = (params) => {
    return "";
  };
  return (
    <Fragment>
      <AgGridTableWrapper
        agGridProps={agGridProps}
        gridConfig={AcctDocMainGridMetaData.GridMetaDataType}
        getGridApi={gridApiRef}
        gridContext={{ mode: displayMode, authState }}
        defaultView={"new"}
        handleAddNewRow={handleAddNewRow}
        loading={loading}
        isNewButtonVisible={displayMode !== "view"}
        updatePinnedBottomRow={updatePinnedBottomRow}
        customOnCellEditingStopped={customOnCellEditingStopped}
        refetchData={
          displayMode === "new"
            ? () => docTemplateMutation.mutate(docTemplatePayload)
            : undefined
        }
        height={"calc(100vh - 400px)"}
        buttons={[
          {
            label: activeButton === "ALL" ? t("viewActive") : t("ViewAll"),
            onClick: handleClickOnActiveButton,
            // disabled: AcctMSTState?.formmodectx === "view",
          },
        ]}
      />

      {isModalOpen && (
        <AcctModalGridUpload
          onClose={() => setIsModalOpen(false)}
          currentRowData={currentRowData}
          isOpen={isModalOpen}
          displayMode={displayMode}
          validateDocuments={validateDocuments}
          flag={"AcctDocuments"}
          AcctMSTState={AcctMSTState}
          handleUpdateRetriveDocs={handleUpdateRetriveDocs}
        />
      )}

      <TabNavigate
        handleSave={handleSave}
        displayMode={displayMode ?? "new"}
        isNextLoading={false}
      />
    </Fragment>
  );
};

export default AcctDocMainGrid;
