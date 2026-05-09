import { GradientButton, utilFunction } from "@acuteinfo/common-base";
import { AppBar, Dialog, Toolbar, Tooltip, Typography } from "@mui/material";
import { t } from "i18next";
import React, { useEffect, useRef, useState, useCallback } from "react";
import Rotate90DegreesCcwIcon from "@mui/icons-material/Rotate90DegreesCcw";
import Rotate90DegreesCwIcon from "@mui/icons-material/Rotate90DegreesCw";
import Cropper from "react-cropper";
import "cropperjs/dist/cropper.css";

const compressScannedImage = async (
  canvas: HTMLCanvasElement,
  maxSizeKB: number
): Promise<Blob | null> => {
  const MAX_SIZE_KB = maxSizeKB || 200;

  return new Promise((resolve) => {
    // Helper function to create compressed blob
    const createCompressedBlob = (
      quality: number,
      scaleFactor: number = 1
    ): Promise<Blob | null> => {
      return new Promise((resolveBlob) => {
        const newWidth = Math.floor(canvas.width * scaleFactor);
        const newHeight = Math.floor(canvas.height * scaleFactor);

        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = newWidth;
        tempCanvas.height = newHeight;
        const ctx = tempCanvas.getContext("2d");

        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(canvas, 0, 0, newWidth, newHeight);

          tempCanvas.toBlob((blob) => resolveBlob(blob), "image/jpeg", quality);
        } else {
          resolveBlob(null);
        }
      });
    };

    // Optimized compression with smart estimation
    const compress = async () => {
      // Estimate initial quality based on typical JPEG compression ratios
      const estimatedUncompressedSize =
        (canvas.width * canvas.height * 3) / 1024;
      const compressionRatio = 12;
      const estimatedSize = estimatedUncompressedSize / compressionRatio;

      // Smart initial quality guess
      let quality = 0.85;
      if (estimatedSize > MAX_SIZE_KB * 1.5) {
        quality = 0.75;
      } else if (estimatedSize > MAX_SIZE_KB * 2) {
        quality = 0.65;
      }

      // First attempt with estimated quality
      let blob = await createCompressedBlob(quality, 1);
      if (!blob) {
        resolve(await createCompressedBlob(0.8, 0.9));
        return;
      }

      let sizeKB = blob.size / 1024;

      // If first attempt is good, return it
      if (sizeKB <= MAX_SIZE_KB) {
        resolve(blob);
        return;
      }

      // Need adjustment - calculate required quality reduction
      const sizeRatio = sizeKB / MAX_SIZE_KB;

      // Second attempt with adjusted quality
      if (sizeRatio < 1.5) {
        quality = quality * 0.85;
        blob = await createCompressedBlob(quality, 1);
        if (blob && blob.size / 1024 <= MAX_SIZE_KB) {
          resolve(blob);
          return;
        }
      }

      // Third attempt - reduce dimensions if still too large
      const scaleFactor = sizeRatio > 2 ? 0.8 : 0.9;
      quality = sizeRatio > 2 ? 0.7 : 0.75;
      blob = await createCompressedBlob(quality, scaleFactor);

      if (blob && blob.size / 1024 <= MAX_SIZE_KB) {
        resolve(blob);
        return;
      }

      // Final fallback - aggressive but guaranteed to be smaller
      resolve(await createCompressedBlob(0.65, 0.85));
    };

    compress();
  });
};

export const useScan = () => {
  const [thumbnails, setThumbnails] = useState<any>();
  const [previewScan, setPreviewScan] = useState<boolean>(false);
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const startWebSocketConnection = () => {
    const ws = new WebSocket("ws://localhost:8181/");

    ws.onopen = () => {
      setIsScanning(true);
      ws.send("1100"); // Send scan command on open
    };

    ws.onmessage = async (event) => {
      if (event.data instanceof Blob) {
        const imgId = `upl_image${thumbnails?.length + 1}`;
        const newThumbnail = {
          id: imgId,
          src: URL.createObjectURL(event.data as any),
          caption: `Scan ${thumbnails?.length + 1}`,
        };
        setThumbnails([newThumbnail]);
        setPreviewScan(true);
      }
    };

    ws.onerror = (error) => {
      if (socket) socket.close();
      const a = document.createElement("a");
      a.href = "acuteScanApp://open";
      a.click();
      setIsScanning(false);
    };

    ws.onclose = (close) => {
      if (socket) socket.close();
      setIsScanning(false);
    };

    setSocket(ws);
  };

  const handleScan = () => {
    setThumbnails([]); // Clear previous thumbnails
    startWebSocketConnection(); // Start a new WebSocket connection
  };

  return {
    thumbnails,
    isScanning,
    handleScan,
    startWebSocketConnection,
    previewScan,
    setPreviewScan,
  };
};

interface PreviewScanProps {
  imageData: { id: string; src: any; caption: string }[];
  previewScan: boolean;
  setPreviewScan: (value: boolean) => void;
  setScanImage: (value: any) => void;
  maxSizeKB?: number; // Maximum allowed image size in KB
}

export const PreviewScan: React.FC<PreviewScanProps> = React.memo(
  ({
    imageData,
    previewScan,
    setPreviewScan,
    setScanImage,
    maxSizeKB, // Only compress if provided
  }) => {
    const cropperRef: any = useRef<Cropper>(null);

    const handleRotate = useCallback((type: string) => {
      const cropper: any = cropperRef.current?.cropper;
      if (!cropper) return;

      if (type === "plus") cropper.rotate(90);
      else if (type === "minus") cropper.rotate(-90);
      else if (type === "P") cropper.rotate(1);
      else if (type === "M") cropper.rotate(-1);
    }, []);

    const handleWheel = useCallback((e: React.WheelEvent) => {
      const cropper = cropperRef.current?.cropper;
      if (!cropper) return;
      cropper.zoom(e.deltaY < 0 ? 0.1 : -0.1);
    }, []);

    const handleSend = useCallback(async () => {
      const cropper = cropperRef.current?.cropper;
      if (!cropper) return;

      // Get cropped canvas with high quality
      const canvas = cropper.getCroppedCanvas({
        imageSmoothingEnabled: true,
        imageSmoothingQuality: "high",
      });

      let finalBlob: Blob | null = null;

      // Only compress if maxSizeKB is provided
      if (maxSizeKB !== undefined && maxSizeKB !== null) {
        // Compress scanned image to be below maxSizeKB
        finalBlob = await compressScannedImage(canvas, maxSizeKB);
      } else {
        // No compression - use original scanned image
        finalBlob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob((blob) => resolve(blob), "image/png");
        });
      }

      if (finalBlob) {
        const base64 = await utilFunction.convertBlobToBase64(finalBlob);
        setScanImage(base64?.[1]);
        setPreviewScan(false);
      }
    }, [maxSizeKB, setScanImage, setPreviewScan]);

    const [dimensions, setDimensions] = useState({
      width: window.innerWidth * 0.27,
      height: window.innerHeight * 0.63,
    });

    useEffect(() => {
      const handleResize = () => {
        setDimensions({
          width: window.innerWidth * 0.27,
          height: window.innerHeight * 0.63,
        });
      };
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }, []);

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent) => {
        const cropper = cropperRef.current?.cropper;
        if (!cropper) return;

        if (e.ctrlKey && e.shiftKey && e.key === "+") {
          cropper.zoom(0.1);
        } else if (e.ctrlKey && e.shiftKey && e.key === "-") {
          cropper.zoom(-0.1);
        } else if (e.shiftKey && e.key === "+") {
          handleRotate("P");
        } else if (e.shiftKey && e.key === "-") {
          handleRotate("M");
        }
      },
      [handleRotate]
    );

    return (
      <Dialog
        open={previewScan}
        fullWidth
        PaperProps={{
          style: {
            maxWidth: "50vw",
            minHeight: "fit-content",
            textAlign: "center",
          },
        }}
        onKeyDown={handleKeyDown}
      >
        {/* HEADER */}
        <AppBar position="relative" sx={{ background: "var(--primary-bg)" }}>
          <Toolbar
            variant="dense"
            sx={{ display: "flex", justifyContent: "space-between" }}
          >
            <Typography variant="h6" color="primary">
              Scanned Image
            </Typography>

            <div>
              <GradientButton onClick={() => handleRotate("plus")}>
                <Rotate90DegreesCcwIcon />
              </GradientButton>

              <GradientButton onClick={() => handleRotate("minus")}>
                <Rotate90DegreesCwIcon />
              </GradientButton>

              <GradientButton onClick={handleSend}>{t("Send")}</GradientButton>

              <GradientButton onClick={() => setPreviewScan(false)}>
                {t("close")}
              </GradientButton>
            </div>
          </Toolbar>
        </AppBar>

        {/* CROPPER */}
        <Tooltip
          title={
            <>
              Zoom: Ctrl + Shift + +/- <br />
              Rotate: Shift + +/-
            </>
          }
        >
          <div
            style={{
              width: dimensions.width,
              height: dimensions.height,
              margin: "20px auto",
            }}
            onWheel={handleWheel}
          >
            <Cropper
              ref={cropperRef}
              src={imageData?.[0]?.src}
              style={{ height: "100%", width: "100%" }}
              initialAspectRatio={dimensions.width / dimensions.height}
              viewMode={1}
              dragMode="move"
              guides
              background={false}
              responsive
              autoCropArea={0.6}
              checkOrientation={false}
            />
          </div>
        </Tooltip>
      </Dialog>
    );
  }
);
