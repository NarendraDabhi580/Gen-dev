import { ClearCacheProvider, usePopupContext } from "@acuteinfo/common-base";
import { Box } from "@mui/material";
import { DialogProvider } from "components/common/custom/DialogContext";
import { Fragment, useRef, useState } from "react";
import CommonForm from "../CommonForm";

const ConfirmationMain = ({ screenFlag }: { screenFlag: string }) => {
  const [commonParams, setCommonParams] = useState<{ formMode: string }>({
    formMode: "view",
  });
  const [initialValues, setInitialValues] = useState<any>({});
  const isErrorFuncRef = useRef<any>(null);
  const { MessageBox, CloseMessageBox } = usePopupContext();
  const genSchedDataRef = useRef(null);
  const formRef = useRef<any>(null);
  const importImageRef = useRef<any>(null);
  const oldSchedualDataRef = useRef<any[]>([]);
  return (
    <Fragment>
      <CommonForm
        commonParams={commonParams}
        onSubmitHandler={async (
          data: any,
          displayData,
          endSubmit,
          setFieldError,
          actionFlag,
          _,
          deletedRowsWithMsg,
          setInitialValuesData
        ) => {}}
        screenFlag={screenFlag}
        importImageRef={importImageRef}
        genSchedDataRef={genSchedDataRef}
        formRef={formRef}
        setCommonParams={(mode) => setCommonParams({ formMode: mode })}
        setOldSchedualData={(data: any) => (oldSchedualDataRef.current = data)}
        initialValues={initialValues}
        setInitialValues={setInitialValues}
      />
    </Fragment>
  );
};

export const Confirmation = ({ screenFlag }: { screenFlag: string }) => {
  return (
    <ClearCacheProvider>
      <DialogProvider>
        <Box sx={{ margin: "10px" }}>
          <div className="main">
            <ConfirmationMain screenFlag={screenFlag} />
          </div>
        </Box>
      </DialogProvider>
    </ClearCacheProvider>
  );
};
