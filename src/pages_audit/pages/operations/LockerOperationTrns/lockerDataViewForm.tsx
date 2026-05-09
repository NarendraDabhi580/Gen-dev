import React, { useMemo } from "react";
import {
  Box,
  Typography,
  Grid,
  Paper,
  styled,
  LinearProgress,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import { getFormattedDate } from "components/agGridTable/utils/helper";

const FormContainer = styled(Paper)({
  padding: "10px 14px",
  backgroundColor: "#ffffff",
  borderRadius: "2px",
  border: "1px solid #dcdcdc",
  boxShadow: "none",
  fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
});

const FieldWrapper = styled(Box)({
  display: "flex",
  flexDirection: "column",
  width: "100%",
  padding: "0 2px",
  marginBottom: "8px",
});

const FieldLabel = styled(Typography)({
  fontSize: "12px",
  color: "#666666",
  fontWeight: 600,
  marginBottom: "2px",
  whiteSpace: "nowrap",
});

const DataBox = styled(Box)({
  display: "flex",
  alignItems: "center",
  height: "32px",
  backgroundColor: "#f9f9f9",
  borderRadius: "3px",
  border: "1px solid #cccccc",
  overflow: "hidden",
});

const Symbol = styled(Box)({
  padding: "0 8px",
  fontSize: "12px",
  color: "#555555",
  borderRight: "1px solid #e0e0e0",
  backgroundColor: "#f0f0f0",
  display: "flex",
  alignItems: "center",
  height: "100%",
});

const ValueText = styled(Typography, {
  shouldForwardProp: (p) => p !== "alignRight",
})<{ alignRight?: boolean }>(({ alignRight }) => ({
  padding: "0 10px",
  fontSize: "13px",
  color: "#333333",
  fontWeight: 500,
  flex: 1,
  textAlign: alignRight ? "right" : "left",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
}));

const formatCurrency = (val: any) => {
  const num = parseFloat(val);
  return isNaN(num)
    ? "0.00"
    : new Intl.NumberFormat("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(num);
};

const FormItem = ({ label, value, currency, isDate, alignRight, t }: any) => (
  <FieldWrapper>
    <FieldLabel>{t(label)}</FieldLabel>
    <DataBox>
      {currency && <Symbol>₹</Symbol>}
      <ValueText alignRight={alignRight}>
        {value || (currency ? "0.00" : "")}
      </ValueText>
      {isDate && (
        <Box sx={{ display: "flex", pr: 1, color: "#999" }}>
          <CalendarTodayIcon sx={{ fontSize: 14 }} />
        </Box>
      )}
    </DataBox>
  </FieldWrapper>
);

const LockerDataViewForm: React.FC<{ formData: any; isLoading: boolean }> = ({
  formData,
  isLoading,
}) => {
  const { t } = useTranslation();

  const layout = useMemo(
    () => [
      { label: "Type", key: "ACCT_TYPE", md: 0.6 },
      { label: "lockerNumber", key: "LOCKER_NO", md: 0.9 },
      { label: "ACNo", key: "ACCT_CD", md: 0.8 },
      { label: "AccountName", key: "ACCT_NM", md: 4.2 },
      { label: "OpenDate", key: "OP_DATE", md: 1.3, isDate: true },
      { label: "lockerSize", key: "SIZE_NM", md: 2.2 },
      { label: "keyNumber", key: "LOC_KEY_NO", md: 0.8 },
      { label: "DueDate", key: "INST_DUE_DT", md: 1.2, isDate: true },
      // Row 2
      { label: "ReferenceAccount", key: "REF_AC", md: 1.6 },
      {
        label: "referenceAccountBalance",
        key: "REF_AC_BAL",
        md: 1.9,
        currency: true,
      },
      { label: "totalRentPaid", key: "INST_RS", md: 1.5, currency: true },
      { label: "OpeningBalance", key: "LAST_BAL", md: 1.5, currency: true },
      { label: "ClosingBalance", key: "CONF_BAL", md: 1.5, currency: true },
      { label: "dueRent", key: "RENT_AMT", md: 1.5, currency: true },
      { label: "Add1", key: "ADD1", md: 3.5 },
      { label: "Add2", key: "ADD2", md: 3.5 },
      { label: "City", key: "CITY_CD", md: 2.5 },
      { label: "State", key: "STATE_CD", md: 2.5 },
      { label: "CustomerId", key: "CUSTOMER_ID", md: 1.5 },
      { label: "Contact", key: "CONTACT", md: 4 },
      { label: "PAN", key: "PAN_NO", md: 1 },
      { label: "Category", key: "CATEG_NM", md: 2.5 },
      { label: "keyEmboss", key: "INT_SKIP_FLAG", md: 1 },
      { label: "Mode", key: "ACCT_MODE", md: 3 },
      { label: "UniqueId", key: "UNIQUE_ID", md: 1.5 },
      { label: "FDDetail", key: "FD_DETAIL", md: 7.5 },
    ],
    []
  );

  return (
    <FormContainer elevation={0}>
      {isLoading && <LinearProgress color="secondary" />}
      <Grid container spacing={0.5}>
        {layout.map((f, i) => (
          <Grid item key={i} lg={f.md} xl={f.md} xs={12}>
            <FormItem
              t={t}
              label={f.label}
              currency={f.currency}
              isDate={f.isDate}
              alignRight={f.currency}
              value={
                f.isDate
                  ? getFormattedDate(formData?.[f.key] || "", "dd/MM/yyyy")
                  : f.currency
                  ? formatCurrency(formData?.[f.key])
                  : formData?.[f.key]
              }
            />
          </Grid>
        ))}
      </Grid>
    </FormContainer>
  );
};

export default LockerDataViewForm;
