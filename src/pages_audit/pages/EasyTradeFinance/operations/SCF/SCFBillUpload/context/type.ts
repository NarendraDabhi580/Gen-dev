export interface StateType {
  activeStep: number;
  formData: object;
  isBackButton: boolean;
  billAmt: number;
  isLastStep: false;
}

export interface ActionType {
  type: string;
  payload: any;
}

export interface ContextType {
  userState: StateType;
  setActiveStep: any;
  setBillAmt: any;
}
