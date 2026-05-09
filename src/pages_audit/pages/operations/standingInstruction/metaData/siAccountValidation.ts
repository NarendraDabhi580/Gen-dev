// ---------------------------------------------------
// TYPES

import { utilFunction } from "@acuteinfo/common-base";

// ---------------------------------------------------
export interface FormState {
  isSubmitting?: boolean;
  docCd?: string;
  MessageBox: (params: any) => Promise<string>;
  setDataOnFieldChange: (name: string, value: any) => void;
}

export interface AuthState {
  companyID?: string;
  workingDate?: string;
  role?: string;
  user?: {
    id?: string;
    branchCode?: string;
    baseBranchCode?: string;
  };
}

export interface DependentFieldMap {
  [key: string]: { value: any; optionData?: any[] };
}

export interface ValidationResult {
  [field: string]: {
    value: any;
    isFieldFocused?: boolean;
    ignoreUpdate?: boolean;
  };
}

// ---------------------------------------------------
// HELPERS
// ---------------------------------------------------
export const getVal =
  (fields: DependentFieldMap) =>
  (key: string): any =>
    fields?.[key]?.value ?? "";

export const padAccount = (
  value: string,
  optionData?: any[]
): string | undefined => {
  return utilFunction.getPadAccountNumber(value, optionData?.[0] ?? {});
};

// Generic MessageBox wrapper
export const showMessage =
  (formState: FormState) =>
  async (params: any): Promise<string> =>
    await formState.MessageBox(params);

// ---------------------------------------------------
// STATUS HANDLING
// ---------------------------------------------------
export interface StatusHandlerContext {
  item: any;
  reqData: any;
  getVal: (key: string) => any;
  formState: FormState;
  authState: AuthState;
  btn99?: string | null;
}

export const handleStatus = async (
  status: string,
  ctx: StatusHandlerContext
): Promise<{ returnVal?: any; btn99?: string | null }> => {
  const { item, formState, authState, reqData, getVal } = ctx;
  const show = showMessage(formState);

  switch (status) {
    case "999":
      await show({
        messageTitle: item.O_MSG_TITLE,
        message: item.O_MESSAGE,
        icon: "ERROR",
      });
      return { returnVal: "" };

    case "99": {
      const btnName = await show({
        messageTitle: item.O_MSG_TITLE,
        message: item.O_MESSAGE,
        icon: "CONFIRM",
        buttonNames: ["Yes", "No"],
      });

      return {
        btn99: btnName,
        returnVal: btnName === "No" ? "" : undefined,
      };
    }

    case "9":
      if (ctx.btn99 !== "No") {
        await show({
          messageTitle: item.O_MSG_TITLE,
          message: item.O_MESSAGE,
          icon: "WARNING",
        });
      }
      return { returnVal: "" };

    case "0":
      formState.setDataOnFieldChange("SHORTCUTKEY_REQPARA", {
        ACCT_NM: getVal("SI_SDT.ACCT_NM"),
        BRANCH_CD: reqData.DR_BRANCH_CD ?? reqData.BRANCH_CD,
        COMP_CD: authState?.companyID,
        ACCT_TYPE: reqData.DR_ACCT_TYPE ?? reqData.ACCT_TYPE,
        ACCT_CD: reqData.DR_ACCT_CD ?? reqData.ACCT_CD,
        SCREEN_REF: reqData.SCREEN_REF,
      });

      return { returnVal: item };

    default:
      return {};
  }
};

// ---------------------------------------------------
// LOOPS THROUGH STATUS ARRAY
// ---------------------------------------------------
export const processStatusList = async (
  list: any[],
  ctx: Omit<StatusHandlerContext, "item">
): Promise<any> => {
  let btn99: string | null = null;
  let result: any = "";

  for (const item of list) {
    const status = item?.O_STATUS;

    const res = await handleStatus(status, { ...ctx, item, btn99 });

    if (res.btn99 !== undefined) btn99 = res.btn99;
    if (res.returnVal !== undefined) result = res.returnVal;
  }

  return result;
};
