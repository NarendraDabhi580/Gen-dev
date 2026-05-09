import React, { useEffect, useState, useMemo, useContext, useRef } from "react";
import { ICellRendererParams, ColDef } from "ag-grid-community";
import {
  Box,
  TextField,
  Autocomplete,
  styled,
  FormHelperText,
  CircularProgress,
  InputAdornment,
} from "@mui/material";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { AuthContext } from "pages_audit/auth";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
dayjs.extend(customParseFormat);
const OPTIONS_CACHE: Record<string, any[]> = {};
const PENDING_REQUESTS: Record<string, Promise<any>> = {};

const StyledTextField = styled(TextField)<{ haserror?: string }>(
  ({ haserror }) => ({
    "& *": {
      transition: "none !important",
      animation: "none !important",
    },
    "& .MuiInputBase-root": {
      height: "32px",
      fontSize: "14px", // Matches standard form text size
      borderRadius: "4px",
      padding: "0 8px",
      backgroundColor: "#F9F9F9", // Lighter grey background as seen in the photo

      "& fieldset": {
        top: 0,
        borderColor: haserror === "true" ? "#d32f2f" : "#C4C4C4", // Standard subtle border
        borderWidth: "1px !important",
      },
      "&:hover fieldset": {
        borderColor: haserror === "true" ? "#d32f2f" : "#B0B0B0 !important",
      },

      "&.Mui-focused fieldset": {
        borderColor: haserror === "true" ? "#d32f2f" : "#A0A0A0 !important",
        borderWidth: "1px !important",
      },
      "&.Mui-disabled": {
        backgroundColor: "#F5F5F5",
        "& fieldset": {
          borderColor: "#D0D0D0 !important",
          borderStyle: "solid !important",
        },
      },
    },
    "& .MuiOutlinedInput-notchedOutline": {
      "& legend": {
        display: "none",
      },
    },
    "& .MuiInputBase-input": {
      padding: "0px", // Vertically centered via the root height
      color: "#333333",
      "&::placeholder": {
        color: "#A0A0A0",
        opacity: 1,
      },
      "&.Mui-disabled": {
        WebkitTextFillColor: "#4A4A4A", // Darker text for "Pending" status
      },
    },
  })
);
interface CustomColDef extends ColDef {
  accessor?: string;
  sequence?: number;
  columnName?: string;
  displayComponentType?: string | ((params: any) => any);
  options?: () => Promise<any>;
  alignment?: "left" | "center" | "right";
  shouldExclude?:
    | boolean
    | ((params: { data: any; fieldName: string }) => boolean);
  validate?: (params: {
    value: any;
    data: any;
    node: any;
    authState: any;
  }) => string;
  validationRunOn?: "onChange" | "onBlur";
  onDoubleClick?: (params: {
    api: any;
    fieldName: string;
    currentValue: any;
    node: any;
    data: any;
  }) => void;
  color?: (params: { value: any; data: any; fieldName: string }) => string;
}
const rowStyles = {
  container: (isSelected: boolean, rowIndex: number): React.CSSProperties => ({
    display: "flex",
    flexDirection: "column",
    width: "100%",
    padding: "16px 20px",
    backgroundColor: isSelected
      ? "#F5F9FF"
      : rowIndex % 2 === 0
      ? "#FFFFFF"
      : "#F9FAFB",
    borderBottom: "1px solid #EEF1F6",
    height: "100%",
    cursor: "pointer",
    overflow: "visible",
  }),
  label: (isFocused: boolean, hasError: boolean): React.CSSProperties => ({
    fontSize: "12px",
    fontWeight: "700",
    marginBottom: "4px",
    display: "block",
    fontFamily: "'Roboto', sans-serif",
    color: hasError ? "#d32f2f" : isFocused ? "#2196F3" : "#58606E",
  }),
  autoWrapRow: {
    display: "flex",
    flexWrap: "wrap" as const,
    gap: "10px 8px",
    alignItems: "flex-start",
    width: "100%",
  },
  srNoBox: {
    height: "32px",
    width: "45px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "13px",
    fontWeight: "600",
    color: "#181D1F",
    backgroundColor: "rgb(0 0 0 / 7%)",
    borderRadius: "4px",
    border: "1px solid #DDE2EB",
  },
};

export const ShareAppRowRenderer: React.FC<ICellRendererParams> = (props) => {
  const { data, node, api } = props;
  const { authState } = useContext(AuthContext);
  const [isSelected, setIsSelected] = useState<boolean>(!!node.isSelected());
  const [selectOptions, setSelectOptions] = useState<Record<string, any[]>>({});
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const inputRefs = useRef<Record<string, HTMLElement | null>>({});
  const lastProcessedValues = useRef<Record<string, any>>({});
  const [loadingFields, setLoadingFields] = useState<Record<string, boolean>>(
    {}
  );
  const allColumns = useMemo(() => (api.getColumnDefs() as any[]) || [], [api]);
  useEffect(() => {
    const onSelectionChanged = () => setIsSelected(!!node.isSelected());
    node.addEventListener("rowSelected", onSelectionChanged);

    const loadOptionsForFields = async () => {
      const optionsMap: Record<string, any[]> = {};

      for (const col of allColumns) {
        const meta = (col as any).userProvidedColDef || col;
        const fieldName = meta.accessor || meta.field;
        if (!fieldName) continue;

        const isExcluded =
          typeof meta.shouldExclude === "function"
            ? meta.shouldExclude({ data, fieldName })
            : meta.shouldExclude === true;

        if (isExcluded) continue;

        const optionsFunc = meta.options || meta.cellEditorParams?.options;

        if (typeof optionsFunc === "function") {
          const optionsKey =
            typeof meta._optionsKey === "function"
              ? meta._optionsKey({ data, node, api }).join("-")
              : fieldName;

          if (OPTIONS_CACHE[optionsKey]) {
            optionsMap[fieldName] = OPTIONS_CACHE[optionsKey];
            continue;
          }

          if (
            Object.prototype.hasOwnProperty.call(PENDING_REQUESTS, optionsKey)
          ) {
            try {
              const res = await PENDING_REQUESTS[optionsKey];
              optionsMap[fieldName] = res;
              continue;
            } catch (e) {}
          }

          try {
            const fetchPromise = optionsFunc({ data, node, api, authState })
              .then((res: any) => {
                const finalData = Array.isArray(res) ? res : res?.data || [];
                OPTIONS_CACHE[optionsKey] = finalData;
                return finalData;
              })
              .catch(() => []);

            PENDING_REQUESTS[optionsKey] = fetchPromise;
            const finalRes = await fetchPromise;
            optionsMap[fieldName] = finalRes;
          } catch (error) {}
        }
      }

      if (Object.keys(optionsMap).length > 0) {
        setSelectOptions((prev) => ({ ...prev, ...optionsMap }));
      }
    };

    loadOptionsForFields();
    return () => node.removeEventListener("rowSelected", onSelectionChanged);
  }, [node, allColumns, JSON.stringify(data), api, authState]);
  const validateField = (
    meta: any,
    value: any,
    triggerType: "onChange" | "onBlur"
  ) => {
    const fieldName = meta.field || meta.accessor;
    if (!fieldName || typeof meta.validate !== "function") return;
    if (triggerType === "onBlur" || meta.validationRunOn === "onChange") {
      const errorMsg =
        meta.validate({
          value: value === "DD/MM/YYYY" ? "" : value,
          data,
          node,
          authState,
        }) || "";

      setErrors((prev) => {
        const newErrors = { ...prev, [fieldName]: errorMsg };

        const hasAnyError = Object.values(newErrors).some((msg) => msg !== "");

        if (node.data.hasError !== hasAnyError) {
          node.setDataValue("hasError", hasAnyError);
        }

        return newErrors;
      });

      setTimeout(() => {
        api.resetRowHeights();
        api.onRowHeightChanged();
      }, 20);
    }
  };

  const handleFieldLogic = async (
    meta: any,
    newValue: any,
    actualTrigger: "onChange" | "onBlur" // Internal tracking ke liye
  ) => {
    const fieldName = meta.field || meta.accessor;
    if (!fieldName) return;

    if (actualTrigger === "onChange" && meta.validationRunOn !== "onChange") {
      return;
    }

    const lastVal = lastProcessedValues.current[fieldName];
    if (lastVal === newValue) {
      return;
    }
    lastProcessedValues.current[fieldName] = newValue;

    validateField(meta, newValue, actualTrigger);

    if (typeof meta.postValidationSetCrossFieldValues === "function") {
      try {
        setLoadingFields((prev) => ({ ...prev, [fieldName]: true }));

        const updates = await meta.postValidationSetCrossFieldValues(
          newValue,
          { ...data, [fieldName]: newValue },
          authState,
          node
        );

        if (updates && typeof updates === "object") {
          Object.keys(updates).forEach((targetField) => {
            const updateConfig = updates[targetField];
            if (updateConfig.ignoreUpdate !== true) {
              lastProcessedValues.current[targetField] = updateConfig.value;
              node.setDataValue(targetField, updateConfig.value);
            }

            if (updateConfig.isFieldFocused === true) {
              setTimeout(() => {
                const element = inputRefs.current[targetField];
                const inputElement =
                  element?.tagName === "INPUT"
                    ? element
                    : element?.querySelector("input");
                inputElement?.focus();
              }, 100);
            }
          });
        }
      } catch (error) {
        lastProcessedValues.current[fieldName] = null;
      } finally {
        setLoadingFields((prev) => ({ ...prev, [fieldName]: false }));
      }
    }
  };

  const handleDoubleClickAction = (meta: CustomColDef) => {
    const fieldName = meta.accessor || meta.field;
    if (!fieldName) return;
    const currentValue = data?.[fieldName];
    if (typeof meta.onDoubleClick === "function") {
      meta.onDoubleClick({ api, fieldName, currentValue, node, data });
    }
  };

  const renderField = (col: any) => {
    const meta = col.userProvidedColDef || col.colDef || col;
    const fieldName = (meta.field || meta.accessor) as string;
    const isSrNo = meta.columnName === "Sr.";
    const isExcluded =
      typeof meta.shouldExclude === "function"
        ? meta.shouldExclude({ data, fieldName })
        : meta.shouldExclude === true;

    if (isExcluded || (!fieldName && !isSrNo)) return null;

    const isEditable =
      typeof meta.editable === "function"
        ? meta.editable({ data, node, api, colDef: meta })
        : meta.editable !== false;
    const isReadOnly = !isEditable;
    const errorMsg = errors[fieldName] || "";

    const metaColor =
      typeof meta.color === "function"
        ? meta.color({ value: data?.[fieldName], data, fieldName })
        : null;
    const finalTextColor =
      metaColor || (isReadOnly ? "rgba(0, 0, 0, 0.75)" : "#181D1F");

    const inputSx = {
      "& .MuiInputBase-root": {
        backgroundColor: isReadOnly ? "rgb(0 0 0 / 5%)" : "#FFF",
      },
      "& .MuiInputBase-input": {
        color: `${finalTextColor} !important`,
        textAlign: meta.alignment || "left",
        WebkitTextFillColor: `${finalTextColor} !important`,
      },
    };

    const isSelect =
      meta.displayComponentType === "DisplaySelectCell" ||
      meta.cellRenderer === "DisplaySelectCell";
    const isDate =
      meta.displayComponentType === "DisplayDateCell" ||
      meta.cellRenderer === "DisplayDateCell";

    return (
      <Box
        key={fieldName || `sr-${node.rowIndex}`}
        sx={{
          width: meta.width || 160,
          display: "flex",
          flexDirection: "column",
          flex: "0 0 auto",
        }}
      >
        <span style={rowStyles.label(focusedField === fieldName, !!errorMsg)}>
          {meta.columnName || meta.headerName}
        </span>

        {isSrNo ? (
          <Box style={rowStyles.srNoBox}>
            {node.rowIndex !== null ? node.rowIndex + 1 : ""}
          </Box>
        ) : isDate ? (
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              format="DD/MM/YYYY"
              disabled={isReadOnly}
              value={
                data?.[fieldName]
                  ? dayjs(data[fieldName]).isValid()
                    ? dayjs(data[fieldName])
                    : dayjs(data[fieldName], "dd/MMM/yyy")
                  : null
              }
              onChange={(v) => {
                if (!v?.isValid()) return;
                const day = v.date().toString().padStart(2, "0");
                const month = v.format("MMM").toUpperCase();
                const year = v.year().toString();
                const formatted = `${day}/${month}/${year}`;
                node.setDataValue(fieldName, formatted);
                handleFieldLogic(meta, formatted, "onChange");
              }}
              slots={{ textField: StyledTextField as any }}
              slotProps={{
                actionBar: {
                  actions: ["today", "accept", "cancel"],
                },
                textField: {
                  variant: "outlined",
                  size: "small",
                  inputRef: (el: HTMLInputElement | null) =>
                    (inputRefs.current[fieldName] = el),
                  fullWidth: true,
                  error: !!errorMsg,
                  sx: inputSx,
                  onFocus: () => setFocusedField(fieldName),
                  onDoubleClick: () => handleDoubleClickAction(meta),
                  onBlur: () => {
                    setFocusedField(null);
                    handleFieldLogic(meta, data?.[fieldName], "onBlur");
                  },
                } as any,
              }}
              onClose={() => {
                setTimeout(() => {
                  setFocusedField(null);
                  handleFieldLogic(meta, data?.[fieldName], "onBlur");
                }, 10);
              }}
            />
          </LocalizationProvider>
        ) : isSelect ? (
          <Autocomplete
            ref={(el: HTMLDivElement | null) =>
              (inputRefs.current[fieldName] = el)
            }
            size="small"
            disabled={isReadOnly}
            options={selectOptions[fieldName] || []}
            getOptionLabel={(o) => o.NM || o.label || o.displayValue || ""}
            value={
              selectOptions[fieldName]?.find(
                (o) => (o.value || o.CD) === data?.[fieldName]
              ) || null
            }
            onChange={(_, v) => {
              const val = v?.CD || v?.value || "";
              node.setDataValue(fieldName, val);
              if (node.data) node.data[`${fieldName}_OPT`] = v || null;
              handleFieldLogic(meta, val, "onChange");
            }}
            onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
              if (
                (e.key === "Tab" || e.key === "Enter") &&
                !data?.[fieldName]
              ) {
                const inputValue =
                  (inputRefs.current[fieldName] as HTMLInputElement)?.value ||
                  "";

                const filtered = (selectOptions[fieldName] || []).filter((o) =>
                  (o.NM || o.label || o.displayValue || "")
                    .toLowerCase()
                    .includes(inputValue.toLowerCase())
                );

                const first = filtered[0];
                if (!first) return;

                const val = first.CD || first.value || "";
                node.setDataValue(fieldName, val);
                if (node.data) node.data[`${fieldName}_OPT`] = first;

                handleFieldLogic(meta, val, "onChange");
              }
            }}
            onDoubleClick={() => handleDoubleClickAction(meta)}
            onFocus={() => setFocusedField(fieldName)}
            onBlur={() => {
              setFocusedField(null);
              handleFieldLogic(meta, data?.[fieldName], "onBlur");
            }}
            renderInput={(params) => (
              <StyledTextField
                {...params}
                variant="outlined"
                inputRef={(el: HTMLInputElement | null) =>
                  (inputRefs.current[fieldName] = el)
                }
                sx={inputSx}
                error={!!errorMsg}
                haserror={errorMsg ? "true" : "false"}
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {loadingFields[fieldName] && (
                        <CircularProgress
                          color="inherit"
                          size={16}
                          sx={{ marginRight: "25px" }}
                        />
                      )}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
          />
        ) : (
          <StyledTextField
            inputRef={(el: HTMLInputElement | null) =>
              (inputRefs.current[fieldName] = el)
            }
            variant="outlined"
            disabled={isReadOnly}
            value={
              fieldName === "APP_AMT"
                ? parseFloat(data?.[fieldName] || 0).toFixed(2)
                : data?.[fieldName] ?? ""
            }
            onChange={(e) => {
              const charsToPrevent =
                sessionStorage.getItem("specialChar") ?? "";

              if (
                charsToPrevent &&
                e.target.value &&
                charsToPrevent
                  .split("")
                  .some((char) => e.target.value.includes(char))
              ) {
                return;
              }
              let val = e.target.value;

              if (fieldName === "APP_AMT") {
                if (!/^\d*\.?\d*$/.test(val)) {
                  return;
                }
              }

              node.setDataValue(fieldName, val);
              handleFieldLogic(meta, val, "onChange");
            }}
            onFocus={() => setFocusedField(fieldName)}
            onBlur={(e) => {
              setFocusedField(null);

              let value = e.target.value;

              if (fieldName === "APP_AMT" && value !== "") {
                const num = parseFloat(value);
                if (!isNaN(num)) {
                  const formattedValue = num.toFixed(2);
                  node.setDataValue(fieldName, formattedValue);
                  value = formattedValue;
                }
              }

              handleFieldLogic(meta, value, "onBlur");
            }}
            onDoubleClick={() => handleDoubleClickAction(meta)}
            sx={inputSx}
            error={!!errorMsg}
            haserror={errorMsg ? "true" : "false"}
            InputProps={{
              startAdornment: fieldName === "APP_AMT" && (
                <InputAdornment
                  position="start"
                  sx={{
                    height: "3.4em",
                    borderRight: "1px solid rgba(0, 0, 0, 0.23)",
                    px: 1.5,
                    ml: -1.5,
                    mr: 1.5,
                    backgroundColor: "rgba(0, 0, 0, 0.03)",
                    borderTopLeftRadius: "inherit",
                    borderBottomLeftRadius: "inherit",
                  }}
                >
                  <CurrencyRupeeIcon
                    sx={{ fontSize: "1.2rem", color: "text.secondary" }}
                  />
                </InputAdornment>
              ),
              endAdornment: (
                <React.Fragment>
                  {loadingFields[fieldName] && (
                    <CircularProgress
                      color="inherit"
                      size={16}
                      sx={{ marginRight: "25px" }}
                    />
                  )}
                </React.Fragment>
              ),
            }}
          />
        )}

        <FormHelperText
          error
          sx={{
            fontSize: "10px",
            marginTop: "2px",
            marginLeft: "2px",
            lineHeight: "1.2",
            display: errorMsg ? "block" : "none",
            maxWidth: meta.width || 160,
            whiteSpace: "normal",
            wordWrap: "break-word",
          }}
        >
          {errorMsg}
        </FormHelperText>
      </Box>
    );
  };

  return (
    <Box
      style={rowStyles.container(isSelected, node.rowIndex ?? 0)}
      onClick={() => node.setSelected(true)}
    >
      <div style={rowStyles.autoWrapRow}>
        {allColumns
          .filter(
            (c) => (c.userProvidedColDef?.sequence ?? c.sequence ?? 0) >= 0
          )
          .map(renderField)}
      </div>
    </Box>
  );
};
