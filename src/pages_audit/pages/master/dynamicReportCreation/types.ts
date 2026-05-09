export type FormMode = "view" | "edit" | "new";

export interface QueryState {
  selectedRow: Record<string, any> | null;
  retrievedData: Record<string, any>[];
  gridData: Record<string, any>;
  expandEditor: boolean;
  currentQuery: string;
}

export type UpdateQueryState = <K extends keyof QueryState>(
  key: K,
  value: QueryState[K]
) => void;

export interface DynamicReportCreationFormProps {
  isDataChangedRef: React.MutableRefObject<boolean>;
  closeDialog: () => void;
  defaultView: string;
}

export interface DetailsDataGridProps {
  isLoading: boolean;
  rowData: Record<string, any>[];
  gridApi?: any;
  subGridApi?: any;
  formMode: FormMode;
  row?: Record<string, any>;
  xhbrReqDataRef: any;
  mutation: any;
}

export interface SubDetailsDataGridProps {
  rowData?: Record<string, any>;
  gridApi?: any;
  formMode: FormMode;
  selectedRow?: Record<string, any>;
  xhbrReqDataRef: any;
}

export interface VerifyQueryProps {
  isOpenDialogue: boolean;
  closeDialogue: () => void;
  selectedRow?: Record<string, any>;
  formMode: FormMode;
  gridApi?: any;
}

export interface SQLJsonEditorProps {
  value: string;
  onChange: (val: string) => void;
  mode?: "sql" | "json";
  title?: string;
  fontSize?: number;
  height?: string;
  expand?: boolean;
  onExpandChange?: (expand: boolean) => void;
}

export interface QueryRecordsGridProps {
  queryState: QueryState;
  updateQueryState: UpdateQueryState;
  handleClose: any;
  formMode: FormMode;
  selectedRow?: Record<string, any>;
  gridApi?: any;
  verifyQuery?: any;
}
