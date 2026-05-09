import React from "react";
import { Box, Typography, Chip } from "@mui/material";
import { useTranslation } from "react-i18next";
import { utilFunction } from "@acuteinfo/common-base"; // Adjust import path as needed
import { format } from "date-fns";

interface HeaderContentProps {
  isModal: boolean;
  formModalMode: string;
  state: any;
  locationState: any;
  rowData: any;
}

const InfoText: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Typography
    sx={{ mr: 3 }}
    color="inherit"
    variant="subtitle2"
    component="div"
  >
    {children}
  </Typography>
);

const HeaderContent: React.FC<HeaderContentProps> = ({
  isModal,
  formModalMode,
  state,
  locationState,
  rowData,
}) => {
  const { t } = useTranslation();
  const personalDetails = state?.retrieveFormDataApiRes?.["PERSONAL_DETAIL"];

  if (!personalDetails) return null;

  const { ACCT_NM, CUSTOMER_ID, PHOTO_SIGN, BRANCH_CD, ENTERED_DATE } =
    personalDetails;
  const locationData = locationState?.[0]?.data;

  const showBranchInfo =
    !state?.isFreshEntryctx &&
    state?.fromctx !== "new-draft" &&
    personalDetails;

  const getPhotoSignMessage = () => {
    if (PHOTO_SIGN === "P") return t("PhotoSignatureYetNotScanned");
    if (PHOTO_SIGN === "N") return t("PhotoSignatureConfirmationPending");
    return null;
  };

  const openDate =
    ENTERED_DATE &&
    format(utilFunction.getParsedDate(ENTERED_DATE), "dd/MM/yyyy");

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", width: "58rem", gap: 1 }}>
      {!isModal && ACCT_NM && formModalMode !== "new" && (
        <InfoText> {`${t("Name")}: ${ACCT_NM}`}</InfoText>
      )}

      {isModal && (
        <InfoText>
          {rowData?.CUSTOMER_TYPE === "C"
            ? t("LegalEntry")
            : t("IndividualEntry")}
        </InfoText>
      )}
      {isModal && CUSTOMER_ID && (
        <InfoText>
          {t("CkycInformation", {
            CUSTOMER_ID,
            ACCT_NM,
          })}
        </InfoText>
      )}

      {showBranchInfo && getPhotoSignMessage() && (
        <InfoText> {getPhotoSignMessage()}</InfoText>
      )}

      {!isModal && locationData?.MAKER && locationData?.CONFIRMED === "P" && (
        <InfoText>{`${t("ModifiedBy")}: ${locationData.MAKER}`}</InfoText>
      )}

      {!isModal &&
        locationData?.CONFIRMED_FLAG &&
        locationData?.CONFIRMED !== "Y" && (
          <InfoText>{locationData?.CONFIRMED_FLAG}</InfoText>
        )}
      {isModal && rowData?.CONFIRMED_FLAG && rowData?.CONFIRMED !== "Y" && (
        <InfoText>{rowData?.CONFIRMED_FLAG}</InfoText>
      )}

      {showBranchInfo && BRANCH_CD && (
        <InfoText>{t("OpenFromBranch", { BRANCH_CD })}</InfoText>
      )}

      {showBranchInfo && openDate && (
        <InfoText>
          {t("CkycOpeningDate", {
            openDate,
            interpolation: { escapeValue: false },
          })}
        </InfoText>
      )}
    </Box>
  );
};

export default React.memo(HeaderContent);
