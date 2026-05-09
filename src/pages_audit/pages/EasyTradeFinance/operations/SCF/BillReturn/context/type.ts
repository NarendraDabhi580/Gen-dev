export interface StateType {
  activeStep: number;
  form1Data: object;
  oldformData: object;
  formData: object;
  grid4: object;
  grid5: object[];
  oldData3: object[];
  oldData4: object;
  isBackButton: boolean;
  billAmt: number;
  intAmt: number;
  penalAmt: number;
  refundAmt: number;
  marginAmt: number;
  recoveryType: "";
  intType: "";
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
