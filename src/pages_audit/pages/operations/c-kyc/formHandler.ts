type FormHandlerCallbacks = {
  handleStepStatus: (args: { status: string; coltabvalue: any }) => void;
  handleColTabChange?: (tabIndex: number) => void;
  toPrevTab?: () => void;
  toNextTab?: () => void;
  handleUpdateLoader?: (loading: boolean) => void;
  handleCurrForm?: (args: { currentFormSubmitted: boolean | null }) => void;
  setFormStatus?: (status: any[]) => void;
};

type FormHandlerParams = {
  currentFormRefs: any[];
  formStatus: any[];
  colTabValue?: any;
  customerID?: string;
  lastActionFlag?: string;
  callbacks: FormHandlerCallbacks;
};

export const handleFormState = ({
  currentFormRefs,
  formStatus,
  colTabValue,
  customerID = "",
  lastActionFlag = "",
  callbacks,
}: FormHandlerParams) => {
  const {
    handleStepStatus,
    handleColTabChange,
    toPrevTab,
    toNextTab,
    handleUpdateLoader,
    handleCurrForm,
    setFormStatus,
  } = callbacks;

  if (
    !Boolean(currentFormRefs && currentFormRefs.length > 0) ||
    !Boolean(formStatus && formStatus.length > 0)
  )
    return;

  if (currentFormRefs.length === formStatus.length) {
    const unsubmittedForms = formStatus.filter((form) => !Boolean(form));
    const submitted = unsubmittedForms.length === 0;

    if (submitted) {
      if (lastActionFlag && lastActionFlag.startsWith("TabChange")) {
        const tabIndex = parseInt(lastActionFlag.split(" ")[1], 10);
        handleStepStatus({
          status: "completed",
          coltabvalue: colTabValue,
        });
        handleColTabChange?.(tabIndex);
      } else if (
        !customerID?.trim() &&
        !lastActionFlag?.startsWith("UpdateData")
      ) {
        handleStepStatus({
          status: "completed",
          coltabvalue: colTabValue,
        });
        lastActionFlag?.startsWith("savePre") ? toPrevTab?.() : toNextTab?.();
      } else {
        handleStepStatus({
          status: "completed",
          coltabvalue: colTabValue,
        });
      }
    }

    handleUpdateLoader?.(false);
    handleCurrForm?.({ currentFormSubmitted: submitted });
    setFormStatus?.([]);
  } else {
    handleCurrForm?.({
      currentFormSubmitted: null,
    });
    setFormStatus?.([]);
    handleStepStatus({
      status: "error",
      coltabvalue: colTabValue,
    });
  }
};
