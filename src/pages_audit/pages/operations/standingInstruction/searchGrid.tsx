import {
  Fragment,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import { searchButttonGridMetaData } from "./metaData/gridMetaData";
import { AuthContext } from "pages_audit/auth";
import * as API from "./api";
import { useMutation } from "react-query";
import { CircularProgress, Dialog, Paper, Typography } from "@mui/material";
import SiExecuteDetailView from "./siExecuteDetailView";
import {
  ActionTypes,
  queryClient,
  ClearCacheProvider,
  RemarksAPIWrapper,
  usePopupContext,
  FormWrapper,
  extractMetaData,
  MetaDataType,
  GradientButton,
  SubmitFnType,
  ServerGridWrapper,
} from "@acuteinfo/common-base";
import { t } from "i18next";
import { enqueueSnackbar } from "notistack";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import { EditSubDataMetaData } from "./metaData/metaData";
const actions: ActionTypes[] = [
  {
    actionName: "view-all",
    actionLabel: "View All",
    multiple: undefined,
    rowDoubleClick: false,
    alwaysAvailable: true,
  },
  {
    actionName: "edit",
    actionLabel: "Edit",
    multiple: false,
    rowDoubleClick: false,
  },
  {
    actionName: "close",
    actionLabel: "Close",
    multiple: undefined,
    rowDoubleClick: false,
    alwaysAvailable: true,
  },
  {
    actionName: "view-details",
    actionLabel: "ViewDetails",
    multiple: false,
    rowDoubleClick: true,
  },
];

const SearchGrid = ({ open, onClose, mainRefetch }) => {
  const authController = useContext(AuthContext);
  const [actionMenu, setActionMenu] = useState(actions);
  const [activeSiFlag, setActiveSiFlag] = useState("Y");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [currentRowData, setCurrentRowData] = useState<any>({});
  const [opens, setOpens] = useState(false);
  const isUpdateDataRef = useRef<any>({});
  const isErrorFuncRef = useRef<any>(null);
  const [openEdit, setOpenEdit] = useState(false);
  const [formMode, setFormMode] = useState("view");
  const [rowData, setRowData] = useState<any>(null);
  const [gridData, setGridData] = useState<any>(null);
  const isDeleteDataRef = useRef<any>(null);
  const { authState } = useContext(AuthContext);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  let currentPath = useLocation().pathname;
  const docCD = getdocCD(currentPath, authState?.menulistdata);
  const serverGridRef = useRef<any>(null);

  const Line_id = currentRowData?.data?.LINE_ID;
  const sr_Cd = currentRowData?.data?.SR_CD;
  const tran_cd = currentRowData?.data?.TRAN_CD;
  const setCurrentAction = useCallback(
    async (data) => {
      isDeleteDataRef.current = data?.rows?.[0];
      isUpdateDataRef.current = data?.rows?.[0];
      const { rows } = data;
      if (data?.name === "view-all" || data?.name === "view-active") {
        setActiveSiFlag((prevActiveSiFlag) => {
          const newActiveSiFlag = prevActiveSiFlag === "Y" ? "N" : "Y";
          setActionMenu((prevActions) => {
            const newActions = [...prevActions];
            newActions[0].actionLabel =
              newActiveSiFlag === "Y" ? "View All" : "View Active";
            newActions[0].actionName =
              newActiveSiFlag === "Y" ? "view-all" : "view-active";

            return newActions;
          });
          return newActiveSiFlag;
        });
        serverGridRef?.current?.fetchData();
      } else if (data?.name === "view-details") {
        setOpens(true);
        setCurrentRowData(rows[0]);
      } else if (data.name === "edit") {
        setOpenEdit(true);
        setRowData(isUpdateDataRef?.current?.data);
      }
      if (data?.name === "close") {
        onClose();
      }
    },
    [setActiveSiFlag, setActionMenu]
  );

  const updateMutation = useMutation(API.addStandingInstructionTemplate, {
    onError: (error: any) => {
      console.log("error: ", error);
      let errorMsg = t("Unknownerroroccured");
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
      CloseMessageBox();
    },
    onSuccess: (data) => {
      enqueueSnackbar(t("insertSuccessfully"), {
        variant: "success",
      });
      serverGridRef?.current?.fetchData();
      setFormMode("view");
      CloseMessageBox();
      setOpenEdit(false);
    },
  });

  const saveData: SubmitFnType = (data: any, displayData: any, endSubmit) => {
    endSubmit(true);
    if (data?.DOC_STATUS !== rowData?.DOC_STATUS) {
      isErrorFuncRef.current = {
        data: {
          _isNewRow: false,
          ENT_COMP_CD: rowData?.ENT_COMP_CD,
          ENT_BRANCH_CD: rowData?.ENT_BRANCH_CD,
          TRAN_CD: rowData?.TRAN_CD,
          SR_CD: rowData?.SR_CD,
          LINE_ID: rowData?.LINE_ID,
          DOC_STATUS: data?.DOC_STATUS ? "Y" : "N",
        },
      };
      MessageBox({
        message: t("SaveData"),
        messageTitle: t("Confirmation"),
        buttonNames: ["Yes", "No"],
        icon: "CONFIRM",
        loadingBtnName: ["Yes"],
      }).then((btnName) => {
        if (btnName === "Yes") {
          updateMutation.mutate({
            ...isErrorFuncRef.current?.data,
          });
        }
      });
    } else {
      MessageBox({
        message: t("YouHaveNotMadeAnyChangesYet"),
        messageTitle: t("Info"),
        buttonNames: ["Ok"],
        icon: "INFO",
        loadingBtnName: ["Ok"],
      }).then((btnName) => {
        if (btnName === "Ok") {
          CloseMessageBox();
        }
      });
    }
  };

  useEffect(() => {
    if (open) {
      setActionMenu((prev) => {
        const updated = [...prev];
        updated[0].actionLabel =
          activeSiFlag === "Y" ? "View All" : "View Active";
        updated[0].actionName =
          activeSiFlag === "Y" ? "view-all" : "view-active";
        return updated;
      });
    }
  }, [open]);

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getSearchActiveSi"]);
    };
  }, []);

  const deleteMutation: any = useMutation(API.addStandingInstructionTemplate, {
    onError: (error: any) => {
      let errorMsg = "Unknown Error occured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
      CloseMessageBox();
      setDeleteOpen(false);
    },
    onSuccess: (data) => {
      enqueueSnackbar(t("deleteSuccessfully"), {
        variant: "success",
      });
      CloseMessageBox();
      serverGridRef?.current?.fetchData();
      setDeleteOpen(false);
    },
  });
  return (
    <ClearCacheProvider>
      <Fragment>
        <Dialog
          open={open}
          PaperProps={{
            style: {
              width: "100%",
              overflow: "auto",
              padding: "10px",
              maxWidth: "100%",
            },
          }}
          maxWidth="lg"
          onKeyUp={(event) => {
            if (event.key === "Escape") {
              onClose();
            }
          }}
        >
          <>
            <ServerGridWrapper
              dataGridKey={"searchButttonGridMetaData"}
              metaData={searchButttonGridMetaData}
              getAPIFn={API.getSearchActiveSi}
              getAPIReqPara={{
                companyID: authController?.authState?.companyID,
                branchCode: authController?.authState?.user?.branchCode,
                activeSiFlag: activeSiFlag,
              }}
              actions={actionMenu}
              setAction={setCurrentAction}
              ref={serverGridRef}
              onClickActionEvent={(index, id, currentData) => {
                if (id === "delete") {
                  setDeleteOpen(true);
                  setCurrentRowData(currentData);
                }
              }}
              onDataChange={(data) => {
                setGridData(data);
              }}
            />
            <Paper
              sx={{
                display: "flex",
                justifyContent: "space-evenly",
                padding: "7px",
                boxShadow: "none",
              }}
            >
              <Typography
                sx={{
                  fontSize: "15px",
                  marginLeft: "20px",
                  fontWeight: "bold",
                  display: "inline-block",
                }}
              >
                {`Total No of Rows: ${gridData?.[0]?.TOTAL_ROWS || "0"} `}
              </Typography>
              <Typography
                sx={{
                  fontSize: "15px",
                  marginLeft: "20px",
                  fontWeight: "bold",
                  display: "inline-block",
                }}
              >
                {`Total No of Active SI: ${
                  gridData?.[0]?.TOTAL_ACTIVE_SI || "0"
                } `}
              </Typography>
              <Typography
                sx={{
                  fontSize: "15px",
                  marginLeft: "20px",
                  fontWeight: "bold",
                  display: "inline-block",
                }}
              >
                {`Total No of In-Active Si: ${
                  gridData?.[0]?.TOTAL_INACTIVE_SI || "0"
                }`}
              </Typography>
            </Paper>
            <Typography
              sx={{
                fontSize: "15px",
                marginLeft: "20px",
                fontWeight: "bold",
                display: "inline-block",
                color: "red",
              }}
            >
              {"Note :"}
              {t("ColorandSi")}
            </Typography>
          </>
        </Dialog>

        <Dialog
          open={openEdit}
          PaperProps={{ style: { width: "100%", overflow: "auto" } }}
          maxWidth="lg"
          onKeyUp={(event) => {
            if (event.key === "Escape") {
              setOpenEdit(false);
            }
          }}
        >
          <FormWrapper
            key={"modeMasterForm" + formMode}
            displayMode={formMode}
            onSubmitHandler={saveData}
            metaData={
              extractMetaData(EditSubDataMetaData, formMode) as MetaDataType
            }
            initialValues={{
              ...rowData,
            }}
            formState={{
              MessageBox: MessageBox,
              docCd: docCD,
            }}
            formStyle={{
              background: "white",
            }}
          >
            {({ isSubmitting, handleSubmit }) => (
              <>
                {formMode === "edit" ? (
                  <>
                    <GradientButton
                      onClick={(event) => {
                        handleSubmit(event, "Save");
                      }}
                      disabled={isSubmitting}
                      endIcon={
                        isSubmitting ? <CircularProgress size={20} /> : null
                      }
                      color={"primary"}
                    >
                      {t("Save")}
                    </GradientButton>
                    <GradientButton
                      onClick={() => {
                        setFormMode("view");
                      }}
                      color={"primary"}
                    >
                      {t("Cancel")}
                    </GradientButton>
                  </>
                ) : (
                  <>
                    <GradientButton
                      onClick={() => {
                        setFormMode("edit");
                      }}
                      color={"primary"}
                    >
                      {t("Edit")}
                    </GradientButton>
                    <GradientButton
                      onClick={() => {
                        setOpenEdit(false);
                      }}
                      color={"primary"}
                    >
                      {t("Close")}
                    </GradientButton>
                  </>
                )}
              </>
            )}
          </FormWrapper>
        </Dialog>

        {deleteOpen && (
          <RemarksAPIWrapper
            TitleText={t("EnterRemovalRemarksForSI")}
            onActionNo={() => setDeleteOpen(false)}
            customRequiredMessage="RemovalRemarkRequire"
            onActionYes={async (val, rows) => {
              const buttonName = await MessageBox({
                messageTitle: t("Confirmation"),
                message: t("DoYouWantDeleteRow"),
                buttonNames: ["Yes", "No"],
                icon: "CONFIRM",
                defFocusBtnName: "Yes",
                loadingBtnName: ["Yes"],
              });
              if (buttonName === "Yes") {
                deleteMutation.mutate({
                  _isDeleteRow: true,
                  COMP_CD: rows?.COMP_CD,
                  BRANCH_CD: rows?.BRANCH_CD,
                  ENT_COMP_CD: rows?.ENT_COMP_CD,
                  ENT_BRANCH_CD: rows?.ENT_BRANCH_CD,
                  TRAN_CD: rows?.TRAN_CD,
                  SR_CD: rows?.SR_CD,
                  LINE_ID: rows?.LINE_ID,
                  ACCT_TYPE: rows?.DR_ACCT_TYPE,
                  ACCT_CD: rows?.DR_ACCT_CD,
                  AMOUNT: rows?.SI_AMOUNT,
                  CONFIRMED: rows?.CONFIRMED,
                  CR_ACCT_TYPE: rows?.CR_ACCT_TYPE,
                  CR_ACCT_CD: rows?.CR_ACCT_CD,
                  TRAN_DT: authState.workingDate,
                  ENTERED_BY: rows?.ENTERED_BY,
                  USER_DEF_REMARKS: val,
                  ACTIVITY_TYPE: "SI_ENTRY",
                });
              }
            }}
            isEntertoSubmit={true}
            AcceptbuttonLabelText="Ok"
            CanceltbuttonLabelText="Cancel"
            open={open}
            defaultValue={t("WRONGENTRYFROMSTANDING", {
              docCD: docCD,
              interpolation: { escapeValue: false },
            })}
            rows={currentRowData}
          />
        )}
        <SiExecuteDetailView
          open={opens}
          onClose={() => setOpens(false)}
          lineId={Line_id}
          srCd={sr_Cd}
          tran_cd={tran_cd}
        />
      </Fragment>
    </ClearCacheProvider>
  );
};

export default SearchGrid;
