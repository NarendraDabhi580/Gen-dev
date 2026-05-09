import { scfDiscountingDtl } from "./metaData/metaDataForm";
import { useLocation } from "react-router-dom";
import { forwardRef, useContext, useEffect, useMemo, useState } from "react";
import { PurchaseContext } from "../context/PurchaseForm";
import { AuthContext } from "pages_audit/auth";
import * as API from "../api";

import {
  InitialValuesType,
  usePopupContext,
  extractMetaData,
  FormWrapper,
  MetaDataType,
  queryClient,
  ClearCacheContext,
} from "@acuteinfo/common-base";
import { useQuery } from "react-query";
import { cloneDeep } from "lodash";

const ScfDiscountingDtl = forwardRef<any, any>(
  ({ defaultView, sharing, flag, handleButtonDisable, initialVal }, ref) => {
    const { authState } = useContext(AuthContext);
    const { MessageBox } = usePopupContext();
    const { state: rows } = useLocation();
    const [girdData, setGridData] = useState<any>([]);
    const { dispatchCommon, tabRefs, setDiscountAmt } =
      useContext(PurchaseContext);

    const { data: DiscountingDetail } = useQuery<any, any>(
      ["getScfDisData"],
      () =>
        API.getScfDispDisData({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          TRAN_CD: rows?.TRAN_CD ?? "",
          SR_CD: rows?.SR_CD ?? "",
        }),
      {
        keepPreviousData: true,
        enabled: defaultView === "view",
      }
    );

    useEffect(() => {
      return () => {
        queryClient.removeQueries(["getScfDisData"]);
      };
    }, []);

    useEffect(() => {
      if (DiscountingDetail?.[0]) {
        setGridData(DiscountingDetail?.[0]);
      } else {
        setGridData([]);
      }
    }, [DiscountingDetail?.[0]]);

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
          let newData = data;
          newData["ADV_INT"] = Boolean(newData["ADV_INT"]) ? "Y" : "N";
          const modifiedData = {
            ...newData,
          };

          dispatchCommon("commonType", {
            formData: modifiedData,
          });
        }
      }
    };

    // Use `initialVal` when provided; otherwise fall back to `rows`.
    const mergedInitialValues: InitialValuesType =
      initialVal && Object.keys(initialVal).length
        ? (initialVal as InitialValuesType)
        : (rows as InitialValuesType) || ({} as InitialValuesType);

    return (
      <>
        <FormWrapper
          key={"ScfDiscountDtls" + defaultView + girdData}
          metaData={
            extractMetaData(scfDiscountingDtl, defaultView) as MetaDataType
          }
          displayMode={defaultView}
          onSubmitHandler={onAPPSubmitHandler}
          formState={{
            sharing: sharing,
            MessageBox: MessageBox,
            authState: authState,
            handleButtonDisable: handleButtonDisable,
            MARGIN_RATE: rows,
            setDiscountAmt,
          }}
          formStyle={{
            background: "white",
            padding: "10px 10px 10px 10px",
            border: "1px solid var(--theme-color4)",
            borderRadius: "10px",
            boxShadow:
              "0px 2px 1px -1px rgba(0,0,0,0.2), 0px 1px 1px 0px rgba(0,0,0,0.14), 0px 1px 3px 0px rgba(0,0,0,0.12)",
          }}
          initialValues={
            defaultView === "view"
              ? { ...girdData }
              : (mergedInitialValues as InitialValuesType)
          }
          ref={ref}
          hideHeader={false}
        />
      </>
    );
  }
);
export default ScfDiscountingDtl;
