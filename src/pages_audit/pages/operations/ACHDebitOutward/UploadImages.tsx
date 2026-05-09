import {
  GradientButton,
  transformFileObject,
  utilFunction,
} from "@acuteinfo/common-base";
import {
  AppBar,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  Toolbar,
  Typography,
} from "@mui/material";
import { Box } from "@mui/system";
import { PreviewScan, useScan } from "components/common/custom/scan/useScan";
import CanvasImageViewer from "components/common/ImageSection/canvasImageViewer";
import ImageUploadDisplay from "components/common/ImageUploadDisplay";
import { useSnackbar } from "notistack";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useStyles } from "../c-kyc/formModal/style";

interface UploadImagesProps {
  handleDialogClose: () => void;
  handleDialogOpen: boolean;
  formMode: string;
  importImageRef: any;
}

const UploadImages: React.FC<UploadImagesProps> = ({
  handleDialogClose,
  handleDialogOpen,
  formMode,
  importImageRef,
}) => {
  const { t } = useTranslation();
  const signFileURL = useRef<any | null>(null);
  const signUploadControl = useRef<any | null>(null);
  const [activePreview, setActivePreview] = useState<any>(null);
  const [isImgPhotoOpen, setIsImagePhotoOpen] = useState<any>(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState<any>("");
  const [signSize, setSignSize] = useState<number>(0);
  const submitBtnRef = useRef<any | null>(null);
  const classes = useStyles();
  const [filecnt, setFilecnt] = useState(0);
  const signFilesdata = useRef<any | null>("");
  const [isSaveDisabled, setIsSaveDisabled] = useState<boolean>(true);
  const photoFileURL = useRef<any | null>(null);
  const [photoSize, setPhotoSize] = useState<number>(0);
  const photoFilesdata = useRef<any | null>("");
  const { enqueueSnackbar } = useSnackbar();
  const fileName = useRef<any | null>(null);
  const [scanSign, setScanSign] = useState<any>();
  const photoUploadControl = useRef<any | null>(null);
  const [scanPhoto, setScanPhoto] = useState<any>();

  const {
    previewScan: previewSignScan,
    handleScan: handleSignScan,
    setPreviewScan: setSignPreviewScan,
    thumbnails: signThumbnails,
  } = useScan();
  const {
    previewScan: previewPhotoScan,
    handleScan: handlePhotoScan,
    setPreviewScan: setPhotoPreviewScan,
    thumbnails: photoThumbnails,
  } = useScan();
  // custom blob creation from selected file blob
  const customTransformFileObj = (currentObj) => {
    return transformFileObject({})(currentObj);
  };

  // get base64 from blob and save in store state
  const setImageData = async (blob, img: string) => {
    let base64 = await utilFunction.convertBlobToBase64(blob);
    if (img === "tif") {
      photoFilesdata.current = base64?.[1];
    } else if (img === "jpg") {
      signFilesdata.current = base64?.[1];
    }
  };
  // set image url by getting response in base64, convert to blob;, on edit
  const setPhotoImageURL = async (filedata, img: string) => {
    if (filedata && filedata !== null && filedata.length > 6) {
      let blob = utilFunction.base64toBlob(filedata, "image/png");
      const sizeInBytes = blob?.size;
      if (img === "tif") {
        photoFileURL.current =
          typeof blob === "object" && Boolean(blob)
            ? await URL.createObjectURL(blob as any)
            : null;
        setPhotoSize(sizeInBytes / 1024);
      } else if (img === "jpg") {
        signFileURL.current =
          typeof blob === "object" && Boolean(blob)
            ? await URL.createObjectURL(blob as any)
            : null;
        setSignSize(sizeInBytes / 1024);
      }
      setFilecnt(filecnt + 1);
    } else {
      if (img === "tif") {
        photoFileURL.current = null;
        setPhotoSize(0);
      } else if (img === "jpg") {
        signFileURL.current = null;
        setSignSize(0);
      }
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
          let fileSize = filesObj?.[0]?.size / 1024 / 1024;

          if (fileSize <= 5) {
            if (img === "tif") {
              photoFileURL.current =
                typeof filesObj?.[0]?.blob === "object" &&
                Boolean(filesObj?.[0]?.blob)
                  ? await URL.createObjectURL(filesObj?.[0]?.blob as any)
                  : null;
              setPhotoSize((filesObj?.[0]?.size * 8) / 1000);
            } else if (img === "jpg") {
              signFileURL.current =
                typeof filesObj?.[0]?.blob === "object" &&
                Boolean(filesObj?.[0]?.blob)
                  ? await URL.createObjectURL(filesObj?.[0]?.blob as any)
                  : null;
              setSignSize((filesObj?.[0]?.size * 8) / 1000);
            }
            setImageData(filesObj?.[0]?.blob, img);

            fileName.current = filesObj?.[0]?.blob?.name;
            setFilecnt(filecnt + 1);
            if (isSaveDisabled) {
              setIsSaveDisabled(false);
            }
          } else {
            enqueueSnackbar(t("ImageSizeShouldBeLessThan5MB"), {
              variant: "warning",
            });
          }
        } else {
          enqueueSnackbar(t("PleaseSelectValidFormat"), {
            variant: "warning",
          });
        }
      }
    }
  };
  const handleResetSign = () => {
    signFileURL.current = null;
    signFilesdata.current = "";
    setSignSize(0);
    setFilecnt(filecnt + 1);
    if (isSaveDisabled) {
      setIsSaveDisabled(false);
    }
  };

  const handleResetPhoto = () => {
    photoFileURL.current = null;
    photoFilesdata.current = "";
    setPhotoSize(0);
    setFilecnt(filecnt + 1);
    if (isSaveDisabled) {
      setIsSaveDisabled(false);
    }
  };
  const modeLabels = {
    new: "New Mode",
    edit: "Edit Mode",
    view: "View Mode",
  };
  useEffect(() => {
    if (previewPhotoScan && activePreview !== "tif") {
      setPhotoPreviewScan(false);
    } else if (previewSignScan && activePreview !== "jpg") {
      setSignPreviewScan(false);
    }
  }, [activePreview, previewPhotoScan, previewSignScan]);

  useEffect(() => {
    const photoBlob = utilFunction.base64toBlob(scanPhoto, "image/png");
    if (scanPhoto) {
      // handlePhotoOrSignctx(null, scanPhoto, "tif");
      setPhotoImageURL(scanPhoto, "tif");
      photoFilesdata.current = scanPhoto;
      setImageData(photoBlob, "tif");
      setPhotoSize(calculateBase64Size(scanPhoto));
    }

    if (scanPhoto || photoBlob) {
      if (isSaveDisabled) {
        setIsSaveDisabled(false);
      }
    }
  }, [scanPhoto]);

  useEffect(() => {
    const signBlob = utilFunction.base64toBlob(scanSign, "image/png");
    if (scanSign) {
      setPhotoImageURL(scanSign, "jpg");
      signFilesdata.current = scanSign;
      setImageData(signBlob, "jpg");
      setSignSize(calculateBase64Size(scanSign));
    }

    if (scanSign || signBlob) {
      if (isSaveDisabled) {
        setIsSaveDisabled(false);
      }
    }
  }, [scanSign]);
  const onSave = () => {
    let newFormData = {
      TIF: photoFilesdata.current ?? "",
      JPG: signFilesdata.current ?? "",
    };
    importImageRef.current = newFormData;
    handleDialogClose();
  };
  useEffect(() => {
    if (importImageRef?.current?.JPG) {
      setPhotoImageURL(importImageRef?.current?.JPG, "jpg");
      signFilesdata.current = importImageRef?.current?.JPG;
      setPhotoSize(calculateBase64Size(importImageRef?.current?.JPG));
    }
    if (importImageRef?.current?.TIF) {
      setPhotoImageURL(importImageRef?.current?.TIF, "tif");
      photoFilesdata.current = importImageRef?.current?.TIF;
      setSignSize(calculateBase64Size(importImageRef?.current?.TIF));
    }
  }, [importImageRef]);
  return (
    <>
      <Dialog
        maxWidth="lg"
        open={handleDialogOpen}
        onClose={() => handleDialogClose()}
        onKeyUp={(event) => {
          if (event.key === "Escape") {
            handleDialogClose();
          }
        }}
        PaperProps={{
          style: {
            overflow: "hidden",
            width: "100%",
          },
        }}
      >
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
                {t("mndtImage")}
                <Chip
                  style={{ color: "white", marginLeft: "8px" }}
                  variant="outlined"
                  color="primary"
                  size="small"
                  label={modeLabels[formMode] || "View Mode"}
                />
              </Typography>
              <Box style={{ display: "flex", alignItems: "center" }}>
                <GradientButton onClick={onSave}>{t("Save")}</GradientButton>
                <GradientButton onClick={handleDialogClose}>
                  {t("Close")}
                </GradientButton>
              </Box>
            </Toolbar>
          </AppBar>
        </DialogTitle>
        <DialogContent sx={{ p: "0 8px 8px 8px" }}>
          {/* Signature Upload Section */}
          <Grid container sx={{ px: "1" }}>
            <ImageUploadDisplay
              type="jpg"
              title={t("jpgFile")}
              fileURL={signFileURL}
              fileSize={signSize}
              uploadControlRef={signUploadControl}
              submitBtnRef={submitBtnRef}
              filecnt={filecnt}
              classes={classes}
              onFileSelect={handleFileSelect}
              onImport={() => signUploadControl?.current?.click()}
              onScan={() => {
                setActivePreview("jpg");
                handleSignScan();
              }}
              // onWebcam={handleOpenSignCam}
              onReset={handleResetSign}
              disabled={false}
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
              isWebcamVisible={false}
            />
            <ImageUploadDisplay
              type="tif"
              title={t("tifFile")}
              fileURL={photoFileURL}
              fileSize={photoSize}
              uploadControlRef={photoUploadControl}
              submitBtnRef={submitBtnRef}
              filecnt={filecnt}
              classes={classes}
              onFileSelect={handleFileSelect}
              onImport={() => photoUploadControl?.current?.click()}
              onScan={() => {
                setActivePreview("tif");
                handlePhotoScan();
              }}
              // onWebcam={handleOpenPhotoCam}
              onReset={handleResetPhoto}
              disabled={false}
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
              isWebcamVisible={false}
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
                  </ul>
                </Typography>
              </Box>
            </Grid>
          </Grid>
          {previewSignScan && (
            <PreviewScan
              previewScan={previewSignScan}
              imageData={signThumbnails}
              setPreviewScan={setSignPreviewScan}
              setScanImage={setScanSign}
            />
          )}

          {previewPhotoScan && (
            <PreviewScan
              previewScan={previewPhotoScan}
              imageData={photoThumbnails}
              setPreviewScan={setPhotoPreviewScan}
              setScanImage={setScanPhoto}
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
                data={{}}
                headerContent={t("mndtImage")}
              />
            </Dialog>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default React.memo(UploadImages);
