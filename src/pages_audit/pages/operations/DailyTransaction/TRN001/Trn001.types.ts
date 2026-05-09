export type DenoTableDataType = {
  TRN_DTL: Array<any>;
  DENO_DTL: Array<{
    TYPE_CD: string;
    DENO_QTY: string;
    DENO_TRAN_CD: string;
    DENO_VAL: string;
    AMOUNT: string;
  }>;
  SCREEN_REF: string;
  ENTRY_TYPE: string;
};

export type FetchParameterType = Array<{
  PARA_24: string;
  CHQBK_TAB_ALLOW: string;
  DIS_SDC: string;
  VALUE_DT: string;
  PARA_722: string;
  SET_REMARKS: string;
  DENO_VALIDATION: string;
  DENO_WINDOW: string;
  REPORT_PERSONALIZATION_ID: string;
}>;

export type CashReceiptEntrysDataVariables = {
  COMP_CD: string;
  BRANCH_CD: string;
  USER_NAME: string;
  TRAN_DT: string;
  formData?: any;
};

export type CashReceiptEntrysDataResponse = any[];

export type Trn001Props = {
  screenFlag?: string;
};
