import { useContext, useEffect } from "react";

import { AuthContext } from "pages_audit/auth";
import useInwardChequeImportUtility from "./useInwardChequeImportUtility";

export const CtsFolderUpload = ({
  open,
  batchId,
  setInwardAppAppState,
  compressRatio,
}) => {
  const { authState } = useContext(AuthContext);
  const {
    mutation,
    fileInputRef,
    handleFolderUpload,
    handleClickStartImportProcessButton,
    filesArray,
    formRef,
  } = useInwardChequeImportUtility({
    setInwardAppAppState,
    compressRatio: compressRatio || "25",
  });

  useEffect(() => {
    if (!open) return;

    mutation.mutate(
      {
        TRAN_DT: authState?.workingDate ?? "",
        BATCH_ID: batchId,
      },
      {
        onSuccess: () => {
          // setInwardAppAppState((prev) => ({
          //   ...prev,
          //   isFolderSelection: false,
          // }));
          fileInputRef.current?.click();
        },
      }
    );
  }, [open]);

  useEffect(() => {
    if (filesArray?.length > 0) {
      handleClickStartImportProcessButton();
    }
  }, [filesArray?.length]);

  return (
    <>
      {/* Hidden folder input */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        multiple
        onChange={handleFolderUpload}
      />
    </>
  );
};
