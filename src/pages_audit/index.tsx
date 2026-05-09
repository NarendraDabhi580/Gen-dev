import { useMemo, useState } from "react";
import { AuthProvider } from "./auth";
import { CustomPropertiesConfigurationProvider } from "@acuteinfo/common-base";
import WebSocketProvider from "./pages/profile/chat/socketContext";
import {
  getPersonalizedReportData,
  saveUpdateTemplate,
} from "./pages/reports/staticReports/api";
import { AuthSDK } from "registry/fns/auth";
import { AppRoutes } from "./AppRoutes";
import { extendedMetadata } from "./extendedMetadata";

const EntryPoint = () => {
  const [dialogState, setDialogState] = useState<any>({
    isAcctMstOpen: false,
    isPhotoSignOpen: false,
    acctData: {},
    isAcctDtlOpen: false,
    isSearchAcctOpen: false,
    isJointDtlOpen: false,
    setValueOnDoubleClick: () => {},
    isCustomerDtlOpen: false,
  });

  const shouldEnableWebSocket: boolean = AuthSDK?.getWebSocketEnableFlag();
  const meta = useMemo(
    () => extendedMetadata(setDialogState),
    [setDialogState]
  );

  const routes = (
    <AppRoutes
      dialogState={dialogState}
      setDialogState={setDialogState}
      shouldEnableWebSocket={shouldEnableWebSocket}
    />
  );

  return (
    <CustomPropertiesConfigurationProvider
      config={{
        enableEnterToFocus: true,
        customExtendedTypes: meta,
        denoTableType: "dual",
        defaultGridConfig: {
          variant: "contained",
          isContainedActionButton: true,
          enableDoubleSpaceAction: true,
        },
        defaultExportConfig: {
          enablePdfPrint: true,
          getPersonalizedReportData,
          saveUpdateTemplateApiFn: saveUpdateTemplate,
        },
      }}
    >
      <AuthProvider>
        {shouldEnableWebSocket ? (
          <WebSocketProvider>{routes}</WebSocketProvider>
        ) : (
          routes
        )}
      </AuthProvider>
    </CustomPropertiesConfigurationProvider>
  );
};

export default EntryPoint;
