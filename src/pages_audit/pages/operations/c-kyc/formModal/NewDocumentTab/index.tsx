import useCkycDocuments from "./useCkycDocuments";
import { Fragment } from "react";
import { AcctDocMainGridMetaData } from "pages_audit/pages/operations/acct-mst/tabComponents/DocumentTab/AcctDocMainGridMetaData";
import TabNavigate from "../formDetails/formComponents/TabNavigate";
import AcctModalGridUpload from "pages_audit/pages/operations/acct-mst/tabComponents/DocumentTab/AcctModalGridUpload";
import AgGridTableWrapper from "components/AgGridTableWrapper";

const KycDocuments = ({ isModal }: any) => {
  const {
    agGridProps,
    gridApiRef,
    authState,
    handleAddNewRow,
    isModalOpen,
    setIsModalOpen,
    currentRowData,
    ckycState,
    validateDocuments,
    handleSave,
    loading,
    handleUpdateRetriveDocs,
    handleButtonDisable,
    handleUpdateStateValue,
  } = useCkycDocuments({ isModal });

  return (
    <Fragment>
      <AgGridTableWrapper
        agGridProps={agGridProps}
        gridConfig={AcctDocMainGridMetaData.GridMetaDataType}
        getGridApi={gridApiRef}
        gridContext={{
          mode: ckycState?.formmodectx,
          authState,
          isModal,
          handleButtonDisable,
        }}
        defaultView={"new"}
        hiddenColumns={[
          "ACTIVE1",
          "DOC_TYPE",
          "DOC_AMOUNT",
          "DOCUMENT_TYPE",
          "DOC_WEIGHTAGE",
        ]}
        handleAddNewRow={handleAddNewRow}
        loading={loading}
        isNewButtonVisible={Boolean(ckycState?.formmodectx !== "view")}
        height={"calc(100vh - 400px)"}
        setAgGridRef={(ref) => handleUpdateStateValue("docAgGridRef", ref)}
      />

      {isModalOpen && (
        <AcctModalGridUpload
          onClose={() => setIsModalOpen(false)}
          currentRowData={currentRowData}
          isOpen={isModalOpen}
          displayMode={ckycState?.formmodectx ?? "new"}
          validateDocuments={validateDocuments}
          flag={"CKYCDocuments"}
          AcctMSTState={ckycState}
          handleUpdateRetriveDocs={handleUpdateRetriveDocs}
        />
      )}

      <TabNavigate
        handleSave={handleSave}
        displayMode={ckycState?.formmodectx ?? "new"}
        isModal={isModal}
      />
    </Fragment>
  );
};

export default KycDocuments;
