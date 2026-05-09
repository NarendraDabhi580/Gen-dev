import {
  AppBar,
  Container,
  Grid,
  LinearProgress,
  Tab,
  Tabs,
} from "@mui/material";
import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { LienGridMetaData } from "./lienEntryGridMetaData";
import { LienEntryMetadata } from "./lienEntryMetadata";
import { AuthContext } from "pages_audit/auth";
import { enqueueSnackbar } from "notistack";
import { ExpireLien } from "./expireLien/expireLien";
import { useMutation, useQuery } from "react-query";
import * as API from "./api";
import { LinearProgressBarSpacer } from "components/common/custom/linerProgressBarSpacer";
import { useTranslation } from "react-i18next";

import {
  usePopupContext,
  Alert,
  GridWrapper,
  ActionTypes,
  ClearCacheProvider,
  SubmitFnType,
  FormWrapper,
  MetaDataType,
  utilFunction,
  GradientButton,
} from "@acuteinfo/common-base";
import { getdocCD } from "components/utilFunction/function";
import { useStyles } from "../style";
import {
  DialogProvider,
  useDialogContext,
} from "components/common/custom/DialogContext";
import { useEnter } from "components/custom/useEnter";
import { format } from "date-fns";
const LienEntryCustom = () => {
  const actions: ActionTypes[] = [
    {
      actionName: "expire-lien",
      actionLabel: "Expire Lien",
      multiple: false,
      rowDoubleClick: true,
    },
  ];

  const { authState } = useContext(AuthContext);
  const [isData, setIsData] = useState({
    isVisible: false,
    value: "tab1",
    closeAlert: true,
  });
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const { t } = useTranslation();
  const myMasterRef = useRef<any>(null);
  const navigate = useNavigate();
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const style = useStyles();

  const lienPara = useQuery<any>(["lienPara"], API.getlienParam);

  const getLienDetail: any = useMutation("lienGridDetail", API.lienGridDetail, {
    onError: () => {
      setIsData((old) => ({ ...old, closeAlert: true }));
    },
  });

  const validateInsertData: any = useMutation(API.validateInsert, {
    onSuccess(data, variables) {
      async function validData() {
        let apiReq = {
          ...variables,
          SCREEN_REF: docCD,
          _isNewRow: true,
        };

        if (Array.isArray(data) && data?.length > 0) {
          const btnName = async (
            buttonNames,
            msg,
            msgTitle,
            loadBtnNm,
            icon
          ) => {
            return await MessageBox({
              messageTitle: msgTitle,
              message: msg,
              buttonNames: buttonNames,
              loadingBtnName: [loadBtnNm],
              icon: icon,
            });
          };

          let messages = { "999": [], "99": [], "9": [], "0": [] };
          let status = { "999": false, "99": false, "9": false, "0": false };

          data.forEach((item) => {
            if (messages[item.O_STATUS] !== undefined) {
              messages[item.O_STATUS].push(`${item?.O_MESSAGE}`);
              status[item.O_STATUS] = true;
            }
          });

          let concatenatedMessages = {};
          for (let key in messages) {
            concatenatedMessages[key] = messages[key].join("\n");
          }
          if (status["999"]) {
            btnName(
              ["Ok"],
              concatenatedMessages["999"],
              "ValidationFailed",
              "",
              "ERROR"
            );
          } else if (status["99"]) {
            let buttonName = await btnName(
              ["Yes", "No"],
              concatenatedMessages["99"],
              "DoYouContinueWithRecord",
              "",
              "CONFIRM"
            );
            if (buttonName === "Yes" && status["9"]) {
              btnName(
                ["Ok"],
                concatenatedMessages["9"],
                "ValidationFailed",
                "Yes",
                "ALERT"
              );
            } else if (buttonName === "Yes") {
              crudLienData.mutate(apiReq);
            }
          } else if (status["9"]) {
            btnName(
              ["Ok"],
              concatenatedMessages["9"],
              "ValidationFailed",
              "",
              "ALERT"
            );
          } else if (status["0"]) {
            let buttonName = await btnName(
              ["Yes", "No"],
              "AreYouSureToProceed",
              "confirmation",
              "Yes",
              "CONFIRM"
            );
            if (buttonName === "Yes") {
              crudLienData.mutate(apiReq);
            }
          }
        }
      }
      validData();
    },
    onError() {
      setIsData((old) => ({ ...old, closeAlert: true }));
    },
  });

  const crudLienData: any = useMutation("crudLien", API.crudLien, {
    onSuccess: (data) => {
      if (data?.[0]?.O_STATUS && data?.[0]?.O_STATUS !== "0") {
        MessageBox({
          messageTitle: "ValidationFailed",
          message: data?.[0]?.O_MESSAGE,
          icon: "ERROR",
        });
      } else {
        CloseMessageBox();
        enqueueSnackbar(t("RecordInsertedMsg"), { variant: "success" });
        myMasterRef?.current?.handleFormReset({ preventDefault: () => {} });
        setIsData((old) => ({ ...old, isVisible: false }));
      }
    },
    onError: () => {
      CloseMessageBox();
      setIsData((old) => ({ ...old, closeAlert: true }));
    },
  });

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit
  ) => {
    let newdata = {
      ...data,
      EFECTIVE_DT: data?.EFECTIVE_DT
        ? format(new Date(data?.EFECTIVE_DT), "dd/MMM/yyyy")
        : "",
      REMOVAL_DT: data?.REMOVAL_DT
        ? format(new Date(data?.REMOVAL_DT), "dd/MMM/yyyy")
        : "",
      REPORTING_DATE: data?.REPORTING_DATE
        ? format(new Date(data?.REPORTING_DATE), "dd/MMM/yyyy")
        : "",
      COMP_CD: authState?.companyID ?? "",
      WORKING_DATE: authState?.workingDate ?? "",
      LIEN_TYPE: data?.LIEN_CD ?? "",
      CYBER_FRAUD:
        data?.CYBER_FRAUD === "Y" || Boolean(data?.CYBER_FRAUD) ? "Y" : "N",
    };
    validateInsertData.mutate(newdata, {
      onSuccess: () => {
        //@ts-ignore
        endSubmit(true);
      },
      onError: () => {
        //@ts-ignore
        endSubmit(true);
      },
    });
  };
  const { commonClass, trackDialogClass, dialogClassNames } =
    useDialogContext();

  const setCurrentAction = useCallback(
    async (data) => {
      if (data?.rows?.[0]?.data?.LIEN_STATUS === "E") {
        MessageBox({
          messageTitle: "ValidationFailed",
          message: "LienEntryExpired",
          icon: "ERROR",
        });
      } else if (data?.rows?.[0]?.data?.CONFIRMED !== "Y") {
        MessageBox({
          messageTitle: "NotConfirmed",
          message: "LienEntryNotConfirmed",
          icon: "ERROR",
        });
      } else if (data?.rows?.[0]?.data?.LIEN_STATUS === "A") {
        let res = await MessageBox({
          messageTitle: "confirmation",
          message: "LienExpireMsg",
          buttonNames: ["Yes", "No"],
          icon: "CONFIRM",
        });
        if (res === "Yes") {
          trackDialogClass("lienExpire");
          navigate(data?.name, {
            state: data?.rows,
          });
        }
      }
    },
    [navigate]
  );

  const [dataClass, setDataClass] = useState("");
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

  const loaderErrorHandler = useCallback(() => {
    const hasError =
      (getLienDetail?.isError && isData.closeAlert) ||
      (crudLienData?.isError && isData.closeAlert) ||
      (validateInsertData?.isError && isData.closeAlert);

    if (validateInsertData?.isLoading) {
      return <LinearProgress color="secondary" />;
    }

    if (hasError) {
      const errorMsg =
        getLienDetail?.error?.error_msg ??
        crudLienData?.error?.error_msg ??
        validateInsertData?.error?.error_msg ??
        "Unknown Error";

      const errorDetail =
        getLienDetail?.error?.error_detail ??
        crudLienData?.error?.error_detail ??
        validateInsertData?.error?.error_detail ??
        "";

      return (
        <div style={{ paddingRight: 10, paddingLeft: 10 }}>
          <AppBar position="relative" color="primary">
            <Alert
              severity="error"
              errorMsg={errorMsg}
              errorDetail={errorDetail}
              color="error"
            />
          </AppBar>
        </div>
      );
    }

    // 4️⃣ Default spacer when no errors or loading
    return <LinearProgressBarSpacer />;
  }, [
    getLienDetail?.isError,
    crudLienData?.isError,
    validateInsertData?.isError,
    validateInsertData?.isLoading,
    isData.closeAlert,
  ]);

  return (
    <>
      <Container
        className="main"
        maxWidth={false}
        sx={{ px: "8px !important" }}
      >
        <Tabs
          value={isData.value}
          className={style.tabStyle}
          onChange={async (event, newValue) => {
            setIsData((old) => ({
              ...old,
              value: newValue,
              closeAlert: false,
            }));
            getLienDetail.data = [];
            if (newValue === "tab2") {
              //API calling for Grid-Details on tab-change, and account number and name set to inside the header of Grid-details
              myMasterRef?.current?.getFieldData().then((res) => {
                if (res?.ACCT_CD && res?.ACCT_TYPE && res?.BRANCH_CD) {
                  LienGridMetaData.gridConfig.subGridLabel = `\u00A0\u00A0 ${(
                    authState?.companyID +
                    " - " +
                    res?.BRANCH_CD +
                    " - " +
                    res?.ACCT_TYPE +
                    " - " +
                    res?.ACCT_CD?.padStart(6, "0")?.padEnd(20, " ")
                  ).replaceAll(/\s/g, "")} —  ${res?.ACCT_NM}`;

                  const RequestPara = {
                    COMP_CD: authState?.companyID,
                    ACCT_CD: res?.ACCT_CD?.padStart(6, "0")?.padEnd(20, " "),
                    ACCT_TYPE: res?.ACCT_TYPE,
                    BRANCH_CD: res?.BRANCH_CD,
                  };
                  getLienDetail.mutate(RequestPara);
                }
              });
            }
          }}
          aria-label="secondary tabs example"
        >
          <Tab value="tab1" label={t("LienEntry")} />
          {isData.isVisible && <Tab value="tab2" label={t("LienDetail")} />}
        </Tabs>
      </Container>
      <Container maxWidth={false} sx={{ px: "8px !important" }}>
        <Grid
          sx={{
            backgroundColor: "var(--theme-color2)",
            padding: "0px",
            borderRadius: "10px",
            boxShadow:
              "rgba(136, 165, 191, 0.48) 6px 2px 16px 0px, rgba(255, 255, 255, 0.8) -6px -2px 16px 0px;",
          }}
        >
          {loaderErrorHandler()}

          <div
            style={{ display: isData.value === "tab1" ? "inherit" : "none" }}
          >
            <div className={`${isData?.value === "tab1" ? "main" : ""}`}>
              <FormWrapper
                key={"lien-Entry"}
                metaData={(LienEntryMetadata as MetaDataType) ?? {}}
                initialValues={{}}
                subHeaderLabel={utilFunction.getDynamicLabel(
                  useLocation().pathname,
                  authState?.menulistdata,
                  true
                )}
                subHeaderLabelStyle={{ paddingLeft: "0px !important" }}
                onSubmitHandler={onSubmitHandler}
                ref={myMasterRef}
                formState={{
                  MessageBox: MessageBox,
                  docCD: docCD,
                  workingDate: authState?.workingDate,
                  lienPara: lienPara?.data ?? [],
                  acctDtlReqPara: {
                    ACCT_CD: {
                      ACCT_TYPE: "ACCT_TYPE",
                      BRANCH_CD: "BRANCH_CD",
                      SCREEN_REF: docCD ?? "",
                    },
                  },
                }}
                setDataOnFieldChange={(action, payload) => {
                  if (action === "IS_VISIBLE") {
                    setIsData((old) => ({
                      ...old,
                      isVisible: payload?.IS_VISIBLE,
                    }));
                  }
                }}
                formStyle={{}}
              >
                {({ isSubmitting, handleSubmit }) => (
                  <GradientButton
                    onClick={(event) => {
                      handleSubmit(event, "Save");
                    }}
                    disabled={isSubmitting || !isData?.isVisible}
                    color={"primary"}
                    shortcut="alt"
                    eventKey="s"
                  >
                    {t("Save")}
                  </GradientButton>
                )}
              </FormWrapper>
            </div>
          </div>

          <div
            className={`${isData?.value === "tab2" ? "main" : ""}`}
            style={{ display: isData.value === "tab2" ? "inherit" : "none" }}
          >
            <GridWrapper
              key={`LienGrid-MetaData` + getLienDetail.isSuccess}
              finalMetaData={LienGridMetaData}
              data={getLienDetail.data ?? []}
              setData={() => {}}
              loading={getLienDetail.isLoading}
              actions={actions}
              setAction={setCurrentAction}
              refetchData={async () => {
                let reqdata = await myMasterRef?.current?.getFieldData();
                getLienDetail.mutate({
                  COMP_CD: authState?.companyID,
                  ACCT_CD: reqdata?.ACCT_CD,
                  ACCT_TYPE: reqdata?.ACCT_TYPE,
                  BRANCH_CD: reqdata?.BRANCH_CD,
                });
              }}
            />
            <Routes>
              <Route
                path="expire-lien/*"
                element={
                  <ExpireLien
                    navigate={navigate}
                    getLienDetail={getLienDetail}
                  />
                }
              />
            </Routes>
          </div>
        </Grid>
      </Container>
    </>
  );
};

export const LienEntry = () => {
  return (
    <ClearCacheProvider>
      <DialogProvider>
        <LienEntryCustom />
      </DialogProvider>
    </ClearCacheProvider>
  );
};
