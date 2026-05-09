export const handleAccountCodeKeyDown = (
  e,
  dependent,
  authState,
  formState,
  setFieldDataFn,
  setDialogState
) => {
  const { acctDtlReqPara } = formState || {};
  const { name = "", value = "" } = e.target || {};

  const fieldName = name.split(/[./]/).pop();
  const acctObj = acctDtlReqPara?.[fieldName];

  const payload = {
    BRANCH_CD: dependent?.[acctObj?.BRANCH_CD]?.value || "",
    ACCT_TYPE: dependent?.[acctObj?.ACCT_TYPE]?.value || "",
    ACCT_CD: value || "",
    COMP_CD: authState?.companyID || "",
    SCREEN_REF: acctObj?.SCREEN_REF || "",
  };

  const openDialog = (dialogKey) => {
    if (payload?.ACCT_TYPE && value)
      setDialogState((prevState) => ({
        ...prevState,
        acctData: { ...payload },
        [dialogKey]: true,
      }));
  };

  const keyActions = {
    F6: () => payload?.ACCT_CD && openDialog("isAcctMstOpen"),
    F9: () => openDialog("isPhotoSignOpen"),
    F5: () =>
      payload?.ACCT_TYPE &&
      setDialogState((prevState) => ({
        ...prevState,
        acctData: { ...payload },
        isSearchAcctOpen: true,
        setValueOnDoubleClick: setFieldDataFn,
      })),
    J: () => e.ctrlKey && openDialog("isJointDtlOpen"),
    F4: () => e.shiftKey && openDialog("isAcctDtlOpen"),
  };

  const key = e.key.toUpperCase();
  if (keyActions[key]) {
    e.preventDefault();
    keyActions[key]();
  }
};
export const handleCustomerIDCodeKeyDown = (
  e,
  dependent,
  authState,
  formState,
  setFieldDataFn,
  setDialogState
) => {
  const keyActions = {
    F5: () =>
      setDialogState((prevState) => ({
        ...prevState,
        isCustomerDtlOpen: true,
        setValueOnDoubleClick: setFieldDataFn,
      })),
  };

  const key = e.key.toUpperCase();
  if (keyActions[key]) {
    e.preventDefault();
    keyActions[key]();
  }
};
