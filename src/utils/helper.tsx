import { utilFunction } from "@acuteinfo/common-base";
import { lessThanDate } from "components/agGridTable/utils/helper";
import { isValid, parse } from "date-fns";
import { t } from "i18next";

/**
 * Array of common date formats to try when parsing dates
 */
const SUPPORTED_DATE_FORMATS = [
  "dd/MM/yyyy",
  "MM/dd/yyyy",
  "yyyy-MM-dd",
  "dd-MM-yyyy",
  "yyyy/MM/dd",
  "ddMMyyyy",
  "MMddyyyy",
  "yyyyMMdd",
  "dd.MM.yyyy",
  "dd-MM-yy",
  "MM/dd/yy",
  "yyyy-MM-dd'T'HH:mm:ss",
  "dd/MMM/yyyy",
  "yyyy-MM-dd HH:mm:ss.S",
  "yyyy-MM-dd HH:mm:ss.SS",
  "yyyy-MM-dd HH:mm:ss.SSS",
];

/**
 * Attempts to parse a date string using multiple common formats
 * @param dateString - The date string to parse
 * @param formats - Optional array of formats to try. Uses SUPPORTED_DATE_FORMATS if not provided
 * @returns Parsed Date object if successful, null if all formats fail
 */
const parseAnyDate = (
  dateString: string,
  formats: string[] = SUPPORTED_DATE_FORMATS
): Date | null => {
  if (!dateString || typeof dateString !== "string") {
    return null;
  }

  for (const format of formats) {
    try {
      const parsedDate = parse(dateString.trim(), format, new Date());
      if (isValid(parsedDate)) {
        return parsedDate;
      }
    } catch (error) {
      // Continue to next format
      continue;
    }
  }

  return null;
};

/**
 * Validates if a string is a valid date in any supported format
 * @param dateString - The date string to validate
 * @returns True if valid date, false otherwise
 */
const isValidDateString = (dateString: string): boolean => {
  const parsedDate = parseAnyDate(dateString);
  return parsedDate !== null && isValid(parsedDate);
};

/**
 * Safely parses a date string with fallback support
 * @param dateString - The date string to parse
 * @param fallbackFormat - Optional format to try if other formats fail
 * @returns Parsed Date object or null
 */
const safeParseDateString = (
  dateString: string,
  fallbackFormat?: string
): Date | null => {
  if (!dateString) return null;

  const formats = fallbackFormat
    ? [fallbackFormat, ...SUPPORTED_DATE_FORMATS]
    : SUPPORTED_DATE_FORMATS;

  return parseAnyDate(dateString, formats);
};

const validateChequeDate = (params) => {
  const { colDef, value } = params;
  const allField = params.context?.gridContext?.dateData?.[0] || {};

  const currentDate = safeParseDateString(params.value);
  const rangeDate = new Date(allField?.RANGE_FROM_DT);
  const transDate = new Date(allField?.TRAN_DATE);

  if (Boolean(params?.value) && !currentDate) {
    return "Mustbeavaliddate";
  }
  if (lessThanDate(value, params.context?.gridContext?.authState?.minDate)) {
    return "Date is out of period. Check Global level Parameter 11.";
  }
  if (!isValid(rangeDate) || !isValid(transDate)) {
    return "";
  }
  if (currentDate && (currentDate < rangeDate || currentDate > transDate)) {
    return (
      t("DateShouldBetween") +
      " " +
      rangeDate.toLocaleDateString("en-IN") +
      " " +
      t("To") +
      " " +
      transDate.toLocaleDateString("en-IN")
    );
  }
};
const checkDateGlobalPara = ({ node, api, value, colDef, context }) => {
  const allField =
    context?.gridContext?.dateData?.[0] || context?.gridContext || {};
  //TODO: pending to set validation

  if (lessThanDate(value, allField?.authState?.minDate, { ignoreTime: true })) {
    node.setData({
      ...node.data,
      [colDef.field]: "",
    });

    return "Date is out of period. Check Global level Parameter 11.";
  }
};

const allowNumberLength = ({ floatValue }, numberLen = 999) => {
  if (floatValue === undefined) return true;
  return floatValue <= numberLen;
};

const commonDateValidator = (
  { value, node, api, colDef, context },
  requireMessage = ""
) => {
  const errorMessage = checkDateGlobalPara({
    node,
    api,
    value,
    colDef,
    context,
  });

  const error =
    !value && requireMessage
      ? requireMessage
      : value && !utilFunction.isValidDate(utilFunction.getParsedDate(value))
      ? "Mustbeavaliddate"
      : errorMessage
      ? errorMessage
      : undefined;
  return error;
};

function base64ToBlob(base64, mimeType) {
  const byteChars = atob(base64);
  const byteNumbers = new Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: mimeType });
}

function buildFileUploadFormData({ base64Object, customRequestFields = {} }) {
  if (!base64Object?.length) {
    throw new Error("base64Object is empty or invalid");
  }

  const rawData = base64Object[0];
  const fileBlob = base64ToBlob(rawData.blob, rawData.mimeType);
  const formData = new FormData();

  // Default request payload
  const requestPayload = {
    ACCT_CD: "XX",
    ACCT_TYPE: "XX",
    SCROLL_NO: "",
    CHEQUE_NO: "",
    REMARKS: "XX",
    FILE_FORMAT: rawData?.fileExt?.toUpperCase(),
    FILE_NAME: rawData?.name,
    ...customRequestFields,
  };

  formData.append("request", JSON.stringify(requestPayload));
  formData.append("file", fileBlob);
  return formData;
}

/**
 * Attaches a custom tooltip to an element by its ID
 * @param elementId - The ID of the element to attach the tooltip to
 * @param tooltipText - The text to display in the tooltip
 * @returns Cleanup function to remove the tooltip and event listeners, or null if no tooltip text provided
 */
const attachCustomTooltip = (
  elementId: string,
  tooltipText: string
): (() => void) => {
  // Early return if no tooltip text provided
  if (!tooltipText) {
    return () => {}; // Return empty cleanup function
  }

  let cleanupFn: (() => void) | null = null;
  let rafId: number | null = null;

  const waitForElement = () => {
    const el = document.getElementById(elementId) as HTMLElement;

    if (!el) {
      rafId = requestAnimationFrame(waitForElement);
      return;
    }

    // Element found - setup tooltip
    el.style.pointerEvents = "auto";

    const tooltip = document.createElement("div");
    Object.assign(tooltip.style, {
      position: "fixed",
      padding: "6px 10px",
      background: "#333",
      color: "#fff",
      borderRadius: "4px",
      boxShadow: "0 2px 8px rgba(0,0,0,.2)",
      fontSize: "12px",
      whiteSpace: "nowrap",
      pointerEvents: "none",
      zIndex: "9999",
      opacity: "0",
      transform: "translateY(-2px)",
      transition: "opacity 80ms ease, transform 80ms ease",
    });
    tooltip.textContent = tooltipText;
    document.body.appendChild(tooltip);

    const showTooltip = (x: number, y: number) => {
      tooltip.style.left = `${x}px`;
      tooltip.style.top = `${y - 12}px`;
      tooltip.style.opacity = "1";
      tooltip.style.transform = "translateY(-6px)";
    };

    const hideTooltip = () => {
      tooltip.style.opacity = "0";
      tooltip.style.transform = "translateY(-2px)";
    };

    const onMouseEnter = (e: MouseEvent) =>
      showTooltip(e.clientX + 8, e.clientY - 8);
    const onMouseMove = (e: MouseEvent) =>
      showTooltip(e.clientX + 8, e.clientY - 8);
    const onMouseLeave = () => hideTooltip();

    el.addEventListener("mouseenter", onMouseEnter);
    el.addEventListener("mousemove", onMouseMove);
    el.addEventListener("mouseleave", onMouseLeave);

    cleanupFn = () => {
      el.removeEventListener("mouseenter", onMouseEnter);
      el.removeEventListener("mousemove", onMouseMove);
      el.removeEventListener("mouseleave", onMouseLeave);
      tooltip.remove();
    };
  };

  waitForElement();

  // Return cleanup function
  return () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    cleanupFn?.();
  };
};

export {
  validateChequeDate,
  checkDateGlobalPara,
  allowNumberLength,
  commonDateValidator,
  base64ToBlob,
  buildFileUploadFormData,
  attachCustomTooltip,
  parseAnyDate,
  isValidDateString,
  safeParseDateString,
  SUPPORTED_DATE_FORMATS,
};
