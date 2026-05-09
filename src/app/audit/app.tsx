import {
  queryClient,
  SnackbarProviderWrapper,
  WorkerContextProvider,
  PopupContextProvider,
} from "@acuteinfo/common-base";

import { RecoilRoot } from "recoil";
import { QueryClientProvider } from "react-query";
import { ReactQueryDevtools } from "react-query/devtools";
import "registry/fns/registerFnsCbsEnfinity";
import IndexPage from "pages_audit";
import "./pivot.css";
import "./index.css";
import { ThemeProvider, StyledEngineProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { CustomSnackbarContent } from "components/customNotification/customNotistack";
import { useTheme } from "./ThemeProvider";

export const App = () => {
  const { themeObj } = useTheme();
  return (
    <RecoilRoot>
      <ThemeProvider theme={themeObj}>
        <StyledEngineProvider injectFirst>
          <CssBaseline />
          <QueryClientProvider client={queryClient}>
            <PopupContextProvider
              messageBoxConfig={{ enableEnterToFocus: false }}
            >
              <WorkerContextProvider>
                <SnackbarProviderWrapper
                  maxSnack={3}
                  autoHideDuration={5000}
                  Components={{ exportReportSnackbar: CustomSnackbarContent }}
                >
                  <IndexPage />
                </SnackbarProviderWrapper>
              </WorkerContextProvider>
              {process.env.NODE_ENV !== "production" ? (
                <ReactQueryDevtools
                  initialIsOpen={false}
                  position="bottom-right"
                  panelProps={{ style: { zIndex: 9999 } }}
                />
              ) : null}
            </PopupContextProvider>
          </QueryClientProvider>
        </StyledEngineProvider>
      </ThemeProvider>
    </RecoilRoot>
  );
};
