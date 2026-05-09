import {
  Fragment,
  useEffect,
  useContext,
  useRef,
  useCallback,
  StrictMode,
  useState,
  useMemo,
} from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import {
  Alert,
  ActionTypes,
  GridWrapper,
  GridMetaDataType,
  usePopupContext,
  ClearCacheProvider,
  ClearCacheContext,
  queryClient,
} from "@acuteinfo/common-base";
import { AuthContext } from "pages_audit/auth";
import { useTranslation } from "react-i18next";
import { useMutation } from "react-query";
import * as API from "./api";
import { chequeBkConfirmGridMetaData } from "./MetaData/chequebkConfirmGridMetadata";
import { limitConfirmGridMetaData } from "./MetaData/limitConfirmGridMetadata";
import { stockConfirmGridMetaData } from "./MetaData/stockConfirmGridMetadata";
import { stopPayConfirmGridMetaData } from "./MetaData/stopPayConfirmGridMetadata";
import { lienConfirmGridMetaData } from "./MetaData/lienConfirmGridMetadata";
import { tempODConfirmGridMetaData } from "./MetaData/temporaryODGridMetadata";
import { RetrieveData } from "../operations/chequeBookTab/confirm/retrieveData";
import { ChequebookCfmForm } from "../operations/chequeBookTab/entryForm/entryForm";
import { LimitConfirmationForm } from "../operations/limitEntry/confirm/confirmationForm";
import { StockConfirmationForm } from "../operations/stockEntry/confirm/confirmationForm";
import { StopPayConfirmationForm } from "../operations/stopPaymentEntry/confirm/confirmationForm";
import { LienConfirmationForm } from "../operations/lienEntry/confirm/confirmationForm";
import { TempODConfirmationForm } from "../operations/temporaryOD/confirm/confirmationForm";
import { insuranceEntryConfirmGridMetaData } from "./MetaData/insuranceConfirmGridMetadata";
import { InsuranceConfirmationFormWrapper } from "../operations/insuranceEntry/confirmation/insuranceConfirmationForm";
import { Box, Dialog } from "@mui/material";
import {
  DialogProvider,
  useDialogContext,
} from "components/common/custom/DialogContext";
import { useEnter } from "components/custom/useEnter";
import { disburseEntryConfirmGridMetadata } from "./MetaData/disburseEntryConfirmGridMetadata";
import { DisbursEntryCnfFormWrapper } from "../operations/disburseEntry/Confirmation/DisbursEntryCnfForm";
import { unclaimedConfirmGridMetaData } from "./MetaData/unclaimedConfirmGridMetaData";
import { getdocCD } from "components/utilFunction/function";
import UnclPaymentEntry from "../operations/Uncl-paymentEntry";
import { photoSignatureConfGridMetaData } from "./MetaData/photoSignatureConfGridMetaData";
import { PhotoSignatureConfFormWrapper } from "../operations/photo-signatureScanningConfirm/PhotoSignatureConf";
import { CUSTOM_SCREEN_FLAG } from "components/utilFunction/constant";
import { ShareAppConfirmGridMetadata } from "./MetaData/shareAppConfirmGridMetadata";
import { AdvanceStockEntryForm } from "../operations/advanceStockEntry/advanceStockEntry";
import { shareTransactionGridMetaData } from "./MetaData/shareTransactionGridMetadata";
import PhotoSignWithHistory from "components/common/custom/photoSignWithHistory/photoSignWithHistory";
import { ChequebookCFMActions } from "../operations/chequeBookTab/confirm/confirmation";

const actionsMenu: ActionTypes[] = [
  {
    actionName: "view-details",
    actionLabel: "ViewDetails",
    multiple: false,
    rowDoubleClick: true,
  },
];

const getPendingConfirmationRecords = (records, screenFlag) => {
  if (!Array.isArray(records)) {
    return [];
  }

  if (
    screenFlag === "disburseCFM" ||
    screenFlag === CUSTOM_SCREEN_FLAG.SHARE_TRANSACTION ||
    screenFlag === CUSTOM_SCREEN_FLAG.SHARE_APP_CONFIRM
  ) {
    return records.filter(
      (item: any) => !item?.CONFIRMED || item?.CONFIRMED !== "Y"
    );
  }

  return records;
};

export const Confirmations = ({ screenFlag }) => {
  const myGridRef = useRef<any>(null);
  const [isOpen, setIsOpen] = useState<any>(true);
  const [gridData, setGridData] = useState<any[]>([]);
  const [showAllRecords, setShowAllRecords] = useState(false);
  const { getEntries } = useContext(ClearCacheContext);
  const { authState } = useContext(AuthContext);
  const [rowData, setRowData] = useState<any>({});
  const { MessageBox } = usePopupContext();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const [openSignature, setOpenSignature] = useState(false);
  const [actionData, setActionData] = useState<any>({
    row: {},
    id: "",
    trigger: 0,
    isOpen: false,
  });
  const setCurrentAction = useCallback(
    (data) => {
      setRowData(data?.rows?.[0]?.data);
      if (data?.name !== "_rowChanged") {
        if (data?.name === "retrieve") {
          setIsOpen(true);
        } else if (data?.name === "view-all") {
          setShowAllRecords(true);
        } else if (data?.name === "pending") {
          setShowAllRecords(false);
        } else if (
          screenFlag === "chequebookCFM" &&
          data?.rows?.[0]?.data?.ENTERED_BY === authState?.user?.id
        ) {
          MessageBox({
            messageTitle: t("InvalidConfirmation"),
            message: t("ConfirmRestrictMsg"),
            buttonNames: ["Ok"],
            icon: "ERROR",
          });
        } else if (
          docCD !== "MST/523" &&
          screenFlag !== "chequebookCFM" &&
          data?.rows?.[0]?.data?.LAST_ENTERED_BY === authState?.user?.id
        ) {
          MessageBox({
            messageTitle: t("InvalidConfirmation"),
            message: t("ConfirmRestrictMsg"),
            buttonNames: ["Ok"],
            icon: "ERROR",
          });
        } else if (data?.name === "new-entry") {
          navigate(data?.name, {
            state: {
              rows: [
                {
                  data: {},
                },
              ],
              from: "new-entry",
              formmode: "new",
            },
          });
        } else {
          if (
            screenFlag === CUSTOM_SCREEN_FLAG.SHARE_APP_CONFIRM ||
            screenFlag === CUSTOM_SCREEN_FLAG.SHARE_APP_ENTRY
          ) {
            navigate(data?.name, {
              state: {
                rows: data?.rows,
                formmode: "view",
                from:
                  screenFlag === CUSTOM_SCREEN_FLAG.SHARE_APP_CONFIRM
                    ? "confirmation-entry"
                    : "new-entry",
              },
            });
          } else {
            navigate(data?.name, {
              state: data?.rows,
            });
          }
        }
      }
    },
    [MessageBox, authState?.user?.id, docCD, navigate, screenFlag, t]
  );

  const result: any = useMutation(API.getConfirmationGridData, {
    onSuccess(data) {
      setGridData(Array.isArray(data) ? data : []);
    },
  });

  const filteredGridData = useMemo(() => {
    return showAllRecords
      ? gridData
      : getPendingConfirmationRecords(gridData, screenFlag);
  }, [gridData, screenFlag, showAllRecords]);

  const actions = useMemo(() => {
    const nextActions = [...actionsMenu];

    if (screenFlag === "chequebookCFM") {
      nextActions.push({
        actionName: "retrieve",
        actionLabel: "Retrieve",
        multiple: undefined,
        rowDoubleClick: false,
        alwaysAvailable: true,
        shortcut: "alt",
        eventKey: "r",
      });
    }

    if (screenFlag === CUSTOM_SCREEN_FLAG.SHARE_APP_ENTRY) {
      nextActions.push({
        actionName: "new-entry",
        actionLabel: "Add",
        multiple: undefined,
        rowDoubleClick: false,
        alwaysAvailable: true,
        shortcut: "alt",
        eventKey: "n",
      });
    }

    if (
      screenFlag === "disburseCFM" ||
      screenFlag === CUSTOM_SCREEN_FLAG.SHARE_APP_CONFIRM ||
      screenFlag === CUSTOM_SCREEN_FLAG.SHARE_TRANSACTION
    ) {
      nextActions.push({
        actionName: showAllRecords ? "pending" : "view-all",
        actionLabel: showAllRecords ? t("Pending") : t("ViewAll"),
        multiple: undefined,
        alwaysAvailable: true,
      });
    }

    return nextActions;
  }, [screenFlag, showAllRecords, t]);

  useEffect(() => {
    setShowAllRecords(false);
    result.mutate({
      screenFlag: screenFlag ?? "",
      COMP_CD: authState.companyID ?? "",
      BRANCH_CD: authState?.user?.branchCode ?? "",
      workingDate: authState?.workingDate ?? "",
      USERNAME: authState?.user?.id ?? "",
      USERROLE: authState?.role ?? "",
      SCREEN_REF: docCD ?? "",
    });
    return () => {
      let entries = getEntries() as any[];
      if (Array.isArray(entries) && entries.length > 0) {
        entries.forEach((one) => {
          queryClient.removeQueries(one);
        });
      }
      queryClient.removeQueries(["getConfirmationGridData"]);
    };
  }, [getEntries]);
  const { commonClass, trackDialogClass, dialogClassNames } =
    useDialogContext();
  const [dataClass, setDataClass] = useState("");
  useEffect(() => {
    if (isOpen) {
      trackDialogClass("Retrieve");
    }
    return () => {
      trackDialogClass("main");
    };
  }, [isOpen]);

  useEffect(() => {
    const newData =
      commonClass !== null
        ? commonClass
        : dialogClassNames
        ? `${dialogClassNames}`
        : "main";

    setDataClass(newData);
  }, [commonClass, dialogClassNames]);

  useEnter(`${dataClass}`);
  const ClosedEventCall = useCallback(() => {
    setIsOpen(false);
    trackDialogClass("main");
    navigate(".");
  }, [navigate]);

  let gridMetaData = chequeBkConfirmGridMetaData;
  if (screenFlag === "chequebookCFM") {
    gridMetaData = chequeBkConfirmGridMetaData;
  } else if (screenFlag === "limitCFM") {
    gridMetaData = limitConfirmGridMetaData;
  } else if (screenFlag === "stockCFM") {
    gridMetaData = stockConfirmGridMetaData;
  } else if (screenFlag === "stopPaymentCFM") {
    gridMetaData = stopPayConfirmGridMetaData;
  } else if (screenFlag === "lienCFM") {
    gridMetaData = lienConfirmGridMetaData;
  } else if (screenFlag === "tempOdCFM") {
    gridMetaData = tempODConfirmGridMetaData;
  } else if (screenFlag === "insuranceCFM") {
    gridMetaData = insuranceEntryConfirmGridMetaData;
  } else if (screenFlag === "disburseCFM") {
    gridMetaData = disburseEntryConfirmGridMetadata;
  } else if (screenFlag === "unclaimedCFM") {
    gridMetaData = unclaimedConfirmGridMetaData;
  } else if (screenFlag === "photosignatureCFM") {
    gridMetaData = photoSignatureConfGridMetaData;
  } else if (screenFlag === CUSTOM_SCREEN_FLAG.SHARE_APP_ENTRY) {
    gridMetaData = ShareAppConfirmGridMetadata;
  } else if (screenFlag === CUSTOM_SCREEN_FLAG.SHARE_APP_CONFIRM) {
    gridMetaData = ShareAppConfirmGridMetadata;
  } else if (screenFlag === CUSTOM_SCREEN_FLAG.SHARE_TRANSACTION) {
    gridMetaData = shareTransactionGridMetaData;
  }
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "F9" && Object.keys(rowData || {}).length > 0) {
        let isF9open =
          Boolean(screenFlag !== "disburseCFM") &&
          Boolean(screenFlag !== "unclaimedCFM") &&
          Boolean(screenFlag !== "photosignatureCFM") &&
          Boolean(screenFlag !== "SHARE_APP_ENTRY");
        if (isF9open) {
          setOpenSignature(true);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [rowData, screenFlag]);

  const detailRouteElement = (() => {
    if (screenFlag === "chequebookCFM") {
      return (
        <ChequebookCfmForm
          closeDialog={ClosedEventCall}
          result={result}
          navigate={navigate}
        />
      );
    }

    if (screenFlag === "limitCFM") {
      return (
        <LimitConfirmationForm closeDialog={ClosedEventCall} result={result} />
      );
    }

    if (screenFlag === "stockCFM") {
      return rowData?.DTL_CNT > 0 ? (
        <AdvanceStockEntryForm
          closeDialog={ClosedEventCall}
          defaultView="view"
          screenForUse="confirm"
          otherScreenReqPara={null}
          confirmedDataGridMutation={result}
        />
      ) : (
        <StockConfirmationForm closeDialog={ClosedEventCall} result={result} />
      );
    }

    if (screenFlag === "stopPaymentCFM") {
      return (
        <StopPayConfirmationForm
          closeDialog={ClosedEventCall}
          result={result}
        />
      );
    }

    if (screenFlag === "lienCFM") {
      return (
        <LienConfirmationForm closeDialog={ClosedEventCall} result={result} />
      );
    }

    if (screenFlag === "tempOdCFM") {
      return (
        <TempODConfirmationForm closeDialog={ClosedEventCall} result={result} />
      );
    }

    if (screenFlag === "insuranceCFM") {
      return (
        <InsuranceConfirmationFormWrapper
          closeDialog={ClosedEventCall}
          result={result}
        />
      );
    }

    if (screenFlag === "disburseCFM") {
      return (
        <DisbursEntryCnfFormWrapper
          closeDialog={ClosedEventCall}
          result={result}
        />
      );
    }

    if (screenFlag === "unclaimedCFM") {
      return (
        <Dialog
          open={true}
          fullWidth={true}
          PaperProps={{
            style: {
              maxWidth: "1335px",
            },
          }}
        >
          <UnclPaymentEntry
            closeDialog={ClosedEventCall}
            result={result}
            screenFlag={screenFlag}
          />
        </Dialog>
      );
    }

    if (screenFlag === "photosignatureCFM") {
      return (
        <PhotoSignatureConfFormWrapper
          closeDialog={ClosedEventCall}
          result={result}
        />
      );
    }

    return <></>;
  })();

  return (
    <StrictMode>
      <Fragment>
        {result.isError && (
          <Alert
            severity="error"
            errorMsg={result.error?.error_msg ?? "Something went to wrong."}
            errorDetail={result.error?.error_detail}
            color="error"
          />
        )}
        <Box className="ENTRIES">
          <GridWrapper
            key={`ConfirmationReqGrid-${screenFlag}-${showAllRecords}-${
              filteredGridData?.length ?? 0
            }`}
            finalMetaData={gridMetaData as GridMetaDataType}
            data={filteredGridData ?? []}
            setData={() => null}
            loading={result.isLoading}
            actions={actions}
            setAction={setCurrentAction}
            disableMultipleRowSelect={true}
            defaultSelectedRowId={
              filteredGridData?.length > 0
                ? filteredGridData?.[0]?.[gridMetaData.gridConfig.rowIdColumn]
                : ""
            }
            onClickActionEvent={(index, id, row) => {
              if (
                screenFlag === "chequebookCFM" &&
                (id === "CONFIRM" || id === "REJECT")
              ) {
                setActionData({ row, id, trigger: Date.now(), isOpen: true });
              }
            }}
            refetchData={() =>
              result.mutate({
                screenFlag: screenFlag ?? "",
                COMP_CD: authState.companyID ?? "",
                BRANCH_CD: authState?.user?.branchCode ?? "",
                workingDate: authState?.workingDate ?? "",
                USERNAME: authState?.user?.id ?? "",
                USERROLE: authState?.role ?? "",
                SCREEN_REF: docCD ?? "",
                ...result?.variables,
              })
            }
            ref={myGridRef}
          />
        </Box>
        <Routes>
          <Route path="view-details/*" element={detailRouteElement} />
        </Routes>

        {screenFlag === "chequebookCFM" && isOpen && (
          <RetrieveData
            closeDialog={ClosedEventCall}
            result={result}
            isOpen={isOpen}
          />
        )}
        {actionData?.isOpen && (
          <ChequebookCFMActions
            rowData={actionData?.row}
            result={result}
            id={actionData?.id}
            trigger={actionData?.trigger}
            setActionData={setActionData}
            navigate={navigate}
          />
        )}
        {openSignature ? (
          <PhotoSignWithHistory
            data={{
              COMP_CD: rowData?.COMP_CD ?? "",
              BRANCH_CD: rowData?.BRANCH_CD ?? "",
              ACCT_TYPE: rowData?.ACCT_TYPE ?? "",
              ACCT_CD: rowData?.ACCT_CD ?? "",
            }}
            onClose={() => setOpenSignature(false)}
            screenRef={docCD}
          />
        ) : null}
      </Fragment>
    </StrictMode>
  );
};

export const ConfirmationGridWrapper = ({ screenFlag }) => {
  return (
    <ClearCacheProvider>
      <DialogProvider>
        <div className="main">
          <Confirmations
            key={screenFlag + "-Confirmation"}
            screenFlag={screenFlag}
          />
        </div>
      </DialogProvider>
    </ClearCacheProvider>
  );
};
