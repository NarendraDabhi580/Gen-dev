import {
  Fragment,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { LoginBiometricForm } from "./metaData/metaDataForm";
import { SecurityContext } from "../context/SecuityForm";
import { useMutation, useQuery } from "react-query";
import * as API from "./api/api";
import { ActionTypes, Alert } from "@acuteinfo/common-base";
import { useLocation, useNavigate } from "react-router-dom";
import { loginBiometric } from "./metaData/metaDataGrid";
import {
  Box,
  Dialog,
  Grid,
  Typography,
  Card,
  CardContent,
  styled,
  keyframes,
} from "@mui/material";
import FingerprintIcon from "@mui/icons-material/Fingerprint";
import ErrorIcon from "@mui/icons-material/Error";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CryptoJS from "crypto-js";
import {
  InitialValuesType,
  usePopupContext,
  GradientButton,
  extractGridMetaData,
  SubmitFnType,
  GridWrapper,
  GridMetaDataType,
  FormWrapper,
  MetaDataType,
} from "@acuteinfo/common-base";
import { t } from "i18next";
import { getdocCD } from "components/utilFunction/function";
import { AuthContext } from "pages_audit/auth";

// Styled components for enhanced UI
const pulse = keyframes`
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.7;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
`;

const BiometricBox = styled(Card)<{ statusType?: string }>(
  ({ theme, statusType }) => ({
    minHeight: "400px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    border: `3px solid ${
      statusType === "error"
        ? "#f44336"
        : statusType === "success"
        ? "#4caf50"
        : statusType === "scanning"
        ? "#2196f3"
        : "#e0e0e0"
    }`,
    borderRadius: "12px",
    position: "relative",
    backgroundColor:
      statusType === "scanning" ? "rgba(33, 150, 243, 0.05)" : "white",
    transition: "all 0.3s ease",
    boxShadow:
      statusType === "scanning"
        ? "0 0 20px rgba(33, 150, 243, 0.3)"
        : theme.shadows[2],
  })
);

const FingerprintIconWrapper = styled(Box)<{ isAnimated?: boolean }>(
  ({ isAnimated }) => ({
    animation: isAnimated ? `${pulse} 1.5s infinite` : "none",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  })
);

const StatusMessage = styled(Typography)<{ statusType?: string }>(
  ({ statusType }) => ({
    marginTop: "16px",
    textAlign: "center",
    color:
      statusType === "error"
        ? "#f44336"
        : statusType === "success"
        ? "#4caf50"
        : "#666",
    fontWeight: 500,
  })
);

const actions: ActionTypes[] = [
  {
    actionName: "add",
    actionLabel: "Add",
    multiple: undefined,
    alwaysAvailable: true,
    rowDoubleClick: false,
    shortcut: "alt",
    eventKey: "n",
  },
];
const encryptString = (plainText: string) => {
  const secretKey = "SUPERACUTE@MKS";
  const salt = "Ivan Medvedev";
  const keyBytes = CryptoJS.PBKDF2(secretKey, salt, {
    keySize: 48 / 4,
    iterations: 1000,
  });
  const key = new CryptoJS.lib.WordArray.init(keyBytes.words, 32);
  const iv = new CryptoJS.lib.WordArray.init(keyBytes.words.slice(32 / 4), 16);
  const encrypted = CryptoJS.AES.encrypt(plainText, key, { iv: iv });
  return CryptoJS.enc.Base64.stringify(
    CryptoJS.enc.Utf8.parse(encrypted.toString())
  );
};

const BiometricLogins = forwardRef<any, any>(
  ({ defaultView, userId, username, flag, Modes, setModes }, ref) => {
    const { MessageBox } = usePopupContext();
    const { userState, dispatchCommon } = useContext(SecurityContext);
    const navigate = useNavigate();
    const [opens, setOpens] = useState(false);
    const [gridData, setGridData] = useState<any>([]);
    const formRef = useRef<any>(null);
    const SubmitData = useRef<any>(null);
    const [formData, setFormData] = useState<any>(null);
    const [fingerprintImage, setFingerprintImage] = useState<string>("");
    const [isCapturing, setIsCapturing] = useState(false);
    const [captureError, setCaptureError] = useState<string>("");
    const [hasExistingBiometric, setHasExistingBiometric] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const Usernames = username?.USER_NAME;
    const { authState } = useContext(AuthContext);
    const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

    const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
      any,
      any
    >(
      ["getBiometric", Usernames, docCD],
      () => {
        if (flag === "editMode" || flag === "viewMode") {
          return API.getBiometric({ userid: Usernames });
        }
      },
      {
        onSuccess(data) {
          if (Array.isArray(data) && data.length > 0) {
            let newData = data.map((row) => {
              return {
                ...row,
              };
            });
            setGridData(newData);
          } else {
            setGridData([]);
          }
        },
      }
    );

    const CaptureMutation = useMutation(API.BioCapture, {
      onError: async (error: any) => {
        setIsCapturing(false);
        setCaptureError(t("BiometricMachineNotConnected"));
      },
      onSuccess: async (data) => {
        if (data?.ErrorDescription) {
          setCaptureError(data.ErrorDescription);
        } else {
          const Saving = data?.IsoTemplate;
          const encryptedTemplate = encryptString(Saving);
          SubmitData.current = encryptedTemplate;
          setFingerprintImage(data?.BitmapData);
          setCaptureError("");
          setHasExistingBiometric(false);
        }
        setIsCapturing(false);
      },
    });

    const resetBiometricState = () => {
      setFingerprintImage("");
      setCaptureError("");
      setIsCapturing(false);
      setHasExistingBiometric(false);
      setIsEditMode(false);
      SubmitData.current = null;
    };

    const setCurrentAction = useCallback(
      (data) => {
        if (data.name === "add") {
          resetBiometricState();
          setOpens(true);
          setFormData(null);
        } else {
          navigate(data?.name, {
            state: data?.rows,
          });
        }
      },
      [navigate]
    );

    const handleCaptureClick = () => {
      setIsCapturing(true);
      setCaptureError("");
      CaptureMutation.mutate();
    };

    const onSubmitHandler: SubmitFnType = async (
      data: any,
      displayData,
      endSubmit,
      setFieldError,
      actionFlag
    ) => {
      if (!isEditMode && !SubmitData.current) {
        await MessageBox({
          messageTitle: "ValidationFailed",
          message: "PleaseScanYourBiometric",
          icon: "WARNING",
        });
        endSubmit(false);
        return;
      }

      endSubmit(true);
      if (formData) {
        // Update existing row
        setGridData((old) => {
          const updatedData = old?.map((row) =>
            row.SR_CD === formData.SR_CD
              ? {
                  ...row,
                  ...data,
                  FINGER_BIO: SubmitData?.current || row.FINGER_BIO,
                }
              : row ?? ""
          );
          return updatedData;
        });
      } else {
        // Add new row
        setGridData((old) => {
          const srCd =
            Number.parseInt(old?.[old?.length - 1]?.SR_CD ?? "0") + 1;
          return [
            ...(old ?? ""),
            { ...data, SR_CD: srCd, FINGER_BIO: SubmitData?.current },
          ];
        });
      }
      setFormData(null);
      setOpens(false);
    };
    useEffect(() => {
      if (flag === "addMode") {
        if (userState?.grid5?.length > 0) {
          setGridData(userState?.grid5);
        } else {
          setGridData([]);
        }
      }
    }, [userState?.appUpdatedData]);
    useEffect(() => {
      if (flag === "editMode" || flag === "viewMode") {
        if (userState?.bioUpdatedData?.length === 0) {
          setGridData(data);
          dispatchCommon("commonType", { oldData3: data });
        } else {
          setGridData(userState?.bioUpdatedData);
        }
      }
    }, [userState?.grid5, data]);
    const updateBiometric = {
      ...LoginBiometricForm,
      fields: LoginBiometricForm.fields.map((field) => {
        if (field.name === "USER_NAME") {
          return {
            ...field,
            defaultValue: userId ?? "",
          };
        }
        return field;
      }),
    };

    return (
      <Fragment>
        {isError && (
          <Alert
            severity="error"
            errorMsg={error?.error_msg ?? t("Somethingwenttowrong")}
            errorDetail={error?.error_detail}
            color="error"
          />
        )}
        <Box
          style={{
            padding: "0 10px 0px 10px",
          }}
        >
          <GridWrapper
            key={"LoginBiometrics" + Modes}
            finalMetaData={
              extractGridMetaData(
                loginBiometric,
                defaultView
              ) as GridMetaDataType
            }
            actions={Modes === "edit" || Modes === "new" ? actions : []}
            setAction={setCurrentAction}
            data={gridData ?? []}
            loading={isLoading || isFetching}
            setData={setGridData}
            hideHeader={true}
            onClickActionEvent={async (index, id, currentData) => {
              if (Modes === "view") return;
              if (id === "Edit") {
                formRef?.current?.cleanData?.();
                resetBiometricState();
                setFormData(currentData);
                setIsEditMode(true);
                setHasExistingBiometric(!!currentData?.FINGER_BIO);
                SubmitData.current = currentData?.FINGER_BIO || null;
                setOpens(true);
              } else if (id === "Delete") {
                const Msg = await MessageBox({
                  messageTitle: "confirmation",
                  message: "deleteTitle",
                  icon: "CONFIRM",
                  buttonNames: ["Yes", "No"],
                });
                if (Msg === "Yes") {
                  setGridData((old) => {
                    return [...old, { ...data }];
                  });
                  let newData = gridData.filter(
                    (row) => row.SR_CD !== currentData?.SR_CD
                  );
                  setGridData(newData);
                }
              }
            }}
            ref={ref}
            refetchData={() => {
              refetch();
            }}
          />
        </Box>
        <Dialog
          open={opens}
          onClose={() => {
            setOpens(false);
            resetBiometricState();
            setFormData(null);
          }}
          maxWidth="lg"
          fullWidth
        >
          <Box sx={{ p: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <FormWrapper
                  key={"BiometricLogin"}
                  metaData={updateBiometric as MetaDataType}
                  initialValues={
                    formData ??
                    ({
                      USER_NAME: username ? username?.USER_NAME : userId ?? "",
                    } as InitialValuesType)
                  }
                  onSubmitHandler={onSubmitHandler}
                  formStyle={{ minHeight: "200px" }}
                  formState={{ MessageBox: MessageBox }}
                  ref={formRef}
                >
                  {({ isSubmitting, handleSubmit }) => (
                    <>
                      <GradientButton
                        onClick={handleCaptureClick}
                        disabled={isSubmitting || isCapturing}
                        color={"secondary"}
                        startIcon={<FingerprintIcon />}
                      >
                        {isCapturing
                          ? t("Capturing")
                          : hasExistingBiometric && isEditMode
                          ? t("RecaptureBiometric")
                          : t("CaptureBiometric")}
                      </GradientButton>

                      <GradientButton
                        onClick={(event) => {
                          handleSubmit(event, "Save");
                        }}
                        disabled={
                          isSubmitting ||
                          (!isEditMode && !SubmitData.current) ||
                          (isEditMode &&
                            !hasExistingBiometric &&
                            !SubmitData.current)
                        }
                        color={"primary"}
                        startIcon={<CheckCircleIcon />}
                      >
                        {t("Save")}
                      </GradientButton>

                      <GradientButton
                        onClick={() => {
                          setFormData(null);
                          resetBiometricState();
                          setOpens(false);
                        }}
                        color={"secondary"}
                      >
                        {t("Cancel")}
                      </GradientButton>
                    </>
                  )}
                </FormWrapper>
              </Grid>
              <Grid item xs={12} md={6}>
                <BiometricBox
                  statusType={
                    captureError
                      ? "error"
                      : fingerprintImage
                      ? "success"
                      : isCapturing
                      ? "scanning"
                      : "idle"
                  }
                >
                  <CardContent sx={{ textAlign: "center" }}>
                    {isCapturing ? (
                      <FingerprintIconWrapper isAnimated={true}>
                        <FingerprintIcon
                          sx={{
                            fontSize: "120px",
                            color: "#2196f3",
                            mb: 2,
                          }}
                        />
                        <StatusMessage statusType="scanning">
                          {t("ScanningBiometric") || "Scanning biometric..."}
                        </StatusMessage>
                        <Typography
                          variant="caption"
                          sx={{ mt: 1, color: "#666" }}
                        >
                          {t("PleasePlaceFingerOnScanner") ||
                            "Please place your finger on the scanner"}
                        </Typography>
                      </FingerprintIconWrapper>
                    ) : captureError ? (
                      <Box>
                        <ErrorIcon
                          sx={{
                            fontSize: "120px",
                            color: "#f44336",
                            mb: 2,
                          }}
                        />
                        <StatusMessage statusType="error">
                          {t("BiometricError") || "Biometric Error"}
                        </StatusMessage>
                        <Typography
                          variant="body2"
                          sx={{ mt: 1, px: 2, color: "#666" }}
                        >
                          {captureError}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ mt: 2, display: "block", color: "#666" }}
                        >
                          {t("CheckConnectionAndTryAgain") ||
                            "Please check the biometric device connection and try again"}
                        </Typography>
                      </Box>
                    ) : fingerprintImage ? (
                      <Box>
                        <img
                          id="imgFinger"
                          width="200px"
                          height="200px"
                          alt="Captured Fingerprint"
                          src={`data:image/bmp;base64,${fingerprintImage}`}
                          style={{
                            borderRadius: "8px",
                            border: "2px solid #4caf50",
                            marginBottom: "16px",
                          }}
                        />
                        <StatusMessage statusType="success">
                          {t("BiometricCaptured") ||
                            "Biometric captured successfully!"}
                        </StatusMessage>
                        <Typography
                          variant="caption"
                          sx={{ mt: 1, color: "#666" }}
                        >
                          {t("ReadyToSave") || "Ready to save the record"}
                        </Typography>
                      </Box>
                    ) : hasExistingBiometric && isEditMode ? (
                      <Box>
                        <FingerprintIcon
                          sx={{
                            fontSize: "120px",
                            color: "#4caf50",
                            mb: 2,
                          }}
                        />
                        <StatusMessage statusType="success">
                          {t("BiometricExists") || "Biometric data exists"}
                        </StatusMessage>
                        <Typography
                          variant="caption"
                          sx={{ mt: 1, color: "#666" }}
                        >
                          {t("BiometricAlreadyCaptured") ||
                            "Biometric already captured. You can update form data or capture new biometric."}
                        </Typography>
                      </Box>
                    ) : (
                      <Box>
                        <FingerprintIcon
                          sx={{
                            fontSize: "120px",
                            color: "#e0e0e0",
                            mb: 2,
                          }}
                        />
                        <StatusMessage>
                          {t("NoBiometricCaptured") || "No biometric captured"}
                        </StatusMessage>
                        <Typography
                          variant="caption"
                          sx={{ mt: 1, color: "#666" }}
                        >
                          {t("ClickCaptureToProceed") ||
                            "Click 'Capture Biometric' button to proceed"}
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </BiometricBox>
              </Grid>
            </Grid>
          </Box>
        </Dialog>
      </Fragment>
    );
  }
);

export default BiometricLogins;
