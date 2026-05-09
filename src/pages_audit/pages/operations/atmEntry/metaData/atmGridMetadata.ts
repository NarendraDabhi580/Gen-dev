import {
  getAgGridSRNo,
  getGridRowData,
  handleDeleteButtonClick,
  updateNodeDataAndFocus,
} from "components/agGridTable/utils/helper";
import i18n from "components/multiLanguage/languagesConfiguration";
import { format } from "date-fns";
import {
  cardStatusList,
  cardTypeList,
  validateAcctAndCustId,
  validateCardStatus,
  validateCitizenId,
} from "../api";
import { utilFunction } from "@acuteinfo/common-base";

export const atmEntryGridMetadata = {
  GridMetaDataType: {
    gridLabel: "",
  },
  columns: ({
    authState,
    docCD,
    parameter,
    formMode,
    retrieveData,
    deleteData,
    retrieveDtlData,
    setIsData,
  }) => {
    return [
      {
        columnName: "Sr.",
        alignment: "left",
        minWidth: 50,
        maxWidth: 50,
        displayComponentType: getAgGridSRNo,
        isReadOnly: true,
        sortable: false,
        pinned: "left",
      },
      {
        accessor: "REQ_DT",
        columnName: "RequestDate",
        alignment: "center",
        displayComponentType: "DisplayDateCell",
        componentType: "DatePickerCell",
        minWidth: 95,
        maxWidth: 150,
        isReadOnly: true,
      },
      {
        name: "DISPLAY_STATUS_CD",
        accessor: "STATUS",
        columnName: "CardStatus",
        alignment: "left",
        displayComponentType: "DisplaySelectCell",
        componentType: "autocomplete",
        minWidth: 140,
        maxWidth: 200,
        defaultValue: "P",
        options: async () => await cardStatusList(),
        _optionsKey: () => ["cardStatusList"],
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any,
          field: any,
          onValueChange: any,
          formState: any,
          oldValue: any
        ) => {
          setIsData((old) => ({ ...old, disableButton: true }));
          try {
            const dependentValue = node?.data;
            const rowData = getGridRowData(formState?.gridContext?.gridApiRef);
            const oldData = Object.fromEntries(
              Object.entries(retrieveDtlData?.[node?.rowIndex] ?? {}).map(
                ([k, v]) => [k, v ?? ""]
              )
            );
            if (value?.value && oldData?.OLD_STATUS !== value?.value) {
              const updatedData = rowData.filter(
                (_, index) => index !== node?.rowIndex
              );
              const statuses =
                Array?.isArray(updatedData) && updatedData.length > 0
                  ? updatedData.map((item) => item.STATUS)
                  : [];

              const uniqueStatuses = [...new Set(statuses)];

              let apiReq = {
                NEW_STATUS: value?.value,
                EXISTING_ROWS: uniqueStatuses.join(","),
                ENTRY_TYPE: dependentValue?.SR_CD ? "M" : "F",
                OLD_STATUS: dependentValue?.OLD_STATUS ?? "",
                ENTERED_BRANCH_CD: dependentValue?.ENTERED_BRANCH_CD ?? "",
                ENTERED_COMP_CD: dependentValue?.ENTERED_COMP_CD ?? "",
                LAST_MODIFIED_DATE: dependentValue?.LAST_MODIFIED_DATE ?? "",
                ENTERED_DATE: dependentValue?.ENTERED_DATE ?? "",
                CONFIRMED: dependentValue?.CONFIRMED ?? "",
                SCREEN_REF: docCD,
                ISSUE_DT: dependentValue?.ISSUE_DT
                  ? format(
                      utilFunction.getParsedDate(dependentValue?.ISSUE_DT),
                      "dd/MMM/yyyy"
                    )
                  : "",
                PARA_320: parameter?.PARA_320,
                PARA_604: parameter?.PARA_604,
                PARA_601: parameter?.PARA_601,
                USER_NAME: authState.user.name,
                LOGIN_BRANCH: authState.user.branchCode,
                BASE_BRANCH: authState.user.baseBranchCode,
                USER_ROLE: authState?.role,
                WORKING_DATE: authState?.workingDate,
                DISPLAY_LANGUAGE: i18n.resolvedLanguage,
              };

              let { resp, status } = await validateCardStatus(apiReq);

              if (status === "0" && resp) {
                if (resp?.O_STATUS === "999") {
                  let buttonName = await formState.MessageBox({
                    messageTitle: "ValidationFailed",
                    message: resp?.O_MESSAGE,
                    icon: "ERROR",
                  });
                  if (buttonName === "Ok") {
                    node.setData({
                      ...node.data,
                      DISPLAY_STATUS_CD:
                        formState?.state?.STATUS?.find(
                          (item) => item.value === oldData?.OLD_STATUS
                        )?.label || oldValue,
                      ...oldData,
                      validated: false,
                    });
                  }
                } else if (resp?.O_STATUS === "0") {
                  node.setData({
                    ...node.data,
                    ...resp,
                    EXPIRY_DT_DISABLE: resp?.EXPIRY_DT_DISABLE,
                    ISSUE_DT_VISIBLE: resp?.ISSUE_DT_VISIBLE,
                    DEACTIVE_DT_DISABLE: resp?.DEACTIVE_DT_DISABLE,
                    CITIZEN_ID_VISIBLE: resp?.CITIZEN_ID_VISIBLE,
                    CITIZEN_ID_DISABLE: resp?.CITIZEN_ID_DISABLE,
                    M_CARD_NO_VISIBLE: resp?.M_CARD_NO_VISIBLE,
                    M_CARD_NO_DISABLE: resp?.M_CARD_NO_DISABLE,
                    EXPIRY_DT_VISIBLE: resp?.EXPIRY_DT_VISIBLE,
                    CARD_NO_DISABLE: resp?.CARD_NO_DISABLE,
                    CARD_NO_VISIBLE: resp?.CARD_NO_VISIBLE,
                    DEACTIVE_DT: resp?.DEACTIVE_DT,
                    DEACTIVE_DT_VISIBLE: resp?.DEACTIVE_DT_VISIBLE,
                    REMARKS_DISABLE: resp?.REMARKS_DISABLE,
                    REMARKS_VISIBLE: resp?.REMARKS_VISIBLE,
                    ISSUE_DT:
                      resp?.SET_ISSUE_DT === "Y"
                        ? resp?.ISSUE_DT
                        : dependentValue?.ISSUE_DT,
                  });
                }
              }
            } else if (!value?.value) {
              let buttonName = await formState.MessageBox({
                messageTitle: "ValidationFailed",
                message: "Invalid Card Status for New Entry",
                icon: "ERROR",
              });
              if (buttonName === "Ok") {
                node.setData({
                  ...node.data,
                  DISPLAY_STATUS_CD:
                    formState?.state?.STATUS?.find(
                      (item) => item.value === oldData?.OLD_STATUS
                    )?.label || oldValue,
                  ...oldData,
                  validated: false,
                });
              }
            } else {
              node.setData({
                ...node.data,
                DISPLAY_STATUS_CD:
                  formState?.state?.STATUS?.find(
                    (item) => item.value === oldData?.OLD_STATUS
                  )?.label || oldValue,
                ...oldData,
                validated: false,
              });
            }
          } catch (error) {
            console.log("Error in validateCardStatus", error);
          }
          setIsData((old) => ({ ...old, disableButton: false }));
        },
        isReadOnly: ({ node }) => {
          if (node?.data?.STATUS_EDIT_FLAG === "N") {
            return true;
          } else {
            return false;
          }
        },
      },
      {
        name: "DISPLAY_CARD_ISSUE_TYPE",
        accessor: "CARD_ISSUE_TYPE",
        columnName: "IssueTo",
        alignment: "left",
        displayComponentType: "DisplaySelectCell",
        componentType: "autocomplete",
        minWidth: 140,
        maxWidth: 200,
        options: () => [
          { value: "A", label: "Account" },
          { value: "J", label: "Join A/C" },
        ],
      },
      {
        accessor: "CUSTOMER_ID",
        columnName: "CustomerId",
        alignment: "left",
        displayComponentType: "DisplayCell",
        componentType: "NumberFormat",
        minWidth: 140,
        maxWidth: 200,
        singleClickEdit: true,
        FormatProps: {
          preventSpecialChars: sessionStorage.getItem("specialChar") || "",
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          allowDecimal: false,
          isAllowed: ({ value }) => {
            if (value?.length > 12) {
              return false;
            }
            return true;
          },
        },
        shouldExclude: ({ node }) => {
          if (node?.data?.CARD_ISSUE_TYPE === "J") {
            return false;
          } else {
            return true;
          }
        },
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any,
          field: any,
          onValueChange: any,
          formState: any,
          oldValue: any
        ) => {
          setIsData((old) => ({ ...old, disableButton: true }));
          if (value) {
            let apiRequest = {
              ACCT_CD: "",
              ACCT_TYPE: "",
              BRANCH_CD: "",
              PARA_602: parameter?.PARA_602,
              PARA_946: parameter?.PARA_946,
              SCREEN_REF: docCD,
              CUSTOMER_ID: value,
            };

            let postData = await validateAcctAndCustId(apiRequest);

            let apiRespMSGdata = postData?.[0]?.MSG;
            let isReturn;
            const messagebox = async (
              msgTitle,
              msg,
              buttonNames,
              status,
              icon
            ) => {
              let buttonName = await formState.MessageBox({
                messageTitle: msgTitle,
                message: msg,
                buttonNames: buttonNames,
                icon: icon,
              });
              return { buttonName, status };
            };
            if (apiRespMSGdata?.length) {
              for (let i = 0; i < apiRespMSGdata?.length; i++) {
                if (apiRespMSGdata[i]?.O_STATUS !== "0") {
                  let btnName = await messagebox(
                    apiRespMSGdata[i]?.O_MSG_TITLE
                      ? apiRespMSGdata[i]?.O_MSG_TITLE
                      : apiRespMSGdata[i]?.O_STATUS === "999"
                      ? "ValidationFailed"
                      : apiRespMSGdata[i]?.O_STATUS === "99"
                      ? "confirmation"
                      : "ALert",
                    apiRespMSGdata[i]?.O_MESSAGE,
                    apiRespMSGdata[i]?.O_STATUS === "99"
                      ? ["Yes", "No"]
                      : ["Ok"],
                    apiRespMSGdata[i]?.O_STATUS,
                    apiRespMSGdata[i]?.O_STATUS === "999"
                      ? "ERROR"
                      : apiRespMSGdata[i]?.O_STATUS === "99"
                      ? "CONFIRM"
                      : "WARNING"
                  );

                  if (btnName.buttonName === "No" || btnName.status === "999") {
                    updateNodeDataAndFocus(
                      node,
                      { ACCT_NM: "", CUSTOMER_ID: "", validated: false },
                      api,
                      { isFieldFocused: true, focusedAccessor: "CUSTOMER_ID" }
                    );
                    setIsData((old) => ({ ...old, disableButton: false }));
                    return;
                  } else {
                    isReturn = true;
                  }
                } else {
                  isReturn = true;
                }
              }
            }
            if (Boolean(isReturn)) {
              node.setData({
                ...node.data,
                ACCT_NM: postData?.[0]?.ACCT_NM,
                validated: false,
              });
            }
          } else if (!value) {
            node.setData({
              ...node.data,
              ACCT_NM: "",
              validated: false,
            });
          }
          setIsData((old) => ({ ...old, disableButton: false }));
        },
      },
      {
        accessor: "ACCT_NM",
        columnName: "CustomerName",
        alignment: "left",
        displayComponentType: "DisplayCell",
        componentType: "NumberFormat",
        isReadOnly: true,
        minWidth: 300,
        maxWidth: 350,
      },

      {
        accessor: "ISSUE_DT",
        columnName: "IssueRejectDate",
        alignment: "center",
        displayComponentType: "DisplayDateCell",
        componentType: "DatePickerCell",
        minWidth: 150,
        maxWidth: 200,
        shouldExclude: ({ node }) => {
          if (
            node?.data?.STATUS === "P" ||
            node?.data?.ISSUE_DT_VISIBLE === "N"
          ) {
            return true;
          } else {
            return false;
          }
        },
        isReadOnly: true,
        // after discussed with Aditya sir, postvalidation logic code is temporary commented
        // postValidationSetCrossAccessorValues: async (value: any, node: any) => {
        //   if (value?.value && parameter?.PARA_200) {
        //     let resultDate = new Date(value?.value);
        //     resultDate.setDate(
        //       resultDate.getDate() + Number(parameter?.PARA_200)
        //     );
        //     node.setData({
        //       ...node.data,
        //       EXPIRE_DT: resultDate,
        //       validated: false,
        //     });
        //   }
        // },
      },

      {
        accessor: "CITIZEN_ID",
        columnName: "CitizenId",
        alignment: "left",
        displayComponentType: "DisplayCell",
        componentType: "NumberFormat",
        minWidth: 140,
        maxWidth: 200,
        FormatProps: {
          uppercase: true,
          preventSpecialChars: sessionStorage.getItem("specialChar") || "",
          // isNumber: true,
          allowAlphaNumeric: true,
          allowNegative: false,
          allowLeadingZeros: false,
          allowDecimal: false,
          isAllowed: ({ value }) => {
            if (value?.length > 12) {
              return false;
            }
            return true;
          },
        },
        isReadOnly: ({ node }) => {
          if (node?.data?.CITIZEN_ID_DISABLE === "Y") {
            return true;
          } else if (
            node?.data?.CITIZEN_ID_DISABLE === "E" &&
            node?.data?.EDIT_FLAG === "N"
          ) {
            return true;
          } else {
            return false;
          }
        },
        shouldExclude: ({ node }) => {
          if (
            node?.data?.STATUS === "P" ||
            node?.data?.CITIZEN_ID_VISIBLE === "N"
          ) {
            return true;
          } else {
            return false;
          }
        },
        postValidationSetCrossAccessorValues: async (
          value: any,
          node: any,
          api: any,
          field: any,
          onValueChange: any,
          formState: any,
          oldValue: any
        ) => {
          setIsData((old) => ({ ...old, disableButton: true }));
          if (value) {
            const rowData = getGridRowData(formState?.gridContext?.gridApiRef);

            const updatedData = rowData.filter(
              (_, index) => index !== node?.rowIndex
            );
            const citizenIdData =
              Array?.isArray(updatedData) && updatedData.length > 0
                ? updatedData.map((item) => item.CITIZEN_ID)
                : [];

            const citizenIds = [...new Set(citizenIdData)];

            let apiRequest = {
              CITIZEN_ID: value,
              CITIZENID_DATA: citizenIds.join(","),
              SCREEN_REF: docCD,
            };

            let postData = await validateCitizenId(apiRequest);
            if (postData?.length) {
              if (postData?.[0]?.O_STATUS === "999") {
                let buttonName = await formState.MessageBox({
                  messageTitle: "ValidationFailed",
                  message: postData?.[0]?.O_MESSAGE,
                  icon: "ERROR",
                });
                if (buttonName === "Ok") {
                  updateNodeDataAndFocus(
                    node,
                    {
                      CITIZEN_ID: "",
                      M_CARD_NO: "",
                      CARD_NO: "",
                      CARD_TYPE: "",
                      validated: false,
                    },
                    api,
                    { isFieldFocused: true, focusedAccessor: "CITIZEN_ID" }
                  );
                }
              } else {
                node.setData({
                  ...node.data,
                  M_CARD_NO: postData?.[0]?.M_CARD_NO,
                  CARD_NO: postData?.[0]?.CARD_NO,
                  CARD_TYPE: postData?.[0]?.CARD_TYPE,
                  validated: false,
                });
              }
            }
          } else if (!value) {
            node.setData({
              ...node.data,
              M_CARD_NO: "",
              CARD_NO: "",
              CARD_TYPE: "",
              validated: false,
            });
          }
          setIsData((old) => ({ ...old, disableButton: false }));
        },
      },
      {
        accessor: "M_CARD_NO",
        columnName: "CardNo",
        alignment: "left",
        displayComponentType: "DisplayCell",
        componentType: "NumberFormat",
        minWidth: 160,
        maxWidth: 250,
        isReadOnly: ({ node }) => {
          if (node?.data?.M_CARD_NO_DISABLE === "Y") {
            return true;
          } else {
            return false;
          }
        },
        shouldExclude: ({ node }) => {
          if (
            node?.data?.STATUS === "P" ||
            node?.data?.M_CARD_NO_VISIBLE === "N"
          ) {
            return true;
          } else {
            return false;
          }
        },
        schemaValidation: {
          type: "string",
          rules: [
            { name: "required", params: ["Please Enter Card Number"] },
            { name: "length", params: [16, "Card number should be 16 digits"] },
          ],
        },
        FormatProps: {
          preventSpecialChars: sessionStorage.getItem("specialChar") || "",
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          allowDecimal: false,
          isAllowed: ({ value }) => {
            if (value?.length > 16) {
              return false;
            }
            return true;
          },
        },
        postValidationSetCrossAccessorValues: async (value: any, node: any) => {
          if (value) {
            node.setData({
              ...node.data,
              CARD_NO: value,
              validated: false,
            });
          }
        },
      },

      {
        accessor: "CARD_NO",
        columnName: "CardNo",
        alignment: "left",
        displayComponentType: "DisplayCell",
        componentType: "NumberFormat",
        minWidth: 160,
        maxWidth: 250,
        isReadOnly: ({ node }) => {
          if (node?.data?.CARD_NO_DISABLE === "Y") {
            return true;
          } else {
            return false;
          }
        },
        shouldExclude: ({ node }) => {
          if (node?.data?.CARD_NO_VISIBLE === "Y") {
            return false;
          } else {
            return true;
          }
        },
        schemaValidation: {
          type: "string",
          rules: [
            { name: "required", params: ["Please Enter Card Number"] },
            { name: "length", params: [16, "Card number should be 16 digits"] },
          ],
        },
        FormatProps: {
          preventSpecialChars: sessionStorage.getItem("specialChar") || "",
          isNumber: true,
          allowNegative: false,
          allowLeadingZeros: false,
          allowDecimal: false,
          isAllowed: ({ value }) => {
            if (value?.length > 16) {
              return false;
            }
            return true;
          },
        },
        postValidationSetCrossAccessorValues: async (value: any, node: any) => {
          if (value) {
            node.setData({
              ...node.data,
              M_CARD_NO: value,
              validated: false,
            });
          }
        },
      },
      {
        name: "DISPLAY_CARD_TYPE",
        accessor: "CARD_TYPE",
        columnName: "CardType",
        alignment: "left",
        displayComponentType: "DisplaySelectCell",
        componentType: "autocomplete",
        minWidth: 300,
        maxWidth: 400,
        options: async () => await cardTypeList(),
        _optionsKey: () => ["cardTypeList"],
        schemaValidation: {
          type: "string",
          rules: [{ name: "required", params: ["PleaseSelectCardType"] }],
        },
        shouldExclude: ({ node }) => {
          if (node?.data?.STATUS === "P") {
            return true;
          } else {
            return false;
          }
        },
      },
      {
        accessor: "EXPIRE_DT",
        columnName: "ExpireDate",
        alignment: "center",
        displayComponentType: "DisplayDateCell",
        componentType: "DatePickerCell",
        minWidth: 120,
        maxWidth: 150,
        isReadOnly: ({ node }) => {
          if (node?.data?.EXPIRY_DT_DISABLE === "Y") {
            return true;
          } else {
            return false;
          }
        },
        shouldExclude: ({ node }) => {
          if (node?.data?.EXPIRY_DT_VISIBLE === "Y") {
            return false;
          } else {
            return true;
          }
        },
      },
      {
        accessor: "REMARKS",
        columnName: "Remarks",
        alignment: "left",
        displayComponentType: "DisplayCell",
        componentType: "NumberFormat",
        minWidth: 250,
        maxWidth: 350,
        FormatProps: {
          preventSpecialChars: sessionStorage.getItem("specialChar") || "",
          // isNumber: true,
          allowAlphaNumeric: true,
          allowNegative: false,
          allowLeadingZeros: false,
          allowDecimal: false,
        },
        shouldExclude: ({ node }) => {
          if (
            node?.data?.STATUS === "P" ||
            node?.data?.REMARKS_VISIBLE === "N"
          ) {
            return true;
          } else {
            return false;
          }
        },
      },
      {
        accessor: "DEACTIVE_DT",
        columnName: "DeactiveDate",
        alignment: "center",
        displayComponentType: "DisplayDateCell",
        componentType: "DatePickerCell",
        minWidth: 200,
        maxWidth: 250,
        isReadOnly: ({ node }) => {
          if (node?.data?.DEACTIVE_DT_DISABLE === "Y") {
            return true;
          } else {
            return false;
          }
        },
        shouldExclude: ({ node }) => {
          if (
            node?.data?.STATUS === "P" ||
            node?.data?.DEACTIVE_DT_VISIBLE === "N"
          ) {
            return true;
          } else {
            return false;
          }
        },
      },

      {
        accessor: "ALLOW_DELETE",
        columnName: "Action",
        alignment: "center",
        displayComponentType: "CustomButtonCellEditor",
        width: 100,
        maxWidth: 150,
        minWidth: 90,
        pinned: "right",
        cellClass: "numeric-cell-text-alignment",
        isReadOnly: true,
        keepOneRowOnDelete: false,
        cellRendererParams: {
          buttonName: "Delete",
          handleButtonClick: (params) => {
            if (params.node.data._isNewRow) {
              handleDeleteButtonClick(params);
            } else {
              deleteData({ removeFlag: "S", rowData: params.node.data });
            }
          },
        },
        shouldExclude: ({ node }) => {
          if (
            node?.data?._isNewRow ||
            (node?.data?.ALLOW_DELETE === "Y" &&
              retrieveData?.EDIT_STATUS === "Y")
          ) {
            return false;
          } else {
            return true;
          }
        },
      },
    ];
  },
};
