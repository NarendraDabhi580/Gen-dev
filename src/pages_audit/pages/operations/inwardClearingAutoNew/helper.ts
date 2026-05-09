import { base64ToBlob } from "utils/helper";

export const convertToCustomFormat = (files) => {
  if (!files || !Array.isArray(files)) return [];

  return files.map((file) => {
    let lineCount = 0;

    if (file && file.blob) {
      try {
        const decodedString = atob(file.blob);

        const lines = decodedString
          .split(/\r?\n/)
          .filter((line) => line.trim() !== "");

        lineCount = lines.length;
      } catch (err) {
        lineCount = 0;
      }
    }
    const fullName =
      file?.name && file?.fileExt
        ? `${file.name}.${file.fileExt}`
        : file?.name || "Unknown";
    return {
      FILE_NM: fullName || "",
      FILE_TYPE: file?.fileExt || "",
      TRAN_CD: file?.id || "",
      TOTAL_RECORD: lineCount,
      PATH: "-",
      BLOB: file?.blob || "",
    };
  });
};

export function buildMultipleFileUploadFormData({
  blobArray,
  customRequestFields = {},
}) {
  if (!blobArray || blobArray.length === 0) {
    throw new Error("No files provided");
  }

  const formData = new FormData();

  const requestPayload = {
    ...customRequestFields,
    FILE_COUNT: blobArray.length,
    FILE: blobArray.map((f) => ({
      FILE_NAME: f.FILE_NM,
      FILE_TYPE: f.FILE_TYPE,
    })),
  };

  console.log("requestPayload: ", requestPayload);
  formData.append("request", JSON.stringify(requestPayload));

  blobArray.forEach((item) => {
    let fileBlob;

    if (typeof item?.BLOB === "string") {
      fileBlob = base64ToBlob(item.BLOB, item.FILE_TYPE);
    } else if (item?.BLOB instanceof Blob) {
      fileBlob = item.BLOB;
    }

    if (!(fileBlob instanceof Blob)) {
      fileBlob = new Blob([JSON.stringify({})], {
        type: "application/json",
      });
    }

    const fileName = item?.FILE_NM || "empty.json";

    formData.append("file", fileBlob, fileName);
  });

  return formData;
}
