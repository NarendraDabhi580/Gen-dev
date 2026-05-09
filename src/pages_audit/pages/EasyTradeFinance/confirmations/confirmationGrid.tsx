import {
  Fragment,
  useEffect,
  useContext,
  useRef,
  useCallback,
  StrictMode,
  useState,
  useMemo,
  lazy,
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
import { scfBLUConfirmGridMetaData } from "./MetaData/scfBLUConfirmGridMetaData";
import { SCFBillContextWrapper } from "../operations/SCF/SCFBillUpload/context/SCFBillForm";
import { SCFReturnContextWrapper } from "../operations/SCF/BillReturn/context/SCFBillReturn";
import { getdocCD } from "components/utilFunction/function";
import { cloneDeep } from "lodash";
import { useEnter } from "components/custom/useEnter";
import { SCFRecoveryContextWrapper } from "../operations/SCF/BillRecovery/context/SCFBillRecovery";
import { scfRecoveryConfGridMetaData } from "./MetaData/scfRecoveryConfGridMetaData";
import { ReturnBillConfirmationGrid } from "./MetaData/scfBillReturnGridMetaData";
import { ETFGeneralAPI } from "../generalAPI";
import {
  DialogProvider,
  useDialogContext,
} from "components/common/custom/DialogContext";
import { PurchaseContextWrapper } from "../operations/SCF/discounting/pbd/context/PurchaseForm";
import { scfDiscountConfGrid } from "./MetaData/scfDiscountConfGridMetaData";

export const Confirmations = ({ screenFlag, docSubType, functionID }) => {
  const actions: ActionTypes[] = [
    {
      actionName: "view-details",
      actionLabel: "ViewDetails",
      multiple: false,
      rowDoubleClick: true,
    },
    {
      actionName: "all",
      actionLabel: "View All",
      multiple: undefined,
      alwaysAvailable: true,
      rowDoubleClick: false,
    },
  ];

  const myGridRef = useRef<any>(null);
  const { getEntries } = useContext(ClearCacheContext);
  const { authState } = useContext(AuthContext);
  const [rowData, setRowData] = useState<any>([]);
  const { MessageBox } = usePopupContext();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const [actionMenu, setActionMenu] = useState(actions);

  const setCurrentAction = useCallback(
    (data) => {
      if (data?.rows?.[0]?.data?.LAST_ENTERED_BY === authState?.user?.id) {
        MessageBox({
          messageTitle: t("InvalidConfirmation"),
          message: t("ConfirmRestrictMsg"),
          buttonNames: ["Ok"],
          icon: "ERROR",
        });
      } else if (data?.name === "all") {
        setRowData(myGridRef.current);
        setActionMenu((values) =>
          values.map((item) =>
            item.actionName === "all"
              ? { ...item, actionName: "pending", actionLabel: "Pending" }
              : item
          )
        );
      } else if (data?.name === "pending") {
        const filterdata = applyFilter(myGridRef.current);
        setRowData(filterdata);
        setActionMenu((values) =>
          values.map((item) =>
            item.actionName === "pending"
              ? { ...item, actionName: "all", actionLabel: "View All" }
              : item
          )
        );
      } else {
        navigate(data?.name, {
          state: data?.rows?.[0]?.data,
        });
      }
    },
    [navigate]
  );

  const result: any = useMutation(API.getConfirmationGridData, {});
  useEffect(() => {
    result.mutate({
      screenFlag: screenFlag ?? "",
      COMP_CD: authState.companyID ?? "",
      BRANCH_CD: authState?.user?.branchCode ?? "",
      workingDate: authState?.workingDate ?? "",
      USERNAME: authState?.user?.id ?? "",
      USERROLE: authState?.role ?? "",
      SCREEN_REF: docCD ?? "",
      DOCSUBTYPE: docSubType ?? "",
      FUNCTIONID: functionID ?? "",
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
    const newData =
      commonClass !== null
        ? commonClass
        : dialogClassNames
        ? `${dialogClassNames}`
        : "main";

    setDataClass(newData);
  }, [commonClass, dialogClassNames]);

  useEffect(() => {
    if (result && result?.data) {
      myGridRef.current = result?.data;
      const filterdata = applyFilter(result?.data);
      setRowData(filterdata);
    }
  }, [result.data]);

  useEnter(`${dataClass}`);
  const ClosedEventCall = useCallback(() => {
    trackDialogClass("main");
    navigate(".");
  }, [navigate]);

  let gridMetaData = scfBLUConfirmGridMetaData;

  switch (screenFlag) {
    case "chnfRCNF":
      gridMetaData = scfRecoveryConfGridMetaData;
      break;
    case "chnfRTNCNF":
      gridMetaData = ReturnBillConfirmationGrid;
      break;
    case "chnfPBDCNF":
    case "chnfSBDCNF":
    case "chnfADBDCNF":
    case "chnfAIBDCNF":
      gridMetaData = scfDiscountConfGrid;
      break;
  }

  let updatedMetaData = useMemo(() => {
    let finalMetadata: any = cloneDeep(gridMetaData);
    finalMetadata.gridConfig.gridLabel =
      ETFGeneralAPI.findTBGDocName(authState?.menulistdata, docCD) +
      " (" +
      docCD +
      ")";

    return finalMetadata;
  }, []);

  const applyFilter = (records) => {
    return records?.filter((item) => {
      switch (item.DOC_SUB_TYPE) {
        case "AEP":
          if (item.FUNCTION_TYPE.trim() === "L") {
            return (
              item.CONFIRMED === "N" && (!item.REALIZE || item.MODIFIED === "N")
            );
          }
          break;

        case "EBC":
          if (item.FUNCTION_TYPE.trim() === "BLS") {
            return (
              item.CONFIRMED === "N" && (!item.REALIZE || item.MODIFIED === "N")
            );
          }
          break;

        case "EBLC":
          if (item.FUNCTION_TYPE.trim() === "BLS") {
            return (
              item.CONFIRMED === "N" && (!item.REALIZE || item.MODIFIED === "N")
            );
          } else if (item.FUNCTION_TYPE.trim() === "A") {
            return item.CONFIRMED === "A" && item.REALIZE === "N";
          }
          break;

        case "EIBC":
          if (item.FUNCTION_TYPE.trim() === "BLS") {
            return (
              ["N", "A"].includes(item.CONFIRMED) &&
              (!item.REALIZE || item.MODIFIED === "N")
            );
          } else if (item.FUNCTION_TYPE.trim() === "A") {
            return item.CONFIRMED === "A" && item.REALIZE === "N";
          }
          break;

        case "RBC":
          if (item.FUNCTION_TYPE.trim() === "BLS") {
            return (
              item.CONFIRMED === "N" && (!item.REALIZE || item.MODIFIED === "N")
            );
          }
          break;

        case "PCFC":
          if (item.FUNCTION_TYPE.trim() === "COM") {
            return item.CONFIRMED === "N";
          }
          break;

        case "CHNF":
          if (["BLU", "BLS"].includes(item.FUNCTION_TYPE.trim())) {
            return (
              ["N", "A"].includes(item.CONFIRMED) &&
              (!item.REALIZE || item.MODIFIED === "N")
            );
          } else if (item.FUNCTION_TYPE.trim() === "A") {
            return item.CONFIRMED === "A" && item.REALIZE === "N";
          } else if (
            item.FUNCTION_TYPE.trim() === "R" ||
            item.FUNCTION_TYPE.trim() === "RTN" ||
            item.FUNCTION_TYPE.trim() === "PBD" ||
            item.FUNCTION_TYPE.trim() === "SBD" ||
            item.FUNCTION_TYPE.trim() === "AIBD" ||
            item.FUNCTION_TYPE.trim() === "ADBD"
          ) {
            return item.CONFIRMED === "N";
          }
          break;

        default:
          return true; // no filter
      }
    });
  };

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
        <div style={{ padding: "10px 10px 10px 10px" }}>
          <GridWrapper
            key={`ConfirmationReqGrid-` + screenFlag + rowData?.length}
            finalMetaData={updatedMetaData as GridMetaDataType}
            data={rowData ?? []}
            setData={() => {}}
            loading={result.isLoading}
            actions={actionMenu}
            setAction={setCurrentAction}
            refetchData={() =>
              result.mutate({
                screenFlag: screenFlag ?? "",
                COMP_CD: authState.companyID ?? "",
                BRANCH_CD: authState?.user?.branchCode ?? "",
                workingDate: authState?.workingDate ?? "",
                USERNAME: authState?.user?.id ?? "",
                USERROLE: authState?.role ?? "",
                SCREEN_REF: docCD ?? "",
                DOCSUBTYPE: docSubType ?? "",
                FUNCTIONID: functionID ?? "",
              })
            }
          />
        </div>
      </Fragment>
    </StrictMode>
  );
};

export const SCFConfWrapper = ({ screenFlag, docSubType, functionID }) => {
  let Wrapper;
  let StepperComponent;
  switch (screenFlag) {
    case "chnfBLUCNF":
      Wrapper = SCFBillContextWrapper;
      StepperComponent =
        require("../operations/SCF/SCFBillUpload/entry/stepper/stepper").default;
      break;
    case "chnfRCNF":
      Wrapper = SCFRecoveryContextWrapper;
      StepperComponent =
        require("../operations/SCF/BillRecovery/entry/stepper/stepper").default;
      break;
    case "chnfRTNCNF":
      Wrapper = SCFReturnContextWrapper;
      StepperComponent =
        require("../operations/SCF/BillReturn/entry/stepper/stepper").default;
      break;
    case "chnfPBDCNF":
    case "chnfSBDCNF":
    case "chnfADBDCNF":
    case "chnfAIBDCNF":
      Wrapper = PurchaseContextWrapper;
      StepperComponent =
        require("../operations/SCF/discounting/pbd/scfStepper/stepper").default;
      break;
    default:
      Wrapper = SCFRecoveryContextWrapper;
      StepperComponent =
        require("../operations/SCF/BillRecovery/entry/stepper/stepper").default;
  }
  return (
    <ClearCacheProvider>
      <DialogProvider>
        <Wrapper>
          <Routes>
            <Route
              path="view-details"
              element={
                <StepperComponent
                  defaultView={"view"}
                  flag={"confMode"}
                  docSubType={docSubType}
                  functionID={functionID}
                />
              }
            />
            <Route
              path="/*"
              element={
                <Confirmations
                  key={screenFlag + "-Confirmation"}
                  screenFlag={screenFlag}
                  docSubType={docSubType}
                  functionID={functionID}
                />
              }
            />
          </Routes>
        </Wrapper>
      </DialogProvider>
    </ClearCacheProvider>
  );
};
