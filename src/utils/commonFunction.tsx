import { useEffect, useRef, useState } from "react";
import { Paper, PaperProps } from "@mui/material";
import Draggable from "react-draggable";
import { getMutationError } from "components/utilFunction/function";
import { Alert } from "@acuteinfo/common-base";

const HEADER_CLASSES = [
  ".form__header",
  ".static__grid__header",
  ".server__grid__header",
  ".static__report__header",
  ".server__report__header",
  ".layout__report__header",
  ".app__bar__header",
];

interface PaperFormComponentProps extends PaperProps {
  top?: number;
}

export const PaperFormComponent = ({
  top = 0,
  ...props
}: PaperFormComponentProps) => {
  const paperRef = useRef<HTMLDivElement>(null);
  const [handleClass, setHandleClass] = useState(".form__header");
  const [bounds, setBounds] = useState({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  });

  useEffect(() => {
    let raf: number;
    let timeout: number;
    let retryCount = 0;
    const maxRetries = 20; // = 2 seconds max (2 * 100ms)

    const updateBounds = () => {
      if (paperRef.current) {
        const rect = paperRef.current.getBoundingClientRect();
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;

        setBounds({
          top: -rect.top + top,
          bottom: windowHeight / 2,
          left: -(windowWidth / 2),
          right: windowWidth / 2,
        });
      }
    };

    const findHeader = () => {
      if (!paperRef.current) return;
      const header = paperRef.current.querySelector(HEADER_CLASSES.join(","));
      if (header) {
        const match = Array.from(header.classList).find((c) =>
          c.includes("__header")
        );
        if (match) {
          setHandleClass("." + match);
          return; // stop retrying once found
        }
      }

      // Retry until header found or max retries reached
      if (retryCount < maxRetries) {
        retryCount++;
        timeout = window.setTimeout(findHeader, 100);
      } else {
        console.warn("PaperFormComponent: header not found after retries.");
      }
    };

    raf = requestAnimationFrame(() => {
      timeout = window.setTimeout(() => {
        findHeader();
        updateBounds();
      }, 200);
    });

    window.addEventListener("resize", updateBounds);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timeout);
      window.removeEventListener("resize", updateBounds);
    };
  }, [top]);

  return (
    <Draggable
      handle={handleClass}
      cancel={
        '[class*="MuiDialogContent-root"], input, textarea, select, button'
      }
      bounds={bounds}
      onStart={(e) => e.stopPropagation()}
    >
      <Paper
        {...props}
        ref={paperRef}
        sx={{
          cursor: "default",
          ...(handleClass && {
            [`& ${handleClass}`]: { cursor: "move" },
          }),
        }}
      />
    </Draggable>
  );
};

const CommonMutationError = ({ errors }: { errors: any[] }) => {
  const activeError = getMutationError(...errors);

  if (!activeError) return null;

  return (
    <Alert
      severity={activeError?.severity ?? "error"}
      errorMsg={activeError?.error_msg ?? "Something went wrong.."}
      errorDetail={activeError?.error_detail ?? ""}
      color="error"
    />
  );
};

export default CommonMutationError;

//*  replaces UNIQUE_ID in _OLDROWVALUE with ENC_UNIQUE_ID from the same object used in Account master and CKYC modules */
export function replaceOldRowUniqueId(obj, encValue = "ENC_UNIQUE_ID") {
  if (!obj || typeof obj !== "object") return obj;

  for (const key in obj) {
    const value = obj[key];

    // Check if current object is _OLDROWVALUE
    if (key === "_OLDROWVALUE" && typeof value === "object") {
      // Replace only inside this object
      for (const innerKey in value) {
        if (innerKey === "UNIQUE_ID") {
          value[innerKey] = obj["ENC_UNIQUE_ID"];
        }
      }
    }

    // Recurse deeper
    if (value && typeof value === "object") {
      replaceOldRowUniqueId(value, encValue);
    }
  }

  return obj;
}

export const floatedValue = (keys, data) => {
  for (const key of keys) {
    const raw = data[key];
    // Check if the value is a number-like string
    const num = parseFloat(raw);
    if (!isNaN(num)) {
      data[key] = String(num);
    }
    // If NaN, skip without changing the original value
  }
  return data;
};
