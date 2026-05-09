import { usePopupContext } from "@acuteinfo/common-base";
import {
  Box,
  CircularProgress,
  LinearProgress,
  Typography,
} from "@mui/material";
import { AuthContext } from "pages_audit/auth/authContext";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "react-query";
import {
  ctsChequeGridApi,
  getCtsChequeParams,
  importProcessApi,
  retrieveButtonApi,
} from "./api";

const useCtsChequeImportUtility = () => {
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [filesArray, setFilesArray] = useState<any[]>([]);
  const [folderPath, setFolderPath] = useState("");
  const [rowStatuses, setRowStatuses] = useState<Record<number, string>>({});

  const { authState } = useContext(AuthContext);
  const { MessageBox } = usePopupContext();

  const rowRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const formRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<any>(null);

  const { data: paramsData } = useQuery(
    ["getCtsChequeParams", authState?.companyID, authState?.user?.branchCode],
    () =>
      getCtsChequeParams({
        COMP_CD: authState?.companyID,
        BRANCH_CD: authState?.user?.branchCode,
      })
  );

  const gridMutation = useMutation(ctsChequeGridApi, {
    async onSuccess(data, variables, context) {
      if (data?.length === 0) {
        await MessageBox({
          messageTitle: "Alert",
          message:
            "Cheque File is not imported from Inward Clearing (Auto New). (TRN/035)",
          icon: "WARNING",
        });
      } else {
        setSelectedRow(data[0]);
      }
    },
  });

  const mutation = useMutation(retrieveButtonApi, {
    onSuccess(data, variables) {
      gridMutation.mutate(variables);
    },
  });

  const startImportProcessApi = useMutation(importProcessApi);

  const gridData = gridMutation?.data || [];

  useEffect(() => {
    if (fileInputRef.current) {
      fileInputRef.current.setAttribute("webkitdirectory", "");
      fileInputRef.current.setAttribute("directory", "");
    }
  }, []);

  const scrollToRow = (index: number) => {
    listRef.current?.scrollToItem(index, "center");
  };

  const handleFolderUpload = (event) => {
    const files: any = Array.from(event.target.files || []);

    if (files.length > 0) {
      const folderName = files[0].webkitRelativePath.split("/")[0];
      setFolderPath(folderName);
    }

    const fileList = files.map((file) => {
      const extMatch = file.name.match(/\.([^.]+)$/);
      const fileExt = extMatch ? extMatch[1].toLowerCase() : "";

      return {
        fileName: file.name,
        path: file.webkitRelativePath,
        file: file,
        FILE_TYPE: fileExt,
      };
    });

    setFilesArray(fileList);
  };

  const matchedFile = useMemo(() => {
    if (!selectedRow || !filesArray.length) return null;
    const targetName = `${selectedRow?.IMAGE_NAME ?? ""}${
      paramsData?.[0]?.PARA_783 ?? ""
    }`.toLowerCase();
    return filesArray.find((f) => f.fileName?.toLowerCase() === targetName);
  }, [selectedRow, filesArray, paramsData]);

  const imageStats = useMemo(() => {
    if (!gridData?.length || !filesArray?.length) {
      return {
        totalRecords: gridData?.length || 0,
        totalBA: 0,
        totalFG: 0,
        totalFB: 0,
      };
    }

    const uploadedNames = new Set(
      filesArray.map((f) => f.fileName?.toLowerCase())
    );

    let totalBA = 0;
    let totalFG = 0;
    let totalFB = 0;

    gridData.forEach((row) => {
      const baName = `${row?.BACK_IMG_NM ?? ""}${
        paramsData?.[0]?.PARA_785 ?? ""
      }`.toLowerCase();
      const fgName = `${row?.IMAGE_NAME ?? ""}${
        paramsData?.[0]?.PARA_783 ?? ""
      }`.toLowerCase();
      const fbName = `${row?.BW_IMG_NM ?? ""}${
        paramsData?.[0]?.PARA_784 ?? ""
      }`.toLowerCase();

      if (uploadedNames.has(baName)) totalBA++;
      if (uploadedNames.has(fgName)) totalFG++;
      if (uploadedNames.has(fbName)) totalFB++;
    });

    return {
      totalRecords: gridData.length,
      totalBA,
      totalFG,
      totalFB,
    };
  }, [gridData, filesArray, paramsData]);

  const compressImage = (file, ratio) => {
    return new Promise((resolve) => {
      if (!ratio || ratio === 100) {
        resolve(file);
        return;
      }

      const img = new Image();
      const url = URL.createObjectURL(file);

      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx: any = canvas.getContext("2d");

        canvas.width = img.width;
        canvas.height = img.height;

        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url);
            resolve(blob || file);
          },
          file.type,
          ratio / 100
        );
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(file);
      };

      img.src = url;
    });
  };

  const getFilesForRecord = (row) => {
    if (!paramsData?.length) return [];

    const p = paramsData[0];

    const requiredNames = [
      `${row?.IMAGE_NAME ?? ""}${p.PARA_783}`.toLowerCase(),
      `${row?.BW_IMG_NM ?? ""}${p.PARA_784}`.toLowerCase(),
      `${row?.BACK_IMG_NM ?? ""}${p.PARA_785}`.toLowerCase(),
    ];

    const matched = filesArray.filter((f) =>
      requiredNames.includes(f.fileName?.toLowerCase())
    );

    return matched;
  };

  const createFormDataForRecord = async (row) => {
    const files = getFilesForRecord(row);
    const formData = new FormData();

    const compressionRatio =
      (await formRef.current?.getFieldData())?.COMPRESSION_RATIO || 25;

    for (const f of files) {
      if (f?.file instanceof Blob || f?.file instanceof File) {
        const compressed: any = await compressImage(f.file, compressionRatio);
        formData.append("file", compressed, f.fileName);
      }
    }

    const flagsValues = (await formRef.current?.getFieldData()) || {};

    formData.append(
      "request",
      JSON.stringify({
        BW_FLAG:
          flagsValues?.BW_FLAG || flagsValues?.BW_FLAG === "Y" ? "Y" : "N",
        BACK_FLAG:
          flagsValues?.BACK_FLAG || flagsValues?.BACK_FLAG === "Y" ? "Y" : "N",
        CHEQUE_DATA: [{ ...row }],
      })
    );
    console.log("==========================>>", [
      [...formData.entries()],
      row?.RBI_CLG_TRAN_CD,
    ]);
    return formData;
  };

  const failedRowsRef = useRef<number[]>([]);

  const processSingleRecord = async (row, rowIndex) => {
    setSelectedRow(row);
    setRowStatuses((prev) => ({ ...prev, [rowIndex]: "processing" }));
    scrollToRow(rowIndex);
    const formData = await createFormDataForRecord(row);

    return startImportProcessApi
      .mutateAsync(formData)
      .then(() => {
        setRowStatuses((prev) => ({ ...prev, [rowIndex]: "success" }));
      })
      .catch(() => {
        failedRowsRef.current.push(rowIndex); // store failed row

        setRowStatuses((prev) => ({ ...prev, [rowIndex]: "error" }));
      });
  };

  const retryMismatchRecords = async (newGridData) => {
    const flagsValues = await formRef.current?.getFieldData();

    const retryRows = newGridData.filter((row) => {
      const bwMismatch =
        (flagsValues?.BW_FLAG || flagsValues?.BW_FLAG === "Y") &&
        row?.FBW_FLAG !== "Y";

      const backMismatch =
        (flagsValues?.BACK_FLAG || flagsValues?.BACK_FLAG === "Y") &&
        row?.BG_FLAG !== "Y";

      const FMatch =
        (flagsValues?.FRONT_FLAG || flagsValues?.FG_FLAG === "Y") &&
        row?.FBW_FLAG !== "Y";

      return bwMismatch || backMismatch || FMatch;
    });

    if (!retryRows.length) return;

    for (let i = 0; i < retryRows.length; i++) {
      const row = retryRows[i];

      await processSingleRecord(row, i);
    }
  };

  const processGridData = async () => {
    const concurrency = 3;
    let currentIndex = 0;
    const flagsValues = await formRef.current?.getFieldData();

    const worker = async () => {
      while (true) {
        if (currentIndex >= gridData.length) break;

        const rowIndex = currentIndex++;
        const row = gridData[rowIndex];

        try {
          await processSingleRecord(row, rowIndex);
        } catch (err) {}
      }
    };

    const workers: Promise<void>[] = [];

    for (let i = 0; i < concurrency; i++) {
      workers.push(worker());
    }

    await Promise.all(workers);

    // STEP 2 → refresh grid
    const newGrid = await gridMutation.mutateAsync({
      BATCH_ID: flagsValues?.FILE,
      TRAN_DT: authState?.workingDate ?? "",
    });

    retryMismatchRecords(newGrid);
  };

  const handleClickStartImportProcessButton = async () => {
    if (gridData?.length === 0) {
      await MessageBox({
        messageTitle: "Alert",
        message:
          "Please retrieve cheque records before starting the import process.",
        icon: "WARNING",
      });
    } else await processGridData();
  };

  const Row = ({ index, style }) => {
    const item = gridData[index];
    const status = rowStatuses[index];
    const isSelected = selectedRow === item;

    return (
      <Box
        style={style}
        key={index}
        ref={(el: HTMLDivElement | null) => (rowRefs.current[index] = el)}
        onClick={() => setSelectedRow(item)}
        sx={{
          display: "flex",
          alignItems: "stretch",
          borderBottom: "1px solid #eee",
          position: "relative",
          transition: "all 0.3s ease",
          backgroundColor:
            status === "success"
              ? "#e8f5e9"
              : isSelected
              ? "#f1f7ff"
              : "transparent",
        }}
      >
        <Box
          sx={{
            width: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor:
              status === "success"
                ? "#4caf50"
                : status === "error"
                ? "#f44336"
                : isSelected
                ? "#1976d2"
                : "#f9f9f9",
            color:
              status === "processing"
                ? "#000"
                : status || isSelected
                ? "#fff"
                : "#020202",
          }}
        >
          {status === "processing" ? (
            <CircularProgress size={16} color="inherit" />
          ) : (
            String(index + 1).padStart(2, "0")
          )}
        </Box>

        <Box sx={{ flex: 1, px: 2, py: 1.5 }}>
          <Typography sx={{ opacity: status === "success" ? 0.6 : 1 }}>
            {item?.SCRIPT_TEXT}
          </Typography>

          {status === "processing" && (
            <LinearProgress
              sx={{
                position: "absolute",
                bottom: 0,
                left: 50,
                right: 0,
                height: 2,
              }}
            />
          )}
        </Box>

        <Box
          sx={{
            width: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Box
            sx={{
              fontSize: "10px",
              px: 1,
              py: 0.3,
              borderRadius: "10px",
              bgcolor:
                status === "success"
                  ? "#4caf50"
                  : status === "error"
                  ? "#f44336"
                  : status === "processing"
                  ? "#f37622"
                  : isSelected
                  ? "#1976d2"
                  : "#f0f0f0",
              color: status || isSelected ? "#fff" : "#020202",
              fontWeight: 700,
            }}
          >
            {isSelected ? "Selected" : status || "Ready"}
          </Box>
        </Box>
      </Box>
    );
  };

  return {
    mutation,
    fileInputRef,
    handleFolderUpload,
    folderPath,
    formRef,
    handleClickStartImportProcessButton,
    selectedRow,
    gridMutation,
    gridData,
    listRef,
    Row,
    imageStats,
    matchedFile,
  };
};

export default useCtsChequeImportUtility;
