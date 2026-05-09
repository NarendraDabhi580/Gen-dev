import { usePopupContext } from "@acuteinfo/common-base";
import { useRef, useEffect, useState } from "react";

// Custom hook to manage focus functionality
const useFocus = () => {
  const focusRef = useRef<any>(null);
  const [shouldFocus, setShouldFocus] = useState<boolean>(false);

  useEffect(() => {
    if (shouldFocus && focusRef.current) {
      focusRef.current.focus();
      setShouldFocus(false);
    }
  }, [shouldFocus]);

  const setFocus = () => {
    setShouldFocus(true);
  };

  return { focusRef, setFocus };
};

// Custom hook to manage showing message box functionality
const useMessageBox = () => {
  const { MessageBox, CloseMessageBox } = usePopupContext();

  const showMessageBox = async (obj) => {
    if (
      obj?.O_STATUS === "999" ||
      obj?.O_STATUS === "99" ||
      obj?.O_STATUS === "9"
    ) {
      const buttonName = await MessageBox({
        // Extract messageTitle logic to a variable
        messageTitle: (() => {
          if (obj?.O_MSG_TITLE?.trim().length) return obj?.O_MSG_TITLE;
          if (obj?.O_STATUS === "9") return "Alert";
          if (obj?.O_STATUS === "99") return "Confirmation";
          return "ValidationFailed";
        })(),
        message: obj?.O_MESSAGE ?? "",
        buttonNames: obj?.O_STATUS === "99" ? ["Yes", "No"] : ["Ok"],
        loadingBtnName: ["Yes"],
        // Extract icon logic to a variable
        icon: (() => {
          if (obj?.O_STATUS === "999") return "ERROR";
          if (obj?.O_STATUS === "99") return "CONFIRM";
          if (obj?.O_STATUS === "9") return "WARNING";
          return "INFO";
        })(),
      });

      if (obj?.O_STATUS === "99" && buttonName === "No") {
        return false;
      }
      return true;
    }
    if (obj?.O_STATUS === "0") {
      CloseMessageBox();
      return true;
    }
    // Default: continue processing for unrecognized/empty status
    return true;
  };
  return { showMessageBox };
};

// Main hook combining both focus and message box functionalities
export const useCommonFunctions = () => {
  const { focusRef, setFocus } = useFocus();
  const { showMessageBox } = useMessageBox();

  // Return all the necessary functions from the hook
  return { showMessageBox, focusRef, setFocus };
};
