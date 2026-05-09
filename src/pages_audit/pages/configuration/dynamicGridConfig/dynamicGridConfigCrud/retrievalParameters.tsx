import { AppBar, Button, Dialog, Toolbar, Typography } from "@mui/material";
import { Transition } from "@acuteinfo/common-base";
import { useRef, useState } from "react";
import { RetrievalParametersGridMetaData } from "./retrievalParametersMetadata";
import { makeStyles } from "@mui/styles";
import { GridWrapper, GridMetaDataType } from "@acuteinfo/common-base";
export const useDialogStyles = makeStyles({
  topScrollPaper: {
    alignItems: "center",
  },
  topPaperScrollBody: {
    verticalAlign: "top",
  },
  title: {
    flex: "1 1 100%",
    color: "var(--white)",
    letterSpacing: "1px",
    fontSize: "1.5rem",
  },
});
export const RetrievalParametersGrid = ({
  isOpen,
  formMode,
  onClose,
  rowsData,
  onSaveData,
  docCD,
}) => {
  const classes = useDialogStyles();

  const myGridRef = useRef<any>(null);
  const [girdData, setGridData] = useState<any>(rowsData);

  const onSaveRecord = async () => {
    let { hasError, data: dataold } = await myGridRef.current?.validate();
    if (hasError === true) {
      if (dataold) {
        setGridData(dataold);
      }
    } else {
      let result = myGridRef?.current?.cleanData?.();
      if (!Array.isArray(result)) {
        result = [result];
      }

      onSaveData(result);
    }
  };
  return (
    <Dialog
      open={isOpen}
      PaperProps={{
        style: {
          width: "100%",
        },
      }}
      maxWidth="md"
      classes={{
        scrollPaper: classes.topScrollPaper,
        paperScrollBody: classes.topPaperScrollBody,
      }}
    >
      <div style={{ padding: "10px" }}>
        <AppBar
          position="relative"
          color="secondary"
          style={{ marginBottom: "10px" }}
        >
          <Toolbar variant="dense">
            <Typography
              className={classes.title}
              color="inherit"
              variant={"h6"}
              component="div"
            >
              Retrieval Parameters
            </Typography>
            <>
              <Button
                onClick={onSaveRecord}
                color="primary"
                // disabled={mutation.isLoading}
                // endIcon={
                //   mutation.isLoading ? <CircularProgress size={20} /> : null
                // }
              >
                Save
              </Button>
            </>
            <Button
              onClick={onClose}
              color="primary"
              // disabled={mutation.isLoading}
            >
              Close
            </Button>
          </Toolbar>
        </AppBar>
        <GridWrapper
          key={"operatorMasterSpecialAmount"}
          finalMetaData={RetrievalParametersGridMetaData as GridMetaDataType}
          data={girdData}
          setData={setGridData}
          // loading={isLoading || isFetching || isError}
          actions={[]}
          setAction={() => {}}
          // refetchData={refetch}
          ref={myGridRef}
        />
      </div>
    </Dialog>
  );
};
