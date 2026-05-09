import { FormWrapper, MetaDataType } from "@acuteinfo/common-base";
import React from "react";
import { viewMasterFormMetaData } from "./viewMasterFormMetaData";

const ViewMasterForm = () => {
  return (
    <>
      <FormWrapper
        onSubmitHandler={() => {}}
        initialValues={{}}
        key={"acct-mst-main-tab-form"}
        metaData={viewMasterFormMetaData as MetaDataType}
        displayMode={"view"}
        controlsAtBottom={false}
      />
    </>
  );
};

export default ViewMasterForm;
