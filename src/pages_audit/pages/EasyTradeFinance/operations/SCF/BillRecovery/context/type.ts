export interface StateType {
  activeStep: number;
  formData: object;
  isBackButton: boolean;
  billAmt: number;
  intAmt: number;
  penalAmt: number;
  refundAmt: number;
  marginAmt: number;
  recoveryType: "";
  intType: "";
  partRecovery: "";
  isVoucherDtl: boolean;
  isLastStep: boolean;
}

export interface ActionType {
  type: string;
  payload: any;
}

export interface ContextType {
  recoveryState: StateType;
  setActiveStep: any;
  setBillAmt: any;
}
