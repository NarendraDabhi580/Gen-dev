import { FormWrapper, MetaDataType } from "@acuteinfo/common-base";
import React, { useMemo } from "react";
import { dividendAcctCrDetailFormMetaData } from "./dividendAcctCrDetailFormMetaData";
import { Box } from "@mui/material";
import EnfinityLoader from "components/common/loader/EnfinityLoader";

const DividendAcctCrDetailForm = ({ initialValue, loader }) => {
  const initialVal = useMemo(() => initialValue, [initialValue]);
  return (
    <Box sx={{ position: "relative" }}>
      <EnfinityLoader loading={loader} />
      {!loader && (
        <FormWrapper
          onSubmitHandler={() => {}}
          initialValues={initialVal?.[0] ?? {}}
          key={"acct-mst-main-tab-form" + initialValue}
          metaData={dividendAcctCrDetailFormMetaData as MetaDataType}
          displayMode={"view"}
          controlsAtBottom={false}
        />
      )}
    </Box>
  );
};

export default DividendAcctCrDetailForm;
