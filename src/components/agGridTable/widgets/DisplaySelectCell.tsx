import { isEmpty } from "lodash";
import React, { useEffect, useRef, useState } from "react";
import { dynamicRowHeight, trimString } from "../utils/helper";
import ErrorComponent from "./ErrorComponent";
import { CircularProgress } from "@mui/material";
import { useCellOptionsFetcher } from "../useCellOptionsFetcher";
import { UseQueryResult } from "react-query";

// define option and error shapes returned by the options API
type OptionType = {
  value: string | number;
  label: string;
  [key: string]: any;
};
type ApiError = {
  error_msg?: string;
  error_detail?: string;
  [key: string]: any;
};

const DisplaySelectCell = (params) => {
  const {
    value,
    colDef: {
      cellEditorParams,
      field,
      editable,
      headerName,
      name,
      isOption = false,
      isSetDependantValueSet,
      defaultValueKey,
      _optionsKey,
      placeholder = "",
    },
    node,
    context,
  } = params;

  const {
    data: optionsData = [],
    isLoading,
    isError,
    error,
  } = useCellOptionsFetcher({
    _optionsKey,
    optionsFn: cellEditorParams?.options,
    field,
    params,
    inputValue: undefined,
    fetchOnInputChange: cellEditorParams?.fetchOnInputChange ?? false,
  }) as UseQueryResult<OptionType[], ApiError>;

  const errors = node?.data?.errors || [];
  const fieldError = errors?.find((err) => err?.field === field);
  if (errors) dynamicRowHeight(isError ? error : errors, params);

  const loaderArray = node.data?.loader || [];
  const loadingField = loaderArray?.find((err) => err.field === field);

  const isEditable =
    typeof editable === "function" ? editable(params) : editable;

  // 🔑 Build dynamic query key

  // 🧩 Update grid data when fetched
  useEffect(() => {
    if (optionsData?.length) {
      context.updateState(field, optionsData);

      let matchingOption = optionsData.find((o) => o?.value === value);

      if (defaultValueKey && optionsData[0]?.[defaultValueKey] && !value) {
        matchingOption = optionsData.find(
          (o) => o?.value === o[defaultValueKey]
        );
      }

      if (matchingOption) {
        node.setData({
          ...node.data,
          [name]: matchingOption?.label,
          [field]: matchingOption?.value,
          ...(isOption && { [`${field}_OPT`]: matchingOption }),
          ...(isSetDependantValueSet && isSetDependantValueSet(matchingOption)),
        });
      }
    }
  }, [optionsData]);

  // 🎨 handle background
  useEffect(() => {
    if (params.eGridCell) {
      params.eGridCell.style.backgroundColor = isEditable
        ? "transparent"
        : "var(--theme-color7)";
    }
  }, [isEditable, params.eGridCell]);

  if (node?.rowPinned) return params.value ?? null;

  const isCellVisible =
    typeof params?.colDef?.shouldExclude === "function"
      ? params?.colDef?.shouldExclude(params)
      : false;

  return !isCellVisible ? (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <span>
        {node.data?.[name] || value || !isEmpty(fieldError?.message) ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              className="cell-value"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: params.colDef?.alignment || "center",
                height: "100%",
                width: "100%",
              }}
            >
              <div
                title={node.data?.[name] || value || ""}
                style={{
                  display: "inline-block",
                  maxWidth: "100%",
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                  textOverflow: "ellipsis",
                  flexGrow: 1,
                }}
              >
                {node.data?.[name] || value ? (
                  node.data?.[name] || value
                ) : (
                  <span className="cell-placeholder">
                    {placeholder
                      ? placeholder
                      : `Select ${trimString(headerName)}`}
                  </span>
                )}
              </div>

              {isLoading || (loadingField?.loader && params.value) ? (
                <CircularProgress
                  size={20}
                  color="secondary"
                  style={{ marginLeft: 8 }}
                />
              ) : null}
            </div>

            {isError && error?.error_msg ? (
              <ErrorComponent
                fieldError={error?.error_msg}
                value={params.value}
              />
            ) : !isEmpty(fieldError?.message) && fieldError.touched ? (
              <ErrorComponent fieldError={fieldError} value={params.value} />
            ) : null}
          </div>
        ) : (
          <span className="cell-placeholder">
            {isEditable
              ? placeholder
                ? placeholder
                : `Select ${headerName}`
              : null}
          </span>
        )}
      </span>
    </div>
  ) : null;
};

export default DisplaySelectCell;
