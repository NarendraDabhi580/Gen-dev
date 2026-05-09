import { GridMetaDataType, GridWrapper } from "@acuteinfo/common-base";
import React, { useMemo } from "react";
import { shareReferenceGridMetaData } from "./shareReferenceGridMetaData";

const ShareReferenceGrid = ({ gridData }) => {
  const footerNote = useMemo(() => {
    let totalLimit = 0;
    let memShakhLimit = 0;
    let selfLoanee = 0;
    let selfJointLoanee = 0;
    let guarantor = 0;
    if (gridData?.length > 0) {
      gridData.forEach((row: any) => {
        const purpose = String(row?.PURPOSE ?? "").trim();

        totalLimit += Number(row?.LIMIT_AMOUNT ?? 0);
        memShakhLimit += Number(row?.MEM_LIMIT ?? 0);

        if (purpose === "SELF LOANEE") selfLoanee += 1;
        if (purpose === "SELF JOINT LOANEE") selfJointLoanee += 1;
        if (purpose === "GUARANTOR") guarantor += 1;
      });
    }

    return `Total Limit : ${totalLimit}, Mem Shakh Limit : ${memShakhLimit},  SELF LOANEE : ${selfLoanee}, SELF JOINT LOANEE : ${selfJointLoanee}, GUARANTOR : ${guarantor}`;
  }, [gridData]);

  const finalMetaData: GridMetaDataType = useMemo(() => {
    return {
      ...shareReferenceGridMetaData,
      gridConfig: {
        ...shareReferenceGridMetaData.gridConfig,
        footerNote,
      },
    };
  }, [footerNote]);

  return (
    <>
      <GridWrapper
        key={`ConfirmationReqGrid-${footerNote}`}
        finalMetaData={finalMetaData as GridMetaDataType}
        data={gridData ?? []}
        setData={() => null}
      />
    </>
  );
};

export default ShareReferenceGrid;
