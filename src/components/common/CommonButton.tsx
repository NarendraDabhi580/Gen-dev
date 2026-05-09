import React from "react";
import { GradientButton } from "@acuteinfo/common-base";
import { CircularProgress } from "@mui/material";
import { useTranslation } from "react-i18next";

interface FormActionButtonsProps {
  formMode: string;
  handleOnSave: (event: React.MouseEvent<HTMLButtonElement>) => void;
  handleOnEdit: () => void;
  handleOnClose: () => void;
  handleOnCancel: () => void;
  disable?: boolean;
  isSubmitting?: boolean;
  endIcon?: boolean;
}

const FormActionButtons: React.FC<FormActionButtonsProps> = ({
  formMode,
  handleOnSave,
  handleOnEdit,
  handleOnClose,
  handleOnCancel,
  disable = false,
  isSubmitting = false,
  endIcon = false,
}) => {
  const { t } = useTranslation();

  return (
    <>
      {/* Save */}
      {(formMode === "edit" || formMode === "new" || formMode === "add") && (
        <GradientButton
          onClick={handleOnSave}
          disabled={disable}
          endIcon={
            endIcon && isSubmitting ? <CircularProgress size={20} /> : null
          }
          color="primary"
          shortcut="alt"
          eventKey="s"
        >
          {t("Save")}
        </GradientButton>
      )}

      {/* Edit */}
      {formMode === "view" && (
        <GradientButton
          onClick={handleOnEdit}
          color="primary"
          shortcut="alt"
          eventKey="m"
        >
          {t("Edit")}
        </GradientButton>
      )}

      {/* Close */}
      {(formMode === "view" || formMode === "new" || formMode === "add") && (
        <GradientButton
          onClick={handleOnClose}
          color="primary"
          shortcut="alt"
          eventKey="c"
        >
          {t("Close")}
        </GradientButton>
      )}

      {/* Cancel */}
      {formMode === "edit" && (
        <GradientButton
          onClick={handleOnCancel}
          color="primary"
          shortcut="alt"
          eventKey="c"
        >
          {t("Cancel")}
        </GradientButton>
      )}
    </>
  );
};

export { FormActionButtons };
