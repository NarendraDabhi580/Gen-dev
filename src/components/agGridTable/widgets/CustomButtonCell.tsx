import React, {
  forwardRef,
  useImperativeHandle,
  useRef,
  useEffect,
} from "react";
import { Button } from "@mui/material";
import { t } from "i18next";

const CustomButtonCellEditor = forwardRef((props: any, ref) => {
  const { value, node, colDef = {} } = props;
  const { cellRendererParams = {}, shouldExclude } = colDef;

  const {
    disabled = false,
    handleButtonClick = () => {},
    buttonName = "Remove",
  } = cellRendererParams;

  const buttonRef = useRef<HTMLButtonElement | null>(null);

  useImperativeHandle(ref, () => ({
    getValue: () => value,
  }));

  const handleClick = async () => {
    await handleButtonClick(props);
  };

  const isDisabled =
    typeof disabled === "function" ? disabled(props) : disabled;

  const isButtonVisible =
    typeof shouldExclude === "function" ? shouldExclude(props) : false;

  const displayButtonLabel =
    typeof buttonName === "function" ? buttonName(props) : t(buttonName);

  // ✅ Hook ALWAYS runs (no conditional)
  useEffect(() => {
    const onFocusChange = () => {
      const focusedCell = props.api.getFocusedCell();

      const isFocused =
        focusedCell &&
        focusedCell.rowIndex === props.node.rowIndex &&
        focusedCell.column.getColId() === props.column.getColId();

      if (isFocused && buttonRef.current) {
        buttonRef.current.focus();
      }
    };

    props.api.addEventListener("cellFocused", onFocusChange);

    return () => {
      props.api.removeEventListener("cellFocused", onFocusChange);
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation(); // 🚫 stop default button click
      return;
    }

    if (e.key === " ") {
      e.preventDefault();
      handleClick();
    }
  };

  // ✅ Now safe to return conditionally AFTER hooks
  if (node?.rowPinned) return null;
  if (isButtonVisible) return null;

  return (
    <Button
      ref={buttonRef}
      fullWidth
      variant="contained"
      color="secondary"
      style={{
        height: "23px",
        backgroundColor: isDisabled
          ? "var(--theme-color7) !important"
          : "var(--theme-color1) !important",
      }}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={isDisabled}
    >
      {displayButtonLabel}
    </Button>
  );
});

export default CustomButtonCellEditor;
