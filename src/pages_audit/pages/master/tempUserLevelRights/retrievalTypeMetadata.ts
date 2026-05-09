import { t } from "i18next";
import { getEmpUsrList } from "./api";

export const retrievalTypeMetadata = {
  form: {
    name: "retrievalTypeMetadata",
    label: "",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    render: {
      ordering: "auto",
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 12,
          md: 12,
          lg: 12,
          xl: 12,
        },
        container: {
          direction: "row",
          spacing: 0.5,
        },
      },
    },
    componentProps: {
      textField: {
        fullWidth: true,
      },
      numberFormat: {
        fullWidth: true,
      },
      autocomplete: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: {
        componentType: "autocomplete",
      },
      name: "USER_NM",
      label: "UserName",
      isFieldFocused: true,
      placeholder: "SSelectUserName",
      required: true,
      fullWidth: true,
      validationRun: "onChange",
      options: (dependentValue, formState, _, authState) => {
        return getEmpUsrList({
          COMP_CD: authState?.companyID,
          BRANCH_CD: authState?.user?.branchCode,
          USERROLE: authState?.role ?? "",
        });
      },
      _optionsKey: (_, formState, ___, authState) => {
        return [
          "getCommonTypeList",
          authState?.companyID,
          authState?.user?.branchCode,
          "DD",
        ];
      },
      enableVirtualized: true,
      AlwaysRunPostValidationSetCrossFieldValues: {
        alwaysRun: true,
        touchAndValidate: true,
      },
      postValidationSetCrossFieldValues: async (
        currentField,
        formState,
        authstate,
        depval
      ) => {
        const data = currentField?.optionData?.[0];

        if (data?.DEF_BRANCH_CD === "") {
          formState.MessageBox({
            messageTitle: "ValidationSuccessful",
            message: "userDefBranchNotFound",
            icon: "ERROR",
          });
          return;
        } else {
          const fieldMap = {
            BRANCH_NM: "BRANCH_NM",
            USER_ORG_LEVEL: "USER_LEVEL",
            ORG_GROUP_NAME: "GROUP_NAME",
            ORG_DR_CASH_LIMIT: "DR_CASH_LIMIT",
            ORG_CR_CASH_LIMIT: "CR_CASH_LIMIT",
            ORG_CR_CLG_CASH_LIMIT: "CR_CLG_LIMIT",
            ORG_DR_CLG_CASH_LIMIT: "DR_CLG_LIMIT",
            ORG_CR_TRF_LIMIT: "CR_TRF_LIMIT",
            ORG_DR_TRF_LIMIT: "DR_TRF_LIMIT",
            ORG_SIGN: "SIGN_VIEW",
            ORG_ACTIVE_FLAG: "ACTIVE_FLAG",
          };

          if (currentField?.value) {
            const result = Object.keys(fieldMap).reduce((acc, key) => {
              acc[key] = data?.[fieldMap[key]] ?? "";
              return acc;
            }, {} as any);

            result.SIGN_VIEW = data?.SIGN_VIEW === "Y";

            formState.setDataOnFieldChange("GRID_DATA", {
              ...result,
              ...data,
              USER_NAME: data.label,
              GROUP_NAME: "",
              USER_LEVEL: "",
              TEMP_BRANCH_CD: data?.DEF_BRANCH_CD ?? "",
              ENTERED_DATE: authstate.workingDate ?? "",
              FROM_DT: authstate.workingDate ?? "",
              TO_DT: authstate.workingDate ?? "",
              ENTRY_TYPE: "I",
              ALLOW_EDIT: "Y",
              SIGN_VIEW: "Y",
              ORG_BRANCH_CD: data?.DEF_BRANCH_CD ?? "",
              isNewRow: true,
            });
            return {
              DESCRIPTION: { value: currentField?.value ?? "" },
            };
          } else {
            const reset = Object.keys(fieldMap).reduce((acc, key) => {
              acc[key] = "";
              return acc;
            }, {} as any);
            formState.setDataOnFieldChange("GRID_DATA", {
              ...reset,
            });
            return {
              DESCRIPTION: {
                value: "",
              },
            };
          }
        }
      },
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2, xl: 2 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "DESCRIPTION",
      label: "",
      isReadOnly: true,

      GridProps: { xs: 12, sm: 6, md: 4, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "divider",
      },
      name: "DEVIDER",
      label: "",
      GridProps: { xs: 12, sm: 12, md: 12, lg: 12, xl: 12 },
    },
  ],
};
