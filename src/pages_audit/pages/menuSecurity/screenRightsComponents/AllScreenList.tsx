import { Autocomplete, Box, Paper, TextField } from "@mui/material";
import React, { useEffect, useRef } from "react";
import { useQuery } from "react-query";
import { getApplicationOptions } from "../api";
import { useMenuSecurity } from "../MenuSecurityContext";
import ScreenListSection from "./ScreenListSection";
import SectionHeader from "./SectionHeader";
import { t } from "i18next";

const AllScreenList = React.memo(
  ({
    state,
    callScreenList,
    ScreensList,
    groupByModule,
    unionPending,
    handleDropScreen,
    handleToggleLogin,
    allScreenQuery,
    setAllScreenQuery,
  }: any) => {
    const { dispatch } = useMenuSecurity();
    const inputRef = useRef<HTMLInputElement | null>(null);
    const { data: options = [] } = useQuery({
      queryKey: ["getApplicationOptions", state?.USER_NAME],
      queryFn: () =>
        getApplicationOptions({
          userid: state?.USER_NAME ?? "",
        }),
      staleTime: 5 * 60 * 1000, // valid for 5 minutes
      cacheTime: 30 * 60 * 1000, // stays in cache for 30 minutes
    });

    const handleAppTypeChange = (event) => {
      const appType = event.target.value;

      dispatch({ type: "SET_CURRENT_APP_TYPE", payload: appType });

      const cached = state.appTypeData?.[appType?.value];
      if (cached) {
        // already cached → restore it
        dispatch({
          type: "SET_APP_TYPE_DATA",
          payload: { appType: appType?.value, data: cached },
        });
      } else {
        // not cached → fetch fresh data
        callScreenList(event.target.name, event.target.value?.value || "");
      }
    };

    useEffect(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, []);

    return (
      <Paper
        variant="outlined"
        sx={{
          flex: 1,
          p: 2,
          bgcolor: "var(--theme-color4)",
          display: "flex",
          flexDirection: "column",
          height: "calc(100vh - 130px)",
          minWidth: { xs: "100%", sm: "33%" },
          overflowY: "auto",
        }}
      >
        <Autocomplete
          value={state?.currentAppType}
          onChange={(event, newValue) =>
            handleAppTypeChange({
              target: { name: "APP_TYPE", value: newValue },
            })
          }
          options={options}
          getOptionLabel={(option: any) => (option.label ? option.label : "")}
          renderInput={(params) => (
            <TextField
              {...params}
              size="small"
              placeholder="Select Application"
              variant="outlined"
              inputRef={inputRef} // <-- important
            />
          )}
          sx={{
            minWidth: 180,
            "& .MuiInputBase-root": {
              height: 35,
              background: "white",
            },
            marginBottom: 1,
          }}
          disableClearable
        />

        <SectionHeader
          title={t("AllScreens")}
          color="var(--theme-color3)"
          placeholder={t("SearchScreens")}
          state={allScreenQuery}
          setState={setAllScreenQuery}
          count={unionPending?.length > 0 ? unionPending?.length : 0}
        />
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            position: "relative",
          }}
        >
          {/* <EnfinityLoader loading={ScreensList.isLoading} /> */}

          <ScreenListSection
            type="pending"
            groups={groupByModule(unionPending)}
            onDropScreen={handleDropScreen}
            onToggleLogin={handleToggleLogin}
            loading={ScreensList.isLoading}
          />
        </Box>
      </Paper>
    );
  }
);

export default AllScreenList;
