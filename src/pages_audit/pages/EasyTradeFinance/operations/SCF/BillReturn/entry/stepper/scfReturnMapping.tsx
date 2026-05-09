import { scfReturnMappingForm } from "../metadata/metadataForm";
import { useLocation } from "react-router-dom";
import { forwardRef, useContext, useEffect, useRef, useState } from "react";
import { SCFReturnContext } from "../../context/SCFBillReturn";
import { AuthContext } from "pages_audit/auth";

import {
  usePopupContext,
  extractMetaData,
  FormWrapper,
  MetaDataType,
  queryClient,
} from "@acuteinfo/common-base";
import { useQuery } from "react-query";
import * as API from "../api";
import { format } from "date-fns";

const ScfReturnMapping = forwardRef<any, any>(
  (
    {
      defaultView,
      sharing,
      flag,
      handleButtonDisable,
      formMetaData,
      initialVal,
      stepperRawData,
      docSubType,
      functionID,
      gridData,
      allStepData,
    },
    ref
  ) => {
    const { authState } = useContext(AuthContext);
    const { MessageBox } = usePopupContext();
    const { state: rows } = useLocation();
    const [mergedInitialValues, setMergedInitialValues] = useState([]);
    const [daysResponse, setDaysResponse] = useState([]);
    const requiredData = stepperRawData?.[0]?.MANDATORY;

    const {
      recoveryState,
      dispatchCommon,
      tabRefs,
      setIntAmt,
      setPenalAmt,
      setRefundAmt,
      setMarginAmt,
      setIntType,
    } = useContext(SCFReturnContext);
    const recoveryStateRef = useRef(recoveryState);

    useEffect(() => {
      recoveryStateRef.current = recoveryState;
    }, [recoveryState]);

    const { data, isLoading } = useQuery<any, any>(
      ["getScfReturnMapData"],
      async () => {
        return await API.getScfReturnMapData({
          COMP_CD: rows?.ENTERED_COMP_CD ?? authState?.companyID ?? "",
          BRANCH_CD: rows?.ENTERED_BRANCH_CD ?? "",
          TRAN_CD: rows?.TRAN_CD ?? "",
          SR_CD: rows?.SR_CD ?? "",
        });
      },
      {
        enabled: Boolean(defaultView === "view"),
      }
    );

    const { data: realizMapping } = useQuery<any, any>(
      ["getRealizeMapping"],
      async () => {
        const mappingData = await API.getScfReaturnDataMapping({
          A_COMP_CD: authState?.companyID ?? "",
          A_BRANCH_CD: authState?.user?.branchCode ?? "",
          A_PARM: docSubType,
          A_TRAN_CD: rows?.TRAN_CD,
          A_DATE: authState?.workingDate ?? "",
          A_FUNCTION: functionID,
        });

        if (mappingData && mappingData.length > 0) {
          const processedData: any = await Promise.all(
            mappingData.map(async (item) => {
              const daysResponse = await API.getTFIntDays({
                COMP_CD: authState?.companyID ?? "",
                A_FROM_DT: format(new Date(item.TRAN_DT), "dd/MMM/yyyy") ?? "",
                A_TO_DT: format(new Date(item.DUE_DATE), "dd/MMM/yyyy") ?? "",
                A_PARM: docSubType,
                A_FUNCTION: functionID,
                A_INT_TYPE: item.INT_TYPE,
              });

              return {
                ...item,
                DAYS: daysResponse?.DAYS || 0,
              };
            })
          );

          setDaysResponse(
            processedData.map((d) => ({ TRAN_CD: d.TRAN_CD, DAYS: d.INT_DAYS }))
          );

          return processedData;
        }
        return mappingData;
      },
      {
        enabled: Boolean(defaultView === "new"),
      }
    );

    let convertedArray;
    if (realizMapping && realizMapping.length > 0) {
      convertedArray = realizMapping.map((item) => {
        const dueDate = new Date(item.DUE_DATE);
        const todayDate = new Date(authState.workingDate);
        let isIntType = "";
        let refPenIntText = "";

        if (dueDate === todayDate) {
          isIntType = "N"; // No interest
        } else if (dueDate < todayDate) {
          isIntType = "P"; // Penal interest
          refPenIntText = "Penal Int.";
        } else {
          isIntType = "R"; // Refund interest
        }
        return {
          TRAN_CD: item.TRAN_CD,
          TRAN_DT: item.TRAN_DT,
          TRAN_TYPE: item.TRAN_TYPE,
          PUR_LODGE_DT: item.TRAN_DT,
          RECOVERY_DT: item.TRAN_DT,
          DUE_DATE: dueDate,
          AMOUNT: item.R_AMOUNT,
          RE_AMOUNT: "",
          UPFRONT_INT: item.INTEREST_AMT,
          REF_PEN_INT: "",
          DAYS: item.INT_DAYS ?? "",
          MARGIN_AMT: item.MARGIN_AMT,
          INT_RATE: item.INT_RATE,
          PENAL_INT_RATE: item.PENAL_INT,
          INR_AMOUNT: "",
          INT_TYPE: isIntType,
          REF_SR_CD: item.SR_CD,
          FR_INT_AMT: "",
          FR_CHARGE_AMT: "",
          OS_AMOUNT: item.R_AMOUNT,
          ORG_MARGIN: item.MARGIN_AMT,
          REMARK: "",
          OVERDUE_INT: item.MONTH_INT,
          DISB_INT_TYPE: item.INT_TYPE,
          INTEREST_AMT: item.INTEREST_AMT,
        };
      });
    }

    useEffect(() => {
      return () => {
        queryClient.removeQueries(["getScfReturnMapData"]);
        queryClient.removeQueries(["getRealizeMapping"]);
        queryClient.removeQueries(["getSCFGeneralDTL"]);
      };
    }, []);

    const onAPPSubmitHandler = async (
      data: any,
      displayData,
      endSubmit,
      setFieldError,
      actionFlag,
      hasError
    ) => {
      endSubmit(true);
      if (hasError) {
        tabRefs.current = false;
        return;
      } else {
        const currentRecovery = recoveryStateRef.current; // ✅ always the latest

        if (flag === "addMode") {
          const totalReAmount = data.REA_MAP_DTL.reduce(
            (sum, item) => sum + parseFloat(item.RE_AMOUNT || 0),
            0
          );

          if (Number(totalReAmount) !== Number(currentRecovery.billAmt)) {
            const btOK = await MessageBox({
              messageTitle: "Validation Failed",
              message: `Total Recovery Map Amount ${Number(
                totalReAmount
              )} should be equal to Recovery Amount : ${Number(
                currentRecovery.billAmt
              )}`,
              buttonNames: ["Ok"],
              icon: "ERROR",
            });
            if (btOK === "Ok") {
              tabRefs.current = false;
              return;
            }
          }
          const totalFrIntAmt = data.REA_MAP_DTL.reduce(
            (sum, item) => sum + parseFloat(item.FR_INT_AMT || 0),
            0
          );
          const IntTypes = data.REA_MAP_DTL?.[0]?.INT_TYPE;
          const totalMarginAmt = data.REA_MAP_DTL.reduce(
            (sum, item) => sum + parseFloat(item.MARGIN_AMOUNT || 0),
            0
          );
          const refundIntAmt = data.REA_MAP_DTL.reduce(
            (sum, item) => sum + parseFloat(item.REFUND_INT_AMT || 0),
            0
          );
          setIntAmt(totalFrIntAmt);
          setIntType(IntTypes);
          setRefundAmt(refundIntAmt);
          setMarginAmt(totalMarginAmt);
          tabRefs.current = true;
        } else if (flag === "editMode") {
          dispatchCommon("commonType", {
            oldformData: data,
          });
        }
      }
    };

    const updatedAddLCDtl = {
      ...scfReturnMappingForm,
      fields: scfReturnMappingForm.fields.map((field) => {
        if (requiredData === "N") {
          return {
            ...field,
            required: false,
            schemaValidation: {},
          };
        }
        return field;
      }),
    };

    useEffect(() => {
      if (
        Array.isArray(initialVal?.REA_MAP_DTL) &&
        initialVal?.REA_MAP_DTL?.length > 0
      ) {
        setMergedInitialValues(initialVal?.REA_MAP_DTL);
      } else {
        setMergedInitialValues(convertedArray);
      }
    }, [initialVal?.REA_MAP_DTL, realizMapping]);

    return (
      <>
        <FormWrapper
          key={"SCFReaMapping" + defaultView + mergedInitialValues + data}
          metaData={
            extractMetaData(updatedAddLCDtl, defaultView) as MetaDataType
          }
          displayMode={defaultView}
          onSubmitHandler={onAPPSubmitHandler}
          formState={{
            sharing: sharing,
            MessageBox: MessageBox,
            authState: authState,
            handleButtonDisable: handleButtonDisable,
            docSubType: docSubType,
            FUNCITON_TYPE: functionID,
            daysResponse,
          }}
          initialValues={
            defaultView === "view"
              ? { REA_MAP_DTL: data || [] }
              : {
                  REA_MAP_DTL: mergedInitialValues,
                }
          }
          formStyle={{
            background: "white",
            padding: "10px 10px 0px 10px",
            border: "1px solid var(--theme-color4)",
            borderRadius: "10px",
            boxShadow:
              "0px 2px 1px -1px rgba(0,0,0,0.2), 0px 1px 1px 0px rgba(0,0,0,0.14), 0px 1px 3px 0px rgba(0,0,0,0.12)",
          }}
          ref={ref}
          hideHeader={false}
        >
          {({ isSubmitting, handleSubmit }) => <> </>}
        </FormWrapper>
      </>
    );
  }
);
export default ScfReturnMapping;
