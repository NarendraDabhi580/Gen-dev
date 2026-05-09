import { LoaderPaperComponent, usePopupContext } from "@acuteinfo/common-base";
import { Dialog, Paper } from "@mui/material";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { AuthContext } from "pages_audit/auth";
import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { GenSchdMetaData } from "./GenSchdMetaData";
import {
  setAgGridRowData,
  validateGridAndGetData,
} from "components/agGridTable/utils/helper";
import { getdocCD } from "components/utilFunction/function";
import { useLocation } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import { useMutation } from "react-query";
import * as API from "./api";

interface GenSchdProps {
  handleDialogClose: () => void;
  handleDialogOpen: boolean;
  formMode: string;
  amount: any;
  genSchedDataRef: any;
  editTimeData: any;
  newModeData: any;
  setOldSchedualData: (data: any) => void;
  loading: boolean;
}

const GenSchd: React.FC<GenSchdProps> = ({
  handleDialogClose,
  handleDialogOpen,
  formMode,
  amount,
  genSchedDataRef,
  editTimeData,
  newModeData,
  setOldSchedualData,
  loading,
}) => {
  const { authState } = useContext(AuthContext);
  const gridApi = useRef<any>();
  const { t } = useTranslation();
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [counter, setCounter] = React.useState(0);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const tempGenSchedRef = useRef<any[]>([]);
  const [loadingState, setLoadingState] = useState(false);
  const getSchedualMutation = useMutation(
    ({ apiParams }: { apiParams?: any }) => API.getGenSchedData(apiParams), // 👈 ONLY payload goes to API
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
        // setOldSchedualData(tempGenSchedRef?.current);
        let EditFilterData =
          genSchedDataRef?.current?.filter(
            (item: any) => item?.STATUS !== "P"
          ) || [];
        tempGenSchedRef.current = [...EditFilterData, ...data];
        setCounter((prev) => prev + 1);
      },
    }
  );
  const isLoading = loading || getSchedualMutation?.isLoading;
  useEffect(() => {
    if (handleDialogOpen) {
      setLoadingState(true);
      const data = genSchedDataRef?.current
        ? [...genSchedDataRef?.current]
        : [];
      // copy saved data (if any) into temp
      tempGenSchedRef.current = data;

      setCounter((prev) => prev + 1);
    }
  }, [handleDialogOpen]);

  const ArrayListSchedual = useMemo(
    () =>
      tempGenSchedRef?.current?.map((data: any) => {
        return {
          SR_CD: data?.SEQ_NO ?? data?.SR_CD ?? "",
          SCHEDULE_DT: data?.SCHEDULE_DATE ?? data?.SCHEDULE_DT ?? "",
          STATUS: data?.STATUS ?? "P",
          AMOUNT: data?.AMOUNT ?? amount ?? editTimeData?.AMOUNT ?? 0,
          PROCESS_FLAG: data?.PROCESS_FLAG ?? "N",
          PROCESS_DT: data?.PROCESS_DATE ?? data?.PROCESS_DT ?? "",
          PROCESS_REMARKS: data?.PROCESS_REMARKS ?? "",
        };
      }) || [],
    [counter]
  );

  const updatedData = useMemo(() => {
    return ArrayListSchedual;
  }, [ArrayListSchedual]);
  useEffect(() => {
    if (gridApi?.current && updatedData) setAgGridRowData(gridApi, updatedData);
    setLoadingState(false);
  }, [updatedData, gridApi?.current]);

  const agGridProps = useMemo(
    () => ({
      id: `gen-schd-grid`,
      columnDefs:
        GenSchdMetaData?.columns?.({
          authState,
          formState: {
            workingDate: authState?.workingDate ?? "",
            docCD: docCD ?? "",
            MessageBox,
          },
          formMode,
          updatedData,
        }) ?? [],
      rowData: updatedData,
    }),
    [authState, updatedData]
  );
  const SubmitHandler = () => {
    const data = validateGridAndGetData(gridApi);
    const isError = data?.isError ?? false;
    if (!data?.rowData || data?.rowData?.length === 0 || isError) {
      return;
    }
    genSchedDataRef.current = data?.rowData;
    handleDialogClose();
  };
  const handleRegenerate = async () => {
    const apiParamsDetails = await newModeData;
    const apiParams = {
      FEQ_TYPE: apiParamsDetails?.FEQ_TYPE ?? "",
      VALID_UPTO: apiParamsDetails?.VALID_UPTO ?? "",
      START_DT: apiParamsDetails?.START_DT ?? "",
      TRAN_CD: apiParamsDetails?.TRAN_CD || "0",
      ENTERED_BRANCH_CD: apiParamsDetails?.ENTERED_BRANCH_CD ?? "",
      ENTERED_COMP_CD: apiParamsDetails?.ENTERED_COMP_CD ?? "",
    };
    await getSchedualMutation.mutateAsync({ apiParams });
  };
  return (
    <>
      <Dialog
        open={handleDialogOpen}
        PaperProps={{
          style: {
            width: "70%",
            overflow: "auto",
            padding: "10px",
          },
        }}
        maxWidth="lg"
      >
        <AgGridTableWrapper
          agGridProps={agGridProps}
          gridConfig={GenSchdMetaData?.GridMetaDataType}
          getGridApi={gridApi}
          gridContext={{
            authState,
            mode: formMode,
          }}
          loading={isLoading || loadingState}
          autoSelectFirst={true}
          defaultView={formMode}
          buttons={[
            {
              label: t("Generate"),
              onClick: handleRegenerate,
              disabled: formMode === "view",
            },

            {
              label: t("SaveClose"),
              onClick: SubmitHandler,
              disabled: formMode === "view",
            },
            { label: t("Close"), onClick: handleDialogClose },
          ]}
          hideNewButton={true}
          // handleAddNewRow={handleAddNewRow}
        />
      </Dialog>
    </>
  );
};

export default React.memo(GenSchd);
