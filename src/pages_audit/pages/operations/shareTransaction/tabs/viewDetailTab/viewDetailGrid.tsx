import { GridMetaDataType, GridWrapper } from "@acuteinfo/common-base";
import React, { useMemo } from "react";
import { viewDetailGridMetaData } from "./viewDetailGridMetaData";

const PURCHASE_TYPES = ["1", "2", "3"];
const SELL_TYPES = ["4", "5", "6"];

const ViewDetailGrid = ({ gridData = [] }) => {
  const formatAmt = (val: number) => Number(val).toFixed(2);

  const footerNote = useMemo(() => {
    let purchaseShare = 0;
    let sellShare = 0;
    let purchaseAmt = 0;
    let sellAmt = 0;
    if (gridData?.length > 0) {
      gridData.forEach((row: any) => {
        const typeCd = String(row?.TYPE_CD ?? "").trim();
        const noOfShare = Number(row?.NO_OF_SHARE ?? 0);
        const amount = Number(row?.CR_AMT ?? 0) + Number(row?.DR_AMT ?? 0); // adjust if amount column differs

        if (PURCHASE_TYPES.includes(typeCd)) {
          purchaseShare += noOfShare;
          purchaseAmt += amount;
        }

        if (SELL_TYPES.includes(typeCd)) {
          sellShare += noOfShare;
          sellAmt += amount;
        }
      });
    }

    const balanceShare = purchaseShare - sellShare;
    const balanceAmt = purchaseAmt - sellAmt;

    return `No Of Share :- Purchase:${purchaseShare}, Sell:${sellShare}, Balance:${balanceShare}
Amount :- Purchase:${formatAmt(purchaseAmt)}, Sell:${formatAmt(
      sellAmt
    )}, Balance:${formatAmt(balanceAmt)}`;
  }, [gridData]);

  const finalMetaData: GridMetaDataType = useMemo(() => {
    return {
      ...viewDetailGridMetaData,
      gridConfig: {
        ...viewDetailGridMetaData.gridConfig,
        footerNote,
      },
    };
  }, [footerNote]);

  return (
    <GridWrapper
      key={`ViewDetailGrid + ${footerNote}`}
      finalMetaData={finalMetaData}
      data={gridData}
      setData={() => null}
    />
  );
};

export default ViewDetailGrid;
