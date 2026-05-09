import React, { useMemo } from "react";
import { Box, Typography } from "@mui/material";
import ImageIcon from "@mui/icons-material/Image";
import BorderColorIcon from "@mui/icons-material/BorderColor";
import { imageBoxStyles } from "./style";
import { utilFunction } from "@acuteinfo/common-base";
type BlobData = {
  photoBlob?: string | null;
  signBlob?: string | null;
};
type ImageBoxProps = {
  blobData: BlobData;
  label: "photo" | "sign";
  updateState: any;
};
{
}
const ImageBox: React.FC<ImageBoxProps> = ({
  blobData,
  label,
  updateState,
}) => {
  const { blob, title, Icon } = useMemo(() => {
    const isPhoto = label === "photo";
    const blob = isPhoto ? blobData.photoBlob : blobData.signBlob;
    const title = blob
      ? isPhoto
        ? "Photo"
        : "Signature"
      : isPhoto
      ? "Photo Not Available"
      : "Signature Not Available";
    const Icon = isPhoto ? ImageIcon : BorderColorIcon;
    return { blob, title, Icon };
  }, [label, blobData.photoBlob, blobData.signBlob]);

  return (
    <Box
      sx={imageBoxStyles.container(blob)}
      onClick={() => {
        updateState({ isImgPhotoOpen: true, selectedImageUrl: blob });
      }}
    >
      {blob ? (
        <Box
          component="img"
          src={URL.createObjectURL(utilFunction.base64toBlob(blob))}
          alt={title}
          sx={imageBoxStyles.image}
        />
      ) : (
        <>
          <Icon sx={imageBoxStyles.icon} color="secondary" />
          <Typography variant="body1" color="secondary">
            {title}
          </Typography>
        </>
      )}
    </Box>
  );
};

export default ImageBox;
