import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export const useMenuShortcuts = (allMenuChildren, isMessageBoxOpen) => {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      // CTRL + KEY shortcuts

      if (isMessageBoxOpen) return;
      if (e.ctrlKey && e.key && e.key !== "Control") {
        const finalKey = "Ctrl+" + e.key?.toUpperCase();
        const isShortcutKeyExist: any = allMenuChildren.find(
          (child) => child?.short_cut_key === finalKey
        );

        if (isShortcutKeyExist?.short_cut_key && isShortcutKeyExist?.href) {
          e.preventDefault();
          navigate(`/EnfinityCore/${isShortcutKeyExist?.href}`);
        }
      }

      // Single key shortcut
      else if (e.key && e.key !== "Control") {
        const isShortcutKeyExist: any = allMenuChildren.find(
          (child) => child?.short_cut_key === e.key
        );

        if (isShortcutKeyExist?.short_cut_key && isShortcutKeyExist?.href) {
          e.preventDefault();
          navigate(`/EnfinityCore/${isShortcutKeyExist?.href}`);
        }
      }

      // Block F5
      if (e.key === "F5") {
        e.preventDefault();
      }
    };

    globalThis.addEventListener("keydown", handleKeyDown);

    return () => {
      globalThis.removeEventListener("keydown", handleKeyDown);
    };
  }, [navigate, allMenuChildren, isMessageBoxOpen]);
};
