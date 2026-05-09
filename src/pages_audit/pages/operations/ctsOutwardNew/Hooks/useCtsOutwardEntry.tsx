import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CTSOutwardClearingFormMetaData } from "../allMetaData/metaData";
import { useTranslation } from "react-i18next";
import { AuthContext } from "pages_audit/auth";
import { useSnackbar } from "notistack";
import {
  GradientButton,
  queryClient,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { useLocation } from "react-router-dom";
import { getdocCD } from "components/utilFunction/function";
import { useMutation, useQuery } from "react-query";
import * as API from "../api";
import { format, isBefore } from "date-fns";
import { CUSTOM_DATE_FORMAT } from "components/utilFunction/constant";
import {
  getGridRowData,
  validateGridAndGetData,
} from "components/agGridTable/utils/helper";
import { CircularProgress } from "@mui/material";
import _, { isEmpty } from "lodash";
import { floatedValue } from "utils/commonFunction";

const useCtsOutwardEntry = ({ zoneTranType }) => {
  const { t } = useTranslation();
  const { authState } = useContext(AuthContext);
  const { enqueueSnackbar } = useSnackbar();
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [formMode, setFormMode] = useState("new");
  const formModeRef = useRef(formMode);
  const [isJointDtlExpand, setJointDtlExpand] = useState(false);
  const [isOpenAddBankForm, setOpenAddBankForm] = useState(false);
  const [isOpenRetrieve, setIsOpenRetrieve] = useState(false);

  const [gridData, setGridData] = useState<any>([]);
  const [bankData, setBankData] = useState<any>({});
  const [chequeReqData, setChequeReqData] = useState<any>({});
  const [isDeleteRemark, SetDeleteRemark] = useState(false);
  const [disableButton, setDisableButton] = useState(false);
  const [chequeDetailData, setChequeDetailData] = useState<any>({
    chequeDetails: [{ ECS_USER_NO: "" }],
    SLIP_AMOUNT: "0",
  });

  const [currentRowIndex, setCurrentRowIndex] = useState(0);
  const [zoneValue, setZoneValue] = useState<any>();
  const myFormRef: any = useRef(null);
  const slipFormDataRef: any = useRef(null);
  const retrieveDataRef: any = useRef(null);
  const gridApi: any = useRef(null);
  const acctDtlParaRef = useRef<any>(null);
  let currentPath = useLocation().pathname;
  const docCD = getdocCD(currentPath, authState?.menulistdata);
  const retrievedApiDataRef = useRef<any>(null);
  const currencyRef = useRef<any>(null);
  // Handles the action to update joint cheque details when viewing details in the grid
  const setCurrentAction = useCallback((data) => {
    if (data.name === "view-details") {
      setChequeDetailData((old) => {
        return {
          ...old,
          chequeDetails: [
            ...old.chequeDetails.map((item) => {
              return {
                ...item,
                ECS_USER_NO: data?.rows?.[0]?.data?.REF_PERSON_NAME ?? "",
              };
            }),
          ],
        };
      });
    }
  }, []);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    any,
    any
  >(["getBussinessDate", formMode, zoneTranType], () =>
    API.getBussinessDate({
      SCREEN_REF: docCD,
    })
  );

  const { data: slipData, isLoading: isSlipLoading } = useQuery(
    ["getSlipNumber"],
    () =>
      API.getSlipNumber({
        TRAN_DT: format(new Date(data?.[0]?.TRAN_DATE ?? ""), "dd/MMM/yyyy"),
        TRAN_TYPE: zoneTranType,
        ZONE: zoneValue ?? "0   ",
      }),
    {
      enabled: Boolean(data?.[0]?.TRAN_DATE),
    }
  );

  useEffect(() => {
    formModeRef.current = formMode;
    return () => {
      queryClient.removeQueries(["getBussinessDate", formMode]);
      queryClient.removeQueries(["getSlipNumber"]);
    };
  }, [formMode]);

  const getOutwardClearingData: any = useMutation(
    API.getOutwardClearingConfigData,
    {
      onSuccess: (data) => {
        retrievedApiDataRef.current = data;
      },
      onError: (error: any) => {},
    }
  );

  const mutationOutward = useMutation(API.outwardClearingConfigDML, {
    onError: (error: any) => {
      let errorMsg = "Unknown Error occured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      enqueueSnackbar(errorMsg, {
        variant: "error",
      });
      CloseMessageBox();
    },
    onSuccess: (data) => {
      enqueueSnackbar(t("RecordInsertedMsg"), {
        variant: "success",
      });
      setGridData([]);
      setChequeDetailData({
        chequeDetails: [{ ECS_USER_NO: "" }],
        SLIP_AMOUNT: "0",
      });
      myFormRef?.current?.handleFormReset({ preventDefault: () => {} });
      CloseMessageBox();
      setFormMode("new");
    },
  });

  const deleteMutation = useMutation(API.outwardClearingConfigDML, {
    onError: (error: any) => {
      let errorMsg = "Unknown Error occured";
      if (typeof error === "object") {
        errorMsg = error?.error_msg ?? errorMsg;
      }
      CloseMessageBox();
      SetDeleteRemark(false);
    },
    onSuccess: (data) => {
      enqueueSnackbar(t("RecordRemovedMsg"), {
        variant: "success",
      });
      setFormMode("new");
      CloseMessageBox();
      SetDeleteRemark(false);
    },
  });

  /**
   * Handles the main form submission logic, including:
   * - Validating slip amount and pending amount
   * - Confirming with the user before mutation
   * - Formatting payload for API
   * - Handling cheque details update logic
   */
  const submitHandler = async (
    formData: any,
    gridData: any,
    totalAmount: any,
    totalPendingAmount: any,
    isFinalSubmit: boolean
  ) => {
    try {
      //@ts-ignore
      let newData = [];

      // Prepare newData for API submission, removing errors and adding required fields
      newData = gridData?.map(
        ({ errors = [], BANK_CD_OPT, DISPLAY_BANK_CD, ...item }) => ({
          ...item,
          _isNewRow: formMode === "new" ? true : false,
          BRANCH_CD: slipFormDataRef?.current?.BRANCH_CD,
          PROCESSED: "N",
          REASON: zoneTranType === "S" ? null : item?.REASON?.trim(),
          CLEARING_STATUS: "C",
        })
      );

      const invalidIndex = newData.findIndex(
        (item: any) =>
          item?.BANK_CD === undefined ||
          item?.BANK_CD === "" ||
          item?.BANK_CD === "undefined"
      );

      // Validation: Slip amount must be present and > 0
      if (
        !Boolean(formData?.AMOUNT) ||
        parseFloat(formData?.AMOUNT ?? 0) <= 0
      ) {
        MessageBox({
          message: t("PleaseEnterSlipAmount"),
          messageTitle: t("ValidationFailed"),
          icon: "ERROR",
        });
        return true;
      } else if (totalPendingAmount < 0) {
        // Validation: Pending amount must not be negative
        const btn = await MessageBox({
          message: t("PleaseCheckAmount"),
          messageTitle: t("ValidationFailed"),
          icon: "ERROR",
          buttonNames: ["Ok"],
        });
        if (btn === "Ok") {
          gridApi.current.setFocusedCell(newData.length - 1, "AMOUNT");
          gridApi.current.startEditingCell({
            rowIndex: newData.length - 1,
            colKey: "AMOUNT",
          });
        }
        return true;
      } else if (
        parseFloat(totalAmount) === parseFloat(formData.AMOUNT) &&
        invalidIndex !== -1
      ) {
        await MessageBox({
          message: t("BankCodeAlert"),
          messageTitle: t("ValidationFailed"),
          icon: "ERROR",
        });

        gridApi.current.setFocusedCell(invalidIndex, "BANK_CD");
        gridApi.current.startEditingCell({
          rowIndex: invalidIndex,
          colKey: "BANK_CD",
        });

        return true;
      } else if (
        newData &&
        newData.length > 0 &&
        parseFloat(totalAmount) === parseFloat(formData.AMOUNT)
      ) {
        // If all validations pass, confirm with user and submit

        let formattedPayload;
        const currentFormMode = formModeRef.current;

        if (currentFormMode === "edit") {
          let formFields = Object.keys(slipFormDataRef?.current); // array, get all form-fields-name

          const formData = _.pick(
            retrievedApiDataRef?.current?.[0],
            formFields
          );
          const dateFields: string[] = ["TRAN_DT"];
          const allFields = Object.keys(formData);
          allFields.forEach((field) => {
            if (dateFields.includes(field)) {
              formData[field] = Boolean(formData[field])
                ? format(
                    utilFunction.getParsedDate(formData[field]),
                    "dd/MMM/yyyy"
                  )
                : "";
            }
          });
          const newFormattedData = await floatedValue(
            ["AMOUNT"],
            slipFormDataRef?.current
          );
          const cleanedRow = _.omit(formData, ["ZONE_TRAN_TYPE"]);
          const cleanedNewRow = _.omit(newFormattedData, [
            "ZONE_TRAN_TYPE",
            "WORKING_DT",
          ]);

          const transformedFormData = utilFunction?.transformDetailsData(
            {
              ...cleanedNewRow,
              TRAN_DT: slipFormDataRef?.current?.TRAN_DT
                ? format(
                    new Date(slipFormDataRef?.current?.TRAN_DT),
                    CUSTOM_DATE_FORMAT.APP_DATE_FORMAT
                  )
                : undefined,
            },
            cleanedRow
          );

          const oldData =
            retrievedApiDataRef.current?.map(({ _isNewRow, ...item }: any) => ({
              ...item,
              AMOUNT: item?.AMOUNT_D2,
              REASON: item?.REASON?.trim() ?? "",
              SR_CD: item?.SR_CD_D2 ?? undefined,
              CONFIRMED: "N",
            })) ?? [];
          const newDataWithFlags =
            newData?.map(({ _isNewRow, isError, ...item }: any) => ({
              ...item,
              CONFIRMED: "N",
              SR_CD: item?.SR_CD_D2 ?? undefined,
            })) ?? [];

          formattedPayload = {
            DAILY_CLEARING: {
              ...newFormattedData,
              ...transformedFormData,
              _isNewRow: false,
              REQUEST_CD: "",
              TRAN_TYPE: zoneTranType,
              TRAN_CD: retrievedApiDataRef.current?.[0]?.TRAN_CD ?? "",
              ENTERED_COMP_CD:
                retrievedApiDataRef.current?.[0]?.ENTERED_COMP_CD ?? "",
              ENTERED_BRANCH_CD:
                retrievedApiDataRef.current?.[0]?.ENTERED_BRANCH_CD ?? "",
              SR_CD: retrievedApiDataRef.current?.[0]?.SR_CD_D1 ?? "",
              ZONE_TRAN_TYPE: retrievedApiDataRef.current?.[0]?.TRAN_TYPE ?? "",
              TRAN_DT: slipFormDataRef?.current?.TRAN_DT
                ? format(
                    new Date(slipFormDataRef?.current?.TRAN_DT),
                    CUSTOM_DATE_FORMAT.APP_DATE_FORMAT
                  )
                : undefined,
            },
            DETAILS_DATA: utilFunction.transformDetailDataForDML(
              oldData ?? [],
              newDataWithFlags ?? [],
              ["SR_CD_D2"]
            ),
            ...newFormattedData,
            ...transformedFormData,
            PROCESSED: "N",
            SKIP_ENTRY: null, //TODO : In future pass here column value if column present
            _isNewRow: false,
            TRAN_CD: retrievedApiDataRef.current?.[0]?.TRAN_CD ?? "",
            ENTERED_COMP_CD:
              retrievedApiDataRef.current?.[0]?.ENTERED_COMP_CD ?? "",
            ENTERED_BRANCH_CD:
              retrievedApiDataRef.current?.[0]?.ENTERED_BRANCH_CD ?? "",
            SR_CD: retrievedApiDataRef.current?.[0]?.SR_CD_D1 ?? "",
            ZONE_TRAN_TYPE: retrievedApiDataRef.current?.[0]?.TRAN_TYPE ?? "",
            TRAN_DT: slipFormDataRef?.current?.TRAN_DT
              ? format(
                  new Date(slipFormDataRef?.current?.TRAN_DT),
                  CUSTOM_DATE_FORMAT.APP_DATE_FORMAT
                )
              : undefined,
            TRAN_TYPE: zoneTranType,

            // endSubmit,
          };

          // Validate if any of the fields have data - then empty formattedPayload

          const hasUpdatedColumns =
            Array.isArray(formattedPayload?._UPDATEDCOLUMNS) &&
            formattedPayload._UPDATEDCOLUMNS.length > 0;

          const hasDetailsData =
            formattedPayload?.DETAILS_DATA &&
            ((formattedPayload.DETAILS_DATA.isNewRow?.length ?? 0) > 0 ||
              (formattedPayload.DETAILS_DATA.isUpdatedRow?.length ?? 0) > 0 ||
              (formattedPayload.DETAILS_DATA.isDeleteRow?.length ?? 0) > 0);

          if (!hasUpdatedColumns && !hasDetailsData) {
            formattedPayload = {};
          }
        } else {
          formattedPayload = {
            DAILY_CLEARING: {
              ...slipFormDataRef?.current,
              TRAN_DT: slipFormDataRef?.current?.TRAN_DT
                ? format(
                    new Date(slipFormDataRef?.current?.TRAN_DT),
                    CUSTOM_DATE_FORMAT.APP_DATE_FORMAT
                  )
                : undefined,
              _isNewRow: true,
              REQUEST_CD: "",
              TRAN_TYPE: zoneTranType,
            },
            DETAILS_DATA: {
              isNewRow: [...newData],
              isUpdatedRow: [],
              isDeleteRow: [],
            },
            ...slipFormDataRef?.current,
            TRAN_DT: slipFormDataRef?.current?.TRAN_DT
              ? format(
                  new Date(slipFormDataRef?.current?.TRAN_DT),
                  CUSTOM_DATE_FORMAT.APP_DATE_FORMAT
                )
              : undefined,
            PROCESSED: "N",
            SKIP_ENTRY: null,
            _isNewRow: true,
            // endSubmit,
          };
        }

        let buttonName;
        if (!isEmpty(formattedPayload)) {
          buttonName = await MessageBox({
            messageTitle: t("Confirmation"),
            message: t("ProceedGen"),
            buttonNames: ["Yes", "No"],
            loadingBtnName: ["Yes"],
            icon: "CONFIRM",
          });
        }

        if (buttonName === "Yes") {
          // Submit the payload to the API and reset the grid
          mutationOutward.mutate(formattedPayload);
          gridApi.current.setGridOption(
            "rowData",
            data?.map((item) => ({
              ...item,
              TRAN_DT: data?.[0]?.TRAN_DATE ?? "",
              RANGE_DT: data?.[0]?.RANGE_FROM_DT ?? "",
              CHQ_MICR_VISIBLE: data?.[0]?.CHQ_MICR_VISIBLE ?? "",
              PAYEE_AC_MANDATORY: data?.[0]?.PAYEE_AC_MANDATORY ?? "",
              CHQ_MICR_CD: 10,
            }))
          );
          gridApi.current.setGridOption("pinnedBottomRowData", []);
          if (isFinalSubmit) {
            setIsOpenRetrieve(true);
          }
          return true;
        }
        return true;
      } else if (
        parseFloat(formData?.AMOUNT) > 0 &&
        Array.isArray(chequeDetailData?.chequeDetails) &&
        chequeDetailData?.chequeDetails?.length > 0 &&
        formData?.chequeDetails?.length > 0
      ) {
        // If cheque details are present, update the state accordingly
        setChequeDetailData((old) => ({
          ...old,
          chequeDetails: [
            {
              ECS_USER_NO: formData?.chequeDetails[0]?.ECS_USER_NO,
              ECS_SEQ_NO: "",
              CHEQUE_DATE: "",
            },

            ...formData.chequeDetails,
          ],
        }));
      } else if (
        parseFloat(formData?.AMOUNT) > 0 &&
        newData?.length &&
        newData.length === 0
      ) {
        // If no newData, but amount is present, update cheque details with ACCT_NAME
        setChequeDetailData((old) => ({
          chequeDetails: [
            {
              ECS_USER_NO: gridData?.ACCT_NAME ?? "",
            },
          ],
        }));
      }
      return true;
    } catch (error) {}
  };

  const wrapperSubmitHandler = async (isFinalSubmit = false) => {
    const data = await myFormRef.current?.getFieldData();

    const gridData = validateGridAndGetData(gridApi);

    if (gridData?.isError) {
      return true;
    }

    let totalAmount = 0;
    let totalSlipAmount = parseFloat(data?.AMOUNT ?? 0);

    gridApi.current.forEachNode((node) => {
      totalAmount += parseFloat(node.data?.AMOUNT ?? 0);
    });
    totalAmount = Number(totalAmount.toFixed(2));

    const totalPendingAmount = Number(
      (totalSlipAmount - totalAmount).toFixed(2)
    );

    await submitHandler(
      data,
      gridData?.rowData,
      totalAmount,
      totalPendingAmount,
      isFinalSubmit
    );
  };

  /**
   * Handles custom keydown logic for AG Grid cell navigation:
   * - On last column, checks slip amount and pending amount
   * - If pending amount > 0, adds a new row and focuses next cell
   */
  const handleCustomCellKeyDown = useCallback(
    async (params, lastColumn) => {
      const {
        column: { colDef },
        api,
        node,
      } = params;
      if (isEmpty(node.data?.ECS_USER_NO)) {
        const formData = await myFormRef.current?.getFieldData();
        node.setData({
          ...node.data,
          ECS_USER_NO: formData?.ACCT_NAME ?? "",
        });
      }
      if (colDef.field === lastColumn.colDef?.field) {
        // Only trigger on last column
        const formData = await myFormRef.current?.getFieldData();

        let totalAmount = 0;
        let totalSlipAmount = parseFloat(formData?.AMOUNT ?? 0);

        // Calculate total entered amount in the grid
        gridApi.current.forEachNode((node) => {
          totalAmount += parseFloat(node.data?.AMOUNT ?? 0);
        });
        const totalPendingAmount = totalSlipAmount - totalAmount;
        const success = await wrapperSubmitHandler(false);

        if (totalPendingAmount > 0 && !success) {
          const rowData = getGridRowData(gridApi);
          let lastRowData = rowData?.[rowData.length - 1];
          // If pending, add a new row and focus next cell
          gridApi.current.applyTransaction({
            add: data?.map((item) => ({
              ...item,
              TRAN_DT: data?.[0]?.TRAN_DATE ?? "",
              RANGE_DT: data?.[0]?.RANGE_FROM_DT ?? "",
              CHQ_MICR_VISIBLE: data?.[0]?.CHQ_MICR_VISIBLE ?? "",
              PAYEE_AC_MANDATORY: data?.[0]?.PAYEE_AC_MANDATORY ?? "",
              CHQ_MICR_CD: 10,
              ECS_USER_NO: chequeDetailData?.chequeDetails[0]?.ECS_USER_NO,
              CURRENCY_CD: currencyRef?.current ?? "",
              //TODO:  Commented out for now because the first row auto-sets the bank code in the second row (as requested by Kukarwada Bank)

              // ...(data?.[0]?.ENABLE_BANK_DROPDOWN === "Y" && {
              //   BANK_CD: lastRowData?.BANK_CD ?? "",
              //   DISPLAY_BANK_CD: lastRowData?.DISPLAY_BANK_CD ?? "",
              //   BANK_CD_OPT: lastRowData?.BANK_CD_OPT ?? "",
              //   BANK_NM: lastRowData?.BANK_NM ?? "",
              // }),
            })),
          });

          api?.setFocusedCell?.(
            node?.rowIndex + 1,
            zoneTranType === "S" ? "CHEQUE_NO" : "BANK_CD"
          );
          gridApi?.current?.startEditingCell?.({
            rowIndex: node?.rowIndex + 1,
            colKey: zoneTranType === "S" ? "CHEQUE_NO" : "BANK_CD",
          });
          return true;
        }
        return true;
      }
      return true;
    },
    [chequeDetailData]
  );

  const handleDisableButton = (data) => {
    setDisableButton(data); // Update the state directly
  };

  const handleKeyDown = async (event) => {
    if (event.ctrlKey && (event?.key === "R" || event?.key === "r")) {
      event.preventDefault();
      setIsOpenRetrieve(true);
    } else if (formMode === "view") {
      if (event.ctrlKey && (event?.key === "D" || event?.key === "d")) {
        event.preventDefault();
        if (
          retrieveDataRef.current?.CONFIRMED === "Y" &&
          authState?.role < "2"
        ) {
          await MessageBox({
            messageTitle: t("ValidationFailed"),
            message: t("CannotDeleteConfirmedTransaction"),
            buttonNames: ["Ok"],
            icon: "ERROR",
          });
        } else if (
          new Date(retrieveDataRef.current?.TRAN_DT) <
          new Date(authState?.workingDate)
        ) {
          await MessageBox({
            messageTitle: t("ValidationFailed"),
            message: t("CannotDeleteBackDatedEntry"),
            buttonNames: ["Ok"],
            icon: "ERROR",
          });
        } else {
          SetDeleteRemark(true);
        }
      }
    }
  };

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
  }, [formMode]);

  const handleCloseAddBankModal = async (flag, rowsData) => {
    if (flag === "save") {
      setOpenAddBankForm(false);
      setChequeDetailData((old) => {
        return {
          ...old,
          chequeDetails: [
            ...old.chequeDetails.map((item) => {
              return {
                ...item,
                BANK_CD: rowsData?.[0]?.BANK_CD ?? "",
              };
            }),
          ],
        };
      });
      const updatedRowData =
        gridApi.current.getDisplayedRowAtIndex(currentRowIndex).data;
      updatedRowData.BANK_CD = rowsData[0].BANK_CD;
      updatedRowData.BANK_NM = rowsData[0].BANK_NM;
      updatedRowData.DISPLAY_BANK_CD = `${rowsData[0].BANK_CD}  ${rowsData[0].BANK_NM}`;
      updatedRowData.BANK_CD_OPT = {
        label: `${rowsData[0].BANK_CD}  ${rowsData[0].BANK_NM}`,
        value: rowsData[0].BANK_CD,
      };
      await gridApi.current.applyTransaction({
        update: [updatedRowData],
      });
      await gridApi.current.setFocusedCell(currentRowIndex, "ECS_SEQ_NO");
      await gridApi.current.startEditingCell({
        rowIndex: currentRowIndex,
        colKey: "ECS_SEQ_NO",
      });
    } else {
      const updatedRowData =
        gridApi.current.getDisplayedRowAtIndex(currentRowIndex).data;
      updatedRowData.BANK_CD = "";
      updatedRowData.BANK_NM = "";
      updatedRowData.DISPLAY_BANK_CD = "";
      updatedRowData.BANK_CD_OPT = "";
      await gridApi.current.applyTransaction({
        update: [updatedRowData],
      });
      await gridApi.current.setFocusedCell(currentRowIndex, "BANK_CD");
      await gridApi.current.startEditingCell({
        rowIndex: currentRowIndex,
        colKey: "BANK_CD",
      });
    }

    setOpenAddBankForm(false);
  };

  const handleCloseRetriveClearing = (flag, rowsData) => {
    setIsOpenRetrieve(false);
    if (flag === "action") {
      retrieveDataRef.current = rowsData?.[0]?.data ?? "";

      getOutwardClearingData.mutate({
        TRAN_CD: rowsData?.[0]?.data?.TRAN_CD ?? "",
        COMP_CD: rowsData?.[0]?.data?.ENTERED_COMP_CD ?? "",
        BRANCH_CD: rowsData?.[0]?.data?.ENTERED_BRANCH_CD ?? "",
      });
      setFormMode("view");
    }
  };
  const handleDeleteRemarkClose = async (val, rows) => {
    const buttonName = await MessageBox({
      messageTitle: t("Confirmation"),
      message: t("DoYouWantDeleteRow"),
      buttonNames: ["Yes", "No"],
      defFocusBtnName: "Yes",
      loadingBtnName: ["Yes"],
      icon: "CONFIRM",
    });
    if (buttonName === "Yes") {
      deleteMutation.mutate({
        DAILY_CLEARING: {
          _isNewRow: false,
          _isDeleteRow: true,
          _isUpdateRow: false,
          ENTERED_COMP_CD: retrieveDataRef.current?.ENTERED_COMP_CD,
          ENTERED_BRANCH_CD: retrieveDataRef.current?.ENTERED_BRANCH_CD,
          TRAN_CD: retrieveDataRef.current?.TRAN_CD,
          CONFIRMED: retrieveDataRef.current?.CONFIRMED,
          ENTERED_BY: retrieveDataRef.current?.ENTERED_BY,
        },
        BRANCH_CD: getOutwardClearingData.data?.[0]?.BRANCH_CD ?? "",
        SR_CD: retrieveDataRef.current?.SR_NO,
        ACCT_TYPE: getOutwardClearingData.data?.[0]?.ACCT_TYPE,
        ACCT_CD: getOutwardClearingData.data?.[0]?.ACCT_CD,
        AMOUNT: getOutwardClearingData.data?.[0]?.AMOUNT,
        TRAN_DT: getOutwardClearingData.data?.[0]?.TRAN_DT,
        TRAN_CD: retrieveDataRef.current?.TRAN_CD,
        USER_DEF_REMARKS: val
          ? val
          : zoneTranType === "S"
          ? "WRONG ENTRY FROM CTS O/W CLEARING (TRN/559)"
          : "WRONG ENTRY FROM INWARD RETURN ENTRY (TRN/028)",

        ACTIVITY_TYPE:
          zoneTranType === "S"
            ? "CTS OW CLEARING ENTRY SCREEN"
            : "INWARD RETURN ENTRY SCREEN",
        DETAILS_DATA: {
          isNewRow: [],
          isDeleteRow: [
            {
              TRAN_CD: retrieveDataRef.current?.TRAN_CD,
            },
          ],
          isUpdatedRow: [],
        },
        _isDeleteRow: true,
      });
    }
  };

  const ActionBTNs = useMemo(() => {
    return (isSubmitting: any) => (
      <>
        {formMode === "new" || formMode === "edit" ? (
          <>
            {formMode === "edit" && (
              <GradientButton
                onClick={() => {
                  setFormMode("new");
                  currencyRef.current = null;
                  setChequeDetailData(() => ({
                    chequeDetails: [
                      {
                        ECS_USER_NO: "",
                      },
                    ],
                    SLIP_AMOUNT: "0",
                  }));
                  refetch();
                }}
                shortcut="alt"
                eventKey="n"
              >
                {t("New")}
              </GradientButton>
            )}
            <GradientButton
              onClick={async () => {
                const formData = await myFormRef.current?.getFieldData();

                let totalAmount = 0;
                let totalSlipAmount = parseFloat(formData?.AMOUNT ?? 0);

                // Calculate total entered amount in the grid
                gridApi.current.forEachNode((node) => {
                  totalAmount += parseFloat(node.data?.AMOUNT ?? 0);
                });
                const totalPendingAmount = totalSlipAmount - totalAmount;

                if (totalPendingAmount === 0) {
                  wrapperSubmitHandler(true);
                } else {
                  currencyRef.current = null;
                  setIsOpenRetrieve(true);
                }
              }}
              shortcut="alt"
              eventKey="r"
            >
              {t("Retrieve")}
            </GradientButton>
            <GradientButton
              onClick={() => {
                let event: any = { preventDefault: () => {} };
                myFormRef?.current?.handleSubmit(event, "CHEQUEDTL");
              }}
              endIcon={
                mutationOutward?.isLoading ? (
                  <CircularProgress size={20} />
                ) : null
              }
              disabled={isSubmitting || disableButton}
              shortcut="alt"
              eventKey="s"
            >
              {formMode === "new" ? t("Save") : t("Update")}
            </GradientButton>
          </>
        ) : formMode === "view" ? (
          <>
            <GradientButton
              onClick={() => {
                currencyRef.current = null;
                setFormMode("new");
                setChequeDetailData(() => ({
                  chequeDetails: [
                    {
                      ECS_USER_NO: "",
                    },
                  ],
                  SLIP_AMOUNT: "0",
                }));
                refetch();
              }}
              shortcut="alt"
              eventKey="n"
            >
              {t("New")}
            </GradientButton>
            {getOutwardClearingData?.data?.[0]?.CONFIRMED !== "Y" &&
              zoneTranType === "S" && (
                <GradientButton
                  onClick={() => {
                    setFormMode("edit");
                  }}
                  shortcut="alt"
                  eventKey="m"
                >
                  {t("Edit")}
                </GradientButton>
              )}
            <GradientButton
              onClick={() => {
                currencyRef.current = null;
                setIsOpenRetrieve(true);
              }}
              shortcut="alt"
              eventKey="r"
            >
              {t("Retrieve")}
            </GradientButton>

            <GradientButton
              onClick={async () => {
                if (
                  retrieveDataRef.current?.CONFIRMED === "Y" &&
                  authState?.role < "2"
                ) {
                  await MessageBox({
                    messageTitle: t("ValidationFailed"),
                    message: t("CannotDeleteConfirmedTransaction"),
                    buttonNames: ["Ok"],
                    icon: "ERROR",
                  });
                } else if (
                  isBefore(
                    new Date(retrieveDataRef.current?.TRAN_DT),
                    new Date(authState?.workingDate)
                  )
                ) {
                  await MessageBox({
                    messageTitle: t("ValidationFailed"),
                    message: t("CannotDeleteBackDatedEntry"),
                    buttonNames: ["Ok"],
                    icon: "ERROR",
                  });
                } else {
                  SetDeleteRemark(true);
                }
              }}
              shortcut="alt"
              eventKey="d"
            >
              {t("Delete")}
            </GradientButton>
          </>
        ) : null}
      </>
    );
  }, [
    formMode,
    t,
    mutationOutward?.isLoading,
    disableButton,
    refetch,
    authState?.role,
    authState?.workingDate,
    MessageBox,
  ]);

  const initialValue = useMemo(
    () =>
      formMode === "new"
        ? {
            TRAN_DT: data?.[0]?.TRAN_DATE ?? "",
            ZONE_TRAN_TYPE: zoneTranType,
            WORKING_DT: authState?.workingDate ?? "",
            DISABLE_TRAN_DATE: data?.[0]?.DISABLE_TRAN_DATE,
            DISABLE_BATCH_ID: data?.[0]?.DISABLE_BATCH_ID,
            BATCH_ID: data?.[0]?.BATCH_ID ?? "",
            SLIP_CD: slipData?.[0]?.SLIP_NO ?? "",
          }
        : {
            ...getOutwardClearingData.data?.[0],
          },
    [formMode, data, zoneTranType, slipData, getOutwardClearingData.data]
  );

  const setDataOnFieldChange = (action, payload) => {
    if (action === "API_REQ") {
      const updatedRowData =
        gridApi.current.getDisplayedRowAtIndex(currentRowIndex)?.data ?? {};
      updatedRowData.ECS_USER_NO = payload?.[0]?.ACCT_NM ?? "";
      gridApi.current.applyTransaction({
        update: [updatedRowData],
      });

      setChequeReqData(payload);

      setChequeDetailData((old) => {
        return {
          ...old,
          chequeDetails: [
            ...old.chequeDetails.map((item) => {
              return {
                ...item,
                ECS_USER_NO: payload?.[0]?.ACCT_NM ?? "",
              };
            }),
          ],
        };
      });
    } else if (action === "ACCT_CD_VALID") {
      setJointDtlExpand(true);
      setGridData(payload);
    } else if (action === "ACCT_CD_BLANK") {
      setGridData([]);
      currencyRef.current = payload;
      setChequeDetailData(() => ({
        chequeDetails: [
          {
            ECS_USER_NO: "",
          },
        ],
        SLIP_AMOUNT: "0",
      }));
      // setIsSlipJointDetail("");
    } else if (action === "AMOUNT") {
      setChequeDetailData((old) => ({
        ...old,
        SLIP_AMOUNT: payload,
      }));
      let event: any = { preventDefault: () => {} };
      myFormRef?.current?.handleSubmit(event);
    }
    if (action === "ACSHRTCTKEY_REQ") {
      acctDtlParaRef.current = payload;
    }
    if (action === "ZONE_VALUE") {
      setZoneValue(payload);
    }
  };

  CTSOutwardClearingFormMetaData.form.label = utilFunction?.getDynamicLabel(
    currentPath,
    authState?.menulistdata,
    true
  );
  return {
    data,
    slipData,
    isLoading,
    isSlipLoading,
    isFetching,
    getOutwardClearingData,
    isError,
    deleteMutation,
    error,
    formMode,
    mutationOutward,
    initialValue,
    slipFormDataRef,
    wrapperSubmitHandler,
    setDataOnFieldChange,
    MessageBox,
    handleDisableButton,
    docCD,
    gridApi,
    myFormRef,
    gridData,
    isJointDtlExpand,
    setCurrentAction,
    setJointDtlExpand,
    authState,
    setOpenAddBankForm,
    setBankData,
    handleCustomCellKeyDown,
    setCurrentRowIndex,
    chequeReqData,
    chequeDetailData,
    isOpenAddBankForm,
    bankData,
    handleCloseAddBankModal,
    isOpenRetrieve,
    handleCloseRetriveClearing,
    isDeleteRemark,
    SetDeleteRemark,
    handleDeleteRemarkClose,
    ActionBTNs,
    currentRowIndex,
    currencyRef,
  };
};

export default useCtsOutwardEntry;
