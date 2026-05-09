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
  isLastStep: boolean;
  discountAmt?: number;
}

export interface ActionType {
  type: string;
  payload: any;
}

export interface ContextType {
  userState: StateType;
  setActiveStep: any;
}
