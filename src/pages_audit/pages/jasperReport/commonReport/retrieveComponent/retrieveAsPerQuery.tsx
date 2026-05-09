import {
  FormWrapper,
  GradientButton,
  InitialValuesType,
  MetaDataType,
  SubmitFnType,
  usePopupContext,
} from "@acuteinfo/common-base";
import React, { useContext, useEffect, useRef, useState } from "react";
import { AuthSDK } from "registry/fns/auth";
import { Box, CircularProgress, Dialog } from "@mui/material";
import { t } from "i18next";
import { getdocCD } from "components/utilFunction/function";
import { AuthContext } from "pages_audit/auth";
import { useLocation } from "react-router-dom";
import { format } from "date-fns";

export const AsPerQuery = ({
  open,
  handleClose,
  loginState,
  retrievalParaValues,
  defaultData,
  retrievalType,
  metaData,
}) => {
  const { MessageBox } = usePopupContext();
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const submitFormRef = useRef<any>(null);
  const [formData, setFormData] = useState<any>(metaData);
  useEffect(() => {
    if (metaData?.fields?.length) {
      const updatedFields: any = [];

      for (const item of metaData.fields) {
        let updated: any = { ...item };

        if (typeof item?.validate === "string") {
          updated.validate = new Function(
            "currentField",
            "dependentField",
            "formState",
            item.validate
          );
          // continue → move to next condition
        }

        if (typeof item?.shouldExclude === "string") {
          updated.shouldExclude = new Function(
            "currentField",
            "dependentField",
            "formState",
            item.shouldExclude
          );
          // continue
        }

        if (typeof item?.postValidationSetCrossFieldValues === "string") {
          updated.postValidationSetCrossFieldValues = new Function(
            "currentField",
            "formState",
            "authState",
            "dependentField",
            item.postValidationSetCrossFieldValues
          );
          // continue
        }

        if (typeof item?.setFieldLabel === "string") {
          updated.setFieldLabel = new Function(
            "dependentField",
            "currentField",
            item.setFieldLabel
          );
          // continue
        }
        if (typeof item?.options === "string") {
          const optionsFn = new Function(
            "dependentField",
            "formState",
            "currentField",
            "authState",
            "AuthSDK",
            item.options
          );

          updated.options = async () => {
            let resolvedData = await optionsFn(
              {},
              {},
              {},
              {},
              AuthSDK,
              undefined
            );

            if (
              Array.isArray(resolvedData) &&
              item?.optionLabel &&
              item?.optionValue
            ) {
              resolvedData = resolvedData?.map((data) => {
                return {
                  value: data[item?.optionValue] ?? "",
                  label: data[item?.optionLabel] ?? "",
                  ...(item?.isEnableDefaultVal && {
                    defaultValueFromApi:
                      data?.DEFAULT_VAL === "Y" ? data[item?.optionLabel] : "",
                  }),
                  ...data,
                };
              });
              return resolvedData;
            }
            return [];
          };
        }

        updatedFields.push(updated);
      }

      setFormData({ ...metaData, fields: updatedFields });
    }
  }, [metaData]);

  const onSubmitHandler: SubmitFnType = async (
    data: any,
    displayData,
    endSubmit
  ) => {
    if (data) {
      let colomnKeyLabel = metaData?.fields.reduce((acc, curr) => {
        acc[curr.name] = curr.label;
        return acc;
      }, {});

      const visibleInRetrievalKeys = {};
      const disableDeleteKeys = {};
      for (const {
        name,
        visibleInRetrieval,
        isDisableDelete,
      } of metaData?.fields ?? []) {
        visibleInRetrievalKeys[name] = visibleInRetrieval ?? true;
        disableDeleteKeys[name] = isDisableDelete ?? true;
      }

      const formatFieldValue = (rawValue: any, fieldName: string) => {
        const isDatePicker =
          metaData?.fields?.find((f) => f.name === fieldName)?.render
            ?.componentType === "datePicker";

        if (isDatePicker) {
          return rawValue
            ? format(new Date(rawValue ?? new Date()), "dd/MMM/yyyy")
            : "";
        }

        if (typeof rawValue === "boolean") {
          return rawValue ? "Y" : "N";
        }

        return rawValue;
      };

      const retrievalValues = Object.entries(data)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map((key: any, val) => {
          const rawValue = key?.[1];
          const formattedValue = formatFieldValue(rawValue, key?.[0]);

          return {
            id: key?.[0],
            value: {
              condition: "equal",
              value: formattedValue,
              // columnName: key?.[0],
              columnName: t(colomnKeyLabel[key?.[0]]) ?? "",
              visibleInRetrieval: visibleInRetrievalKeys[key?.[0]],
              isDisableDelete: disableDeleteKeys[key?.[0]],
            },
          };
        });
      retrievalParaValues(retrievalValues, data);

      endSubmit(true);
      handleClose();
    }
  };

  return (
    <Dialog
      open={open}
      PaperProps={{
        style: {
          maxWidth: "860px",
        },
      }}
      fullWidth={true}
      onKeyUp={(e) => {
        if (e.key === "Escape") {
          handleClose();
        }
      }}
    >
      <FormWrapper
        key={"retrieve-compo-asperquery"}
        metaData={formData as MetaDataType}
        formStyle={{
          background: "white",
        }}
        initialValues={defaultData as InitialValuesType}
        controlsAtBottom={true}
        onSubmitHandler={onSubmitHandler}
        formState={{
          MessageBox: MessageBox,
          docCD: docCD,
          acctDtlReqPara: {
            ACCT_CD: {
              ACCT_TYPE: "ACCT_TYPE",
              BRANCH_CD: "BRANCH_CD",
              SCREEN_REF: docCD ?? "",
            },
          },
        }}
        ref={submitFormRef}
      >
        {({ isSubmitting, handleSubmit }) => (
          <Box
            sx={{
              width: "100%",
              marginTop: "10px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <GradientButton
              onClick={handleSubmit}
              disabled={isSubmitting}
              color={"primary"}
              endIcon={isSubmitting ? <CircularProgress size={20} /> : null}
              shortcut="alt"
              eventKey="o"
            >
              {t("Ok")}
            </GradientButton>
            <GradientButton onClick={handleClose} shortcut="alt" eventKey="c">
              {t("Close")}
            </GradientButton>
          </Box>
        )}
      </FormWrapper>
    </Dialog>
  );
};
