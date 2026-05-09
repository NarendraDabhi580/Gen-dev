import React, {
  useEffect,
  useState,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { format, isValid, parse, addDays } from "date-fns";
import { isArray } from "lodash";
import { FormHelperText, Tooltip } from "@mui/material";
import { t } from "i18next";
import {
  applyCrossAccessorUpdates,
  isNullOrEmpty,
  parseDate,
} from "../utils/helper";
import { usePropertiesConfigContext } from "@acuteinfo/common-base";

const CustomDatePickerEditor = React.memo(
  forwardRef((props: any, ref) => {
    const {
      value,
      colDef: { field, cellEditorParams },
      node,
      api,
      onValueChange,
      context,
    } = props;

    const {
      postValidationSetCrossAccessorValues,
      selectTodayDate = false,
      minDate,
    } = cellEditorParams || {};
    const { commonDateFormat = "dd/MM/yyyy" } = usePropertiesConfigContext();

    const parsedMinDate = minDate
      ? parse(minDate, "dd/MMM/yyyy", new Date())
      : undefined;

    const getInitialDate = () => {
      const parsedDate = parseDate(value);
      return isValid(parsedDate) ? parsedDate : null;
    };

    const [selectedDate, setSelectedDate] = useState<Date | null>(
      getInitialDate
    );
    const [open, setOpen] = useState(false);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const initialValueRef = useRef(
      props?.initialValue ?? (typeof value === "string" ? value : "")
    );

    useImperativeHandle(ref, () => ({
      getValue: () => {
        return selectedDate ? format(selectedDate, commonDateFormat) : "";
      },
      isPopup: () => true,
      setValue: (newValue: string) => {
        const parsedDate = parseDate(newValue);
        setSelectedDate(isValid(parsedDate) ? parsedDate : null);
      },
    }));

    useEffect(() => {
      if (inputRef.current) {
        setTimeout(() => {
          inputRef.current?.focus();
        }, 0);
      }
    }, []);

    useEffect(() => {
      if (!value && selectTodayDate) {
        const today = new Date();
        setSelectedDate(today);
        const formattedDate = format(today, commonDateFormat);
        const newData = {
          ...node.data,
          [field]: formattedDate,
        };
        node.setData(newData);
        onValueChange?.(formattedDate);
      }
    }, [value]);

    const handleChange = (newDate: Date | null) => {
      if (newDate && isValid(newDate)) {
        setSelectedDate(newDate);
        const formattedDate = format(newDate, commonDateFormat);
        const newData = {
          ...node.data,
          [field]: formattedDate,
        };
        node.setData(newData);
        onValueChange?.(formattedDate);
      } else {
        const newData = {
          ...node.data,
          [field]: "",
        };
        node.setData(newData);
        onValueChange?.("");
      }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();

        let dateToUpdate = selectedDate;

        // If no date is selected, set today's date only (without increment/decrement)
        if (!dateToUpdate) {
          dateToUpdate = new Date();
        } else {
          // If date is already selected, increment or decrement
          if (event.key === "ArrowUp") {
            dateToUpdate = addDays(dateToUpdate, 1);
          } else if (event.key === "ArrowDown") {
            dateToUpdate = addDays(dateToUpdate, -1);
          }
        }

        setSelectedDate(dateToUpdate);
        const formattedDate = format(dateToUpdate, commonDateFormat);
        setTimeout(() => {
          const newData = {
            ...node.data,
            [field]: formattedDate,
          };
          node.setData(newData);
          onValueChange?.(formattedDate);
        }, 100);
      }
    };

    const handleBlurDate = async (
      event: React.FocusEvent<HTMLInputElement>
    ) => {
      event.preventDefault();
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
        !open &&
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
        try {
          const date = selectedDate
            ? format(selectedDate as Date, commonDateFormat)
            : "";
          const initialValue = initialValueRef.current;

          if (date !== initialValue) {
            const result = await postValidationSetCrossAccessorValues(
              selectedDate,
              node,
              api,
              field,
              onValueChange,
              context,
              event.target.value,
              initialValue
            );

            if (result) {
              applyCrossAccessorUpdates(result, node, api, field);
            } else {
              node.setData({
                ...node.data,
                validated: false,
                isError: false,
              });
            }
          } else if (
            isNullOrEmpty(initialValue) &&
            isNullOrEmpty(value) &&
            isNullOrEmpty(date)
          ) {
            node.setData({
              ...node.data,
              validated: false,
            });
          }
        } catch (error: any) {
          const updatedErrors = [
            ...existingErrors?.filter?.((err) => err?.field !== field),
            { field, message: error?.error_msg, touched: true },
          ];

          node.setData({
            ...node.data,
            errors: updatedErrors,
          });
        } finally {
          //* Set loader false
          node.setData({
            ...node.data,
            loader: [...updatedLoader, { field, loader: false }],
          });
        }
      }
    };

    if (node?.rowPinned) {
      return null;
    }
    const fieldError = node.data?.errors?.find((item) => item.field === field);

    return (
      <>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <DatePicker
            minDate={parsedMinDate}
            // ref={inputRef}
            format="dd/MM/yyyy"
            value={selectedDate}
            onChange={handleChange}
            open={open}
            onOpen={() => setOpen(true)}
            onClose={() => setOpen(false)}
            slotProps={{
              textField: {
                inputRef: inputRef,
                onBlur: handleBlurDate,
                onKeyDown: handleKeyDown,
                variant: "outlined",
                fullWidth: true,
                size: "small",
              },
              openPickerButton: {
                onMouseDown: (e: React.MouseEvent) => {
                  e.preventDefault();
                  e.stopPropagation();
                },
                onClick: (e: React.MouseEvent) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setOpen(true);
                },
              },
              popper: {
                onMouseDown: (e: React.MouseEvent) => {
                  e.stopPropagation();
                },
              },
            }}
            sx={{
              "& .MuiInputBase-root ": {
                paddingRight: "7px",
              },
              "& input": {
                border: "none",
                padding: "4px 4px 4px 2px",
                textAlign: "center",
                fontSize: "0.875rem",
              },
              "& fieldset": { border: "none" },
              "& .MuiInputAdornment-root": {
                marginLeft: "0px",
              },
              "& .MuiSvgIcon-root": {
                fontSize: "20px",
              },
              "& .MuiButtonBase-root": {
                padding: "0px",
              },
            }}
          />
        </LocalizationProvider>
        {isArray(node.data?.errors) && fieldError && fieldError?.touched ? (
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
  })
);
export default CustomDatePickerEditor;
