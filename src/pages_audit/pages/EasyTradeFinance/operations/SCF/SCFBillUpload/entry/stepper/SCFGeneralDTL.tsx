// import { SCFGeneralDTL } from "./metaData/metaDataForm";
import { SCFGeneralDTLMetadata } from "./metaData/metaDataForm";
import { useLocation } from "react-router-dom";
import {
  forwardRef,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { SCFBillContext } from "../../context/SCFBillForm";
import { AuthContext } from "pages_audit/auth";

import {
  InitialValuesType,
  usePopupContext,
  GradientButton,
  SubmitFnType,
  extractMetaData,
  utilFunction,
  FormWrapper,
  MetaDataType,
  queryClient,
} from "@acuteinfo/common-base";
import { useQuery } from "react-query";
import * as API from "./api/api";

const SCFGeneralDTL = forwardRef<any, any>(
  (
    {
      defaultView,
      sharing,
      flag,
      handleButtonDisable,
      formMetaData,
      initialVal,
      stepperRawData,
    },
    ref
  ) => {
    const { authState } = useContext(AuthContext);
    const { MessageBox } = usePopupContext();
    const { state: rows } = useLocation();
    const [Modes, setModes] = useState(defaultView);
    const myRef = useRef<any>(null);
    const [retrieveData, setRetrieve] = useState("");

    const requiredData = stepperRawData?.[0]?.MANDATORY;

    const {
      userState,
      setActiveStep,
      dispatchCommon,
      setFlag,
      tabRefs,
      setBillAmt,
    } = useContext(SCFBillContext);

    const { data, isLoading } = useQuery<any, any>(
      ["getSCFGeneralDTL"],
      async () => {
        return await API.getSCFGeneralDTL({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          TRAN_CD: rows?.TRAN_CD,
        });
      },
      {
        enabled: Boolean(rows?.TRAN_CD),
      }
    );

    useEffect(() => {
      if (data && data.length > 0) {
        setRetrieve("view");
      }
    }, [data]);

    useEffect(() => {
      return () => {
        queryClient.removeQueries(["getSCFGeneralDTL"]);
      };
    }, []);

    const onAPPSubmitHandler = (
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
        if (flag === "addMode") {
          tabRefs.current = true;
          setBillAmt(Number(data?.R_AMOUNT ?? 0));
        } else if (flag === "editMode") {
          dispatchCommon("commonType", {
            oldformData: data,
          });

          const finalData = {
            ...data,
            ALLOW_RELEASE: data?.ALLOW_RELEASE ? "Y" : "N",
            SIGN_VIEW: data?.SIGN_VIEW ? "Y" : "N",
            ALLOW_DOC_SIGN: data?.ALLOW_DOC_SIGN ? "Y" : "N",
            ACTIVE_FLAG: data?.ACTIVE_FLAG ? "Y" : "N",
            MULTI_APP_ACCESS: data?.MULTI_APP_ACCESS ? "Y" : "N",
          };
          let newData = {
            ...finalData,
          };
          let oldData = {
            ...rows?.[0]?.data,
          };
          let upd = utilFunction.transformDetailsData(newData, oldData);

          myRef.current = {
            data: {
              ...newData,
              ...upd,
              _isNewRow: false,
            },

            displayData,
            setFieldError,
          };
          const oldRowData = myRef.current?.data?._OLDROWVALUE;
          const updatedColumnsWithValues = {};
          if (myRef.current?.data?._UPDATEDCOLUMNS) {
            myRef.current.data._UPDATEDCOLUMNS.forEach((column) => {
              updatedColumnsWithValues[column] = newData[column];
            });
          }
          const FinalData = () => {
            return {
              USER_NAME: rows?.[0]?.data?.USER_NAME,
              AD_USER_NM: rows?.[0]?.data?.ADUSER_NAME,
              AD_PARA: rows?.[0]?.data?.AD_FLAG,
              ...updatedColumnsWithValues,
              _OLDROWVALUE: oldRowData,
              _UPDATEDCOLUMNS: myRef.current?.data?._UPDATEDCOLUMNS,
            };
          };
          dispatchCommon("commonType", {
            formData: FinalData(),
          });
        }
      }
    };

    const updatedAddLCDtl = {
      ...SCFGeneralDTLMetadata,
      fields: SCFGeneralDTLMetadata.fields.map((field) => {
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

    return (
      <>
        <FormWrapper
          key={"SCFGeneralDtl" + defaultView + retrieveData}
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
            REMITTANCE_CCY: rows?.REMITTANCE_CCY,
            CUSTOMER_ID: rows?.CUSTOMER_ID,
          }}
          initialValues={
            defaultView === "view"
              ? data?.[0] || {}
              : ({
                  ...initialVal,
                  PAYMENT_METHOD: String(rows?.PAYMENT_TYPE ?? "").trim(),
                  INVOICE_AMT: rows?.TRAN_BAL ?? "",
                  REMITTANCE_TYPE: "B",
                } as InitialValuesType)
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
          hideHeader={true}
        >
          {({ isSubmitting, handleSubmit }) => (
            <>
              {flag !== "viewMode" && flag !== "addMode" && (
                <>
                  {Modes === "edit" ? (
                    <>
                      <GradientButton
                        onClick={() => {
                          setModes("view");
                        }}
                        color={"primary"}
                      >
                        View
                      </GradientButton>
                    </>
                  ) : (
                    <>
                      <GradientButton
                        onClick={() => {
                          setModes("edit");
                        }}
                      >
                        Edit
                      </GradientButton>
                    </>
                  )}
                </>
              )}
            </>
          )}
        </FormWrapper>
      </>
    );
  }
);
export default SCFGeneralDTL;
