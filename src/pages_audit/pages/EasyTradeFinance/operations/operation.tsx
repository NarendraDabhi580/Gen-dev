import { lazy } from "react";
import { Routes, Route } from "react-router-dom";
import { SCFConfWrapper } from "../confirmations/confirmationGrid";

const ImportLCWrapper = lazy(
  () => import("./Import/LetterOfCredit/entry/tradepara")
);
const ScfDiscountingWrapper = lazy(
  () => import("./SCF/discounting/pbd/tradepara")
);
const SCFBILLWrapper = lazy(() => import("./SCF/SCFBillUpload/entry/scfpara"));
const ScfBillRecoveryWrapper = lazy(
  () => import("./SCF/BillRecovery/entry/scfRecoverypara")
);
const ScfBillReturnWrapper = lazy(
  () => import("./SCF/BillReturn/entry/scfReturnpara")
);

const CashierEntry = lazy(
  () =>
    import(
      "./FCNExchange/vaultExchange/cashierExchangeEntry/cashierExchangeEntry"
    )
);

const FCNCashierExchangeConfm = lazy(
  () =>
    import(
      "./FCNExchange/vaultExchange/cashierExchangeEntry/cashierEntryConfirmation/cashierExchangeConfirmation"
    )
);

const SdfEntryForm = lazy(() => import("./SCF/TradeKyc/TradeKycForm"));
const SdfKycComfim = lazy(() => import("./SCF/TradeKyc/confirmation/index"));

export const ETFOperationsMenu = () => {
  return (
    <Routes>
      <Route path="import-lc-entry/*" element={<ImportLCWrapper />} />
      <Route
        path="scf-discounting-pbd/*"
        element={
          <ScfDiscountingWrapper functionID={"PBD"} docSubType={"CHNF"} />
        }
      />
      <Route
        path="scf-discounting-sbd/*"
        element={
          <ScfDiscountingWrapper functionID={"SBD"} docSubType={"CHNF"} />
        }
      />
      <Route
        path="scf-discounting-aibd/*"
        element={
          <ScfDiscountingWrapper functionID={"AIBD"} docSubType={"CHNF"} />
        }
      />
      <Route
        path="scf-discounting-adbd/*"
        element={
          <ScfDiscountingWrapper functionID={"ADBD"} docSubType={"CHNF"} />
        }
      />

      <Route
        path="scf-pbd-confirm/*"
        element={
          <SCFConfWrapper
            screenFlag={"chnfPBDCNF"}
            docSubType={"CHNF"}
            functionID={"PBD"}
          />
        }
      />
      <Route
        path="scf-sbd-confirm/*"
        element={
          <SCFConfWrapper
            screenFlag={"chnfSBDCNF"}
            docSubType={"CHNF"}
            functionID={"SBD"}
          />
        }
      />
      <Route
        path="scf-aibd-confirm/*"
        element={
          <SCFConfWrapper
            screenFlag={"chnfAIBDCNF"}
            docSubType={"CHNF"}
            functionID={"AIBD"}
          />
        }
      />
      <Route
        path="scf-adbd-confirm/*"
        element={
          <SCFConfWrapper
            screenFlag={"chnfADBDCNF"}
            docSubType={"CHNF"}
            functionID={"ADBD"}
          />
        }
      />

      <Route
        path="scf-bill-upload-entry/*"
        element={<SCFBILLWrapper docSubType={"CHNF"} functionID={"BLU"} />}
      />

      <Route
        path="scf-bill-upload-confirm/*"
        element={
          <SCFConfWrapper
            screenFlag={"chnfBLUCNF"}
            docSubType={"CHNF"}
            functionID={"BLS"}
          />
        }
      />

      <Route
        path="scf-recovery-entry/*"
        element={
          <ScfBillRecoveryWrapper docSubType={"CHNF"} functionID={"R"} />
        }
      />
      <Route
        path="scf-recovery-confirm/*"
        element={
          <SCFConfWrapper
            screenFlag={"chnfRCNF"}
            docSubType={"CHNF"}
            functionID={"R"}
          />
        }
      />
      <Route
        path="scf-return-entry/*"
        element={
          <ScfBillReturnWrapper docSubType={"CHNF"} functionID={"RTN"} />
        }
      />
      <Route
        path="scf-return-confirm/*"
        element={
          <SCFConfWrapper
            screenFlag={"chnfRTNCNF"}
            docSubType={"CHNF"}
            functionID={"RTN"}
          />
        }
      />
      <Route path="FCNCashierExchange/*" element={<CashierEntry />} />
      <Route
        path="FCNCashierExchangeConf/*"
        element={<FCNCashierExchangeConfm />}
      />
      <Route path="scf-kyc-entry/*" element={<SdfEntryForm />} />
      <Route path="scf-kyc-confirmation/*" element={<SdfKycComfim />} />
    </Routes>
  );
};
