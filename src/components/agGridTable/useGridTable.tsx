/**
 * @author Nidhi <nidhi.paneliya@bankaiinformatics.co.in>
 *
 * Custom AG Grid Hook
 * -------------------
 * - Centralized AG Grid customization
 * - Keyboard navigation (Enter, Tab, Arrow keys)
 * - Dynamic row creation & validation
 * - Yup schema-based validation support
 * - Internationalization & dynamic column sizing
 *
 * Built to standardize grid behavior across all modules.
 */

import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  findFirstDisplayColumn,
  findLastDisplayColumn,
  generateInitialErrors,
  getGridRowData,
  waitUntilLoadersDone,
  waitUntilValidated,
} from "./utils/helper";
import useTableContext from "./useTableContext";
import { commonComponents } from "./widgets/CommonComponents";
import { parseYupSchemaAndAttachMethod } from "./utils/attachYupschema";
import { GridDataContext } from ".";
import { useTranslation } from "react-i18next";
import transformToAgGridColumn from "./utils/transformAgGridMetadata";
import { usePopupContext } from "@acuteinfo/common-base";

const useGridTable = (props) => {
  const {
    agGridProps = {},
    defaultView,
    updatePinnedBottomRow = () => {},
    handleCustomCellKeyDown,
    handleAddNewRow,
    customOnCellEditingStopped,
    hiddenColumns = [],
    handleShortKeys = () => {},
    setAgGridRef,
  } = props ?? {};

  const {
    columnDefs,
    rowData,
    id,
    onCellValueChanged = () => {},
  } = agGridProps;

  const { i18n } = useTranslation();
  const gridApi = useRef<any>();
  const [tableId, setTableId] = useState(id);
  const { MessageBox } = usePopupContext();
  const { setGridData, gridData } = useContext(GridDataContext);
  // Add state at the top with other useState declarations
  const [totalRowCount, setTotalRowCount] = useState<number>(0);
  const allColumns = useMemo(
    () => transformToAgGridColumn(columnDefs, i18n, hiddenColumns),
    [columnDefs, i18n]
  );

  const gridContext = useTableContext({
    MessageBox,
    updatePinnedBottomRow: updatePinnedBottomRow,
    gridContext: props?.gridContext,
  });

  const onGridReady = useCallback(
    (parameters: any) => {
      const { api } = parameters ?? {};
      gridApi.current = api;
      const gridRowData = rowData || gridData;
      if (gridRowData?.length === 0) {
        api?.showNoRowsOverlay?.();
      } else {
        api?.hideOverlay?.();
      }
      api?.autoSizeAllColumns?.();
      if (props?.getGridApi) {
        props.getGridApi.current = api;
      }
    },
    [props?.getGridApi]
  );

  /*
   * Initializes row-level validation errors after grid render
   * Ensures empty mandatory fields are flagged
   */
  // TODO : handle this while row selection
  const onFirstDataRendered = useCallback(
    (parameters: any) => {
      const { api } = parameters ?? {};
      const gridRowData = getGridRowData(gridApi) || rowData || gridData;
      if (typeof setAgGridRef === "function") {
        setAgGridRef({ current: api });
      }
      if (gridRowData?.length === 0) {
        api?.showNoRowsOverlay?.();
      } else {
        api?.hideOverlay?.();
      }
      const count = api?.getDisplayedRowCount?.() ?? 0;
      setTotalRowCount(count);
      api?.autoSizeAllColumns?.();
      updatePinnedBottomRow?.();
      let errors = generateInitialErrors(allColumns);

      api?.forEachNode?.((node) => {
        const { loader, ...rest } = node?.data || {};

        const matchedErrors: any[] = [];
        errors?.forEach?.((err) => {
          const val = rest?.[err?.field];
          const isMissing =
            !rest?.hasOwnProperty?.(err?.field) ||
            val === null ||
            val === undefined ||
            val === "";

          if (isMissing) {
            matchedErrors.push(err);
          }
        });

        node?.setData?.({
          ...node?.data,
          errors: matchedErrors,
        });
      });

      if (props?.autoSelectFirst) {
        api?.deselectAll?.();
        // Use displayed row at index 0 so selection works when getRowId is used
        const firstNode = api?.getDisplayedRowAtIndex?.(0);
        if (firstNode) {
          firstNode?.setSelected?.(true, true);
        }
      }
    },
    [props?.autoSelectFirst]
  );

  /*
   * Validates current row before adding a new row
   * Prevents navigation when validation fails
   */
  const addRowIfValid = async (params) => {
    const { api, node } = params;
    await waitUntilValidated(params?.node); // HOLD until node is validated

    if (params?.node?.data?.isError) {
      setTimeout(() => {
        const editorInstance = params?.api.getCellEditorInstances?.()?.[0];
        if (editorInstance?.componentInstance?.setValue) {
          editorInstance.componentInstance.setValue("");
          params?.api?.setFocusedCell?.(
            params?.node?.rowIndex,
            params?.colDef?.field
          );
          gridApi?.current?.startEditingCell?.({
            rowIndex: params?.node?.rowIndex,
            colKey: params?.colDef?.field,
          });
        }
      }, 10);
      return false;
    } else {
      api.stopEditing(true);
      wrapperHandleAddRow();
      const firstColumn = findFirstDisplayColumn(gridApi, params);
      setTimeout(() => {
        api?.setFocusedCell?.(node?.rowIndex + 1, firstColumn?.colDef?.field);
        gridApi?.current?.startEditingCell?.({
          rowIndex: node?.rowIndex + 1,
          colKey: firstColumn?.colDef?.field,
        });
      }, 50);
    }
  };

  /*
   * Centralized row addition handler with default error initialization
   * Keep grid row state consistent
   */
  const wrapperHandleAddRow = async () => {
    if (typeof handleAddNewRow === "function") {
      handleAddNewRow?.();
    } else {
      gridApi?.current?.applyTransaction?.({
        add: [{}],
      });
    }
    let rowNode: any[] = [];
    gridApi?.current?.forEachNode?.((node: any) => rowNode.push(node));

    const node = rowNode?.[rowNode?.length - 1];

    const errors = generateInitialErrors(allColumns);
    const existingErrors = node?.data?.errors || [];

    const updatedErrors = [...existingErrors, ...errors];

    node?.setData?.({
      ...node?.data,
      errors: updatedErrors,
    });
  };

  /*
   * Custom Arrow Up / Arrow Down navigation handling
   * Skips non-editable editors (e.g., DatePicker)
   */
  const handleArrowKey = (event, params) => {
    const {
      column: { colDef },
      api,
      node,
    } = params;
    if (
      event.key === "ArrowDown" &&
      colDef?.cellEditor !== "DatePickerCell" &&
      colDef?.cellEditor !== "autocomplete"
    ) {
      event.preventDefault();
      const nextRow = api.getDisplayedRowAtIndex(node?.rowIndex + 1);

      if (nextRow) {
        api.ensureIndexVisible(nextRow?.rowIndex);
        api.setFocusedCell(nextRow?.rowIndex, params?.column?.colId);
        api.startEditingCell({
          rowIndex: nextRow?.rowIndex,
          colKey: params?.column?.colId,
        });
      }
    }
    if (
      event.key === "ArrowUp" &&
      colDef?.cellEditor !== "DatePickerCell" &&
      colDef?.cellEditor !== "autocomplete"
    ) {
      event.preventDefault();
      const nextRow = api?.getDisplayedRowAtIndex(node?.rowIndex - 1);

      if (nextRow) {
        api.ensureIndexVisible(nextRow?.rowIndex);
        api.setFocusedCell(nextRow?.rowIndex, params?.column?.colId);
        api.startEditingCell({
          rowIndex: nextRow?.rowIndex,
          colKey: params?.column?.colId,
        });
      }
    }
  };

  /*
   * Custom keyboard navigation & auto-row handling logic
   * Implemented by Nidhi to standardize Enter, Tab, and Arrow key
   * behavior across AG Grid.
   */
  const onCellKeyDown = async (params: any) => {
    const { event, column, api, node } = params ?? {};
    const colDef = column?.colDef;
    //changed by nidhi
    if (defaultView === "view" || !params?.colDef) return;

    //changed by nidhi

    const isEditable =
      typeof params.colDef.editable === "function"
        ? params.colDef.editable(params)
        : params.colDef.editable;
    typeof handleShortKeys === "function" && handleShortKeys(params);
    handleArrowKey(event, params);
    if (event.key === "Tab" && event.shiftKey) return;
    if (event.key !== "Tab" && event.key !== "Enter") return;

    const lastColumn = findLastDisplayColumn(gridApi, params);

    if (typeof handleCustomCellKeyDown === "function" && isEditable) {
      if (colDef?.field !== lastColumn?.colDef?.field) {
        setTimeout(() => {
          if (event?.key === "Enter" && event?.shiftKey) {
            api?.tabToPreviousCell?.();
          } else if (event?.key === "Enter") api?.tabToNextCell?.();
        }, 50);
      }
      const handled = await handleCustomCellKeyDown?.(params, lastColumn);
      if (handled === true) return; // ✅ skip the rest if custom handler returns true
    }
    if (event?.key === "Enter" && event?.shiftKey) {
      //* Move to the previous cell on Shift + Enter
      setTimeout(() => {
        api?.tabToPreviousCell?.();
      }, 50);
      return;
    }

    if (colDef?.field === lastColumn?.colDef?.field && isEditable) {
      const allData = api?.getDisplayedRowCount?.();

      //* Check if there is already an empty row
      const isEmptyRowPresent = api?.getRowNode?.(allData - 1)?.data
        ? Object.values(api?.getRowNode?.(allData - 1)?.data).every(
            (value) => value === null || value === undefined || value === ""
          )
        : false;

      //* If no empty row exists, add a new one
      const currentRowIndex = node?.rowIndex + 1;
      if (!isEmptyRowPresent && allData === currentRowIndex) {
        await waitUntilLoadersDone(node);
        await addRowIfValid?.(params);
      } else {
        //* Move to the next cell for "Enter"
        setTimeout(() => {
          event?.key === "Enter" && api?.tabToNextCell?.();
        }, 50);
      }
    } else {
      //* Move to the next cell for "Enter"
      setTimeout(() => {
        event?.key === "Enter" && api?.tabToNextCell?.();
      }, 50);
    }
  };

  const onAddClick = () => {
    wrapperHandleAddRow?.();
    const rowData: any[] = [];
    gridApi?.current?.forEachNode?.((node) => rowData.push(node?.data));

    const params = {
      node: {
        data: rowData?.[rowData?.length - 1],
      },
    };
    const focusedColumns = gridApi?.current
      ?.getAllDisplayedColumns?.()
      ?.filter?.((col) => col?.colDef?.cellEditorParams?.isFieldFocused)?.[0];
    const firstColumn = findFirstDisplayColumn(gridApi, params);

    setTimeout(() => {
      gridApi?.current?.setFocusedCell?.(
        rowData?.length - 1,
        focusedColumns
          ? focusedColumns?.colDef?.field
          : firstColumn?.colDef?.field
      );
      gridApi?.current?.startEditingCell?.({
        rowIndex: rowData?.length - 1,
        colKey: focusedColumns
          ? focusedColumns?.colDef?.field
          : firstColumn?.colDef?.field,
      });
      if (typeof updatePinnedBottomRow === "function")
        updatePinnedBottomRow?.();
    }, 100);
  };

  /*
   * Handles cell-level validation, error state updates,
   * and schema-based validation checks
   */
  const onCellEditingStopped = async (params) => {
    const {
      colDef: { field, schemaValidation, validate },
      node,
      value,
    } = params ?? {};
    const currentVal = value ?? node?.data?.[field];
    setGridData?.((prevData) =>
      prevData?.map?.((row, index) =>
        index === node?.rowIndex ? { ...row, [field]: currentVal } : row
      )
    );
    if (typeof updatePinnedBottomRow === "function") {
      updatePinnedBottomRow?.();
    }

    if (schemaValidation) {
      const validateFn = parseYupSchemaAndAttachMethod(
        schemaValidation,
        node,
        field
      );

      if (validateFn) {
        await validateFn(
          currentVal,
          node,
          field,
          schemaValidation?.rules?.[0]?.params?.[0]
        );
      }
    }
    if (typeof customOnCellEditingStopped === "function") {
      return customOnCellEditingStopped?.(params);
    }
    if (validate) {
      const errorMessage = validate(params);
      if (errorMessage) {
        const existingErrors = node?.data?.errors || [];

        const updatedErrors = [
          ...existingErrors?.filter?.((err) => err?.field !== field),
          { field, message: errorMessage, touched: true },
        ];

        node?.setData?.({
          ...node?.data,
          errors: updatedErrors,
        });
      } else {
        const updatedErrors = (node?.data?.errors || [])?.filter?.(
          (err) => err?.field !== field
        );

        node?.setData?.({
          ...node?.data,
          errors: updatedErrors,
        });
      }
    }
  };

  //* Forces cell into edit mode on focus for smoother data entry
  const onCellFocused = (params) => {
    if (!params?.forceBrowserFocus) {
      return;
    }
    if (
      params?.context?.gridContext?.mode === "view" ||
      params?.column?.colDef?.cellEditor === "agCheckboxCellEditor"
    ) {
      return;
    }

    params?.api?.startEditingCell?.({
      rowIndex: params?.rowIndex,
      colKey: params?.column?.colId,
    });
  };

  const onCellClicked = async (params) => {
    const colDef = params?.colDef;

    if (
      colDef?.cellEditor === "agCheckboxCellEditor" &&
      colDef?.field &&
      params?.node
    ) {
      setTimeout(() => {
        params?.api?.stopEditing?.();
      }, 100);
    }
  };

  const components = useMemo(() => {
    return commonComponents;
  }, []);

  const noDataComponent = () => {
    return (
      <span style={{ fontStyle: "italic", color: "rgba(133, 130, 130, 0.8)" }}>
        {i18n?.t?.("NoDataFound")}
      </span>
    );
  };

  useEffect(() => {
    if (!id) {
      setTableId(`table-${String(Math.random() * 10e16).substring(0, 15)}`);
    } else {
      setTableId(id);
    }
  }, [id]);

  useEffect(() => {
    if (gridApi?.current) {
      if (!rowData?.length) {
        gridApi?.current?.showNoRowsOverlay?.();
      }
    }
  }, [gridApi?.current, rowData]);

  /*
   * Auto-resizes grid columns on window resize
   * Maintains responsive grid layout consistency
   */
  useEffect(() => {
    const handleResize = () => {
      if (gridApi?.current) {
        setTimeout(() => {
          gridApi?.current?.sizeColumnsToFit?.();
        }, 100);
      }
    };

    window?.addEventListener?.("resize", handleResize);
    return () => window?.removeEventListener?.("resize", handleResize);
  }, [gridApi]);

  useEffect(() => {
    if (gridApi?.current) {
      gridApi?.current?.refreshHeader?.();
      gridApi?.current?.redrawRows?.();
    }
  }, [i18n?.language]);

  /*
   * Closes active cell editor when clicking outside the grid
   * Autocomplete popper clicks are excluded
   */
  useEffect(() => {
    async function handleClickOutside(event: MouseEvent) {
      if (!gridApi?.current) return;

      const gridElement = document?.getElementById?.(tableId);
      const autocompletePopup = document?.querySelector?.(
        ".MuiAutocomplete-popper"
      );

      if (
        gridElement &&
        !gridElement?.contains?.(event?.target as Node) &&
        !(
          autocompletePopup &&
          autocompletePopup?.contains?.(event?.target as Node)
        )
      ) {
        gridApi?.current?.stopEditing?.();
      }
    }

    document?.addEventListener?.("mousedown", handleClickOutside);
    return () => {
      document?.removeEventListener?.("mousedown", handleClickOutside);
    };
  }, [tableId]);

  return {
    gridApi,
    tableId,
    allColumns,
    gridContext,
    onGridReady,
    onFirstDataRendered,
    onCellKeyDown,
    onAddClick,
    components,
    onCellEditingStopped,
    noDataComponent,
    onCellValueChanged,
    i18n,
    onCellFocused,
    onCellClicked,
    totalRowCount,
  };
};

export default useGridTable;
