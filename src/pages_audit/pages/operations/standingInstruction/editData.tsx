import { useContext, useEffect, useRef, useState } from "react";
import { Dialog, Paper } from "@mui/material";
import { StandingInstructionViewMetaData } from "./metaData/metaData";
import { enqueueSnackbar } from "notistack";
import { useMutation } from "react-query";
import * as API from "./api";
import { populateGridData } from "./metaData/gridMetaData";
import {
  MetaDataType,
  GridWrapper,
  GradientButton,
  FormWrapper,
  GridMetaDataType,
  extractMetaData,
  utilFunction,
  usePopupContext,
} from "@acuteinfo/common-base";
import { t } from "i18next";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import { AuthContext } from "pages_audit/auth";

export const StandingInstructionEditData = ({
  allData,
  open,
  onClose,
  currentData,
  siRefetch,
}) => {
  const [formMode, setFormMode] = useState("edit");
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const formRef = useRef<any>(null);
  const gridRef = useRef<any>(null);
  const isErrorFuncRef = useRef<any>(null);
  const [formData, setFormData] = useState();
  const [data, setData] = useState<any>();
  const [gridData, setgridData] = useState([]);
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const [isButtonClick, setIsButtonClick] = useState<any>(false);

  useEffect(() => {
    if (allData) {
      setData(allData);
    }
    const flag = currentData?.data?.SI_EXECUTE_FLG;
    if (flag === "C" || flag === "P" || flag === "Y") {
      setFormMode("view");
    } else {
      setFormMode("edit");
    }
  }, [currentData?.data?.SI_EXECUTE_FLG, allData]);

  const mutation = useMutation(API.updateSiDetailData, {
    onError: (error: any) => {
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
      CloseMessageBox();
      onClose();
      siRefetch();
      setgridData([]);
    },
  });
  const floatedValue = (keys, data) => {
    const updated = { ...data };

    for (const key of keys) {
      const raw = updated[key];

      if (raw == null || raw === "") continue;

      if (typeof raw === "string" && raw.endsWith(".00")) {
        updated[key] = raw.slice(0, -3);
      }
    }

    return updated;
  };
  const onPopulateDataClick = async (ID, OBJ) => {
    const hasEmptyValue = (data: Record<string, any> = {}) => {
      return Object.entries(data)
        .filter(([key]) => key !== "SI_EXECUTE_FLG") // remove it before checking
        .some(([index, field]) => {
          const value = field?.value;
          console.log(field, "field");
          return typeof value === "string" && value.trim() === "";
        });
    };
    const isError = hasEmptyValue(OBJ);
    if (isError) {
      MessageBox({
        message: t("PleaseEnterRequiredField"),
        messageTitle: t("error"),
        buttonNames: ["Ok"],
        icon: "ERROR",
        loadingBtnName: ["Ok"],
      }).then((btnName) => {
        if (btnName === "Ok") {
          CloseMessageBox();
        }
      });
    } else {
      const formdataByform = await formRef?.current?.getFieldData();
      const formdata = floatedValue(["SI_AMOUNT", "SI_CHARGE"], formdataByform);
      setFormData(formdata);
      const currentDataObj = currentData?.data ?? {};
      const oldDataObj = {
        EXECUTE_DT: currentDataObj.EXECUTE_DT ?? "",
        PROCESS_DT: currentDataObj.PROCESS_DT ?? "",
        SI_EXECUTE_FLG_DIS: currentDataObj.SI_EXECUTE_FLG_DIS ?? "",
        SI_EXECUTE_FLG: currentDataObj.SI_EXECUTE_FLG ?? "",
        REASON: currentDataObj.REASON ?? "",
        BRANCH_CD: currentDataObj.BRANCH_CD ?? "",
        DR_ACCT_TYPE: currentDataObj.DR_ACCT_TYPE ?? "",
        DR_ACCT_CD: currentDataObj.DR_ACCT_CD ?? "",
        CR_BRANCH_CD: currentDataObj.CR_BRANCH_CD ?? "",
        CR_ACCT_TYPE: currentDataObj.CR_ACCT_TYPE ?? "",
        CR_ACCT_CD: currentDataObj.CR_ACCT_CD ?? "",
        SI_AMOUNT: currentDataObj.SI_AMOUNT ?? "",
        SI_CHARGE: currentDataObj.SI_CHARGE ?? "",
        REMARKS: currentDataObj.REMARKS ?? "",
        DEF_TRAN_CD: currentDataObj.DEF_TRAN_CD ?? "",
        COMP_CD: currentDataObj.COMP_CD ?? "",
      };

      let updPara = utilFunction.transformDetailsData(oldDataObj, formdata);
      console.log("updPara", isError);
      if (updPara?._UPDATEDCOLUMNS?.length === 0) {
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
        setIsButtonClick(false);
      } else {
        setIsButtonClick(true);
        const updatedData = data?.map((rowData) => {
          const updatedRow = { ...rowData };

          if (formdata.hasOwnProperty("SI_CHARGE")) {
            updatedRow.SI_CHARGE = formdata.SI_CHARGE.trim();
          }
          if (formdata.hasOwnProperty("REMARKS")) {
            updatedRow.REMARKS = formdata.REMARKS.trim();
          }
          if (formdata.hasOwnProperty("SI_AMOUNT")) {
            updatedRow.SI_AMOUNT = formdata.SI_AMOUNT.trim();
          }
          if (formdata.hasOwnProperty("DR_ACCT_CD")) {
            updatedRow.DR_ACCT_CD = formdata.DR_ACCT_CD;
          }
          if (formdata.hasOwnProperty("DR_ACCT_TYPE")) {
            updatedRow.DR_ACCT_TYPE = formdata.DR_ACCT_TYPE;
          }
          if (formdata.hasOwnProperty("BRANCH_CD")) {
            updatedRow.BRANCH_CD = formdata.BRANCH_CD;
          }
          return updatedRow;
        });
        setData(updatedData);
        setgridData(updatedData);
        // SetButtonClick("N")
      }
    }
  };
  const saveData = async () => {
    const oldData = allData;
    const newData = gridData;

    let updPara = utilFunction.transformDetailDataForDML(
      oldData ?? [],
      newData ?? [],
      ["SUB_LINE_ID"]
    );

    isErrorFuncRef.current = {
      data: {
        _isNewRow: false,
        DETAILS_DATA: {
          ...updPara,
        },
      },
    };
    const btnName = await MessageBox({
      message: t("SaveData"),
      messageTitle: t("Confirmation"),
      buttonNames: ["Yes", "No"],
      icon: "CONFIRM",
      loadingBtnName: ["Yes"],
    });

    if (btnName === "Yes") {
      mutation.mutate({
        data: { ...isErrorFuncRef.current?.data },
      });
      setIsButtonClick(false);
    } else if (btnName === "No") {
      setgridData([]);
    }
  };
  return (
    <>
      <Dialog
        open={open}
        PaperProps={{
          style: {
            width: "100%",
            overflow: "auto",
          },
        }}
        maxWidth="lg"
        onKeyUp={(event) => {
          if (event.key === "Escape") {
            onClose();
          }
        }}
      >
        <FormWrapper
          key={"standingInstructionForm" + formMode}
          metaData={
            extractMetaData(
              StandingInstructionViewMetaData,
              formMode
            ) as MetaDataType
          }
          displayMode={formMode}
          initialValues={{
            ...(currentData?.data ?? {}),
          }}
          onSubmitHandler={() => {}}
          formState={{ MessageBox: MessageBox, docCd: docCD }}
          formStyle={{ background: "white", height: "auto" }}
          onFormButtonClickHandel={onPopulateDataClick}
          ref={formRef}
        ></FormWrapper>
        {formMode !== "view" && (
          <GridWrapper
            key={"standingInsructionViewGridMetaData"}
            finalMetaData={populateGridData as GridMetaDataType}
            data={gridData.length !== 0 ? gridData : data}
            setData={setData}
            ref={gridRef}
          />
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "end",
            padding: "10px",
          }}
        >
          {formMode !== "view" && (
            <GradientButton
              disabled={
                gridData?.length === 0 || mutation?.isLoading || !isButtonClick
              }
              onClick={saveData}
            >
              Save & Close
            </GradientButton>
          )}
          <GradientButton onClick={onClose}>Close</GradientButton>
        </div>
        {/* </div> */}
      </Dialog>
    </>
  );
};
