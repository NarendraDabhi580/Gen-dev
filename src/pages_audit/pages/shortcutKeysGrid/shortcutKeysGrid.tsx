import { useCallback } from "react";
import { useQuery } from "react-query";
import { useTranslation } from "react-i18next";
import { Dialog } from "@mui/material";
import { Alert, GridWrapper, ActionTypes } from "@acuteinfo/common-base";
import { ShortcutKeysGridMetadata } from "./shortcutKeysGridMetadata";
import { GeneralAPI } from "registry/fns/functions";

// List of actions to be displayed as buttons in the header
const actions: ActionTypes[] = [
  {
    actionName: "close",
    actionLabel: "Close",
    multiple: undefined,
    alwaysAvailable: true,
  },
];

export const ShortcutKeysGrid = ({ handleDialogClose }) => {
  const { t } = useTranslation();

  // Function to handle actions when a button is clicked
  const setCurrentAction = useCallback((data) => {
    if (data?.name === "close") {
      handleDialogClose();
    }
  }, []);

  // API call to fetch INT Paid Detail data
  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(["getPMISCData_HELP_KEY"], () => GeneralAPI.getPMISCData("HELP_KEY"));

  return (
    <Dialog
      open={true}
      fullWidth
      PaperProps={{
        style: {
          width: "100%",
          padding: "8px",
        },
      }}
      maxWidth="xl"
      onKeyUp={(event) => {
        if (event.key === "Escape") {
          handleDialogClose();
        }
      }}
    >
      {isError && (
        <Alert
          severity="error"
          errorMsg={error?.error_msg ?? t("Somethingwenttowrong")}
          errorDetail={error?.error_detail}
          color="error"
        />
      )}
      <GridWrapper
        key={"ShortcutKeysGrid"}
        finalMetaData={ShortcutKeysGridMetadata}
        data={data ?? []}
        setData={() => null}
        actions={actions}
        loading={isLoading || isFetching}
        setAction={setCurrentAction}
        refetchData={() => refetch()}
      />
    </Dialog>
  );
};
