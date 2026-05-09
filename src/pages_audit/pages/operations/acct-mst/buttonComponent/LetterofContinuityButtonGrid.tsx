import { useContext, useRef } from "react";
import { AuthContext } from "pages_audit/auth";
import { useTranslation } from "react-i18next";
import { Dialog } from "@mui/material";
import { LetterOfContinuityButtonColumn } from "../buttonMetadata/letterOfContBtnGridMetadata";
import { AcctMSTContext } from "../AcctMSTContext";
import AgGridTableWrapper from "components/AgGridTableWrapper";
import { validateGridAndGetData } from "components/agGridTable/utils/helper";
import { LoaderPaperComponent, utilFunction } from "@acuteinfo/common-base";
import _ from "lodash";
export const LetterOfContinuityButtonGrid = ({
  handleDialogClose,
  btnData,
  handleDialogOpen,
}) => {
  const { AcctMSTState, UpdBtnDataonSavectx, handleBtnDataonSavectx } =
    useContext(AcctMSTContext);
  const { authState } = useContext(AuthContext);
  const gridApi = useRef<any>();
  const { t } = useTranslation();

  const SubmitHandler = async () => {
    const result = validateGridAndGetData(gridApi);
    const isError = result?.isError ?? false;
    if (isError) {
      return;
    } else {
      const data = result?.rowData ?? [];
      UpdBtnDataonSavectx(data, "LETTER_OF_CONTINUITY");
      const UpdatedData = data?.map(({ ...item }) => {
        const sanitizedItem = Object?.fromEntries(
          Object?.entries(item)?.map(([key, value]) => [
            key,
            value === undefined ? "" : value,
          ])
        );
        return {
          LETTER_DP_FLAG: sanitizedItem?.LETTER_DP_FLAG ?? "",
          LC_START_DT: sanitizedItem?.LC_START_DT ?? "",
          LC_PERIOD_CD: sanitizedItem?.LC_PERIOD_CD ?? "",
          LC_PERIOD_NO: sanitizedItem?.LC_PERIOD_NO ?? "",
          LC_DUE_DT: sanitizedItem?.LC_DUE_DT ?? "",
          DOC_VALUE: sanitizedItem?.DOC_VALUE ?? "0",
          SR_CD: sanitizedItem?.SR_CD ?? "",
          J_TYPE: sanitizedItem?.J_TYPE ?? "",
        };
      });
      const OldData =
        AcctMSTState?.retrievebtnDataApiRes?.LETTER_OF_CONTINUITY_DTL?.map(
          ({ ...item }) => {
            return {
              LETTER_DP_FLAG: item?.LETTER_DP_FLAG ?? "",
              LC_START_DT: item?.LC_START_DT ?? "",
              LC_PERIOD_CD: item?.LC_PERIOD_CD ?? "",
              LC_PERIOD_NO: item?.LC_PERIOD_NO ?? "",
              LC_DUE_DT: item?.LC_DUE_DT ?? "",
              DOC_VALUE: item?.DOC_VALUE ?? "",
              SR_CD: item?.SR_CD ?? "",
              J_TYPE: item?.J_TYPE ?? "",
            };
          }
        );
      const TemplateData = {
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: AcctMSTState?.rowBranchCodectx
          ? AcctMSTState?.rowBranchCodectx
          : authState?.user?.branchCode ?? "",
        ACCT_TYPE: AcctMSTState?.accTypeValuectx,
        ACCT_CD: AcctMSTState?.acctNumberctx,
        REQ_CD: AcctMSTState?.req_cd_ctx ?? "",
        REQ_FLAG: AcctMSTState?.acctNumberctx ? "E" : "F",
      };
      let newData: any = UpdatedData ?? [];
      let oldData = OldData ?? [];
      let maxSRCD =
        oldData?.reduce((max, item) => {
          const srCdNum = parseInt(item?.SR_CD, 10);
          return !isNaN(srCdNum) && srCdNum > max ? srCdNum : max;
        }, 0) ?? 0;
      newData?.forEach((item) => {
        if (!item?.SR_CD || item?.SR_CD === "") {
          maxSRCD += 1;
          item.SR_CD = String(maxSRCD);
        }
      });
      let FinalReq = {};
      const transformed2 = utilFunction?.transformDetailDataForDML(
        oldData,
        newData,
        ["SR_CD"]
      );
      if (AcctMSTState?.formmodectx === "new") {
        const mergeData = newData?.map((item) => ({
          ...item,
          ...TemplateData,
          IsNewRow: true,
        }));
        FinalReq["LETTER_OF_CONTINUITY_DTL"] = [mergeData];
        handleBtnDataonSavectx(FinalReq);
        handleDialogClose();
      } else {
        const mergeData = {
          ...transformed2,
          ...TemplateData,
          IsNewRow: false,
        };
        const hasChanges =
          (mergeData?.isNewRow && mergeData?.isNewRow?.length > 0) ||
          (mergeData?.isUpdatedRow && mergeData?.isUpdatedRow?.length > 0) ||
          (mergeData?.isDeleteRow && mergeData?.isDeleteRow?.length > 0);
        if (hasChanges) {
          FinalReq["LETTER_OF_CONTINUITY_DTL"] = [mergeData];
        } else {
          FinalReq["LETTER_OF_CONTINUITY_DTL"] = [];
        }
        handleBtnDataonSavectx(FinalReq);
        handleDialogClose();
      }
    }
  };
  const handleAddNewRow = () => {
    const result = validateGridAndGetData(gridApi);
    const isError = result?.isError ?? false;
    if (isError) {
      return;
    } else {
      gridApi.current.applyTransaction({
        add: [{ LETTER_DP_FLAG: "L", J_TYPE: "L   " }],
      });
    }
  };
  const gridData =
    AcctMSTState?.UpdDatactx?.["LETTER_OF_CONTINUITY_DTL"] ||
    AcctMSTState?.retrievebtnDataApiRes?.["LETTER_OF_CONTINUITY_DTL"] ||
    AcctMSTState?.btnDatactx?.["LETTER_OF_CONTINUITY_DTL"];
  const agGridProps = {
    id: "letterOfContinuityButtonGrid",
    columnDefs: LetterOfContinuityButtonColumn.columns(),
    rowData: gridData,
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
        {btnData?.isLoading ? (
          <LoaderPaperComponent />
        ) : (
          <AgGridTableWrapper
            agGridProps={agGridProps}
            gridConfig={LetterOfContinuityButtonColumn?.gridConfig}
            getGridApi={gridApi}
            gridContext={{
              authState,
              mode: AcctMSTState?.formmodectx ?? "new",
            }}
            autoSelectFirst={true}
            defaultView={"new"}
            buttons={[
              {
                label: t("SaveClose"),
                onClick: SubmitHandler,
                disabled: AcctMSTState?.formmodectx === "view",
              },
              { label: t("Close"), onClick: handleDialogClose },
            ]}
            isNewButtonVisible={AcctMSTState?.formmodectx !== "view"}
            handleAddNewRow={handleAddNewRow}
          />
        )}
      </Dialog>
    </>
  );
};
