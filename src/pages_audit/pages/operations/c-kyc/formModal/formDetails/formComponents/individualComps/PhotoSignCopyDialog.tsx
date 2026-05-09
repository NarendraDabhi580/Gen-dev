import {
  useState,
  useEffect,
  useContext,
  useRef,
  FC,
  useCallback,
} from "react";
import { useMutation, useQuery } from "react-query";
import * as API from "../../../../api";
import { CkycContext } from "pages_audit/pages/operations/c-kyc/CkycContext";
import { AuthContext } from "pages_audit/auth";
import {
  AppBar,
  Box,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  LinearProgress,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import { useSnackbar } from "notistack";
import AddAPhotoIcon from "@mui/icons-material/AddAPhoto";
import { useStyles } from "../../../style";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { PhotoHistoryMetadata } from "../../metadata/photohistoryMetadata";
import _ from "lodash";
import { PreviewScan, useScan } from "components/common/custom/scan/useScan";
import {
  Alert,
  GridWrapper,
  GridMetaDataType,
  queryClient,
  transformFileObject,
  utilFunction,
  usePopupContext,
  GradientButton,
} from "@acuteinfo/common-base";
import {
  getdocCD,
  handleDisplayMessages,
} from "components/utilFunction/function";
import WebCamImage from "pages_audit/pages/operations/AcctCardScaningEntry/WebCamImage";
import { ClonedCkycContext } from "../legalComps/ClonedCkycContext";
import { ImageUploadDisplay } from "components/common/ImageUploadDisplay";
import CanvasImageViewer from "components/common/ImageSection/canvasImageViewer";
import ImageSectionViewer from "components/common/ImageSection";
import { t } from "i18next";
type ImageValidationParams = {
  fileSize: number;
  maxSize: number;
  MessageBox: any;
};

export const validateImageSizeAndProceed = async ({
  fileSize,
  maxSize,
  MessageBox,
}: ImageValidationParams) => {
  if (fileSize <= maxSize) {
    return true;
  } else {
    await MessageBox({
      messageTitle: "ScanningError",
      message: t("ImageSizeValidation", {
        fileSize: Math?.round(fileSize),
        maxSize: maxSize,
      }),
      icon: "ERROR",
    });
    return false;
  }
};

interface PhotoSignProps {
  open: boolean;
  onClose: any;
  viewMode: string;
  isModal: any;
  allowForEdit: any;
}

const PhotoSignatureCpyDialog: FC<PhotoSignProps> = (props) => {
  const { open, onClose, viewMode, isModal, allowForEdit } = props;

  return (
    <Dialog
      open={open}
      maxWidth="lg"
      PaperProps={{
        style: {
          width: "100%",
        },
      }}
    >
      <PhotoSignCommonComp
        onClose={onClose}
        viewMode={viewMode}
        isModal={isModal}
        allowForEdit={allowForEdit}
      />
    </Dialog>
  );
};

export const PhotoSignCommonComp = ({
  onClose,
  viewMode,
  isModal,
  allowForEdit,
}) => {
  const { state, handlePhotoOrSignctx, deepRemoveKeysIfExist, deepUpdateKeys } =
    useContext(isModal ? ClonedCkycContext : CkycContext);
  const { authState } = useContext(AuthContext);
  const classes = useStyles();
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const submitBtnRef = useRef<any | null>(null);
  const [filecnt, setFilecnt] = useState(0);
  const [scanPhoto, setScanPhoto] = useState<any>();
  const [scanSign, setScanSign] = useState<any>();
  const [activePreview, setActivePreview] = useState<any>(null);
  const {
    previewScan: previewPhotoScan,
    handleScan: handlePhotoScan,
    setPreviewScan: setPhotoPreviewScan,
    thumbnails: photoThumbnails,
  } = useScan();
  const {
    previewScan: previewSignScan,
    handleScan: handleSignScan,
    setPreviewScan: setSignPreviewScan,
    thumbnails: signThumbnails,
  } = useScan();
  const photoFileURL = useRef<any | null>(null);
  const photoUploadControl = useRef<any | null>(null);
  const signUploadControl = useRef<any | null>(null);
  const photoFilesdata = useRef<any | null>("");
  const photoFileMeta = useRef<{ fileName: string; mimeType: string }>({
    fileName: "customer-photo.png",
    mimeType: "image/png",
  });
  const fileName = useRef<any | null>(null);
  const { enqueueSnackbar } = useSnackbar();
  const signFileURL = useRef<any | null>(null);
  const signFilesdata = useRef<any | null>("");
  const signFileMeta = useRef<{ fileName: string; mimeType: string }>({
    fileName: "customer-sign.png",
    mimeType: "image/png",
  });
  const { t } = useTranslation();
  const [formMode, setFormMode] = useState<any>("view");
  const [isHistoryGridVisible, setIsHistoryGridVisible] =
    useState<boolean>(false);
  const [isSaveDisabled, setIsSaveDisabled] = useState<boolean>(true);
  const [openWebCam, setOpenWebCam] = useState<any>({
    openPhotoCam: "",
    openSignCam: "",
  });
  const [webCamType, setWebCamTye] = useState<string>("");
  const [photoSize, setPhotoSize] = useState<number>(0);
  const [signSize, setSignSize] = useState<number>(0);
  // const [customerData, setCustomerData] = useState<any>({});
  const [openGridPhotoSign, setOpenGridPhotoSign] = useState<any>(false);
  const [rowData, setRowData] = useState<any>({});
  const [isImgPhotoOpen, setIsImagePhotoOpen] = useState<any>(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState<any>("");
  const maxSize = state?.tabsApiResctx?.[0]?.MAX_SIZE_KB;

  const docCD = getdocCD(useLocation().pathname, authState?.menulistdata);

  // to get photo/sign history, on edit
  const PhotoHistoryData: any = useMutation(API.getPhotoSignHistory, {
    onSuccess: async (data: any) => {
      setIsHistoryGridVisible(true);
    },
    onError: (error: any) => {},
  });

  const {
    data: LatestPhotoSignData,
    isError: isLatestDtlError,
    isLoading: isLatestDtlLoading,
    isFetching: isLatestDtlFetching,
    refetch: LatestDtlRefetch,
    error: LatestDtlError,
  } = useQuery<any, any>(
    [
      "getLatestPhotoSign",
      authState?.companyID ?? "",
      authState?.user?.branchCode ?? "",
      docCD ?? "",
      state?.customerIDctx ?? "",
      state?.req_cd_ctx ?? "",
    ],
    () =>
      API.getCustLatestDtl({
        COMP_CD: authState?.companyID ?? "",
        BRANCH_CD: authState?.user?.branchCode ?? "",
        SCREEN_REF: docCD,
        CUSTOMER_ID: state?.customerIDctx ?? "",
        REQUEST_CD: state?.req_cd_ctx ?? "",
      })
  );

  useEffect(() => {
    if (previewPhotoScan && activePreview !== "photo") {
      setPhotoPreviewScan(false);
    } else if (previewSignScan && activePreview !== "sign") {
      setSignPreviewScan(false);
    }
  }, [activePreview, previewPhotoScan, previewSignScan]);

  useEffect(() => {
    if (LatestPhotoSignData && !isLatestDtlLoading) {
      let custPhoto = LatestPhotoSignData?.[0]?.CUST_PHOTO;
      let custSign = LatestPhotoSignData?.[0]?.CUST_SIGN;
      if (custPhoto) {
        handlePhotoOrSignctx(null, custPhoto, "photo");
        setPhotoImageURL(custPhoto, "photo");
        photoFilesdata.current = custPhoto;
        setPhotoSize(calculateBase64Size(custPhoto));
      }
      if (custSign) {
        handlePhotoOrSignctx(null, custSign, "sign");
        setPhotoImageURL(custSign, "sign");
        signFilesdata.current = custSign;
        setSignSize(calculateBase64Size(custSign));
      }
    }
  }, [LatestPhotoSignData, isLatestDtlLoading]);

  // Actions for grid double-click functionality
  const actions = [
    {
      actionName: "close",
      actionLabel: "Close",
      multiple: undefined,
      rowDoubleClick: false,
      alwaysAvailable: true,
      shortcut: "alt",
      eventKey: "x",
    },
    {
      actionName: "view-photoSign",
      actionLabel: "View Photo/Sign",
      multiple: undefined,
      rowDoubleClick: true,
    },
  ];

  // Handle grid actions
  const setCurrentAction = useCallback((data) => {
    if (data.name === "close") {
      setIsHistoryGridVisible(false);
    }
    if (data.name === "view-photoSign") {
      setOpenGridPhotoSign(true);
      setRowData(data?.rows?.[0]?.data);
    }
  }, []);

  //Message for no data found
  const noImageMessage = (status, message) =>
    status === "999" ? message : t("NoImageFound");

  const setImageMeta = (img: string, fileName: string, mimeType: string) => {
    const normalizedFileName = fileName || `customer-${img}.png`;
    const normalizedMimeType = mimeType || "image/png";

    if (img === "photo") {
      photoFileMeta.current = {
        fileName: normalizedFileName,
        mimeType: normalizedMimeType,
      };
    } else if (img === "sign") {
      signFileMeta.current = {
        fileName: normalizedFileName,
        mimeType: normalizedMimeType,
      };
    }
  };

  const buildPhotoSignUploadRequest = () => {
    const finalFormData = new FormData();
    finalFormData.append(
      "request",
      JSON.stringify({
        CUSTOMER_ID: state?.customerIDctx ?? "",
        SCREEN_REF: docCD ?? "",
      })
    );

    if (photoFilesdata.current) {
      const photoMimeType = photoFileMeta.current.mimeType || "image/png";
      const photoBlob = utilFunction.base64toBlob(
        photoFilesdata.current,
        photoMimeType
      );
      finalFormData.append(
        "photo",
        photoBlob,
        photoFileMeta.current.fileName || "customer-photo.png"
      );
    }

    if (signFilesdata.current) {
      const signMimeType = signFileMeta.current.mimeType || "image/png";
      const signBlob = utilFunction.base64toBlob(
        signFilesdata.current,
        signMimeType
      );
      finalFormData.append(
        "sign",
        signBlob,
        signFileMeta.current.fileName || "customer-sign.png"
      );
    }
    if (!photoFilesdata.current) {
      finalFormData.append(
        "photo",
        utilFunction.base64toBlob(null, "image/png")
      );
    }
    if (!signFilesdata.current) {
      finalFormData.append(
        "sign",
        utilFunction.base64toBlob(null, "image/png")
      );
    }

    return finalFormData;
  };

  const updateMutation: any = useMutation(API.updatePhotoSignData, {
    onSuccess: async (data) => {
      if (data?.length > 0) {
        const response: any = await handleDisplayMessages(data, MessageBox);

        if (Object?.keys(response)?.length > 0 && response?.O_STATUS === "0") {
          await MessageBox({
            messageTitle: response?.O_MSG_TITLE ?? "Success",
            message: response?.O_MESSAGE,
            icon: "SUCCESS",
          });
          handlePhotoOrSignctx(null, photoFilesdata.current ?? "", "photo");
          handlePhotoOrSignctx(null, signFilesdata.current ?? "", "sign");
          setIsSaveDisabled(true);
          setFormMode("view");
          LatestDtlRefetch();
          PhotoHistoryData?.mutate({
            COMP_CD: authState?.companyID ?? "",
            CUSTOMER_ID: state?.customerIDctx ?? "",
            REQ_CD: state?.req_cd_ctx ?? "",
          });
        }
      }
    },
    onError: (error: any) => {
      setFormMode("view");
    },
  });

  const freshUpdMutation: any = useMutation(API.updateCustomerID, {
    onSuccess: async (data, payload) => {
      if (Boolean(data?.[0]?.REQ_CD)) {
        await MessageBox({
          messageTitle: "Success",
          message: t("ImagehasbeenuploadedsuccessfullyforRequestID", {
            req_cd: data?.[0]?.REQ_CD ?? "",
            interpolation: { escapeValue: false },
          }),
          icon: "SUCCESS",
        });
        handlePhotoOrSignctx(
          null,
          payload?.reqPara?.PHOTO_MST?.CUST_PHOTO,
          "photo"
        );
        handlePhotoOrSignctx(
          null,
          payload?.reqPara?.PHOTO_MST?.CUST_SIGN,
          "sign"
        );
        setIsSaveDisabled(true);
        setFormMode("view");
        LatestDtlRefetch();
        PhotoHistoryData?.mutate({
          COMP_CD: authState?.companyID ?? "",
          CUSTOMER_ID: state?.customerIDctx ?? "",
          REQ_CD: state?.req_cd_ctx ?? "",
        });
      }
    },
    onError: (error: any) => {
      setFormMode("view");
    },
  });

  const onSave = () => {
    let newData = {};

    Boolean(state?.customerIDctx)
      ? updateMutation.mutate(buildPhotoSignUploadRequest())
      : freshUpdMutation?.mutate({
          reqPara: newData,
          state,
          save_flag: "F",
          authState,
          deepRemoveKeysIfExist,
          deepUpdateKeys,
        });
  };

  // Helper function to check if there are actual changes made
  const hasUnsavedChanges = () => {
    const currentPhoto = photoFilesdata.current ?? "";
    const currentSign = signFilesdata.current ?? "";
    const originalPhoto = LatestPhotoSignData?.[0]?.CUST_PHOTO ?? "";
    const originalSign = LatestPhotoSignData?.[0]?.CUST_SIGN ?? "";

    return currentPhoto !== originalPhoto || currentSign !== originalSign;
  };

  const onClear = async () => {
    setFormMode("view");
    await setPhotoImageURL(LatestPhotoSignData?.[0]?.CUST_PHOTO, "photo");
    await setPhotoImageURL(LatestPhotoSignData?.[0]?.CUST_SIGN, "sign");
    const photoBlob = utilFunction.base64toBlob(
      LatestPhotoSignData?.[0]?.CUST_PHOTO,
      "image/png"
    );
    const signBlob = utilFunction.base64toBlob(
      LatestPhotoSignData?.[0]?.CUST_SIGN,
      "image/png"
    );
    setImageData(photoBlob, "photo");
    setImageData(signBlob, "sign");
    CloseMessageBox();
    setIsSaveDisabled(true);
  };

  // set image url by getting response in base64, convert to blob;, on edit
  const setPhotoImageURL = async (filedata, img: string) => {
    if (filedata && filedata !== null && filedata.length > 6) {
      let blob = utilFunction.base64toBlob(filedata, "image/png");
      const sizeInBytes = blob?.size;
      if (img === "photo") {
        photoFileURL.current =
          typeof blob === "object" && Boolean(blob)
            ? await URL.createObjectURL(blob as any)
            : null;
        setPhotoSize(sizeInBytes / 1024);
      } else if (img === "sign") {
        signFileURL.current =
          typeof blob === "object" && Boolean(blob)
            ? await URL.createObjectURL(blob as any)
            : null;
        setSignSize(sizeInBytes / 1024);
      }
      setFilecnt(filecnt + 1);
    } else {
      if (img === "photo") {
        photoFileURL.current = null;
        setPhotoSize(0);
      } else if (img === "sign") {
        signFileURL.current = null;
        setSignSize(0);
      }
    }
  };

  // custom blob creation from selected file blob
  const customTransformFileObj = (currentObj) => {
    return transformFileObject({})(currentObj);
  };

  // get base64 from blob and save in store state
  const setImageData = async (blob, img: string) => {
    let base64 = await utilFunction.convertBlobToBase64(blob);
    if (img === "photo") {
      photoFilesdata.current = base64?.[1];
    } else if (img === "sign") {
      signFilesdata.current = base64?.[1];
    }
  };

  // Helper function to calculate base64 image size in kb (kilobits)
  const calculateBase64Size = (base64String: string): number => {
    if (!base64String) return 0;
    const base64Data = base64String.split(",")[1] || base64String;
    const sizeInBytes = (base64Data.length * 3) / 4;
    return (sizeInBytes * 8) / 1000;
  };

  // on file selection/change
  const handleFileSelect = async (e, img: string) => {
    const files = e.target.files;
    const filesArray = Array.from(files);
    if (filesArray.length > 0) {
      let resdata = filesArray.map(
        async (one) => await customTransformFileObj(one)
      );
      if (resdata.length > 0) {
        let filesObj: any = await Promise.all(resdata);
        let fileExt = filesObj?.[0]?.fileExt?.toUpperCase();
        if (fileExt === "JPG" || fileExt === "JPEG" || fileExt === "PNG") {
          let fileSize = filesObj?.[0]?.size / 1024;
          const imageVaidate = await validateImageSizeAndProceed({
            fileSize,
            maxSize,
            MessageBox,
          });

          if (imageVaidate) {
            if (img === "photo") {
              setImageMeta(
                "photo",
                filesObj?.[0]?.blob?.name || "customer-photo.png",
                filesObj?.[0]?.blob?.type || "image/png"
              );
              photoFileURL.current =
                typeof filesObj?.[0]?.blob === "object" &&
                Boolean(filesObj?.[0]?.blob)
                  ? await URL.createObjectURL(filesObj?.[0]?.blob as any)
                  : null;
              setPhotoSize(fileSize);
            } else if (img === "sign") {
              setImageMeta(
                "sign",
                filesObj?.[0]?.blob?.name || "customer-sign.png",
                filesObj?.[0]?.blob?.type || "image/png"
              );
              signFileURL.current =
                typeof filesObj?.[0]?.blob === "object" &&
                Boolean(filesObj?.[0]?.blob)
                  ? await URL.createObjectURL(filesObj?.[0]?.blob as any)
                  : null;
              setSignSize(fileSize);
            }
            setImageData(filesObj?.[0]?.blob, img);

            fileName.current = filesObj?.[0]?.blob?.name;
            setFilecnt(filecnt + 1);
            if (isSaveDisabled) {
              setIsSaveDisabled(false);
            }
          }
        } else {
          enqueueSnackbar(t("PleaseSelectValidFormat"), {
            variant: "warning",
          });
        }
      }
    }
  };

  useEffect(() => {
    (async () => {
      const photoBlob = utilFunction.base64toBlob(scanPhoto, "image/png");
      if (scanPhoto) {
        const fileSize = photoBlob.size / 1024;
        const imageVaidate = await validateImageSizeAndProceed({
          fileSize,
          maxSize,
          MessageBox,
        });
        if (imageVaidate) {
          setImageMeta("photo", "scanned-photo.png", "image/png");
          setPhotoImageURL(scanPhoto, "photo");
          photoFilesdata.current = scanPhoto;
          setImageData(photoBlob, "photo");
          setPhotoSize(fileSize);

          if (isSaveDisabled) {
            setIsSaveDisabled(false);
          }
        }
      }
    })();
  }, [scanPhoto]);

  useEffect(() => {
    (async () => {
      const signBlob = utilFunction.base64toBlob(scanSign, "image/png");
      if (scanSign) {
        const fileSize = signBlob.size / 1024;
        const imageVaidate = await validateImageSizeAndProceed({
          fileSize,
          maxSize,
          MessageBox,
        });
        if (imageVaidate) {
          setImageMeta("sign", "scanned-sign.png", "image/png");
          setPhotoImageURL(scanSign, "sign");
          signFilesdata.current = scanSign;
          setImageData(signBlob, "sign");
          setSignSize(fileSize);

          if (isSaveDisabled) {
            setIsSaveDisabled(false);
          }
        }
      }
    })();
  }, [scanSign]);

  useEffect(() => {
    return () => {
      queryClient.removeQueries([
        "getPhotoSignHistory",
        authState?.companyID ?? "",
        state?.customerIDctx ?? "",
        state?.req_cd_ctx ?? "",
      ]);
      queryClient.removeQueries([
        "getLatestPhotoSign",
        authState?.companyID ?? "",
        authState?.user?.branchCode ?? "",
        docCD ?? "",
        state?.customerIDctx ?? "",
        state?.req_cd_ctx ?? "",
      ]);
    };
  }, []);

  const handleDataLostDialog = async () => {
    const buttonName = await MessageBox({
      messageTitle: "confirmation",
      message: "YourChangesWillBeRemoved",
      icon: "CONFIRM",
      defFocusBtnName: "Ok",
      buttonNames: ["Ok", "Cancel"],
    });
    if (buttonName === "Ok") {
      onClear();
    } else if (buttonName === "Cancel") {
      CloseMessageBox();
    }
  };

  const handleWebCam = async (webCamData) => {
    const spitBase64Data = webCamData.split(",")[1];
    if (webCamType === "photo") {
      const photoCamBlob = utilFunction.base64toBlob(
        spitBase64Data,
        "image/png"
      );
      if (spitBase64Data) {
        const fileSize = photoCamBlob.size / 1024;
        const imageVaidate = await validateImageSizeAndProceed({
          fileSize,
          maxSize,
          MessageBox,
        });
        if (imageVaidate) {
          setImageMeta("photo", "webcam-photo.png", "image/png");
          setPhotoImageURL(spitBase64Data, "photo");
          photoFilesdata.current = spitBase64Data;
          setImageData(photoCamBlob, "photo");
          setPhotoSize(fileSize);

          if (isSaveDisabled) {
            setIsSaveDisabled(false);
          }
        }
      }
    } else if (webCamType === "sign") {
      const signCamBlob = utilFunction.base64toBlob(
        spitBase64Data,
        "image/png"
      );
      if (spitBase64Data) {
        const fileSize = signCamBlob.size / 1024;
        const imageVaidate = await validateImageSizeAndProceed({
          fileSize,
          maxSize,
          MessageBox,
        });
        if (imageVaidate) {
          setImageMeta("sign", "webcam-sign.png", "image/png");
          setPhotoImageURL(spitBase64Data, "sign");
          signFilesdata.current = spitBase64Data;
          setImageData(signCamBlob, "sign");
          setSignSize(fileSize);

          if (isSaveDisabled) {
            setIsSaveDisabled(false);
          }
        }
      }
    }
  };

  const handleResetPhoto = async () => {
    const buttonName = await MessageBox({
      messageTitle: "Confirmation",
      message: "AreYouSureToResetCardPhoto",
      icon: "CONFIRM",
      buttonNames: ["Yes", "No"],
    });
    if (buttonName === "Yes") {
      photoFileURL.current = null;
      photoFilesdata.current = "";
      setImageMeta("photo", "customer-photo.png", "image/png");
      setPhotoSize(0);
      setFilecnt(filecnt + 1);
      if (isSaveDisabled) {
        setIsSaveDisabled(false);
      }
    }
  };

  const handleResetSign = async () => {
    const buttonName = await MessageBox({
      messageTitle: "Confirmation",
      message: "AreYouSureToResetSignature",
      icon: "CONFIRM",
      buttonNames: ["Yes", "No"],
    });
    if (buttonName === "Yes") {
      signFileURL.current = null;
      signFilesdata.current = "";
      setImageMeta("sign", "customer-sign.png", "image/png");
      setSignSize(0);
      setFilecnt(filecnt + 1);
      if (isSaveDisabled) {
        setIsSaveDisabled(false);
      }
    }
  };

  const handleOpenPhotoCam = () => {
    setWebCamTye("photo");
    setOpenWebCam((pre) => ({
      ...pre,
      openPhotoCam: true,
    }));
  };
  const handleOpenSignCam = () => {
    setWebCamTye("sign");
    setOpenWebCam((pre) => ({
      ...pre,
      openSignCam: true,
    }));
  };

  return (
    <>
      <DialogTitle sx={{ p: "8px 8px 0 8px" }}>
        <AppBar
          position="static"
          sx={{
            background: "var(--theme-color5)",
            margin: "2px",
            width: "auto",
            marginBottom: "10px",
          }}
        >
          <Toolbar
            sx={{
              paddingLeft: "24px",
              paddingRight: "24px",
              minHeight: "48px !important",
            }}
          >
            <Typography
              component="span"
              variant="h5"
              sx={{
                flex: "1 1 100%",
                color: "var(--theme-color2)",
                fontSize: "1.25rem",
                letterSpacing: "0.0075em",
              }}
            >
              {state?.retrieveFormDataApiRes?.PERSONAL_DETAIL?.CUSTOMER_ID?.trim()
                ? t("PhotoSignatureForCustomerID", {
                    customerId:
                      state?.retrieveFormDataApiRes?.PERSONAL_DETAIL?.CUSTOMER_ID?.trim(),
                    customerName:
                      state?.retrieveFormDataApiRes?.PERSONAL_DETAIL?.ACCT_NM?.trim(),
                  })
                : t("PhotoSignature")}
            </Typography>
            <Chip
              style={{ color: "white", marginLeft: "8px" }}
              variant="outlined"
              color="primary"
              size="small"
              label={formMode === "view" ? "view mode" : "edit mode"}
            />
            <div style={{ display: "flex", alignItems: "center" }}>
              {!isHistoryGridVisible && (
                <GradientButton
                  sx={{ textWrap: "nowrap" }}
                  onClick={() =>
                    PhotoHistoryData?.mutate({
                      COMP_CD: authState?.companyID ?? "",
                      CUSTOMER_ID: state?.customerIDctx ?? "",
                      REQ_CD: state?.req_cd_ctx ?? "",
                    })
                  }
                >
                  {t("ViewHistory")}
                </GradientButton>
              )}
              {isHistoryGridVisible && (
                <GradientButton
                  sx={{ textWrap: "nowrap" }}
                  onClick={() => setIsHistoryGridVisible(false)}
                >
                  {t("CloseHistory")}
                </GradientButton>
              )}

              {formMode === "view" && viewMode === "edit" && allowForEdit && (
                <GradientButton
                  onClick={() => setFormMode("edit")}
                  shortcut="alt"
                  eventKey="m"
                >
                  {t("Edit")}
                </GradientButton>
              )}
              {formMode === "edit" && (
                <GradientButton
                  disabled={
                    isSaveDisabled ||
                    updateMutation?.isLoading ||
                    isLatestDtlFetching ||
                    isLatestDtlLoading ||
                    PhotoHistoryData?.isLoading ||
                    freshUpdMutation?.isLoading
                  }
                  onClick={onSave}
                  shortcut="alt"
                  eventKey="s"
                >
                  {t("Save")}
                </GradientButton>
              )}

              {formMode === "edit" && (
                <GradientButton
                  onClick={() => {
                    if (hasUnsavedChanges()) {
                      handleDataLostDialog();
                    } else {
                      setFormMode("view");
                    }
                  }}
                >
                  {t("Cancel")}
                </GradientButton>
              )}
              {formMode === "view" && (
                <GradientButton
                  onClick={() => {
                    handlePhotoOrSignctx(null, null, "photo");
                    handlePhotoOrSignctx(null, null, "sign");
                    onClose();
                  }}
                  shortcut="alt"
                  eventKey="c"
                >
                  {t("Close")}
                </GradientButton>
              )}
            </div>
          </Toolbar>
          {updateMutation?.isLoading ||
          isLatestDtlFetching ||
          isLatestDtlLoading ||
          PhotoHistoryData?.isLoading ||
          freshUpdMutation?.isLoading ? (
            <LinearProgress color="secondary" />
          ) : null}
        </AppBar>
      </DialogTitle>
      <DialogContent sx={{ p: "0 8px 8px 8px" }}>
        <>
          {updateMutation.isError ||
          PhotoHistoryData?.isError ||
          isLatestDtlError ||
          freshUpdMutation?.isError ? (
            <Alert
              severity={
                (updateMutation.error?.severity ||
                  PhotoHistoryData?.error?.severity ||
                  LatestDtlError?.severity ||
                  freshUpdMutation?.severity) ??
                "error"
              }
              errorMsg={
                (updateMutation.error?.error_msg ||
                  PhotoHistoryData?.error?.error_msg ||
                  LatestDtlError?.error_msg ||
                  freshUpdMutation?.error_msg) ??
                "Something went to wrong.."
              }
              errorDetail={
                (updateMutation.error?.error_detail ||
                  PhotoHistoryData?.error?.error_detail ||
                  LatestDtlError?.error_detail ||
                  freshUpdMutation?.error_detail) ??
                ""
              }
              color="error"
            />
          ) : null}
          <Grid container sx={{ px: "1" }}>
            {/* Photo Upload Section */}
            <ImageUploadDisplay
              type="photo"
              title={t("CardPhotoImage")}
              fileURL={photoFileURL}
              fileSize={photoSize}
              uploadControlRef={photoUploadControl}
              submitBtnRef={submitBtnRef}
              filecnt={filecnt}
              classes={classes}
              onFileSelect={handleFileSelect}
              onImport={() => photoUploadControl?.current?.click()}
              onScan={() => {
                setActivePreview("photo");
                handlePhotoScan();
              }}
              onWebcam={handleOpenPhotoCam}
              onReset={handleResetPhoto}
              disabled={
                formMode !== "edit" ||
                updateMutation?.isLoading ||
                isLatestDtlFetching ||
                isLatestDtlLoading ||
                PhotoHistoryData?.isLoading ||
                freshUpdMutation?.isLoading
              }
              t={t}
              variant="compact"
              showFileSize={true}
              onImageClick={
                photoFileURL.current
                  ? () => {
                      if (photoFileURL.current) {
                        setSelectedImageUrl(photoFileURL.current);
                        setIsImagePhotoOpen(true);
                      }
                    }
                  : undefined
              }
            />

            {/* Signature Upload Section */}
            <ImageUploadDisplay
              type="sign"
              title={t("SignatureImage")}
              fileURL={signFileURL}
              fileSize={signSize}
              uploadControlRef={signUploadControl}
              submitBtnRef={submitBtnRef}
              filecnt={filecnt}
              classes={classes}
              onFileSelect={handleFileSelect}
              onImport={() => signUploadControl?.current?.click()}
              onScan={() => {
                setActivePreview("sign");
                handleSignScan();
              }}
              onWebcam={handleOpenSignCam}
              onReset={handleResetSign}
              disabled={
                formMode !== "edit" ||
                updateMutation?.isLoading ||
                isLatestDtlFetching ||
                isLatestDtlLoading ||
                PhotoHistoryData?.isLoading ||
                freshUpdMutation?.isLoading
              }
              t={t}
              variant="compact"
              showFileSize={true}
              onImageClick={
                signFileURL.current
                  ? () => {
                      if (signFileURL.current) {
                        setSelectedImageUrl(signFileURL.current);
                        setIsImagePhotoOpen(true);
                      }
                    }
                  : undefined
              }
            />
            <Grid
              item
              xs={12}
              sm={12}
              md={12}
              style={{ padding: "0px 10px 10px 10px" }}
            >
              <Box
                sx={{
                  padding: "5px",
                  border: "1px solid #e0e0e0",
                  borderRadius: "8px",
                  backgroundColor: "#f9f9f9",
                }}
              >
                <Typography
                  color="inherit"
                  variant={"body2"}
                  component="div"
                  sx={{
                    fontSize: "0.9rem",
                    fontWeight: 600,
                    mb: 1,
                    color: "#2c3e50",
                  }}
                >
                  {t("Note")}
                </Typography>
                <Typography
                  color="inherit"
                  variant={"body2"}
                  component="div"
                  sx={{
                    fontSize: "0.8rem",
                    lineHeight: 1.4,
                    color: "#555",
                  }}
                >
                  <ul
                    style={{
                      paddingLeft: "12px",
                      margin: 0,
                      listStyleType: "disc",
                    }}
                  >
                    <li style={{ marginBottom: "2px" }}>
                      {t("UseImportButtonToUploadImage")}
                    </li>
                    <li style={{ marginBottom: "2px" }}>
                      {t("MaximumImageSizeShouldBe5MB")}
                    </li>
                    <li style={{ marginBottom: "2px" }}>
                      {t("ImageFormatShouldBeJPEGAndPNG")}
                    </li>
                    <li style={{ marginBottom: "2px" }}>
                      {t("UseScanButtonToScanDocuments")}
                    </li>
                    <li style={{ marginBottom: "2px" }}>
                      {t("UseWebcamButtonToTakePhotoFromCamera")}
                    </li>
                  </ul>
                </Typography>
              </Box>
            </Grid>

            {PhotoHistoryData && isHistoryGridVisible && (
              <GridWrapper
                key={`AssetDTLGrid`}
                finalMetaData={PhotoHistoryMetadata as GridMetaDataType}
                data={PhotoHistoryData?.data ?? []}
                setData={() => null}
                loading={PhotoHistoryData?.isLoading}
                actions={actions}
                setAction={setCurrentAction}
              />
            )}
          </Grid>
          {previewPhotoScan ? (
            <PreviewScan
              previewScan={previewPhotoScan}
              imageData={photoThumbnails}
              setPreviewScan={setPhotoPreviewScan}
              setScanImage={setScanPhoto}
              maxSizeKB={maxSize}
            />
          ) : null}
          {previewSignScan ? (
            <PreviewScan
              previewScan={previewSignScan}
              imageData={signThumbnails}
              setPreviewScan={setSignPreviewScan}
              setScanImage={setScanSign}
              maxSizeKB={maxSize}
            />
          ) : null}
          {Boolean(openWebCam?.openPhotoCam) && (
            <WebCamImage
              isOpen={openWebCam?.openPhotoCam}
              onActionNo={() => {
                setOpenWebCam((pre) => ({ ...pre, openPhotoCam: false }));
              }}
              onSaveImage={handleWebCam}
            />
          )}
          {Boolean(openWebCam?.openSignCam) && (
            <WebCamImage
              isOpen={openWebCam?.openSignCam}
              onActionNo={() => {
                setOpenWebCam((pre) => ({ ...pre, openSignCam: false }));
              }}
              onSaveImage={handleWebCam}
            />
          )}

          {/* Open Photo/Sign image Canvas */}
          {isImgPhotoOpen && (
            <Dialog
              open={isImgPhotoOpen}
              onClose={() => {
                setIsImagePhotoOpen(false);
              }}
              PaperProps={{
                style: {
                  width: "100%",
                },
              }}
              maxWidth="lg"
            >
              <CanvasImageViewer
                imageUrl={selectedImageUrl}
                isOpen={isImgPhotoOpen}
                onClose={() => setIsImagePhotoOpen(false)}
                data={{
                  CUSTOMER_ID: openGridPhotoSign
                    ? rowData?.CUSTOMER_ID ?? ""
                    : state?.retrieveFormDataApiRes?.PERSONAL_DETAIL
                        ?.CUSTOMER_ID ?? "",
                  CUST_NM: openGridPhotoSign
                    ? rowData?.CUST_NM ?? ""
                    : state?.retrieveFormDataApiRes?.PERSONAL_DETAIL?.ACCT_NM ??
                      "",
                }}
                headerContent={
                  (
                    openGridPhotoSign
                      ? rowData?.CUSTOMER_ID?.trim()
                      : state?.retrieveFormDataApiRes?.PERSONAL_DETAIL?.CUSTOMER_ID?.trim()
                  )
                    ? t("PhotoSignatureForCustomerID", {
                        customerId: openGridPhotoSign
                          ? rowData?.CUSTOMER_ID?.trim() ?? ""
                          : state?.retrieveFormDataApiRes?.PERSONAL_DETAIL?.CUSTOMER_ID?.trim() ??
                            "",
                        customerName: openGridPhotoSign
                          ? rowData?.CUST_NM?.trim() ?? ""
                          : state?.retrieveFormDataApiRes?.PERSONAL_DETAIL?.ACCT_NM?.trim() ??
                            "",
                      })
                    : t("PhotoSignature")
                }
              />
            </Dialog>
          )}

          {/* Open Photo/Sign History ImageSectionViewer */}
          {openGridPhotoSign && (
            <Dialog
              maxWidth="lg"
              open={openGridPhotoSign}
              onClose={() => setOpenGridPhotoSign(false)}
              onKeyUp={(event) => {
                if (event.key === "Escape") {
                  setOpenGridPhotoSign(false);
                }
              }}
              PaperProps={{
                style: {
                  overflow: "hidden",
                  width: "100%",
                },
              }}
            >
              <ImageSectionViewer
                onClose={() => setOpenGridPhotoSign(false)}
                data={rowData}
                imageSections={[
                  {
                    label: t("CardPhotoImage"),
                    imageKey: "CUST_PHOTO",
                    altText: "Photo Image",
                  },
                  {
                    label: t("SignatureImage"),
                    imageKey: "CUST_SIGN",
                    altText: "Signature Image",
                  },
                ]}
                onImageClick={(imageUrl) => {
                  setSelectedImageUrl(imageUrl);
                  setIsImagePhotoOpen(true);
                }}
                showAppBar={true}
                appBarTitle={
                  rowData?.CUSTOMER_ID?.trim()
                    ? t("PhotoSignatureHistoryForCustomer", {
                        customerId: rowData?.CUSTOMER_ID?.trim() ?? "",
                        customerName: rowData?.CUST_NM?.trim() ?? "",
                      })
                    : t("PhotoSignatureHistory")
                }
                closeButtonText="Close"
                noImageMessage={noImageMessage}
              />
            </Dialog>
          )}
        </>
      </DialogContent>
    </>
  );
};

export default PhotoSignatureCpyDialog;
