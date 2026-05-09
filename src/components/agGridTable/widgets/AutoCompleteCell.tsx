import React, {
  useState,
  useEffect,
  useImperativeHandle,
  forwardRef,
  useRef,
} from "react";
import {
  Autocomplete,
  TextField,
  Tooltip,
  FormHelperText,
  IconButton,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import { FixedSizeList, ListChildComponentProps } from "react-window";
import { UseQueryResult } from "react-query";
import { isArray, isEmpty } from "lodash";
import { t } from "i18next";
import { applyCrossAccessorUpdates, trimString } from "../utils/helper";
import { useCellOptionsFetcher } from "../useCellOptionsFetcher";
import { usePropertiesConfigContext } from "@acuteinfo/common-base";

// Virtualized ListboxComponent for Autocomplete
const LISTBOX_PADDING = 2; // px
function renderRow(props: ListChildComponentProps) {
  const { data, index, style } = props;
  return React.cloneElement(data[index], {
    style: {
      ...style,
      top: (style.top as number) + LISTBOX_PADDING,
    },
  });
}

const ListboxComponent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLElement>
>(function ListboxComponent(props, ref) {
  const { children, ...other } = props;
  const itemData = React.Children.toArray(children);
  const itemCount = itemData.length;
  const itemSize = 30;
  const height = Math.min(8, itemCount) * itemSize + 2 * LISTBOX_PADDING;

  return (
    <div ref={ref} {...other}>
      <FixedSizeList
        height={height}
        width="100%"
        itemSize={itemSize}
        itemCount={itemCount}
        itemData={itemData}
        overscanCount={5}
      >
        {renderRow}
      </FixedSizeList>
    </div>
  );
});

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

const AutoCompleteCellEditor = forwardRef((props: any, ref) => {
  const {
    value,
    colDef: {
      cellEditorParams,
      field,
      name,
      isOption = false,
      headerName,
      validationRun = "onBlur",
      defaultValueKey,
      _optionsKey,
      placeholder = "",
      enableVirtualization = false,
    },
    node,
    onValueChange,
    api,
    context,
  } = props;

  const {
    postValidationSetCrossAccessorValues = () => {},
    removeClearOptionIcon = false,
    fetchOnInputChange = false,
    debounceMs = 500,
  } = cellEditorParams || {};

  const selectRef = useRef<HTMLInputElement | null>(null);
  const listboxRef = useRef<HTMLDivElement | null>(null);
  const autocompleteRef = useRef<any>(null);
  const indexRef = useRef<number>(-1);
  const initialValueRef = useRef(value);
  const [open, setOpen] = useState(false);

  const [inputValue, setInputValue] = useState("");
  const [debouncedInput, setDebouncedInput] = useState(value);

  // 🔥 Debounce input
  useEffect(() => {
    if (!fetchOnInputChange) return;
    const timer = setTimeout(() => {
      setDebouncedInput(inputValue);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [inputValue, fetchOnInputChange, debounceMs]);

  /**
   * 
   * keepPreviousData: true
   * When this is enabled: 
      - React Query keeps old data
      - isLoading will NOT become true again
      - Instead isFetching becomes true
   */
  const {
    data: optionsData = [],
    isLoading,
    isFetching,
    isError,
    refetch,
    error,
    isSuccess,
  } = useCellOptionsFetcher({
    _optionsKey,
    optionsFn: cellEditorParams?.options,
    field,
    params: props,
    inputValue: fetchOnInputChange ? debouncedInput || props?.value : undefined,
    fetchOnInputChange,
  }) as UseQueryResult<OptionType[], ApiError>;

  const [options, setOptions] = useState<OptionType[]>([]);

  useEffect(() => {
    // Only update options if optionsData is actually different
    if (optionsData.length !== options.length) {
      context.updateState(field, optionsData);

      setOptions(optionsData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [optionsData]);

  const getInitialValue = () => {
    if (!value || (typeof value === "object" && isEmpty(value))) {
      if (defaultValueKey && options.length && options[0]?.[defaultValueKey]) {
        return (
          options.find((opt) => opt.value === opt[defaultValueKey]) || null
        );
      }
      return null;
    }

    const matchedOption = optionsData.find(
      (opt) => opt.value === value?.value || opt.value === value
    );

    // ✅ Return matched option if found, else return static fallback
    if (matchedOption) {
      return matchedOption;
    } else if (value && value !== "undefined" && isSuccess) {
      return {
        label: value?.label || value,
        value: value?.value || value,
      };
    } else {
      return null;
    }
  };

  const [selectedValue, setSelectedValue] = useState<any>(getInitialValue());

  useEffect(() => {
    // Only reset selectedValue if it's not in the new options
    const initial = getInitialValue();
    if (
      !selectedValue ||
      !options.some((opt) => opt.value === selectedValue?.value)
    ) {
      setSelectedValue(initial);
    }
  }, [options]);

  const handleChange = (event: any, newValue: any, reason: any) => {
    if (newValue && reason !== "clear") {
      setSelectedValue(newValue);

      // ✅ Show selected label in input
      setInputValue(newValue.label);

      // Optional: stop search
      if (fetchOnInputChange) {
        setDebouncedInput("");
      }

      const newData = {
        ...node.data,
        [field]: newValue?.value,
        [name]: newValue?.label,
        ...(isOption && { [`${field}_OPT`]: newValue }),
      };
      node.setData(newData);
      onValueChange(newValue?.value);

      if (validationRun === "onChange" || validationRun === "all") {
        handleLoaderState(event, newValue);
      }
    } else {
      indexRef.current = -1;
      setSelectedValue(null);
      setInputValue("");
      node.setData({ ...node.data, [field]: "", [name]: "" });
      onValueChange("");
    }
  };

  useImperativeHandle(ref, () => ({
    getValue: () => (selectedValue ? selectedValue.value : null),
  }));

  const handleLoaderState = async (event, value) => {
    event?.preventDefault?.();
    // Set flags/loader: validation starts
    const body = postValidationSetCrossAccessorValues
      ?.toString()
      ?.match(/{([\s\S]*)}/)?.[1]
      ?.trim();

    node.setData({
      ...node.data,
      validated: true,
    });
    if (
      typeof postValidationSetCrossAccessorValues === "function" &&
      !(body === "")
    ) {
      //* Set loader true
      const existingLoaders = node.data.loader || [];
      const existingErrors = node?.data?.errors || [];

      const updatedLoader = [
        ...existingLoaders.filter((err) => err.field !== field),
      ];

      node.setData({
        ...node.data,
        loader: [...updatedLoader, { field, loader: true }],
      });

      const finalValue = value || options[indexRef.current] || selectedValue;

      try {
        if (
          finalValue?.value !== initialValueRef.current ||
          fetchOnInputChange
        ) {
          const result = await postValidationSetCrossAccessorValues(
            finalValue,
            node,
            api,
            field,
            onValueChange,
            context,
            props.initialValue
          );
          if (result) {
            applyCrossAccessorUpdates(result, node, api, field);
          } else {
            node.setData({
              ...node.data,
              validated: false,
            });
          }
        } else if (
          isEmpty(finalValue?.value) &&
          isEmpty(value) &&
          isEmpty(initialValueRef?.current)
        ) {
          node.setData({
            ...node.data,
            validated: false,
            isError: false,
          });
        }
      } catch (err: any) {
        const updatedErrors = [
          ...existingErrors?.filter?.((err) => err?.field !== field),
          { field, message: err?.error_msg, touched: true },
        ];

        node.setData({
          ...node.data,
          errors: updatedErrors,
        });
      } finally {
        node.setData({
          ...node.data,
          loader: [...updatedLoader, { field, loader: false }],
        });
        initialValueRef.current = finalValue?.value;
      }
    }
  };

  const handleBlur = async (e) => {
    setOpen(false);
    if (!e.relatedTarget) {
      indexRef.current = -1;
      // Mouse click — focus moved to another element
      // return;
    }

    // Exit early if no validation function
    if (typeof postValidationSetCrossAccessorValues !== "function") return;

    // Only act if a selection via keyboard or programmatic highlight exists
    const selectedOption =
      indexRef.current !== -1 ? options[indexRef.current] : null;

    if (
      defaultValueKey &&
      (!value || (typeof value === "object" && isEmpty(value)))
    ) {
      await handleChange(e, selectedValue, "");
    }

    if (selectedOption && selectedOption.value !== selectedValue?.value) {
      await handleChange(e, selectedOption, "");
    }

    // Post-validation should only run once
    if (validationRun === "onBlur" || validationRun === "all") {
      await handleLoaderState(e, selectedOption || selectedValue);
    }
  };

  const hasClearedRef = useRef(false);

  const handleFocus = async () => {
    if (selectRef.current) {
      setTimeout(() => {
        selectRef.current?.select?.();
      }, 100);
    }

    if (cellEditorParams?.refetchOnFocus) {
      refetch();
    }

    // ✅ Only clear once — prevents remount loop
    if (isEmpty(value) && !hasClearedRef.current) {
      hasClearedRef.current = true;
      const newData = { ...node.data, [field]: undefined };
      node.setData(newData);
      onValueChange(undefined);
      setSelectedValue(undefined);
    }
  };

  useEffect(() => {
    if (selectRef.current) {
      selectRef.current.focus();
      // Select all text immediately after focus
      setTimeout(() => {
        selectRef.current?.select?.();
      }, 100);
    }
  }, []);

  useEffect(() => {
    if (selectedValue && inputValue !== selectedValue.value) {
      if (fetchOnInputChange) setInputValue(selectedValue.value);
      else setInputValue(selectedValue.label);
    }
  }, [selectedValue]);

  // Filter and sort options: prioritize options starting with input value
  const filterOptions = (optionsList: OptionType[], state: any) => {
    const { inputValue: input } = state;

    if (!input) {
      return optionsList;
    }

    const inputLower = input.toLowerCase();

    // Separate options into two groups
    const startsWith: OptionType[] = [];
    const contains: OptionType[] = [];

    optionsList.forEach((option) => {
      const labelLower = option.label.toLowerCase();
      if (labelLower.startsWith(inputLower)) {
        startsWith.push(option);
      } else if (labelLower.includes(inputLower)) {
        contains.push(option);
      }
    });

    // Return sorted list: startsWith first, then contains
    return [...startsWith, ...contains];
  };

  // ✅ Helper to get the react-window scroll container
  const getScrollContainer = (): HTMLElement | null => {
    const listboxEl = document.getElementById("item-cell-editor-listbox");
    return (listboxEl?.firstElementChild as HTMLElement) ?? null;
  };

  const { refetchOptionsWhenOnline } = usePropertiesConfigContext();

  useEffect(() => {
    const handleOnline = () => {
      if (isError && refetchOptionsWhenOnline) refetch();
    };

    window.addEventListener("online", handleOnline);

    return () => window.removeEventListener("online", handleOnline);
  }, [isError, refetchOptionsWhenOnline]);

  if (node?.rowPinned) return null;

  const fieldError = node.data?.errors?.find((item) => item.field === field);

  const inputMatchesSelected =
    !inputValue ||
    options.some((opt) =>
      opt.label.toLowerCase().includes(inputValue.toLowerCase())
    );

  return (
    <>
      <Autocomplete
        ListboxComponent={
          enableVirtualization
            ? (ListboxComponent as React.ComponentType<
                React.HTMLAttributes<HTMLElement>
              >)
            : undefined
        }
        ref={autocompleteRef}
        id="item-cell-editor"
        value={selectedValue}
        inputValue={inputValue}
        onInputChange={(event, newInputValue, reason) => {
          if (!fetchOnInputChange) {
            setInputValue(newInputValue);
            return;
          }

          // 🔥 ONLY when user types
          if (reason === "input") {
            setInputValue(newInputValue);
            const opt = options.find((opt) => opt.value === newInputValue);
            if (!opt && newInputValue) {
              const newData = {
                ...node.data,
                [field]: "",
                [name]: newInputValue,
                ...(isOption && {
                  [`${field}_OPT`]: { label: newInputValue, value: "" },
                }),
              };
              node.setData(newData);
              onValueChange("undefined");
            }
          }
        }}
        disableClearable={removeClearOptionIcon}
        onChange={handleChange}
        filterOptions={filterOptions}
        options={options}
        loading={isLoading}
        getOptionLabel={(option) => option.label}
        isOptionEqualToValue={(option, value) => option.value === value?.value}
        open={open}
        componentsProps={{
          paper: {
            ref: listboxRef,
          },
        }}
        onOpen={() => {
          setOpen(true);
        }}
        onClose={() => setOpen(false)}
        onHighlightChange={(e: any, option: any) => {
          // ✅ Ignore mouse movement — only track keyboard highlight
          if (e?.type === "mousemove") {
            indexRef.current = -1;
            return;
          }

          const nextIndex = options.indexOf(option);
          indexRef.current = nextIndex;

          // ✅ Normal (non-wrap) scroll tracking
          if (nextIndex >= 0) {
            const scrollEl = getScrollContainer();
            if (scrollEl) {
              const itemSize = 30;
              const itemTop = nextIndex * itemSize;
              const itemBottom = itemTop + itemSize;
              const viewTop = scrollEl.scrollTop;
              const viewBottom = viewTop + scrollEl.clientHeight;

              if (itemTop < viewTop) {
                scrollEl.scrollTop = itemTop;
              } else if (itemBottom > viewBottom) {
                scrollEl.scrollTop = itemBottom - scrollEl.clientHeight;
              }
            }
          }
        }}
        autoHighlight={inputMatchesSelected}
        fullWidth
        sx={{
          padding: "0px",
          "& .MuiAutocomplete-popupIndicator, & .MuiAutocomplete-clearIndicator":
            { padding: "1px" },
          "& .MuiAutocomplete-popupIndicator svg, & .MuiAutocomplete-clearIndicator":
            { fontSize: "16px", width: "16px", height: "16px" },
        }}
        renderOption={(props, option) => {
          const isSelected = selectedValue?.value === option.value;
          return (
            <li {...props} title={option.label}>
              <span
                style={{
                  display: "inline-block",
                  maxWidth: "100%",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  fontWeight: isSelected ? "bold" : "normal",
                }}
              >
                {option.label}
              </span>
            </li>
          );
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            variant="outlined"
            inputRef={selectRef}
            onFocus={handleFocus}
            onClick={handleFocus}
            onBlur={handleBlur}
            placeholder={
              placeholder ? placeholder : `Select ${trimString(headerName)}`
            }
            InputProps={{
              ...params.InputProps,
              endAdornment: (
                <>
                  {isError ? (
                    <IconButton
                      onClick={() => refetch()}
                      size="small"
                      sx={{ left: "10px" }}
                      title={t("refetch") ?? ""}
                    >
                      <RefreshIcon fontSize="small" color="error" />
                    </IconButton>
                  ) : null}
                  {params.InputProps.endAdornment}
                </>
              ),
            }}
            inputProps={{
              ...params.inputProps,
              title: selectedValue?.label || "",
              style: {
                paddingRight: "40px",
                whiteSpace: "nowrap",
                overflow: "hidden !important",
                textOverflow: "ellipsis",
              },
            }}
          />
        )}
        loadingText="Searching..."
        noOptionsText={
          fetchOnInputChange && inputValue?.length < 3
            ? "Type at least 3 characters"
            : isFetching || isLoading
            ? "Searching..."
            : "No results found"
        }
      />

      {isError && error?.error_msg ? (
        <Tooltip title={error?.error_msg} arrow>
          <FormHelperText
            style={{
              marginTop: "0px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
            error={true}
          >
            {error?.error_msg}
          </FormHelperText>
        </Tooltip>
      ) : isArray(node.data?.errors) && fieldError && fieldError?.touched ? (
        <Tooltip title={t(fieldError.message)} arrow>
          <FormHelperText
            style={{
              marginTop: "0px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
            error={true}
          >
            {t(fieldError.message)}
          </FormHelperText>
        </Tooltip>
      ) : null}
    </>
  );
});

export default AutoCompleteCellEditor;
