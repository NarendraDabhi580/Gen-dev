import React, { useMemo } from "react";
import { Dialog } from "@mui/material";
import { LoaderPaperComponent } from "@acuteinfo/common-base";
import PhotoSignWithHistory from "components/common/custom/photoSignWithHistory/photoSignWithHistory";
import SearchAcctGridMain from "components/common/custom/searchAccountMaster";
import DailyTransTabs from "pages_audit/pages/operations/DailyTransaction/TRNHeaderTabs";
import JointDetails from "pages_audit/pages/operations/DailyTransaction/TRNHeaderTabs/JointDetails";
import AcctMSTProvider from "pages_audit/pages/operations/acct-mst/AcctMSTContext";
import AcctModal from "pages_audit/pages/operations/acct-mst/AcctModal";
import AccountHeaderWithClose from "./AccountHeaderWithClose";
import SearchCustomerGridMain from "pages_audit/pages/operations/acct-mst/searchCustomerData";

interface DialogsContainerProps {
  dialogsState: any;
  handleDialogClose: () => void;
  acctData?: any;
  getTabDetails?: any;
  getAccountDetails?: any;
  headingWithButton?: React.ReactNode;
}

const DialogsShortcutAccField: React.FC<DialogsContainerProps> = ({
  dialogsState,
  handleDialogClose,
  acctData,
  getTabDetails,
  getAccountDetails,
}) => {
  const headingWithButton = useMemo(
    () => (
      <AccountHeaderWithClose
        onClose={handleDialogClose}
        label="Account Details"
      />
    ),
    [handleDialogClose]
  );

  return (
    <>
      {/* Account Master Dialog */}
      {dialogsState?.isAcctMstOpen && (
        <Dialog
          open={dialogsState?.isAcctMstOpen}
          PaperProps={{
            style: {
              width: "100%",
            },
          }}
          maxWidth="xl"
          onKeyUp={(event) => {
            if (event.key === "Escape") {
              handleDialogClose();
            }
          }}
        >
          <AcctMSTProvider>
            <AcctModal
              onClose={handleDialogClose}
              asDialog={false}
              rowData={dialogsState?.acctData}
              formmodeState="view"
              fromState="pending-entry"
            />
          </AcctMSTProvider>
        </Dialog>
      )}

      {/* Photo Sign Dialog */}
      {dialogsState?.isPhotoSignOpen && (
        <PhotoSignWithHistory
          data={acctData}
          onClose={handleDialogClose}
          screenRef={acctData?.SCREEN_REF}
        />
      )}

      {/* Account Details Dialog */}
      {dialogsState?.isAcctDtlOpen && (
        <Dialog
          className="AcctTab"
          open={dialogsState?.isAcctDtlOpen}
          PaperProps={{
            style: {
              width: "100%",
            },
          }}
          maxWidth="xl"
          onKeyUp={(event) => {
            if (event.key === "Escape") {
              handleDialogClose();
              localStorage.removeItem("commonClass");
            }
          }}
        >
          <div id="draggable-dialog-title" style={{ cursor: "move" }}>
            {getTabDetails?.isLoading || getAccountDetails?.isLoading ? (
              <LoaderPaperComponent />
            ) : (
              <DailyTransTabs
                //@ts-ignore
                heading={headingWithButton}
                tabsData={getTabDetails?.data}
                cardsData={getAccountDetails?.data}
                reqData={acctData}
                hideCust360Btn={false}
                occupiedHeight={{ min: "327px", max: "327px" }}
                screenFlag="ACCTINQ"
              />
            )}
          </div>
        </Dialog>
      )}

      {/* Search Account Dialog */}
      {dialogsState?.isSearchAcctOpen && (
        <SearchAcctGridMain
          open={dialogsState?.isSearchAcctOpen}
          close={handleDialogClose}
          reqPara={acctData}
        />
      )}

      {/* Search Customer Dialog */}
      {dialogsState?.isCustomerDtlOpen && (
        <SearchCustomerGridMain
          open={dialogsState?.isCustomerDtlOpen}
          close={handleDialogClose}
        />
      )}

      {/* Joint Details Dialog */}
      {dialogsState?.isJointDtlOpen && (
        <Dialog
          open={dialogsState?.isJointDtlOpen}
          PaperProps={{
            style: {
              width: "100%",
            },
          }}
          maxWidth="xl"
          onKeyUp={(event) => {
            if (event.key === "Escape") {
              handleDialogClose();
            }
          }}
        >
          <div id="draggable-dialog-title" style={{ cursor: "move" }}></div>
          <JointDetails
            hideHeader={false}
            reqData={{
              ...acctData,
              BTN_FLAG: "Y",
              custHeader: true,
            }}
            height={"350px"}
            closeDialog={handleDialogClose}
          />
        </Dialog>
      )}
    </>
  );
};

export default DialogsShortcutAccField;
