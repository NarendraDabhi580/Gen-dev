import {
  ActionTypes,
  GridMetaDataType,
  GridWrapper,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";

import { useCallback, useEffect, useMemo } from "react";
const actions: ActionTypes[] = [
  {
    actionName: "close",
    actionLabel: "Close",
    multiple: undefined,
    alwaysAvailable: true,
  },
  {
    actionName: "close-dbl",
    actionLabel: "Close",
    multiple: undefined,
    alwaysAvailable: false,
    rowDoubleClick: true,
  },
];

const generateMeta = (options = [], optionsGridColDef = {}) => {
  const gridConfig = {
    dense: true,
    gridLabel: "SelectAValue",
    rowIdColumn: "UNIQUE_ID",
    defaultColumnConfig: {
      width: 440,
      maxWidth: 450,
      minWidth: 300,
    },
    allowColumnReordering: true,
    disableSorting: false,
    hideHeader: false,
    disableGroupBy: true,
    enablePagination: true,
    pageSizes: [10, 20, 30],
    defaultPageSize: 10,
    containerHeight: {
      min: "53vh",
      max: "53vh",
    },
    allowFilter: true,
    allowColumnHiding: false,
    allowRowSelection: false,
    isCusrsorFocused: true,
  };

  const defaultColumn = {
    accessor: "UNIQUE_ID",
    columnName: "SrNo",
    sequence: 0,
    componentType: "default",
    width: 70,
    minWidth: 60,
    maxWidth: 100,
  };

  const dynamicColumns =
    options.length > 0
      ? Object.keys(options[0]).map((key, idx) => ({
          accessor: key,
          columnName: key,
          sequence: idx + 1,
          componentType: "default",
          width: 150,
          minWidth: 100,
          showTooltip: true,
          ...optionsGridColDef[key],
        }))
      : [];

  const dynamicFilters =
    options.length > 0
      ? Object.keys(options[0])
          .filter((key) => optionsGridColDef[key]?.isVisible !== false)
          .map((key) => ({
            accessor: key,
            columnName: optionsGridColDef[key]?.columnName ?? key,
            filterComponentType: "valueFilter",
            gridProps: {
              xs: 12,
              md: 12,
              sm: 12,
            },
          }))
      : [];

  return {
    gridConfig,
    columns: [defaultColumn, ...dynamicColumns],
    filters: dynamicFilters,
  };
};

const OptionsGridView = ({ handleClose, options, optionsGridColDef }) => {
  // bring label, value at start of object
  const sortedOptions = useMemo(
    () =>
      options.map((item) => {
        const { label, value, REPORT_PERSONALIZATION_ID, ...rest } = item;
        return { label, value, ...rest };
      }),
    [options]
  );

  const setCurrentAction = useCallback((data) => {
    if (data?.name === "close") {
      handleClose();
    } else if (data?.name === "close-dbl") {
      const val = data?.rows[0]?.data?.value ?? undefined;
      handleClose(val);
    }
  }, []);

  const gridData = useMemo(() => {
    return sortedOptions.map((row, idx) => {
      return {
        ...row,
        UNIQUE_ID: idx + 1,
      };
    });
  }, [sortedOptions]);

  // auto focus to global filter
  useEffect(() => {
    const timer = setTimeout(() => {
      const inputs = document.querySelectorAll<HTMLInputElement>(
        ".gridwrapper_global_search input"
      );
      if (inputs.length > 0) {
        inputs[inputs.length - 1].focus();
      }
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const metaData = useMemo(() => {
    return generateMeta(sortedOptions, optionsGridColDef);
  }, [sortedOptions, optionsGridColDef]);

  return (
    <Dialog
      open={true}
      className="optionsGrid"
      PaperProps={{ style: { width: "100%", padding: "8px" } }}
      maxWidth="md"
      onKeyUp={(event) => {
        if (event.key === "Escape") handleClose();
      }}
    >
      <GridWrapper
        key="optionsGrid"
        finalMetaData={metaData}
        data={gridData ?? []}
        setData={() => null}
        actions={actions}
        setAction={setCurrentAction}
        enableExport
      />
    </Dialog>
  );
};

export default OptionsGridView;
