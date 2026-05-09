import {
  Alert,
  FormWrapper,
  GradientButton,
  MetaDataType,
  queryClient,
  usePopupContext,
} from "@acuteinfo/common-base";
import { AppBar, Dialog, LinearProgress } from "@mui/material";
import React, { useContext, useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import { AuthContext } from "pages_audit/auth";
import { useQuery } from "react-query";
import { bottomGridData, getDefaultValue, topGridData } from "../api";
import { LinearProgressBarSpacer } from "components/common/custom/linerProgressBarSpacer";
import StickyHeadTable from "./multiSectionTable";
import { useLocation } from "react-router-dom";
import { getdocCD } from "components/utilFunction/function";
import { t } from "i18next";
import { AuthSDK } from "registry/fns/auth";
interface RetrieveCompoDProps {
  classes?: any;
  open: boolean;
  handleClose: () => void;
  loginState?: any;
  retrievalParaValues: (data: any, newData: any) => void;
  defaultData?: any;
  retrievalType?: string;
  metaData?: any;
}

function extractGridData(gridConfig, dataArray) {
  const result = {};
  if (gridConfig?.reqParameters) {
    for (const { accessorName, dataValue } of gridConfig.reqParameters) {
      result[accessorName] = dataArray
        .map((item) => item[dataValue] ?? "")
        .join(",");
    }
  }
  return result;
}

const RetrieveCompoD: React.FC<RetrieveCompoDProps> = ({
  classes,
  open,
  handleClose,
  loginState,
  retrievalParaValues,
  defaultData,
  retrievalType,
  metaData,
}) => {
  const myRef = useRef<any>(null);
  const reqDataRef = useRef<any>({ bottomSelectData: [], topSelectData: [] });
  const { MessageBox } = usePopupContext();
  const [formRefresh, setFormRefresh] = useState<any>(0);
  const { formVisible, buttonVisible, formMetadata, ...formConfigData } =
    metaData?.formConfig ?? {};

  const [formData, setFormData] = useState<any>(formMetadata);

  const { authState } = useContext(AuthContext);

  const {
    data: defaultDataValue,
    isLoading,
    isFetching,
    isError,
    error,
    isSuccess,
  } = useQuery<any, any, any>(
    ["getDefaultValue"],
    () =>
      getDefaultValue({
        GD_DATE: authState?.workingDate,
        API_URL: formConfigData?.defaultApiUrl,
      }),
    {
      enabled:
        typeof formConfigData?.defaultApiUrl === "string" &&
        formConfigData?.defaultApiUrl?.trim() !== "",
      onSuccess(data) {
        setFormRefresh(new Date());
      },
    }
  );

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["getDefaultValue"]);
    };
  }, []);

  useEffect(() => {
    if (formMetadata?.fields?.length) {
      const updatedFields: any = [];

      for (const item of formMetadata.fields) {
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

        if (typeof item?.setValueOnDependentFieldsChange === "string") {
          updated.setValueOnDependentFieldsChange = new Function(
            "dependentFields",
            "formState",
            "currentField",
            item.setValueOnDependentFieldsChange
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

      setFormData({ ...formMetadata, fields: updatedFields });
    }
  }, [formMetadata]);

  const actions = [
    {
      buttonName: "Ok",
      callback: (e) => {
        myRef.current?.handleSubmit(e, "Save");
      },
      shortcut: "alt",
      eventKey: "o",
    },
    {
      buttonName: "Close",
      callback: () => {
        handleClose();
      },
      shortcut: "alt",
      eventKey: "c",
    },
  ];

  const onSubmitHandler = (data: any, displayData, endSubmit) => {
    endSubmit(true);

    const topGridResult = extractGridData(
      metaData.topGridConfig,
      reqDataRef.current.topSelectData
    );
    const bottomGridResult = extractGridData(
      metaData.bottomGridConfig,
      reqDataRef.current.bottomSelectData
    );

    const visibleInRetrievalKeys = {};

    if (metaData?.formConfig?.formMetadata?.fields) {
      for (const { name, visibleInRetrieval } of metaData.formConfig
        .formMetadata.fields) {
        visibleInRetrievalKeys[name] = visibleInRetrieval ?? true;
      }
    }

    const allReqParameters = [
      ...(metaData?.topGridConfig?.reqParameters ?? []),
      ...(metaData?.bottomGridConfig?.reqParameters ?? []),
    ];
    for (const { accessorName, visibleInRetrieval } of allReqParameters) {
      visibleInRetrievalKeys[accessorName] = visibleInRetrieval ?? true;
    }

    if (
      reqDataRef.current.topSelectData?.length == 0 &&
      metaData?.topGridConfig?.isTopVisible &&
      metaData?.topGridConfig?.isSelctionRequiredT
    ) {
      MessageBox(metaData?.topGridConfig?.topMessageData);
    } else if (
      reqDataRef.current?.bottomSelectData == 0 &&
      metaData?.bottomGridConfig?.isBottomVisible &&
      metaData?.bottomGridConfig?.isSelctionRequiredB
    ) {
      MessageBox(metaData?.bottomGridConfig?.bottomMessageData);
    } else {
      let newData = { ...data, ...topGridResult, ...bottomGridResult };

      let colomnKeyLabel = metaData?.formConfig?.formMetadata?.fields.reduce(
        (acc, curr) => {
          acc[curr.name] = curr.label;
          return acc;
        },
        {}
      );

      const retrievalValues: any = Object.entries(newData)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map((key: any, val) => {
          const label = [
            ...(metaData?.topGridConfig?.reqParameters ?? []),
            ...(metaData?.bottomGridConfig?.reqParameters ?? []),
          ].find((item) => item.accessorName === key?.[0])?.displayLabel;

          const rawValue = key?.[1];

          let formattedValue;
          const isDatePicker =
            formMetadata?.fields?.find((f) => f.name === key?.[0])?.render
              ?.componentType === "datePicker";

          if (isDatePicker) {
            formattedValue = format(
              new Date(rawValue ?? new Date()),
              "dd/MMM/yyyy"
            );
          } else if (typeof rawValue === "boolean") {
            formattedValue = rawValue ? "Y" : "N";
          } else {
            formattedValue = rawValue;
          }

          return {
            id: key?.[0],
            value: {
              condition: "equal",
              value: formattedValue,
              // columnName: key?.[0],
              columnName: colomnKeyLabel[key?.[0]]
                ? t(colomnKeyLabel[key?.[0]])
                : t(label),
              // columnName: colomnKeyLabel[key?.[0]] ?? label,
              visibleInRetrieval: visibleInRetrievalKeys[key?.[0]],
            },
          };
        });

      retrievalParaValues(retrievalValues, newData);
      handleClose();
    }
  };

  return (
    <Dialog
      open={open}
      fullWidth={true}
      PaperProps={{
        style: {
          maxWidth: "700px",
          padding: "8px",
        },
      }}
      {...metaData?.dialogStyle}
    >
      <>
        {metaData?.topGridConfig?.isTopVisible && (
          <TopGridCompo
            reqDataRef={reqDataRef}
            metaData={metaData}
            defaultData={defaultData}
          />
        )}
        <div
          style={{
            display: formVisible ? "inherit" : "none",
          }}
        >
          <FormWrapper
            key={`retrieve-report-Form` + formRefresh}
            metaData={formData as MetaDataType}
            initialValues={defaultData}
            onSubmitHandler={onSubmitHandler}
            ref={myRef}
            formStyle={{
              ...formConfigData?.formStyle,
            }}
            formState={{ defaultDataValue: defaultDataValue }}
            hideHeader={true}
            {...formConfigData}
          ></FormWrapper>
        </div>

        {metaData?.bottomGridConfig?.isBottomVisible && (
          <BottomGridCompo
            reqDataRef={reqDataRef}
            metaData={metaData}
            actions={actions}
            defaultData={defaultData}
          />
        )}

        {buttonVisible && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <GradientButton
              id="1"
              onClick={(e) => {
                myRef.current?.handleSubmit(e, "Save");
              }}
              color={"primary"}
              style={{
                padding: "10px",
                width: "fit-content",
                margin: "auto 10px",
                height: "39px",
              }}
              shortcut="alt"
              eventKey="o"
            >
              {t("Ok")}
            </GradientButton>

            <GradientButton
              id="2"
              onClick={() => {
                handleClose();
              }}
              color={"primary"}
              style={{
                padding: "10px",
                // margin: "auto",
                width: "fit-content",
                height: "39px",
              }}
              shortcut="alt"
              eventKey="c"
            >
              {t("Cancel")}
            </GradientButton>
          </div>
        )}
      </>
    </Dialog>
  );
};

const converteDefaultData = (arr, defaultData, branchCode) => {
  return arr.map((item) => ({
    id: item.accessorName,
    value: {
      value:
        defaultData?.[item.accessorName] ??
        (item.accessorName === "BRANCH_CD" ? branchCode : ""),
      columnName: item.displayLabel,
    },
  }));
};

const TopGridCompo = ({ metaData, reqDataRef, defaultData }) => {
  const { authState } = useContext(AuthContext);
  const {
    isTopVisible,
    topColumns,
    topMessageData,
    isSelctionRequiredT,
    ...topConfigData
  } = metaData?.topGridConfig ?? {};
  const topGrid = useQuery<any, any, any>(
    ["topGridData"],
    () =>
      topGridData({
        API_URL: metaData?.topGridConfig?.apiUrl,
        COMP_CD: authState?.companyID,
        ...topConfigData?.staticReq,
      }),
    {
      enabled:
        metaData?.topGridConfig?.apiUrl &&
        metaData?.topGridConfig?.apiUrl.trim() !== "",
    }
  );
  useEffect(() => {
    return () => {
      queryClient.removeQueries(["topGridData"]);
    };
  }, []);

  const renderTopGridStatus = () => {
    if (topGrid?.isLoading || topGrid?.isFetching) {
      return <LinearProgress color="secondary" />;
    }
    if (topGrid?.isError) {
      return (
        <div style={{ paddingRight: "10px", paddingLeft: "10px" }}>
          <AppBar position="relative" color="primary">
            <Alert
              severity="error"
              errorMsg={topGrid?.error?.error_msg ?? "Unknow Error"}
              errorDetail={topGrid?.error?.error_detail ?? ""}
              color="error"
            />
          </AppBar>
        </div>
      );
    }
    return <LinearProgressBarSpacer />;
  };

  return (
    <>
      {renderTopGridStatus()}
      <StickyHeadTable
        rowData={topGrid?.data}
        columnData={topColumns}
        onChangeValue={(orignalData, filterData, selectedData) => {
          reqDataRef.current.topSelectData = selectedData;
        }}
        defaultData={converteDefaultData(
          topConfigData?.reqParameters ?? [],
          defaultData,
          authState?.user?.branchCode
        )}
        {...topConfigData}
      />
    </>
  );
};

const BottomGridCompo = ({ metaData, reqDataRef, actions, defaultData }) => {
  const { authState } = useContext(AuthContext);
  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);
  const {
    isBottomVisible,
    bottomColumns,
    bottomMessageData,
    isSelctionRequiredB,
    ...bottomConfigData
  } = metaData?.bottomGridConfig ?? {};

  const bottomGrid = useQuery<any, any, any>(
    ["bottomGridData"],
    () =>
      bottomGridData({
        API_URL: metaData?.bottomGridConfig?.apiUrl,
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user?.branchCode,
        USER_NAME: authState?.user?.id,
        DOC_CD: docCD,
        ...bottomConfigData?.staticReq,
      }),
    {
      enabled:
        metaData?.bottomGridConfig?.apiUrl &&
        metaData?.bottomGridConfig?.apiUrl.trim() !== "",
    }
  );
  useEffect(() => {
    return () => {
      queryClient.removeQueries(["bottomGridData"]);
    };
  }, []);

  const renderBottomGridStatus = () => {
    if (bottomGrid?.isLoading || bottomGrid?.isFetching) {
      return <LinearProgress color="secondary" />;
    }
    if (bottomGrid?.isError) {
      return (
        <div style={{ paddingRight: "10px", paddingLeft: "10px" }}>
          <AppBar position="relative" color="primary">
            <Alert
              severity="error"
              errorMsg={
                bottomGrid?.error?.error_msg ?? t("Unknownerroroccured")
              }
              errorDetail={bottomGrid?.error?.error_detail ?? ""}
              color="error"
            />
          </AppBar>
        </div>
      );
    }
    return <LinearProgressBarSpacer />;
  };

  return (
    <>
      {renderBottomGridStatus()}
      <StickyHeadTable
        rowData={bottomGrid?.data}
        columnData={bottomColumns}
        actions={actions}
        onChangeValue={(orignalData, filterData, selectedData) => {
          reqDataRef.current.bottomSelectData = selectedData;
        }}
        defaultData={converteDefaultData(
          bottomConfigData?.reqParameters ?? [],
          defaultData,
          authState?.user?.branchCode
        )}
        {...bottomConfigData}
      />
    </>
  );
};

export default RetrieveCompoD;
