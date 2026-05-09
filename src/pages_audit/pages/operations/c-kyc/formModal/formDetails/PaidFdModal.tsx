import React from "react";
import { Dialog } from "@mui/material";
import { Alert, GridWrapper } from "@acuteinfo/common-base";
import { useTranslation } from "react-i18next";
import { DupPanDetailGridMetaData } from "./dupPanDetailsGridMetadata";

interface PaidFdModalProps {
  panDupDtlOpen: boolean;
  setPanDupDtlOpen: any;
  panDupDtl: any;
}

const PaidFdModal: React.FC<PaidFdModalProps> = ({
  panDupDtlOpen,
  setPanDupDtlOpen,
  panDupDtl,
}) => {
  const { t } = useTranslation();
  return (
    <Dialog
      open={panDupDtlOpen}
      maxWidth="md"
      PaperProps={{
        style: {
          maxWidth: "100%",
          overflow: "auto",
        },
      }}
      onKeyUp={(event) => {
        if (event.key === "Escape") {
          setPanDupDtlOpen(false);
        }
      }}
    >
      {panDupDtl?.error && (
        <Alert
          severity="error"
          errorMsg={panDupDtl?.error?.error_msg || t("Somethingwenttowrong")}
          errorDetail={panDupDtl?.error?.error_detail || ""}
          color="error"
        />
      )}
      <GridWrapper
        key={"PaidFD"}
        finalMetaData={DupPanDetailGridMetaData}
        data={panDupDtl?.data ?? []}
        setData={() => null}
        actions={[
          {
            actionName: "close",
            actionLabel: "Close",
            multiple: undefined,
            rowDoubleClick: false,
            alwaysAvailable: true,
            shortcut: "alt",
            eventKey: "x",
          },
        ]}
        setAction={(data) => {
          if (data?.name === "close") {
            setPanDupDtlOpen(false);
          }
        }}
        loading={panDupDtl?.isLoading || panDupDtl?.isFetching}
      />
    </Dialog>
  );
};

export default PaidFdModal;
