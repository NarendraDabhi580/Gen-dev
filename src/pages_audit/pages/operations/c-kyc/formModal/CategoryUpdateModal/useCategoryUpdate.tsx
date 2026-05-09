import { AuthContext } from "pages_audit/auth";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { CkycContext } from "../../CkycContext";
import {
  CreateDetailsRequestData,
  usePopupContext,
} from "@acuteinfo/common-base";
import { useMutation, useQuery } from "react-query";
import { getGridRowData } from "components/agGridTable/utils/helper";
import { CategoryGridMetaData } from "./updateCategGridMetaData";
import * as API from "../../api";
import { ClonedCkycContext } from "../formDetails/formComponents/legalComps/ClonedCkycContext";

const useCategoryUpdate = ({ setChangeCategDialog, isModal }) => {
  const { authState } = useContext(AuthContext);
  const { state, handleCategoryChangectx } = useContext(
    isModal ? ClonedCkycContext : CkycContext
  );
  const formRef = useRef<any>(null);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const [disableButton, setDisableButton] = useState(false);

  const [categCD, setCategCD] = useState<any>("");
  const gridApiRef = useRef<any>();
  const [openAcctMSt, setOpenAcctMst] = useState({
    isAcctMstOpen: false,
    acctData: {},
  });

  // get API
  const {
    data: categoryData,
    isError: isCategDTLError,
    isLoading: isCategDTLLoading,
    error: CategDTLError,
  } = useQuery<any, any>(["getCategDTL", state?.customerIDctx], () =>
    API.getCategoryDTL({
      COMP_CD: authState?.companyID ?? "",
      BRANCH_CD: authState?.user?.branchCode ?? "",
      CUSTOMER_ID: state?.customerIDctx ?? "",
    })
  );

  // Save API
  const mutation: any = useMutation(API.saveCategUpdate, {
    onSuccess: (data) => {
      handleCategoryChangectx("", categCD);
      setChangeCategDialog(false);
      CloseMessageBox();
    },
    onError: (error: any) => {
      CloseMessageBox();
    },
  });

  const initialVal = useMemo(() => {
    let CategData: any[] = [];
    if (Array.isArray(categoryData) && categoryData?.length > 0) {
      CategData = categoryData?.map((row) => {
        return {
          ...row,
          APIDATA: { ...row },
          COMBINED_ACCT_NO: `${row?.COMP_CD}${row?.BRANCH_CD}${row?.ACCT_TYPE}${row?.ACCT_CD}`,
          NEW_CATEG_CD: categCD?.value,
          UPD_FLAG:
            row?.UPD_FLAG === "Y"
              ? true
              : row?.UPD_FLAG === "N"
              ? false
              : row?.UPD_FLAG,
        };
      });
    }
    const hasCategData = Array.isArray(CategData) && CategData.length > 0;
    return {
      OLD_CATEG_CD:
        state?.categoryValuectx ||
        state?.retrieveFormDataApiRes?.PERSONAL_DETAIL?.CATEG_CD ||
        "",
      NEW_CATEG_CD: hasCategData
        ? categCD?.value ?? CategData[0]?.NEW_CATEG_CD
        : "",
      MAPPED_ACCOUNTS: hasCategData ? [...CategData] : [],
      CUSTOMER_ID: state?.customerIDctx ?? "",
    };
  }, [categoryData, categCD, state]);

  const onSubmitHandler = async (data: any, _, endSubmit) => {
    endSubmit(true);

    if (!data?.NEW_CATEG_CD) {
      await MessageBox({
        messageTitle: "ValidationFailed",
        message: "PleaseselectvalueofCategory",
        icon: "ERROR",
      });
      return;
    }

    const gridData = getGridRowData(gridApiRef);
    const newData = gridData?.map((row) => {
      const { APIDATA, COMBINED_ACCT_NO, UPD_FLAG, ...others } = row;
      const {
        ACCT_CD,
        ACCT_TYPE,

        NEW_DUE_AMT,
        OLD_DUE_AMT,
        NEW_INST_RS,
        OLD_INST_RS,
      } = APIDATA;
      return {
        ...others,
        ACCT_CD: ACCT_CD,
        ACCT_TYPE: ACCT_TYPE,
        UPD_FLAG: Boolean(UPD_FLAG) ? "Y" : "N",
        NEW_DUE_AMT,
        OLD_DUE_AMT,
        NEW_INST_RS: data?.NEW_INST_RS ? data?.NEW_INST_RS : NEW_INST_RS,
        OLD_INST_RS: data?.OLD_INST_RS ? data?.OLD_INST_RS : OLD_INST_RS,
        _isNewRow: true,
      };
    });
    const buttonName = await MessageBox({
      messageTitle: "Confirmation",
      message: "AreYouSureToContinue",
      buttonNames: ["Yes", "No"],
      defFocusBtnName: "Yes",
      loadingBtnName: ["Yes"],
      icon: "CONFIRM",
    });
    if (buttonName === "Yes") {
      const finalResult = CreateDetailsRequestData(newData);
      mutation.mutate({
        CUSTOMER_ID: state?.customerIDctx ?? "",
        CONFIRMED: "N",
        DETAILS_DATA: finalResult,
      });
    }
  };

  const agGridProps = {
    id: "transactionGrid",
    columnDefs: CategoryGridMetaData.columns(),
    rowData: initialVal?.MAPPED_ACCOUNTS,
    onRowDoubleClicked: (params) => {
      setOpenAcctMst({ isAcctMstOpen: true, acctData: params?.node?.data });
    },
  };

  const handleButtonDisable = (disable) => {
    setDisableButton(disable);
  };

  useEffect(() => {
    if (categCD && gridApiRef.current) {
      //* Refresh row data
      gridApiRef.current?.setGridOption("rowData", initialVal?.MAPPED_ACCOUNTS);
      gridApiRef.current?.refreshCells({ force: true, columns: ["UPD_FLAG"] });
    }
  }, [categCD]);

  return {
    formRef,
    MessageBox,
    setCategCD,
    categCD,
    isCategDTLError,
    isCategDTLLoading,
    CategDTLError,
    onSubmitHandler,
    agGridProps,
    initialVal,
    state,
    authState,
    gridApiRef,
    openAcctMSt,
    setOpenAcctMst,
    disableButton,
    handleButtonDisable,
  };
};

export default useCategoryUpdate;
