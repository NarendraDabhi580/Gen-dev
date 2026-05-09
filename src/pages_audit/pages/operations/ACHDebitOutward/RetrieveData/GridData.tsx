import {
  ActionTypes,
  extractGridMetaData,
  GridMetaDataType,
  ServerGridWrapper,
  usePopupContext,
} from "@acuteinfo/common-base";
import { Dialog } from "@mui/material";
import React, { useCallback, useRef, useState } from "react";
import { GridDataMetaData } from "./GridDataMetaData";
import * as API from "../api";
import { useMutation } from "react-query";
import { t } from "i18next";
import { enqueueSnackbar } from "notistack";

interface CommonFormProps {
  setDefaultData: any;
  importImageRef: any;
  handleDialogClose: any;
  myGridRef: any;
  formRef: any;
  screenFlag: string;
}

const GridData: React.FC<CommonFormProps> = ({
  setDefaultData,
  importImageRef,
  handleDialogClose,
  myGridRef,
  formRef,
  screenFlag,
}) => {
  const actions: ActionTypes[] = [
    {
      actionName: "view-detail",
      actionLabel: "View Detail",
      multiple: false,
      rowDoubleClick: true,
    },
    {
      actionName: "retrieve",
      actionLabel: "Retrieve",
      multiple: undefined,
      rowDoubleClick: false,
      alwaysAvailable: screenFlag !== "CONFIRMATION",
    },
    {
      actionName: "close",
      actionLabel: "Close",
      multiple: undefined,
      rowDoubleClick: false,
      alwaysAvailable: screenFlag === "CONFIRMATION",
    },
  ];

  const apiParamsRef = useRef<any>(null);
  const mutation = useMutation(
    ({ apiParams }: { apiParams?: any }) => API.getExtraACHDetails(apiParams), // 👈 ONLY payload goes to API
    {
      onError: (error: any, variables: any) => {
        let errorMsg = t("Unknownerroroccured");
        if (typeof error === "object") {
          errorMsg = error?.error_msg ?? errorMsg;
        }
        enqueueSnackbar(errorMsg, { variant: "error" });
        // CloseMessageBox();
      },

      onSuccess: (data, variables) => {
        const dataObj = data?.[0];
        const editInitialVal = {
          ...dataObj,
          AMEND_CD: dataObj?.AMEND_CD ?? "",
          AMEND_DT: dataObj?.AMEND_DT ?? "",
          AMEND_REASON_CD: dataObj?.AMEND_REASON_CD ?? "",
          MANDATE_FILE2: dataObj?.MANDATE_FILE2 ?? "",
          MANDATE_FILE1: dataObj?.MANDATE_FILE1 ?? "",
          MAX_AMT: dataObj?.MAX_AMT === "Y",
          CBS_SCHD: dataObj?.CBS_SCHD === "Y",
          AMEND: dataObj?.AMEND === "Y",
          NACH_TRN_TYPE: dataObj?.NACH_TRN_TYPE ?? "",
          MSG_ID: dataObj?.MSG_ID ?? "",
          MNDT_FRDT: dataObj?.MNDT_FRDT ?? "",
          TRAN_DT: dataObj?.TRAN_DT ?? "",
          BRANCH_CD: dataObj?.BRANCH_CD ?? "",
          ACCT_TYPE: dataObj?.ACCT_TYPE ?? "",
          ACCT_CD: dataObj?.ACCT_CD ?? "",
          ACCT_NM: dataObj?.ACCT_NM ?? "",
          MNDT_TYPE: dataObj?.MNDT_TYPE ?? "",
          UTILITY_CD: dataObj?.UTILITY_CD ?? "",
          BANK_PREFIX: dataObj?.BANK_PREFIX ?? "",
          UMRN: dataObj?.UMRN ?? "",
          EXEC_TYPE: dataObj?.EXEC_TYPE ?? "",
          FEQ_TYPE: dataObj?.FEQ_TYPE ?? "",
          START_DT: dataObj?.START_DT ?? "",
          VALID_UPTO_CNCL: dataObj?.VALID_UPTO_CNCL,
          VALID_UPTO: dataObj?.VALID_UPTO ?? "",
          AMOUNT: dataObj?.AMOUNT ?? "",
          MNDT_AMOUNT: dataObj?.MNDT_AMOUNT ?? "",
          CATEGORY_CD: dataObj?.CATEGORY_CD ?? "",
          DEST_BANK_IIN: dataObj?.DEST_BANK_IIN ?? "",
          DEST_ACCT_NO: dataObj?.DEST_ACCT_NO ?? "",
          DEST_ACCT_NM: dataObj?.DEST_ACCT_NM ?? "",
          DEST_ACCT_TYPE: dataObj?.DEST_ACCT_TYPE ?? "",
          SCHEME_TYPE: dataObj?.SCHEME_TYPE ?? "",
          DEST_AREA_PHNO: dataObj?.DEST_AREA_PHNO ?? "",
          DEST_PHNO: dataObj?.DEST_PHNO ?? "",
          DEST_CNTRY_CD: dataObj?.DEST_CNTRY_CD ?? "",
          DEST_MOBNO: dataObj?.DEST_MOBNO ?? "",
          DEST_EMAIL_ID: dataObj?.DEST_EMAIL_ID ?? "",
          DEST_OTH_DTL: dataObj?.DEST_OTH_DTL ?? "",
          STATUS: dataObj?.STATUS ?? "",
          DEACTIVE_DT: dataObj?.DEACTIVE_DT ?? "",
          CANCEL_REASON_CD: dataObj?.CANCEL_REASON_CD ?? "",
          ACCEPTED: dataObj?.ACCEPTED ?? "",
          REASON_CD: dataObj?.REASON_CD ?? "",
          SCAN_ZIP: dataObj?.SCAN_ZIP ?? "",
          IMAGE_NM: dataObj?.IMAGE_NM ?? "",
          TRAN_CD: dataObj?.TRAN_CD ?? "",
          ENTERED_BRANCH_CD: dataObj?.ENTERED_BRANCH_CD ?? "",
          ENTERED_COMP_CD: dataObj?.ENTERED_COMP_CD ?? "",
        };
        setDefaultData(editInitialVal);
        handleDialogClose();
      },
    }
  );
  const mutationImage = useMutation(
    (imgBasicReq: { IMAGE_NM: string; IMAGE_TYPE: string }) =>
      API.getEditImage(imgBasicReq), // 👈 ONLY payload goes to API
    {
      onError: (error: any, variables: any) => {
        let errorMsg = t("Unknownerroroccured");
        if (typeof error === "object") {
          errorMsg = error?.error_msg ?? errorMsg;
        }
      },

      onSuccess: async (data, variables) => {
        if (!(data instanceof Blob) || !data.size) {
          return;
        }
        const buffer = await data.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        let binary = "";

        bytes.forEach((b) => (binary += String.fromCharCode(b)));

        if (data?.type === "application/octet-stream") {
          importImageRef.current = {
            ...importImageRef.current,
            TIF: btoa(binary),
          };
        } else {
          importImageRef.current = {
            ...importImageRef.current,
            JPG: btoa(binary),
          };
        }
        // importImageRef.current = data;
        // use BISS here for navigation, condition, state update etc.
      },
    }
  );

  const setCurrentAction = useCallback(
    async (data) => {
      if (data.name === "view-detail") {
        try {
          const apiData = data?.rows?.[0]?.data;
          const apiParams = {
            TRAN_CD: apiData?.TRAN_CD ?? "",
            ENTERED_BRANCH_CD: apiData?.ENTERED_BRANCH_CD ?? "",
            ENTERED_COMP_CD: apiData?.ENTERED_COMP_CD ?? "",
          };

          const JPGBasicReq: {
            IMAGE_NM: string;
            IMAGE_TYPE: string;
            ENTERED_BRANCH_CD: string;
            ENTERED_COMP_CD: string;
          } = {
            IMAGE_NM: apiData?.TRAN_CD ?? "",
            IMAGE_TYPE: "JPG",
            ENTERED_BRANCH_CD: apiData?.ENTERED_BRANCH_CD ?? "",
            ENTERED_COMP_CD: apiData?.ENTERED_COMP_CD ?? "",
          };
          const TIFBasicReq: {
            IMAGE_NM: string;
            ENTERED_BRANCH_CD: string;
            ENTERED_COMP_CD: string;
            IMAGE_TYPE: string;
          } = {
            IMAGE_NM: apiData?.TRAN_CD ?? "",
            IMAGE_TYPE: "TIF",
            ENTERED_BRANCH_CD: apiData?.ENTERED_BRANCH_CD ?? "",
            ENTERED_COMP_CD: apiData?.ENTERED_COMP_CD ?? "",
          };
          await mutationImage.mutateAsync(JPGBasicReq);
          await mutationImage.mutateAsync(TIFBasicReq);
          // await getSchedualMutation.mutateAsync({ apiParams });
          await mutation.mutateAsync({ apiParams });
        } catch (e) {
          console.log(e, "error");
        }
      } else if (data.name === "retrieve") {
        const data = await formRef?.current?.getFieldData();
        const payload = {
          FILTER_TYPE: data?.FLAG,
          NACH_TRN_TYPE: "ACHD",
          ...(data?.FLAG === "D"
            ? {
                FROM_DT: data?.FROM_DT ?? "",
                TO_DT: data?.TO_DT ?? "",
                STATUS: data?.STATUS ?? "",
                UMRN: data?.UMRN ?? "",
              }
            : {
                COMP_CD: data?.COMP_CD ?? "",
                BRANCH_CD: data?.BRANCH_CD ?? "",
                ACCT_TYPE: data?.ACCT_TYPE ?? "",
                ACCT_NM: data?.ACCT_NM ?? "",
                ACCT_CD: data?.ACCT_CD ?? "",
              }),
        };
        apiParamsRef.current = payload;
        // if (apiParamsData) {
        if (!apiParamsRef.current) return;
        myGridRef.current.fetchData(payload);
        // }
      } else if (data.name === "close") {
        handleDialogClose();
      }
    },
    [myGridRef?.current]
  );

  return (
    <div style={{ padding: "0px 10px 10px 10px" }}>
      <ServerGridWrapper
        dataGridKey={`ACHEntryGrid `}
        metaData={
          extractGridMetaData(GridDataMetaData, "view") as GridMetaDataType
        }
        getAPIFn={
          screenFlag === "CONFIRMATION"
            ? API.getACHListOnConfirmation
            : API.getACHList
        }
        getAPIReqPara={() => apiParamsRef.current}
        actions={actions}
        setAction={setCurrentAction}
        ref={myGridRef}
        autoFetch={screenFlag === "CONFIRMATION"}
      />
    </div>
  );
};

export default GridData;
