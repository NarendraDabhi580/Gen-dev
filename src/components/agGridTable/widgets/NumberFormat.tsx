import React, {
  useEffect,
  useState,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import { FormHelperText, TextField, Tooltip } from "@mui/material";
import { isArray, isEmpty } from "lodash";
import { t } from "i18next";
import { applyCrossAccessorUpdates } from "../utils/helper";

const NumberFormat = forwardRef((props: any, ref) => {
  const {
    value = "",
    colDef: {
      cellEditorParams: {
        postValidationSetCrossAccessorValues = () => {},
        uppercase = false,
        defaultValue = "",
        isNumber = false, // New prop to allow number or text
        inputProps = {},
        allowNegative = true,
        allowLeadingZeros = true,
        isAllowed = () => true,
        allowAlphaNumeric = false,
        allowDecimal = true,
        preventSpecialChars = "",
        enablePrevRowSuggestion = false,
        disallowSpace = false,
      } = {},
      field,
      alignment = "left",
    },
    node,
    api,
    onValueChange,
    context,
    initialValue = "",
  } = props;

  const [inputValue, setInputValue] = useState(value);
  const [forceValidate, setForceValidate] = useState(false); // New flag
  const inputRef = useRef<HTMLInputElement | null>(null);

  //* Expose `getValue` to AG Grid
  useImperativeHandle(ref, () => ({
    getValue: () => inputValue,
    setValue: (newValue: string) => {
      setInputValue(newValue);
      setForceValidate(true);
    },
  }));

  const prevValueRef = useRef<string>("");
  useEffect(() => {
    if (inputRef.current) {
      setTimeout(() => {
        inputRef.current?.select();
      }, 0);
    }
    const rowIndex = node?.rowIndex;
    if (rowIndex > 0) {
      const prevNode = api.getDisplayedRowAtIndex(rowIndex - 1);
      prevValueRef.current = prevNode?.data?.[field] ?? "";
    }
  }, []);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    let newValue = event.target.value;

    if (isNumber) {
      // Allow only numbers, optional dot, dash, and space
      newValue = newValue.replace(/[^0-9.\- ]/g, "");

      // 🔹 UNIVERSAL SPACE CONTROL
      if (disallowSpace) {
        newValue = newValue.replace(/\s+/g, "");
      }
      // Prevent decimals if not allowed
      if (!allowDecimal) {
        newValue = newValue.replace(/\./g, "");
      } else {
        // Prevent multiple dots if decimals are allowed
        if ((newValue.match(/\./g) || []).length > 1) {
          return;
        }
      }

      // Prevent negative sign if not allowed
      if (!allowNegative && newValue.startsWith("-")) {
        return;
      } else {
        // If negatives are allowed, ensure "-" only at start
        newValue = newValue.replace(/(?!^)-/g, "");
      }

      // Remove leading zeros if not allowed
      if (!allowLeadingZeros) {
        newValue = newValue.replace(/^0+/, "");
      }
    } else if (allowAlphaNumeric) {
      newValue = newValue;
    } else {
      // Allow only letters
      newValue = newValue.replace(/[^a-zA-Z ]/g, "");
    }

    // Convert to uppercase if required
    if (uppercase) {
      newValue = newValue.toUpperCase();
    }

    // Check custom isAllowed condition
    if (isAllowed && !isAllowed({ value: newValue })) {
      return;
    }

    if (
      newValue &&
      preventSpecialChars &&
      // Case 1: when it's a string
      ((typeof preventSpecialChars === "string" &&
        preventSpecialChars
          .split("")
          .some((char) => newValue.includes(char))) ||
        // Case 2: when it's a function
        (typeof preventSpecialChars === "function" &&
          preventSpecialChars()
            .split("")
            .some((char) => newValue.includes(char))))
    ) {
      return;
    }
    // 🔹 AUTOSUGGESTION LOGIC
    const prev = prevValueRef.current;
    const inputType = (event.nativeEvent as any)?.inputType;

    // If the user pressed Backspace/Delete (deleting content), don't re-apply autosuggest
    const isDeletion =
      typeof inputType === "string" && inputType?.startsWith("delete");

    if (
      enablePrevRowSuggestion &&
      !isDeletion &&
      newValue &&
      prev &&
      prev?.toUpperCase().startsWith(newValue?.toUpperCase()) &&
      newValue !== prev
    ) {
      const suggested = prev;
      setInputValue(suggested);

      // Select suggested part
      setTimeout(() => {
        const el = inputRef.current;
        if (el) {
          el.setSelectionRange(newValue.length, suggested.length);
        }
      }, 0);
      const newData = {
        ...node.data,
        [field]: suggested,
      };
      node.setData(newData);
      onValueChange?.(suggested);
    } else {
      setInputValue(newValue);
      const newData = {
        ...node.data,
        [field]: newValue,
      };
      node.setData(newData);
      onValueChange?.(newValue);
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
        if (inputValue !== initialValue || forceValidate) {
          const result = await postValidationSetCrossAccessorValues(
            inputValue,
            node,
            api,
            field,
            onValueChange,
            context,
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
          isEmpty(initialValue) &&
          isEmpty(value) &&
          isEmpty(inputValue)
        ) {
          node.setData({
            ...node.data,
            validated: false,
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
      }
    } else {
      node.setData({
        ...node.data,
        validated: false,
      });
    }
  };

  const fieldError = node.data?.errors?.find((item) => item.field === field);
  return (
    <>
      <TextField
        defaultValue={defaultValue}
        variant="outlined"
        fullWidth
        size="small"
        value={inputValue}
        inputRef={inputRef}
        onFocus={() => {
          inputRef.current?.select();
          // node.setDataValue("disableChequeDate", undefined);
        }}
        InputProps={{
          ...inputProps,
        }}
        sx={{
          "& input": {
            textAlign: alignment,
            border: "none",
            padding: "4px 4px",
          },
          "& fieldset": { border: "none" },
        }}
        onChange={handleChange}
        onBlur={handleBlur}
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

export default NumberFormat;
