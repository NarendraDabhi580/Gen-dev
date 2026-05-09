import {
  Alert,
  LoaderPaperComponent,
  usePopupContext,
  utilFunction,
  GradientButton,
} from "@acuteinfo/common-base";
import KeyboardDoubleArrowDownIcon from "@mui/icons-material/KeyboardDoubleArrowDown";
import KeyboardDoubleArrowUpIcon from "@mui/icons-material/KeyboardDoubleArrowUp";
import {
  Collapse,
  Dialog,
  DialogProps,
  Grid,
  IconButton,
  Popover,
  Tooltip,
  Typography,
} from "@mui/material";
import { useContext, useEffect, useRef, useState } from "react";

import BackupTableIcon from "@mui/icons-material/BackupTable";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import "jspdf-autotable";
import { useMutation, useQuery } from "react-query";
import * as API from "./api";
import { AuthContext } from "pages_audit/auth";
import GridType from "./gridType";
import SimpleGridType from "./simpleGridType";
import SimpleType from "./simpleType";
import Title from "./title";
import PrintIcon from "@mui/icons-material/Print";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import i18n from "components/multiLanguage/languagesConfiguration";
import { ExcelForStatementExport } from "components/report/export/statementExcel";
import exportToPDF from "components/report/export/statementPdf";
import { getdocCD, isBase64 } from "components/utilFunction/function";
import { format } from "date-fns";
import { getImageData } from "pages_audit/auth/api";
import { useLocation } from "react-router-dom";

interface AccountDetailsTypes {
  screenFlag?: string;
  handleRetrieve?: any;
  refreshSignal?: number;
}

const AccountDetails = ({
  screenFlag = "STMT",
  handleRetrieve,
  refreshSignal,
}: AccountDetailsTypes) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [openBoxes, setOpenBoxes] = useState<any>([false]);
  const { authState, logout } = useContext(AuthContext);
  const rowsDataRef: any = useRef([]);
  const [dataVersion, setDataVersion] = useState(0);
  const reqParaRef: any = useRef([]);
  const [bankLogo, setBankLogo] = useState<any | null>(null);
  const [bankLogoType, setBankLogoType] = useState<any>(null);
  const urlObj = useRef<any>(null);
  const receiptRef = useRef<any>(null);
  let currentPath = useLocation().pathname;
  const docCD = getdocCD(currentPath, authState?.menulistdata);
  const [isPrinted, setIsPrinted] = useState(false);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const exportFormatRef = useRef(null);
  const frameRef = useRef(null);

  const { data: imageData } = useQuery<any, any>(["getLoginImageData"], () =>
    getImageData()
  );

  useEffect(() => {
    document.title = "CBS - Statement";
    return () => {
      document.title = "CBS - Statement";
    };
  }, []);

  useEffect(() => {
    const dataString = sessionStorage.getItem(
      screenFlag === "statementOfAcc_A4" ? "statementOfAcc_A4" : "myData"
    );
    if (dataString) {
      const rowsData = JSON.parse(dataString);
      rowsDataRef.current = rowsData;
      setDataVersion((v) => v + 1);
    }
  }, [refreshSignal]);
  useEffect(() => {
    reqParaRef.current = {
      SCREEN_REF: "STMT",
      A_PRINT_DTL: [
        {
          COMP_CD: authState?.companyID ?? "",
          BRANCH_CD: rowsDataRef?.current?.BRANCH_CD ?? "",
          ACCT_TYPE: rowsDataRef?.current?.ACCT_TYPE ?? "",
          ACCT_CD: rowsDataRef?.current?.ACCT_CD ?? "",
          DUP_FLAG: "",
          USERNAME: authState?.user?.id ?? "",
          LST_STATEMENT_DT: format(
            new Date(rowsDataRef?.current?.LST_STATEMENT_DT ?? ""),
            "dd/MMM/yyyy"
          ),
          FROM_DT: format(
            new Date(rowsDataRef?.current?.STMT_FROM_DATE ?? ""),
            "dd/MMM/yyyy"
          ),
          TO_DATE: format(
            new Date(rowsDataRef?.current?.WK_STMT_TO_DATE ?? ""),
            "dd/MMM/yyyy"
          ),
          TRN_FLAG: "",
          SR_CD: "",
        },
      ],
    };
  }, [dataVersion]);

  useEffect(() => {
    const checkLocalStorage = () => {
      // Check if the key you're interested in is changed
      if (!sessionStorage.getItem("tokenchecksum")) {
        console.log("logout-due-to account details page");
        window.location.reload();
        logout();
      }
    };

    window.addEventListener("storage", checkLocalStorage);

    // Clean up the event listener on component unmount
    return () => {
      window.removeEventListener("storage", checkLocalStorage);
    };
  }, [sessionStorage]);

  const apiReq = {
    COMP_CD: authState?.companyID ?? "",
    ACCT_CD: rowsDataRef?.current?.FULL_ACCT_NO
      ? ""
      : rowsDataRef.current?.ACCT_CD ?? "",
    ACCT_TYPE: rowsDataRef?.current?.FULL_ACCT_NO
      ? ""
      : rowsDataRef.current?.ACCT_TYPE ?? "",
    BRANCH_CD: rowsDataRef?.current?.FULL_ACCT_NO
      ? ""
      : rowsDataRef.current?.BRANCH_CD ?? "",
    FULL_ACCT_NO: rowsDataRef?.current?.FULL_ACCT_NO
      ? rowsDataRef?.current?.FULL_ACCT_NO
      : "",
    FROM_DT: utilFunction.isValidDate(rowsDataRef.current?.STMT_FROM_DATE)
      ? format(new Date(rowsDataRef.current?.STMT_FROM_DATE), "dd-MMM-yyyy") ??
        ""
      : format(new Date(), "dd-MMM-yyyy"),
    TO_DT: utilFunction.isValidDate(rowsDataRef.current?.WK_STMT_TO_DATE)
      ? format(new Date(rowsDataRef.current?.WK_STMT_TO_DATE), "dd-MMM-yyyy") ??
        ""
      : format(new Date(), "dd-MMM-yyyy"),
    METADATA: "STMT",
    A_BASE_BRANCH: authState?.user?.baseBranchCode ?? "",
    A_USER_NM: authState?.user?.id ?? "",
    A_GD_DATE: authState?.workingDate ?? "",
    A_USER_LEVEL: authState?.role ?? "",
    A_SCREEN_REF: docCD ?? "",
    A_LANG: i18n.resolvedLanguage,
  };

  const hasRequiredFields = Boolean(
    apiReq?.ACCT_CD && apiReq?.ACCT_TYPE && apiReq?.BRANCH_CD
  );

  const {
    data: statementDetails,
    isLoading,
    isFetching,
    error,
    isError,
  } = useQuery<any, any>(
    ["StatementDetailsData", apiReq],
    () => API.StatementDetailsData(apiReq),
    {
      enabled: hasRequiredFields,
      onSuccess: () => {
        setIsPrinted(false);
      },
    }
  );

  const statementPrintingCompleted: any = useMutation(
    "statementPrintingCompleted",
    API.statementPrintingCompleted,
    {
      onSuccess: async (data) => {
        const getButtonName = async (obj) => {
          let btnName = await MessageBox(obj);
          return { btnName, obj };
        };
        const response = data?.[0]?.MSG ?? [];
        for (let i = 0; i < response?.length; i++) {
          if (response?.[i]?.O_STATUS === "999") {
            await getButtonName({
              messageTitle: response?.[i]?.O_MSG_TITLE ?? "ValidationFailed",
              message: response?.[i]?.O_MESSAGE,
              icon: "ERROR",
            });
          } else if (
            response?.[i]?.O_STATUS === "99" &&
            response?.[i]?.O_COLUMN_NM === "DUPLICATE_STMT"
          ) {
            const { btnName } = await getButtonName({
              messageTitle: response?.[i]?.O_MSG_TITLE ?? "Confirmation",
              message: response?.[i]?.O_MESSAGE,
              icon: "CONFIRM",
              buttonNames: ["Duplicate", "Reprint"],
              loadingBtnName: ["Duplicate", "Reprint"],
            });
            const DUP_FLAG = btnName === "Reprint" ? "N" : "Y";
            const req_para = {
              SCREEN_REF: "STMT",
              A_PRINT_DTL: [
                {
                  ACCT_CD: rowsDataRef?.current?.ACCT_CD ?? "",
                  ACCT_TYPE: rowsDataRef?.current?.ACCT_TYPE ?? "",
                  BRANCH_CD: rowsDataRef?.current?.BRANCH_CD ?? "",
                  COMP_CD: authState?.companyID ?? "",
                  DUP_FLAG,
                  FROM_DT: utilFunction.isValidDate(
                    rowsDataRef.current?.STMT_FROM_DATE
                  )
                    ? format(
                        new Date(rowsDataRef.current?.STMT_FROM_DATE),
                        "dd-MMM-yyyy"
                      ) ?? ""
                    : format(new Date(), "dd-MMM-yyyy"),
                  LST_STATEMENT_DT: format(
                    new Date(rowsDataRef?.current?.LST_STATEMENT_DT ?? ""),
                    "dd/MMM/yyyy"
                  ),
                  SR_CD: response?.[i]?.SR_CD ?? "",
                  TO_DATE: format(
                    new Date(rowsDataRef?.current?.WK_STMT_TO_DATE ?? ""),
                    "dd/MMM/yyyy"
                  ),
                  TRN_FLAG: response?.[i]?.TRN_FLAG ?? "",
                  USERNAME: authState?.user?.id ?? "",
                },
              ],
            };
            statementPrintingCompleted?.mutate(req_para);
          } else if (response?.[i]?.O_STATUS === "9") {
            await getButtonName({
              messageTitle: response?.[i]?.O_MSG_TITLE ?? "Alert",
              message: response?.[i]?.O_MESSAGE,
              icon: "WARNING",
            });
          } else if (response?.[i]?.O_STATUS === "0") {
            setIsPrinted(true);
            if (exportFormatRef.current === "EXCEL") {
              ExcelForStatementExport({
                data: statementDetails,
                generatedBy,
                RequestingBranchCode,
                barnchDtl,
                acctDtl,
              });
            } else {
              // PDF or PRINT handled here
              const isPrint = exportFormatRef.current === "PRINT";
              exportToPDF(
                statementDetails,
                generatedBy,
                RequestingBranchCode,
                barnchDtl,
                acctDtl,
                isPrint,
                bankLogo,
                bankLogoType,
                frameRef
              );
            }
          }
          CloseMessageBox();
        }
      },
      onError: async (error: any) => {
        await MessageBox({
          messageTitle: "ValidationFailed",
          message: error?.error_msg ?? "",
          icon: "ERROR",
        });
        CloseMessageBox();
      },
    }
  );

  let branchData = statementDetails?.find(
    (item) => item?.TITLE === "Branch Details"
  );
  let barnchDtl = {
    branchName: "",
    branchAddress: "",
    ifscCode: "",
    branchPhoneNumber: "",
    bankName: "",
  };
  if (branchData) {
    branchData?.DETAILS?.forEach((detail) => {
      if (detail?.LABEL === "Branch Name") {
        barnchDtl.branchName = detail?.VALUE ?? "";
      } else if (detail?.LABEL === "Branch Address") {
        barnchDtl.branchAddress = detail?.VALUE ?? "";
      } else if (detail?.LABEL === "IFSC code") {
        barnchDtl.ifscCode = detail?.VALUE ?? "";
      } else if (detail?.LABEL === "Bank Name") {
        barnchDtl.bankName = detail?.VALUE ?? "";
      }
    });
  }

  let acctData = statementDetails?.find(
    (item) => item?.TITLE === "Account Details"
  );
  let acctDtl = {
    accountNumber: "",
    statementPeriod: "",
    customerName: "",
  };
  if (acctData) {
    acctData?.DETAILS?.forEach((detail) => {
      if (detail?.LABEL === "Account Number") {
        acctDtl.accountNumber = detail?.VALUE ?? "";
      } else if (detail?.LABEL === "Statement Period") {
        acctDtl.statementPeriod = detail?.VALUE ?? "";
      } else if (detail?.LABEL === "Customer Name") {
        acctDtl.customerName = detail?.VALUE ?? "";
      }
    });
  }

  const openPopover = Boolean(anchorEl);
  const id = openPopover ? "simple-popover" : undefined;

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleBoxToggle = (index) => {
    setOpenBoxes((prevOpenBoxes) => {
      const updatedOpenBoxes = [...prevOpenBoxes];
      updatedOpenBoxes[index] = !updatedOpenBoxes[index];
      return updatedOpenBoxes;
    });
  };

  const handleExpandAll = () => {
    setOpenBoxes((prevOpenBoxes) => prevOpenBoxes?.map(() => true));
  };

  const handleCollapseAll = () => {
    setOpenBoxes((prevOpenBoxes) => prevOpenBoxes?.map(() => false));
  };
  const handleStatement = async (MSG, FORMAT) => {
    exportFormatRef.current = FORMAT;

    if (!isPrinted) {
      // Show confirmation only if not printed before
      const btnName = await MessageBox({
        messageTitle: "confirmation",
        message: `${MSG}`,
        icon: "CONFIRM",
        buttonNames: ["Yes", "No"],
        loadingBtnName: ["Yes"],
      });

      if (btnName === "Yes") {
        statementPrintingCompleted?.mutate(reqParaRef?.current);
      }
    } else {
      // Already printed once — directly download without confirmation
      const isPrint = FORMAT === "PRINT";
      if (FORMAT === "EXCEL") {
        ExcelForStatementExport({
          data: statementDetails,
          generatedBy,
          RequestingBranchCode,
          barnchDtl,
          acctDtl,
        });
      } else {
        exportToPDF(
          statementDetails,
          generatedBy,
          RequestingBranchCode,
          barnchDtl,
          acctDtl,
          isPrint,
          bankLogo,
          bankLogoType,
          frameRef
        );
      }
    }
  };

  useEffect(() => {
    if (statementDetails) {
      const defaultOpenSections = statementDetails?.map(
        (info) => info?.IS_DEFAULT_OPEN || false
      );
      setOpenBoxes(defaultOpenSections);
    }
  }, [statementDetails]);

  useEffect(() => {
    if (Boolean(imageData)) {
      const logoUrl = imageData?.[0]?.RPT_IMG;
      if (isBase64(logoUrl)) {
        let blob = utilFunction.base64toBlob(logoUrl);
        urlObj.current =
          typeof blob === "object" && Boolean(blob)
            ? URL.createObjectURL(blob)
            : "";
        setBankLogo(urlObj.current);
      } else {
        setBankLogo(logoUrl);
      }
      setBankLogoType(imageData?.[0]?.RPT_IMG_TYPE ?? "");
    }
  }, [imageData]);

  const generatedBy = authState?.user?.id ?? "";
  const RequestingBranchCode = authState?.user?.branchCode ?? "";

  return screenFlag === "statementOfAcc_A4" ? (
    <div>
      {isError || error ? (
        <div style={{ width: "100%", paddingTop: "10px" }}>
          <Alert
            severity={error?.severity ?? "error"}
            errorMsg={error?.error_msg ?? "Error"}
            errorDetail={error?.error_detail ?? ""}
          />
        </div>
      ) : null}
      <Grid
        container
        sx={{
          minHeight: "auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Grid
          item
          sx={{
            minHeight: "100vh",
            width: "90%",
            padding: "10px 0px",
          }}
        >
          <Typography
            variant="h4"
            sx={{
              fontWeight: "bold",
              fontFamily: "Roboto, sans-serif",
              backgroundColor: "var(--theme-color3)",
              padding: "10px",
              textAlign: "center",
              marginBottom: "20px",
              color: "var(--theme-color2)",
              borderRadius: "10px",
              display: "flex",
              fontSize: "24px",
            }}
          >
            <Grid
              item
              xs={11}
              sm={11}
              md={11}
              lg={11}
              xl={11}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
              onClick={
                openBoxes.every((value) => value === true)
                  ? handleCollapseAll
                  : handleExpandAll
              }
            >
              Account Statement{" "}
            </Grid>
            {isError || isLoading || isFetching || error ? null : (
              <Grid
                item
                xs={1}
                sm={1}
                md={1}
                lg={1}
                xl={1}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "end",
                }}
              >
                {screenFlag === "statementOfAcc_A4" ? (
                  <Tooltip
                    title="Retrieve"
                    disableFocusListener
                    disableTouchListener
                  >
                    <IconButton
                      ref={receiptRef}
                      onClick={() => handleRetrieve(true)}
                    >
                      <ReceiptLongIcon sx={{ color: "var(--theme-color2)" }} />
                    </IconButton>
                  </Tooltip>
                ) : null}

                <Tooltip title="Print">
                  <IconButton
                    onClick={() =>
                      handleStatement(
                        "AreYouSureYouWantToPrintTheStatement",
                        "PRINT"
                      )
                    }
                  >
                    <PrintIcon sx={{ color: "var(--theme-color2)" }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Download">
                  <IconButton onClick={handleClick}>
                    <DownloadRoundedIcon
                      sx={{ color: "var(--theme-color2)" }}
                    />
                  </IconButton>
                </Tooltip>
                {/**/}
                {openBoxes.every((value) => value === true) ? (
                  <Tooltip title="Collapse All">
                    <IconButton
                      sx={{ color: "var(--theme-color2)" }}
                      onClick={handleCollapseAll}
                    >
                      <KeyboardDoubleArrowUpIcon />
                    </IconButton>
                  </Tooltip>
                ) : (
                  <Tooltip title="Expand All">
                    <IconButton
                      sx={{ color: "var(--theme-color2)" }}
                      onClick={handleExpandAll}
                    >
                      <KeyboardDoubleArrowDownIcon />
                    </IconButton>
                  </Tooltip>
                )}
                {/**/}
                <Popover
                  id={id}
                  open={openPopover}
                  anchorEl={anchorEl}
                  onClose={() => setAnchorEl(null)}
                  anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "left",
                  }}
                  transformOrigin={{
                    vertical: "top",
                    horizontal: "left",
                  }}
                  disablePortal={true}
                  // sx={styles.popover}
                  PaperProps={{
                    style: {
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      padding: "6px",
                    },
                  }}
                >
                  <GradientButton
                    onClick={() =>
                      handleStatement(
                        "AreYouSureYouWantToDownloadTheStatementInPDF",
                        "PDF"
                      )
                    }
                    endIcon={<PictureAsPdfIcon />}
                  >
                    PDF
                  </GradientButton>
                  <GradientButton
                    onClick={() =>
                      handleStatement(
                        "AreYouSureYouWantToDownloadTheStatementInEXCEL",
                        "EXCEL"
                      )
                    }
                    endIcon={<BackupTableIcon />}
                  >
                    EXCEL
                  </GradientButton>
                </Popover>
              </Grid>
            )}
          </Typography>
          {isLoading || isFetching ? (
            <LoaderPaperComponent />
          ) : (
            statementDetails?.map((info, index) => {
              let content;
              if (info.DISPLAY_TYPE === "simple") {
                content = <SimpleType data={info} />;
              } else if (info.DISPLAY_TYPE === "grid") {
                content = <GridType data={info} />;
              } else if (info.DISPLAY_TYPE === "simpleGrid") {
                content = <SimpleGridType data={info} />;
              }
              return (
                <>
                  <Title
                    data={info}
                    index={index}
                    openBoxes={openBoxes}
                    handleBoxToggle={handleBoxToggle}
                  />

                  <Collapse
                    in={
                      openBoxes[index] ||
                      openBoxes?.every((value) => value === true)
                    }
                  >
                    {content}
                  </Collapse>
                </>
              );
            })
          )}
        </Grid>
      </Grid>
      <iframe
        id="printFrame"
        src={""}
        ref={frameRef}
        name="printFrame"
        title="printFrame"
        style={{ display: "none" }}
        width={500}
        height={500}
      ></iframe>
    </div>
  ) : (
    <Dialog fullScreen={true} open={true}>
      {isError || error ? (
        <div style={{ width: "100%", paddingTop: "10px" }}>
          <Alert
            severity={error?.severity ?? "error"}
            errorMsg={error?.error_msg ?? "Error"}
            errorDetail={error?.error_detail ?? ""}
          />
        </div>
      ) : null}
      <Grid
        container
        sx={{
          minHeight: "auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Grid
          item
          sx={{
            minHeight: "100vh",
            width: "90%",
            padding: "10px 0px",
          }}
        >
          <Typography
            variant="h4"
            sx={{
              fontWeight: "bold",
              fontFamily: "Roboto, sans-serif",
              backgroundColor: "var(--theme-color3)",
              padding: "10px",
              textAlign: "center",
              marginBottom: "20px",
              color: "var(--theme-color2)",
              borderRadius: "10px",
              display: "flex",
              fontSize: "24px",
            }}
          >
            <Grid
              item
              xs={11}
              sm={11}
              md={11}
              lg={11}
              xl={11}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
              onClick={
                openBoxes.every((value) => value === true)
                  ? handleCollapseAll
                  : handleExpandAll
              }
            >
              Account Statement{" "}
            </Grid>
            {isError || isLoading || isFetching || error ? null : (
              <Grid
                item
                xs={1}
                sm={1}
                md={1}
                lg={1}
                xl={1}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "end",
                }}
              >
                <Tooltip title="Print">
                  <IconButton
                    onClick={() =>
                      handleStatement(
                        "AreYouSureYouWantToPrintTheStatement",
                        "PRINT"
                      )
                    }
                  >
                    <PrintIcon sx={{ color: "var(--theme-color2)" }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Download">
                  <IconButton onClick={handleClick}>
                    <DownloadRoundedIcon
                      sx={{ color: "var(--theme-color2)" }}
                    />
                  </IconButton>
                </Tooltip>
                {/**/}
                {openBoxes.every((value) => value === true) ? (
                  <Tooltip title="Collapse All">
                    <IconButton
                      sx={{ color: "var(--theme-color2)" }}
                      onClick={handleCollapseAll}
                    >
                      <KeyboardDoubleArrowUpIcon />
                    </IconButton>
                  </Tooltip>
                ) : (
                  <Tooltip title="Expand All">
                    <IconButton
                      sx={{ color: "var(--theme-color2)" }}
                      onClick={handleExpandAll}
                    >
                      <KeyboardDoubleArrowDownIcon />
                    </IconButton>
                  </Tooltip>
                )}
                {/**/}
                <Popover
                  id={id}
                  open={openPopover}
                  anchorEl={anchorEl}
                  onClose={() => setAnchorEl(null)}
                  anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "left",
                  }}
                  transformOrigin={{
                    vertical: "top",
                    horizontal: "left",
                  }}
                  disablePortal={true}
                  // sx={styles.popover}
                  PaperProps={{
                    style: {
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      padding: "6px",
                    },
                  }}
                >
                  <GradientButton
                    onClick={() =>
                      handleStatement(
                        "AreYouSureYouWantToDownloadTheStatementInPDF",
                        "PDF"
                      )
                    }
                    endIcon={<PictureAsPdfIcon />}
                  >
                    PDF
                  </GradientButton>
                  <GradientButton
                    onClick={() =>
                      handleStatement(
                        "AreYouSureYouWantToDownloadTheStatementInEXCEL",
                        "EXCEL"
                      )
                    }
                    endIcon={<BackupTableIcon />}
                  >
                    EXCEL
                  </GradientButton>
                </Popover>
              </Grid>
            )}
          </Typography>
          {isLoading || isFetching ? (
            <LoaderPaperComponent />
          ) : (
            statementDetails?.map((info, index) => {
              let content;
              if (info.DISPLAY_TYPE === "simple") {
                content = <SimpleType data={info} />;
              } else if (info.DISPLAY_TYPE === "grid") {
                content = <GridType data={info} />;
              } else if (info.DISPLAY_TYPE === "simpleGrid") {
                content = <SimpleGridType data={info} />;
              }
              return (
                <>
                  <Title
                    data={info}
                    index={index}
                    openBoxes={openBoxes}
                    handleBoxToggle={handleBoxToggle}
                  />

                  <Collapse
                    in={
                      openBoxes[index] ||
                      openBoxes?.every((value) => value === true)
                    }
                  >
                    {content}
                  </Collapse>
                </>
              );
            })
          )}
        </Grid>
        <iframe
          id="printFrame"
          src={""}
          ref={frameRef}
          name="printFrame"
          title="printFrame"
          style={{ display: "none" }}
          width={500}
          height={500}
        ></iframe>
      </Grid>
    </Dialog>
  );
};

export default AccountDetails;
