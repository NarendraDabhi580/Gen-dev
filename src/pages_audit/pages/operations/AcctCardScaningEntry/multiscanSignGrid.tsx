import {
  extractGridMetaData,
  GridMetaDataType,
  GridWrapper,
} from "@acuteinfo/common-base";
import { gridMetadata } from "./gridMetadata";
import { useState, useEffect, useCallback } from "react";
import { Box } from "@mui/material";

export const MultiscanSignGrid = ({ state, gridRef, updateState }) => {
  const [data, setData] = useState<any>(state?.retrievedData ?? []);

  const handleClickAction = useCallback(
    (e, data) => {
      if (state?.formMode !== "view") {
        updateState({
          selectedRow: data,
        });
        setData((prevData) =>
          prevData.map((row) => ({
            ...row,
            _rowColor: row.INDEX === data?.data?.INDEX ? "#b6cdff" : "",
          }))
        );
      }
    },
    [state?.formMode]
  );

  useEffect(() => {
    if (state?.retrievedData) {
      setData(state.retrievedData);
    } else {
      setData([]);
    }
  }, [state?.retrievedData]);

  useEffect(() => {
    updateState({ editableGridData: [...data] });
  }, [data, state?.retrievedData]);

  return (
    <Box
      sx={{
        "& .MuiTableCell-root:has(.Mui-readOnly),& .MuiTableCell-root:has(input[readonly])":
          {
            background: "rgba(0,0,0,.075)",
            pointerEvents: "none",
          },
      }}
    >
      <GridWrapper
        key={`MultiscanSignGrid-${state?.formMode}-${state?.editableGridData} ${data}`}
        finalMetaData={
          extractGridMetaData(gridMetadata, state?.formMode) as GridMetaDataType
        }
        data={data}
        setData={setData}
        actions={[]}
        setAction={() => {}}
        handleClickAction={handleClickAction}
        refetchData={() => null}
        ref={gridRef}
      />
    </Box>
  );
};
