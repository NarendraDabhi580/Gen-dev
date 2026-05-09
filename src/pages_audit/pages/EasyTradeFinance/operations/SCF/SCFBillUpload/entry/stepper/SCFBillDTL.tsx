import { SCFBillDTLMetadata } from "./metaData/metaDataForm";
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

const SCFBillDTL = forwardRef<any, any>(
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

    const { userState, setActiveStep, dispatchCommon, setFlag, tabRefs } =
      useContext(SCFBillContext);

    const { data, isLoading } = useQuery<any, any>(
      ["getSCFBillDTL"],
      async () => {
        return await API.getSCFBillDTL({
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
        queryClient.removeQueries(["getSCFBillDTL"]);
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
        }
      }
    };

    const updatedAddLCDtl = {
      ...SCFBillDTLMetadata,
      fields: SCFBillDTLMetadata.fields.map((field) => {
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
          key={"SCFBillDTL" + defaultView + retrieveData}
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
            CUSTOMER_ID: rows?.CUSTOMER_ID,
            A_PARM: rows?.DOC_SUB_TYPE,
            ACCT_BRANCH: rows?.BRANCH_CD,
            ACCT_TYPE: rows?.ACCT_TYPE,
            ACCT_CD: rows?.ACCT_CD,
          }}
          initialValues={
            defaultView === "view"
              ? { INVOICE_DTL: data || [] }
              : {
                  ...initialVal,
                  BILL_AMT: Number(userState?.billAmt),
                  INVOICE_DTL: initialVal?.INVOICE_DTL ?? [{}],
                }
          }
          formStyle={{
            background: "white",
            padding: "10px 10px 10px 10px",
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
export default SCFBillDTL;
