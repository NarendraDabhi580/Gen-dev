import React, { useContext, useEffect } from "react";
import { AuthContext } from "pages_audit/auth";
import { useQuery } from "react-query";
import { Grid, Box } from "@mui/material"; // Added Box for better spacing control
import * as API from "./api";
import {
  Alert,
  GridWrapper,
  GridMetaDataType,
  queryClient,
} from "@acuteinfo/common-base";
import { userAccesstypeMetadata } from "./Metadata/userAccessType";
import { userAccessbranchMetadata } from "./Metadata/userAccessBranch";

export const AllowedAccess = () => {
  const { authState } = useContext(AuthContext);

  const userAccessBranch = useQuery<any, any, any>(["GETUSERACESSBRNCH"], () =>
    API.getUserAccessBranch({ userID: authState?.user?.id })
  );

  const userAccessType = useQuery<any, any, any>(["GETUSERACESSTYPE"], () =>
    API.getUserAccessType({ userID: authState?.user?.id })
  );

  useEffect(() => {
    return () => {
      queryClient.removeQueries(["GETUSERACESSBRNCH"]);
      queryClient.removeQueries(["GETUSERACESSTYPE"]);
    };
  }, []);

  const gridStyle = {
    boxShadow:
      "rgba(0, 0, 0, 0.4) 0px 2px 4px, rgba(0, 0, 0, 0.3) 0px 7px 13px -3px, rgba(0, 0, 0, 0.2) 0px -3px 0px inset",
    display: "flex",
    flexDirection: "column",
    // Ensure the grid takes enough height but remains flexible
    minHeight: { xs: "400px", md: "70vh" },
  };

  return (
    <Box sx={{ flexGrow: 1, p: 1 }}>
      <Grid container spacing={2} alignItems="stretch">
        <Grid item xs={12} md={6} sx={{ display: "flex", minWidth: 0 }}>
          <Box
            sx={{
              flex: 1,
              overflow: "hidden",
              boxShadow:
                "rgba(0, 0, 0, 0.4) 0px 2px 4px, rgba(0, 0, 0, 0.3) 0px 7px 13px -3px, rgba(0, 0, 0, 0.2) 0px -3px 0px inset",
            }}
          >
            {userAccessBranch?.isError && (
              <Alert
                severity="error"
                errorMsg={
                  userAccessBranch.error?.error_msg ?? "Unknown Error occured"
                }
                errorDetail={userAccessBranch.error?.error_detail ?? ""}
              />
            )}
            <GridWrapper
              key={`user-Access-branch-${userAccessBranch.isSuccess}`}
              finalMetaData={userAccessbranchMetadata}
              data={userAccessBranch.data || []}
              setData={() => null}
              loading={userAccessBranch.isLoading}
              headerToolbarStyle={{
                background: "var(--theme-color2)",
                color: "black",
                fontSize: "clamp(16px, 2vw, 20px)",
              }}
            />
          </Box>
        </Grid>

        <Grid item xs={12} md={6} sx={{ display: "flex", minWidth: 0 }}>
          <Box
            sx={{
              flex: 1,
              overflow: "hidden",
              boxShadow:
                "rgba(0, 0, 0, 0.4) 0px 2px 4px, rgba(0, 0, 0, 0.3) 0px 7px 13px -3px, rgba(0, 0, 0, 0.2) 0px -3px 0px inset",
            }}
          >
            {userAccessType?.isError && (
              <Alert
                severity="error"
                errorMsg={
                  userAccessType.error?.error_msg ?? "Unknown Error occured"
                }
                errorDetail={userAccessType.error?.error_detail ?? ""}
              />
            )}
            <GridWrapper
              key={`user-Access-type-${userAccessType.isSuccess}`}
              finalMetaData={userAccesstypeMetadata}
              data={userAccessType.data || []}
              setData={() => null}
              loading={userAccessType.isLoading}
              headerToolbarStyle={{
                background: "var(--theme-color2)",
                color: "black",
                fontSize: "clamp(16px, 2vw, 20px)",
              }}
            />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};
