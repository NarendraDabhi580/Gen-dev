import { utilFunction } from "@acuteinfo/common-base";
import { format, isValid as isValidDateFn } from "date-fns";

export const formatSafeDate = (val: any) => {
  const dateObj = utilFunction.isValidDate(val) ? new Date(val) : null;

  return dateObj && isValidDateFn(dateObj)
    ? format(dateObj, "dd-MMM-yyyy")
    : format(new Date(), "dd-MMM-yyyy");
};

export const safeSessionSet = (key: string, value: string) => {
  try {
    sessionStorage.setItem(key, value);
  } catch (error) {
    console.error("SessionStorage set failed:", error);
  }
};

export const safeSessionRemove = (key: string) => {
  try {
    sessionStorage.removeItem(key);
  } catch (error) {
    console.error("SessionStorage remove failed:", error);
  }
};

export const safeJSONParse = (value: string) => {
  try {
    return JSON.parse(value);
  } catch (error) {
    console.error("JSON parse failed:", error);
    return null;
  }
};
