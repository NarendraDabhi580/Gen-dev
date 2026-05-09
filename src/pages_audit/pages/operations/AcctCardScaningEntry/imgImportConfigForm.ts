import { commonHeaderTypographyProps } from "pages_audit/pages/master/equitableMortgageMain/helper";
import { GeneralAPI } from "registry/fns/functions";

export const ConfigFormMetadata = {
  form: {
    name: "ConfigFormMetadata",
    label: "multipleImgCnfFormgLabel",
    resetFieldOnUnmount: false,
    validationRun: "onBlur",
    submitAction: "home",
    render: {
      ordering: "auto",
      container: {
        direction: "row",
        spacing: 0.5,
      },
      renderType: "simple",
      gridConfig: {
        item: {
          xs: 12,
          sm: 4,
          md: 4,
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
      datePicker: {
        fullWidth: true,
      },
    },
  },
  fields: [
    {
      render: {
        componentType: "autocomplete",
      },
      name: "ACCT_TYPE",
      label: "AccountType",
      placeholder: "AccountTypePlaceHolder",
      options: (dependentValue, formState, _, authState) => {
        return GeneralAPI.get_Account_Type({
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: authState?.user?.branchCode ?? "",
          USER_NAME: authState?.user?.id ?? "",
          DOC_CD: formState?.docCD ?? "",
        });
      },
      _optionsKey: "get_Account_Type",
      required: true,
      schemaValidation: {
        type: "string",
        rules: [{ name: "required", params: ["AccountTypeReqired"] }],
      },
      GridProps: {
        xs: 5,
        md: 4,
        sm: 4,
        lg: 4,
        xl: 4,
      },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "SLIP_CD",
      label: "fromPosition",
      placeholder: "fromPosition",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2.5, xl: 2.5 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "to",
      label: "to",
      placeholder: "to",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2.5, xl: 2.5 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "concateSequence",
      label: "concateSequence",
      placeholder: "concateSequence",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "concateCharacter",
      label: "concateCharacter",
      placeholder: "concateCharacter",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 4, xl: 4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "c1",
      label: "fromPosition",
      placeholder: "fromPosition",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2.5, xl: 2.5 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "c2",
      label: "to",
      placeholder: "to",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2.5, xl: 2.5 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "c3",
      label: "concateSequence",
      placeholder: "concateSequence",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "acConcateString",
      label: "acConcateString",
      placeholder: "acConcateString",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 4, xl: 4 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "a1",
      label: "fromPosition",
      placeholder: "fromPosition",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2.5, xl: 2.5 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "a2",
      label: "to",
      placeholder: "to",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 2.5, xl: 2.5 },
    },
    {
      render: {
        componentType: "textField",
      },
      name: "a3",
      label: "concateSequence",
      placeholder: "concateSequence",
      GridProps: { xs: 12, sm: 6, md: 4, lg: 3, xl: 3 },
    },
    {
      render: {
        componentType: "typography",
      },
      name: "FORM_NOTE",
      label: "multipleImgCnfFormNote",
      ignoreInSubmit: true,
      TypographyProps: commonHeaderTypographyProps,
      GridProps: {
        xs: 12,
        sm: 12,
        md: 12,
        lg: 12,
        xl: 12,
      },
    },
  ],
};
