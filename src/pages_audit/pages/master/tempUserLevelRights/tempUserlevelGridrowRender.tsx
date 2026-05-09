import React, {
  useEffect,
  useLayoutEffect,
  useState,
  useMemo,
  useContext,
  useRef,
} from "react";
import { ICellRendererParams, ColDef } from "ag-grid-community";
import {
  Box,
  TextField,
  Autocomplete,
  styled,
  FormHelperText,
  CircularProgress,
  InputAdornment,
  Checkbox,
} from "@mui/material";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { AuthContext } from "pages_audit/auth";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import { NumberFormatCustom } from "components/custom/NumberFormatCustom";
import { DateTimePicker } from "@mui/x-date-pickers";
import {
  getCurrencySymbol,
  usePropertiesConfigContext,
} from "@acuteinfo/common-base";
dayjs.extend(customParseFormat);

// Global cache: Shared across all row instances to prevent duplicate API calls.
// Cache persists across re-renders (intentional - prevents unnecessary API calls).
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
  onKeyDown?: (params: {
    e: React.KeyboardEvent;
    api: any;
    node: any;
    data: any;
    fieldName: string;
    authState: any;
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

export const TempUserlevelGridrowRender: React.FC<ICellRendererParams> = (
  props
) => {
  const { data, node, api } = props;
  const { authState } = useContext(AuthContext);
  const { dynamicAmountSymbol } = usePropertiesConfigContext();
  const [isSelected, setIsSelected] = useState<boolean>(!!node.isSelected());
  const [selectOptions, setSelectOptions] = useState<Record<string, any[]>>({});
  const selectedOptionsRef = useRef(selectOptions);
  selectedOptionsRef.current = selectOptions;
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [amountCursorPositions, setAmountCursorPositions] = useState<
    Record<string, number>
  >({});
  const inputRefs = useRef<Record<string, HTMLElement | null>>({});
  const lastProcessedValues = useRef<Record<string, any>>({});
  const [loadingFields, setLoadingFields] = useState<Record<string, boolean>>(
    {}
  );
  const allColumns = useMemo(() => (api.getColumnDefs() as any[]) || [], [api]);
  const serializedData = useMemo(() => JSON.stringify(data), [data]);

  useEffect(() => {
    selectedOptionsRef.current = selectOptions;
  }, [selectOptions]);

  useLayoutEffect(() => {
    if (!focusedField) return;

    const element = inputRefs.current[focusedField];
    const inputElement =
      element instanceof HTMLInputElement
        ? element
        : (element as HTMLElement | null)?.querySelector?.("input");

    if (!inputElement || typeof inputElement.setSelectionRange !== "function")
      return;

    const targetPosition = amountCursorPositions[focusedField];
    if (typeof targetPosition === "number") {
      inputElement.setSelectionRange(targetPosition, targetPosition);
      setAmountCursorPositions((prev) => {
        const next = { ...prev };
        delete next[focusedField];
        return next;
      });
      return;
    }

    const value = inputElement.value || "";
    const dotIndex = value.indexOf(".");
    const cursorPosition = dotIndex >= 0 ? dotIndex : value.length;
    inputElement.setSelectionRange(cursorPosition, cursorPosition);
  }, [focusedField, amountCursorPositions]);
  useEffect(() => {
    const initialFocusCol = allColumns.find((col: any) => {
      const meta = col.userProvidedColDef || col.colDef || col;
      return meta.isFieldFocused === true;
    });

    if (initialFocusCol) {
      const fieldName = initialFocusCol.field || initialFocusCol.accessor;

      const timer = setTimeout(() => {
        const el = inputRefs.current[fieldName];
        if (el) {
          const input = el.tagName === "INPUT" ? el : el.querySelector("input");
          if (input) {
            (input as HTMLElement).focus();
            setFocusedField(fieldName);
          }
        }
      }, 400);

      return () => clearTimeout(timer);
    }
  }, [allColumns]);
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
            ? await meta.shouldExclude({ data, fieldName })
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
  }, [
    node,
    allColumns,
    serializedData,
    api,
    authState,
    JSON.stringify(props.data),
  ]);

  const validateField = async (
    meta: any,
    value: any,
    triggerType: "onChange" | "onBlur" | "trigger"
  ) => {
    const fieldName = meta.field || meta.accessor;
    if (!fieldName || typeof meta.validate !== "function") return "";
    if (triggerType === "onBlur" || meta.validationRunOn === "onChange") {
      const errorMsg =
        (await meta.validate({
          value: value === "DD/MM/YYYY" ? "" : value,
          data,
          node,
          authState,
        })) || "";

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

      return errorMsg;
    }
    return "";
  };

  const handleAutocompleteBlur = async (meta: any, fieldName: string) => {
    const currentValue = data?.[fieldName];
    const inputElement = inputRefs.current[
      fieldName
    ] as HTMLInputElement | null;
    const inputValue = inputElement?.value?.trim() ?? "";
    const valueToValidate = currentValue ?? inputValue;

    const errorMsg = await validateField(meta, valueToValidate, "onBlur");
    if (errorMsg) return;
    if (currentValue || !inputValue) return;

    const filtered = (selectOptions[fieldName] || []).filter((o: any) =>
      (o.NM || o.label || o.displayValue || "")
        .toLowerCase()
        .includes(inputValue.toLowerCase())
    );

    const first = filtered[0];
    if (!first) return;

    const val = first.CD || first.value || "";
    node.setDataValue(fieldName, val);
    if (node.data) node.data[`${fieldName}_OPT`] = first;

    await handleFieldLogic(meta, val, "onChange");
  };

  const handleFieldLogic = async (
    meta: any,
    newValue: any,
    actualTrigger: "onChange" | "onBlur" | "trigger"
  ) => {
    const fieldName = meta.field || meta.accessor;
    if (!fieldName) return;

    if (actualTrigger === "onChange" && meta.validationRunOn !== "onChange") {
      return;
    }

    const lastVal = lastProcessedValues.current[fieldName];
    if (lastVal === newValue && actualTrigger !== "trigger") {
      return;
    }
    lastProcessedValues.current[fieldName] = newValue;

    await validateField(meta, newValue, actualTrigger);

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
          const currentFieldName = fieldName;
          Object.keys(updates).forEach((targetField) => {
            const updateConfig = updates[targetField];
            if (updateConfig.ignoreUpdate !== true) {
              lastProcessedValues.current[targetField] = updateConfig.value;
              node.setDataValue(targetField, updateConfig.value);
              const targetCol = allColumns.find(
                (c) =>
                  (c.userProvidedColDef?.field || c.field || c.accessor) ===
                  targetField
              );
              const targetMeta =
                targetCol?.userProvidedColDef || targetCol?.colDef || targetCol;

              const isTargetSelect =
                targetMeta?.cellRenderer === "DisplaySelectCell";

              if (isTargetSelect && targetField !== currentFieldName) {
                const optionsKey =
                  typeof targetMeta._optionsKey === "function"
                    ? targetMeta._optionsKey({ data, node, api }).join("-")
                    : targetField;

                const optionsList =
                  selectedOptionsRef.current[targetField] ||
                  OPTIONS_CACHE[optionsKey] ||
                  [];
                const matchingOption = optionsList.find((o: any) => {
                  const optCode = String(o.CD || o.value || "").trim();
                  const updateCode = String(updateConfig.value || "").trim();
                  return updateCode !== "" && optCode === updateCode;
                });

                if (node.data) {
                  node.data[`${targetField}_OPT`] = matchingOption || null;

                  if (matchingOption) {
                    node.setDataValue(targetField, updateConfig.value);
                  }
                }

                setTimeout(() => {
                  handleFieldLogic(targetMeta, updateConfig.value, "trigger");
                }, 50);
              }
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

  const handleKeyDownAction = (
    e: React.KeyboardEvent,
    meta: any,
    fieldName: string
  ) => {
    if (typeof meta.onKeyDown === "function") {
      meta.onKeyDown({
        e,
        api,
        node,
        data,
        fieldName,
        authState,
      });
    }
  };

  const formatAmountDisplayValue = (
    rawValue: any,
    decimalScaleValue: number
  ) => {
    const fixedZero = `0.${"0".repeat(decimalScaleValue)}`;
    if (rawValue === null || rawValue === undefined || rawValue === "") {
      return fixedZero;
    }

    const stringValue = String(rawValue).trim();
    if (stringValue === "" || stringValue === "-" || stringValue === ".") {
      return fixedZero;
    }

    const numeric = parseFloat(stringValue.replace(/,/g, ""));
    if (!Number.isFinite(numeric)) {
      return fixedZero;
    }

    return numeric.toFixed(decimalScaleValue);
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
    const isNumberFormat =
      meta.displayComponentType === "numberFormat" ||
      meta.cellRenderer === "numberFormat";
    const isHidden =
      meta.displayComponentType === "hidden" || meta.cellRenderer === "hidden";
    if (isHidden) {
      return null;
    }
    const isAmount =
      meta.displayComponentType === "DisplayCurrencyCell" ||
      meta.cellRenderer === "DisplayCurrencyCell" ||
      meta.componentType === "amountField";
    const isCheckbox =
      meta.isCheckbox === true ||
      meta.isCheckBox === true ||
      meta.componentType === "checkbox" ||
      meta.displayComponentType === "DisplayCheckboxCell" ||
      meta.cellRenderer === "DisplayCheckboxCell";

    const rawCheckboxValue = data?.[fieldName];
    const checkboxChecked = /^(Y|true|1)$/i.test(
      String(rawCheckboxValue ?? "").trim()
    );

    const amountFormatProps = meta.FormatProps || meta.cellEditorParams || {};
    const maxLength = meta.maxLength ?? amountFormatProps.maxLength ?? 17;
    const allowNegative = amountFormatProps.allowNegative ?? false;
    const allowLeadingZeros = amountFormatProps.allowLeadingZeros ?? true;
    const decimalScale = amountFormatProps.decimalScale ?? 2;
    const isCurrencySymbol = amountFormatProps.isCurrencySymbol ?? true;
    const currencyRefColumn = amountFormatProps.currencyRefColumn;
    const currencySymbol = isCurrencySymbol
      ? getCurrencySymbol(
          currencyRefColumn
            ? node?.data?.[currencyRefColumn]
            : dynamicAmountSymbol
        )
      : null;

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
            {/* Agar meta.showTime true hai toh DateTimePicker dikhao, warna DatePicker */}
            {meta.showTime ? (
              <DateTimePicker
                format={meta?.format ?? "HH:mm:ss"}
                disabled={isReadOnly}
                // Value parsing logic
                value={
                  data?.[fieldName]
                    ? dayjs(data[fieldName]).isValid()
                      ? dayjs(data[fieldName])
                      : dayjs(data[fieldName], "HH:mm:ss")
                    : null
                }
                onChange={(v) => {
                  if (!v?.isValid()) return;
                  // Format based on your DB requirement (e.g., 29/APR/2026 13:00:57)
                  const formatted = v.format("HH:mm:ss").toUpperCase();
                  node.setDataValue(fieldName, formatted);
                  handleFieldLogic(meta, formatted, "onChange");
                }}
                slots={{ textField: StyledTextField as any }}
                slotProps={{
                  textField: {
                    variant: "outlined",
                    size: "small",
                    inputRef: (el: any) => (inputRefs.current[fieldName] = el),
                    fullWidth: true,
                    error: !!errorMsg,
                    sx: inputSx,
                    onFocus: () => setFocusedField(fieldName),
                    onBlur: () => {
                      setFocusedField(null);
                      handleFieldLogic(meta, data?.[fieldName], "onBlur");
                    },
                  } as any,
                }}
              />
            ) : (
              <DatePicker
                format="DD/MM/YYYY"
                disabled={isReadOnly}
                value={
                  data?.[fieldName]
                    ? dayjs(data[fieldName]).isValid()
                      ? dayjs(data[fieldName])
                      : dayjs(data[fieldName], "DD/MMM/YYYY")
                    : null
                }
                onChange={(v) => {
                  if (!v?.isValid()) return;
                  const formatted = v.format("DD/MMM/YYYY").toUpperCase();
                  node.setDataValue(fieldName, formatted);
                  handleFieldLogic(meta, formatted, "onChange");
                }}
                slots={{ textField: StyledTextField as any }}
                slotProps={{
                  textField: {
                    variant: "outlined",
                    size: "small",
                    fullWidth: true,
                    sx: inputSx,
                    error: !!errorMsg,
                    inputRef: (el: any) => (inputRefs.current[fieldName] = el),
                    onFocus: () => setFocusedField(fieldName),
                    onBlur: () => {
                      setFocusedField(null);
                      handleFieldLogic(meta, data?.[fieldName], "onBlur");
                    },
                  } as any,
                }}
              />
            )}
          </LocalizationProvider>
        ) : isAmount ? (
          <StyledTextField
            inputRef={(el: HTMLInputElement | null) =>
              (inputRefs.current[fieldName] = el)
            }
            variant="outlined"
            disabled={isReadOnly}
            value={formatAmountDisplayValue(data?.[fieldName], decimalScale)}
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
              if (val.length > maxLength) return;
              if (!allowNegative && val.startsWith("-")) return;
              if (!allowLeadingZeros && /^0\d/.test(val)) return;
              if (!/^[-]?\d*\.?\d*$/.test(val)) return;

              node.setDataValue(fieldName, val);
              handleFieldLogic(meta, val, "onChange");
            }}
            onFocus={() => setFocusedField(fieldName)}
            onBlur={(e) => {
              setFocusedField(null);

              let value = e.target.value;
              if (value === "" || value === "-" || value === ".") {
                value = formatAmountDisplayValue(null, decimalScale);
              } else {
                const num = parseFloat(value);
                if (!isNaN(num)) {
                  const formattedValue = num.toFixed(decimalScale);
                  node.setDataValue(fieldName, formattedValue);
                  value = formattedValue;
                } else {
                  value = formatAmountDisplayValue(null, decimalScale);
                }
              }
              handleFieldLogic(meta, value, "onBlur");
            }}
            onDoubleClick={() => handleDoubleClickAction(meta)}
            onKeyDown={(e) => handleKeyDownAction(e, meta, fieldName)}
            sx={inputSx}
            error={!!errorMsg}
            haserror={errorMsg ? "true" : "false"}
            InputProps={{
              inputComponent: NumberFormatCustom as any,
              inputProps: {
                FormatProps: {
                  allowNegative,
                  allowLeadingZeros,
                  decimalScale,
                  fixedDecimalScale: true,
                  autoComplete: "off",
                  maxAmount: amountFormatProps.maxAmount,
                  isAllowed: ({ floatValue, value }: any) =>
                    value === "" ||
                    (!/^00/.test(value) &&
                      floatValue <=
                        (typeof amountFormatProps.maxAmount !== "undefined"
                          ? amountFormatProps.maxAmount
                          : Infinity)),
                },
                inputRef: (input: HTMLInputElement | null) =>
                  (inputRefs.current[fieldName] = input),
              },
              startAdornment: isCurrencySymbol ? (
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
                  {currencySymbol || (
                    <CurrencyRupeeIcon
                      sx={{ fontSize: "1.2rem", color: "text.secondary" }}
                    />
                  )}
                </InputAdornment>
              ) : null,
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
        ) : isCheckbox ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent:
                meta.alignment === "right" ? "flex-end" : "flex-start",
              minHeight: "42px",
            }}
          >
            <Checkbox
              checked={checkboxChecked}
              disabled={isReadOnly}
              sx={{
                color: isReadOnly ? "#bdbdbd" : undefined,
                "&.Mui-checked": {
                  color: isReadOnly ? "#bdbdbd" : "#1976d2",
                },
              }}
              onChange={(e) => {
                const checked = e.target.checked;

                node.setDataValue(fieldName, checked ? "Y" : "N");
                handleFieldLogic(meta, checked ? "Y" : "N", "onChange");
              }}
              inputRef={(el: HTMLInputElement | null) =>
                (inputRefs.current[fieldName] = el)
              }
              onDoubleClick={() => handleDoubleClickAction(meta)}
            />
          </Box>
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
              if (e.key === "Tab") {
                handleFieldLogic(meta, data?.[fieldName], "onBlur");
              }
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
              // 2. Meta Config dynamic logic
              handleKeyDownAction(e, meta, fieldName);
            }}
            onDoubleClick={() => handleDoubleClickAction(meta)}
            onFocus={() => setFocusedField(fieldName)}
            onBlur={() => {
              setFocusedField(null);
              handleAutocompleteBlur(meta, fieldName);
            }}
            onClose={(_, reason) => {
              if (reason === "blur" || reason === "escape") {
                setFocusedField(null);
                handleAutocompleteBlur(meta, fieldName);
              }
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
        ) : isNumberFormat ? (
          <StyledTextField
            fullWidth={meta.fullWidth}
            inputRef={(el) => (inputRefs.current[fieldName] = el)}
            variant="outlined"
            disabled={isReadOnly}
            value={data?.[fieldName] ?? ""}
            onChange={(e) => {
              // Sync with AG-Grid and trigger validation/logic
              node.setDataValue(fieldName, e.target.value);
              handleFieldLogic(meta, e.target.value, "onChange");
            }}
            onFocus={() => setFocusedField(fieldName)}
            onBlur={(e) => {
              setFocusedField(null);
              handleFieldLogic(meta, e.target.value, "onBlur");
            }}
            onKeyDown={(e) => handleKeyDownAction(e, meta, fieldName)}
            error={!!errorMsg}
            haserror={errorMsg ? "true" : "false"}
            sx={inputSx}
            InputProps={{
              inputComponent: NumberFormatCustom as any,
              inputProps: {
                FormatProps: {
                  ...meta.FormatProps, // Metadata se allowNegative, decimalScale, isAllowed yahan pass honge
                  autoComplete: "off",
                },
                inputRef: (input: any) =>
                  (inputRefs.current[fieldName] = input),
              },
            }}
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
            onKeyDown={(e) => handleKeyDownAction(e, meta, fieldName)}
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
