import React, {
  useEffect,
  useState,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import {
  TextField,
  InputAdornment,
  FormHelperText,
  Tooltip,
} from "@mui/material";
import { NumericFormat } from "react-number-format";
import { isArray, isEmpty } from "lodash";
import { t } from "i18next";
import {
  getCurrencySymbol,
  usePropertiesConfigContext,
} from "@acuteinfo/common-base";
import { applyCrossAccessorUpdates } from "../utils/helper";

const CustomCurrencyEditor = forwardRef((props: any, ref) => {
  const {
    value = 0,
    colDef: {
      cellEditorParams: {
        postValidationSetCrossAccessorValues,
        maxLength,
        isCurrencySymbol = true,
        isAllowed,
        decimalScale = 2,
        isSuffix,
        currencyRefColumn = "",
      },
      field,
    },
    node,
    api,
    onValueChange,
    context,
    initialValue,
  } = props;

  const [selectedValue, setSelectedValue] = useState(value);
  const { dynamicAmountSymbol } = usePropertiesConfigContext();
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (inputRef.current) {
      setTimeout(() => {
        inputRef.current?.select();
      }, 0);
    }
  }, []);
  //* Expose `getValue` to AG Grid
  useImperativeHandle(ref, () => ({
    getValue: () => selectedValue,
    setValue: (newValue: string) => {
      setSelectedValue(newValue);
    },
  }));

  const handleChange = (val) => {
    // only trigger when value is different
    if (Number(val.floatValue) !== Number(selectedValue)) {
      setSelectedValue(val.floatValue);

      const newData = {
        ...node.data,
        [field]: val?.floatValue || "",
      };
      node.setData(newData);
      onValueChange(val.floatValue || "");
    }
  };

  const handleBlur = async (event: React.FocusEvent<HTMLInputElement>) => {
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
        if (selectedValue !== initialValue) {
          const result = await postValidationSetCrossAccessorValues(
            selectedValue,
            node,
            api,
            field,
            onValueChange,
            context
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
          isEmpty(initialValue) &&
          isEmpty(value) &&
          isEmpty(selectedValue)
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
        node.setData({
          ...node.data,
          loader: [...updatedLoader, { field, loader: false }],
        });
      }
      if (typeof context.updatePinnedBottomRow === "function") {
        setTimeout(() => {
          context.updatePinnedBottomRow();
        }, 300);
      }
    } else {
      node.setData({
        ...node.data,
        validated: false,
      });
    }
  };

  if (node?.rowPinned) {
    return null;
  }

  const fieldError = node.data?.errors?.find((item) => item.field === field);

  return (
    <>
      <NumericFormat
        value={selectedValue}
        thousandSeparator={true}
        decimalScale={decimalScale}
        fixedDecimalScale
        allowNegative={false}
        customInput={TextField}
        variant="outlined"
        fullWidth
        size="small"
        inputRef={inputRef}
        onFocus={() => {
          if (inputRef.current) inputRef.current.select();
        }}
        onValueChange={handleChange}
        onBlur={handleBlur}
        suffix={isSuffix ? "%" : ""}
        sx={{
          "& input": {
            textAlign: "right",
            border: "none",
            padding: "4px 4px",
          },
          "& fieldset": { border: "none" },
        }}
        InputProps={{
          style: {
            textAlign: "right",
            paddingLeft: isCurrencySymbol ? "0px" : "4px",
          },
          startAdornment: isCurrencySymbol ? (
            <InputAdornment position="start">
              {node?.data?.[currencyRefColumn]
                ? getCurrencySymbol(node?.data?.[currencyRefColumn])
                : getCurrencySymbol(dynamicAmountSymbol)}
            </InputAdornment>
          ) : null,
        }}
        valueIsNumericString={false}
        isAllowed={isAllowed}
      />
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
});

export default CustomCurrencyEditor;
