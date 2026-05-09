import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { CircularProgress, Dialog } from "@mui/material";
import {
  Alert,
  GradientButton,
  MasterDetailsForm,
  queryClient,
} from "@acuteinfo/common-base";
import { AuthContext } from "pages_audit/auth";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import { CustomerUpdateDetailsMetaData } from "./customerUpdateDetailsFormMetadata";
import { useQuery } from "react-query";
import * as API from "../../api";
import { t } from "i18next";
import { cloneDeep } from "lodash";
import { CkycContext } from "../../CkycContext";

interface CustUpdateDetailsProps {
  open: boolean;
  onClose: () => void;
  formMode?: any;
  custID?: string | number;
  gridMode?: string;
  modifyCustMutation?: any;
}

const CustUpdateDetails: React.FC<CustUpdateDetailsProps> = ({
  open,
  onClose,
  formMode,
  custID,
  gridMode = "",
  modifyCustMutation,
}) => {
  const { state, deepRemoveKeysIfExist, deepUpdateKeys } =
    useContext(CkycContext);
  const { authState } = useContext(AuthContext);
  const location: any = useLocation();
  const gridRef = useRef<any>(null);
  const docCD = getdocCD(location.pathname, authState?.menulistdata);
  const {
    data: dependecyDetails,
    isLoading: dependecyDetailsIsLoading,
    isFetching: dependecyDetailsIsFetching,
    isError: dependecyDetailsIsError,
    error: dependecyDetailsError,
  } = useQuery<any, any>(["getDependenciesData"], () =>
    API.getDependenciesData({
      CUSTOMER_ID: custID,
      COMP_CD: authState.companyID,
      WORKING_DATE: authState?.workingDate ?? "",
      USERNAME: authState?.user?.id ?? "",
      SCREEN_REF: docCD ?? "",
    })
  );
  const {
    data: updateField,
    isLoading: updateFieldlsIsLoading,
    isFetching: updateFieldlsIsFetching,
    isError: updateFieldlsIsError,
    error: updateFieldlsError,
  } = useQuery<any, any>(["getCustUpdateField"], () =>
    API.getCustUpdateField({
      CUSTOMER_ID: custID,
      COMP_CD: authState.companyID,
      SCREEN_REF: docCD ?? "",
    })
  );

  const onSubmitHandler = async ({ data }) => {
    const updateFields = updateField?.[0] ?? {};
    for (const key in updateFields) {
      if (!data.hasOwnProperty(key)) {
        data[key] = updateFields[key];
      }
    }
    for (const key in data) {
      if (key === "_OLDROWVALUE" && typeof data[key] === "object") {
        for (const innerKey in data[key]) {
          data[key][innerKey] =
            data[key][innerKey] === true
              ? "Y"
              : data[key][innerKey] === false
              ? "N"
              : data[key][innerKey];
        }
      } else {
        data[key] =
          data[key] === true ? "Y" : data[key] === false ? "N" : data[key];
      }
    }

    const gridData = gridRef?.current?.GetGirdData();
    const updatedGridData = gridData?.map((row) => {
      if (row.hasOwnProperty("SUBMIT")) {
        row["UPD"] = row["SUBMIT"];
        delete row["SUBMIT"];
      }
      return row;
    });
    const ACCT_CUST_AC_UPD_DTL = {
      ...data,
      CUSTOMER_ID: custID,
      _isNewRow: data?.FLAG === "INSDATA",
      DETAILS_DATA: { isNewRow: updatedGridData ?? [] },
    };

    const payload = {
      reqPara: { ...state?.finalUpdatedReq, ACCT_CUST_AC_UPD_DTL },
      state,
      save_flag:
        Boolean(state?.finalUpdatedReq?.PERSONAL_DETAIL) &&
        Object?.keys(state?.finalUpdatedReq)?.length === 1
          ? "D"
          : "F",
      authState,
      deepRemoveKeysIfExist,
      deepUpdateKeys,
    };

    modifyCustMutation?.mutate(payload);
  };

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getCustUpdateField"]);
      queryClient.removeQueries(["getDependenciesData"]);
    };
  }, []);
  const memoizedMetadata = useMemo(() => {
    const metadata = cloneDeep(CustomerUpdateDetailsMetaData);

    if (metadata?.masterForm) {
      metadata.masterForm.form.label =
        dependecyDetails?.[0]?.MSG ??
        `${t("DetailsofCustomer_id")} : ${custID}`;
    }
    const submitCol = metadata?.detailsGrid?.columns?.find(
      (column) => column?.accessor === "SUBMIT"
    );
    if (submitCol && gridMode === "view") submitCol.isReadOnly = () => true;
    return metadata;
  }, [dependecyDetails?.length, gridMode]);

  const anyLoading =
    updateFieldlsIsLoading ||
    dependecyDetailsIsLoading ||
    dependecyDetailsIsFetching ||
    updateFieldlsIsFetching ||
    modifyCustMutation?.isLoading;

  const showError =
    updateFieldlsIsError ||
    dependecyDetailsIsError ||
    modifyCustMutation?.isError;
  const errorMsg =
    dependecyDetailsError?.error_msg ||
    updateFieldlsError?.error_msg ||
    modifyCustMutation?.error?.error_msg ||
    t("Somethingwenttowrong");
  const errorDetail =
    dependecyDetailsError?.error_detail ||
    updateFieldlsError?.error_detail ||
    modifyCustMutation?.error?.error_detail ||
    "";

  return (
    <Dialog
      open={open}
      fullWidth
      onKeyUp={(event) => {
        if (event.key === "Escape") {
          onClose();
          modifyCustMutation?.reset?.();
        }
      }}
      PaperProps={{
        style: {
          width: "100%",
          overflow: "auto",
        },
      }}
      maxWidth="xl"
    >
      <div style={{ padding: "5px 10px" }}>
        {showError && (
          <Alert
            severity="error"
            errorMsg={errorMsg}
            errorDetail={errorDetail}
            color="error"
          />
        )}
        <MasterDetailsForm
          key={`CustomerUpdateDetails ${updateFieldlsIsLoading}${dependecyDetailsIsLoading}${dependecyDetailsIsFetching}${updateFieldlsIsFetching}${formMode}`}
          metaData={memoizedMetadata}
          initialData={{
            _isNewRow: false,
            ...(updateField?.[0] ?? {}),
            DETAILS_DATA: dependecyDetails ?? [],
          }}
          displayMode={anyLoading ? "view" : formMode}
          isLoading={anyLoading}
          onSubmitData={onSubmitHandler}
          ref={gridRef}
          formStyle={{
            background: "white",
            overflowY: "auto",
            overflowX: "hidden",
            padding: "5px",
            marginTop: "5px",
            border: "1px solid var(--theme-color1)",
            borderRadius: "8px",
          }}
        >
          {({ handleSubmit }) => (
            <>
              <GradientButton
                onClick={(event) => {
                  handleSubmit(event, "Save");
                }}
                disabled={gridMode === "view" || anyLoading}
                endIcon={
                  modifyCustMutation?.isLoading ? (
                    <CircularProgress size={20} />
                  ) : null
                }
                color={"primary"}
              >
                {t("Ok")}
              </GradientButton>
              <GradientButton
                onClick={() => {
                  onClose();
                  modifyCustMutation?.reset?.();
                }}
                color={"primary"}
                shortcut="alt"
                eventKey="c"
              >
                {t("Close")}
              </GradientButton>
            </>
          )}
        </MasterDetailsForm>
      </div>
    </Dialog>
  );
};
export default CustUpdateDetails;
