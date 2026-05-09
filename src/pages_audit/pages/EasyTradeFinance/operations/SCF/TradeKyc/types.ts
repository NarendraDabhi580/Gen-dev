type FormMode = "new" | "edit" | "view";

export interface TradeKycFormData {
  CUSTOMER_ID: string;
  CUST_NM: string;
  CUSTOMER_NAME?: string;
  formMode: FormMode;
  TRAN_CD?: string;
}

export interface GridRow {
  SR_CD?: number;
  EFFECTIVE_DT?: string;
  COMMERCIAL_RATE?: number | string | null;
  DISB_DAYS?: number | string | null;
  TENOR_MAX_DAYS?: number | string | null;
  INT_TYPE?: string;
}
