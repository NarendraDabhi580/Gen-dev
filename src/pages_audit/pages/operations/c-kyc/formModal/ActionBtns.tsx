import React, { useState } from "react";
import { Box, CircularProgress, Menu, MenuItem } from "@mui/material";
import { GradientButton } from "@acuteinfo/common-base"; // Adjust import path as needed
import { useTranslation } from "react-i18next";
import MenuIcon from "@mui/icons-material/Menu";

interface ActionButtonsProps {
  formModalMode: string;
  isModal: boolean;
  state: any;
  openActionDialog: (flag: string) => void;
  handleUpdateButtonClick: (
    event: React.MouseEvent<HTMLButtonElement>,
    btnFlag: string
  ) => void;
  onEdit: () => void;
  onCancelForm: () => void;
  validateCustIdMutation: any;
  locationState: any;
  setOpenDialog: any;
  dialogRegistry: any;
  saveFlag?: any;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  formModalMode,
  isModal,
  state,
  openActionDialog,
  handleUpdateButtonClick,
  onEdit,
  onCancelForm,
  validateCustIdMutation,
  locationState,
  setOpenDialog,
  dialogRegistry,
  saveFlag,
}) => {
  const { t } = useTranslation();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const isViewMode = formModalMode === "view";
  const isEditMode = formModalMode === "edit";
  const isFromConfirmation = state?.fromctx === "confirmation-entry";
  const allowEdit = locationState?.[0]?.data?.ALLOW_EDIT === "Y";
  const isLoading = validateCustIdMutation?.isLoading;
  const isDraftMode =
    saveFlag?.SAVE_FLAG === "D" && saveFlag?.CONFIRMED !== "R";

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const ExtraOptionsMenu = ({ anchorEl, onClose, state }) => {
    const open = Boolean(anchorEl);

    const handleLinkClick = (dialogKey: string) => {
      setOpenDialog(dialogKey);
      onClose();
    };

    return (
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={onClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "center" }}
        slotProps={{
          paper: {
            sx: { width: 200, mt: "5px" },
          },
        }}
      >
        {Object.entries(dialogRegistry).map(([key, { label }]: any) => {
          if (key === "tds-exemption" && !state?.customerIDctx) return;
          return (
            <MenuItem key={key} onClick={() => handleLinkClick(key)}>
              {label}
            </MenuItem>
          );
        })}
      </Menu>
    );
  };

  const renderConfirmationButtons = () => (
    <>
      <GradientButton onClick={() => openActionDialog("Y")} color="primary">
        {t("Confirm")}
      </GradientButton>

      <GradientButton onClick={() => openActionDialog("M")} color="primary">
        {t("RaiseQuery")}
      </GradientButton>

      <GradientButton
        onClick={() => openActionDialog("R")}
        color="primary"
        shortcut="alt"
        eventKey="r"
      >
        {t("Reject")}
      </GradientButton>
    </>
  );

  const renderEditButtons = () => (
    <>
      {state?.customerIDctx && (
        <GradientButton
          onClick={handleMenuClick}
          color="primary"
          style={{ minWidth: "fit-content" }}
          disabled={state?.isButtonDisable}
        >
          <MenuIcon />
        </GradientButton>
      )}

      <GradientButton
        onClick={(event) => handleUpdateButtonClick(event, "NEXT")}
        color="primary"
        disabled={state?.isButtonDisable}
        style={{ minWidth: "fit-content" }}
        shortcut="alt"
        eventKey="u"
      >
        {t("Update")}
      </GradientButton>
    </>
  );

  const renderViewButtons = () => (
    <>
      <GradientButton
        onClick={handleMenuClick}
        color="primary"
        style={{ minWidth: "fit-content" }}
        disabled={state?.isButtonDisable}
      >
        <MenuIcon />
      </GradientButton>

      {allowEdit && (
        <GradientButton
          onClick={onEdit}
          disabled={isLoading || state?.isButtonDisable}
          endIcon={isLoading ? <CircularProgress size={20} /> : null}
          color="primary"
          style={{ minWidth: "fit-content" }}
          shortcut="alt"
          eventKey="m"
        >
          {t("Edit")}
        </GradientButton>
      )}
    </>
  );

  const renderDraftViewButtons = () => (
    <>
      {state?.customerIDctx && (
        <GradientButton
          onClick={handleMenuClick}
          color="primary"
          style={{ minWidth: "fit-content" }}
          disabled={state?.isButtonDisable}
        >
          <MenuIcon />
        </GradientButton>
      )}

      <GradientButton
        onClick={() => openActionDialog("R")}
        color="primary"
        style={{ minWidth: "fit-content" }}
        disabled={state?.isButtonDisable}
        shortcut="alt"
        eventKey="r"
      >
        {t("Reject")}
      </GradientButton>

      {allowEdit && (
        <GradientButton
          onClick={onEdit}
          disabled={isLoading || state?.isButtonDisable}
          endIcon={isLoading ? <CircularProgress size={20} /> : null}
          color="primary"
          style={{ minWidth: "fit-content" }}
          shortcut="alt"
          eventKey="m"
        >
          {t("Edit")}
        </GradientButton>
      )}
    </>
  );

  const renderEditOnlyButton = () =>
    allowEdit && (
      <GradientButton
        onClick={onEdit}
        disabled={isLoading || state?.isButtonDisable}
        endIcon={isLoading ? <CircularProgress size={20} /> : null}
        color="primary"
        style={{ minWidth: "fit-content" }}
        shortcut="alt"
        eventKey="m"
      >
        {t("Edit")}
      </GradientButton>
    );

  return (
    <Box
      sx={{
        ml: "auto",
        display: "flex",
        marginRight: "18px",
        paddingBottom: "0px",
      }}
    >
      {!isModal ? (
        <>
          {isViewMode && isFromConfirmation && renderConfirmationButtons()}
          {isEditMode && state?.fromctx !== "new-draft" && renderEditButtons()}
          {isViewMode &&
            !isFromConfirmation &&
            isDraftMode &&
            renderDraftViewButtons()}
          {isViewMode &&
            !isFromConfirmation &&
            !isDraftMode &&
            renderViewButtons()}
          {!isViewMode && !isEditMode && renderEditOnlyButton()}
        </>
      ) : (
        <GradientButton
          onClick={handleMenuClick}
          color="primary"
          style={{ minWidth: "fit-content" }}
          disabled={state?.isButtonDisable}
        >
          <MenuIcon />
        </GradientButton>
      )}

      <GradientButton
        onClick={onCancelForm}
        color="primary"
        style={{ minWidth: "fit-content" }}
        shortcut="alt"
        eventKey="c"
      >
        {t("Close")}
      </GradientButton>
      <ExtraOptionsMenu
        anchorEl={anchorEl}
        onClose={handleMenuClose}
        state={state}
      />
    </Box>
  );
};

export default React.memo(ActionButtons);
