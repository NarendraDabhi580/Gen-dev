import React from "react";
import { Box, Tabs, Tab, Chip, Typography, Grid } from "@mui/material";
import { photoSignBlockStyles } from "./style";
import { useTranslation } from "react-i18next";
import { GradientButton, usePopupContext } from "@acuteinfo/common-base";
import ImageBox from "./imageBox";

type EntryPhotoSignProps = {
  state: any;
  handleChange: (event: React.SyntheticEvent, newValue: string) => void;
  updateState: any;
  handleScan: any;
  screenFlag: string;
};

const EntryPhotoSign: React.FC<EntryPhotoSignProps> = ({
  state,
  handleChange,
  updateState,
  handleScan,
  screenFlag,
}) => {
  const { t } = useTranslation();
  const { MessageBox } = usePopupContext();

  const handleReset = async () => {
    const buttonName = await MessageBox({
      messageTitle: "Confirmation",
      message: "photoSignResetMsg",
      buttonNames: ["Yes", "No"],
      defFocusBtnName: "Yes",
      icon: "CONFIRM",
    });
    if (buttonName === "Yes") {
      if (screenFlag === "CARDSCANING") {
        if (state.tabValue === "P") {
          updateState({
            photo: null,
            isReset: true,
            photoSize: "0",
          });
        } else if (state.tabValue === "S") {
          updateState({
            sign: null,
            signSize: "0",
            isReset: true,
          });
        }
      } else {
        const selectedRow = state.selectedRow
          ? {
              ...state.selectedRow,
              data: {
                ...state.selectedRow.data,
                ...(state.tabValue === "P"
                  ? { ACCT_PHOTO: "", PHOTO_SIZE: "" }
                  : { ACCT_SIGN: "", SIGN_SIZE: "" }),
              },
            }
          : state.selectedRow;

        const selectedId = state?.selectedRow?.data?.INDEX;
        const retrievedData = state.retrievedData.map((item) => {
          if (item?.INDEX === selectedId) {
            return {
              ...item,
              _rowColor: "#b6cdff",
              ...(state.tabValue === "P"
                ? { ACCT_PHOTO: "", PHOTO_SIZE: "" }
                : { ACCT_SIGN: "", SIGN_SIZE: "" }),
            };
          } else {
            return {
              ...item,
              _rowColor: "",
            };
          }
        });

        updateState({
          selectedRow,
          retrievedData,
        });
      }
    }
  };

  return (
    <Box sx={photoSignBlockStyles.container}>
      <Tabs
        value={state.tabValue}
        onChange={handleChange}
        textColor="secondary"
        indicatorColor="secondary"
        variant="scrollable"
        sx={photoSignBlockStyles.tabs}
      >
        <Tab tabIndex={0} label={t("Photo")} value="P" />
        {screenFlag === "MULTISCANPHOTO" && (
          <Tab tabIndex={0} label={t("Signature")} value="S" />
        )}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Chip
            label={`${state.tabValue === "P" ? "Photo" : "Signature"} Size: ${
              (screenFlag === "CARDSCANING"
                ? state.tabValue === "P"
                  ? state.photoSize
                  : state.signSize
                : state.tabValue === "P"
                ? state.selectedRow?.data?.PHOTO_SIZE
                : state.selectedRow?.data?.SIGN_SIZE) ?? "-0 kb"
            }`}
          />

          {screenFlag === "MULTISCANPHOTO" && (
            <Typography
              sx={{
                paddingLeft: "3px",
                paddingTop: "6px",
                display: "flex",
                gap: 2.5,
                flexWrap: "wrap",
                alignItems: "center",
              }}
              gutterBottom
              variant="h6"
            >
              {state?.retrievedData.length > 0 && (
                <>
                  <span style={{ color: "rgba(0,0,0,0.6)", fontWeight: 500 }}>
                    A/c Mode:{" "}
                  </span>
                  <span
                    style={{ color: "rgba(33, 150, 243, 1)", fontWeight: 600 }}
                  >
                    {state.selectedRow?.data?.J_TYPE_DISP ?? "-"}
                  </span>
                </>
              )}

              <span
                style={{
                  color: "rgba(0,0,0,0.6)",
                  fontWeight: 500,
                  marginLeft: "24px",
                }}
              >
                Name:
              </span>
              <span style={{ color: "rgba(33, 150, 243, 1)", fontWeight: 600 }}>
                {state.selectedRow?.data?.REF_PERSON_NAME ?? "-"}
              </span>
            </Typography>
          )}
        </Box>
      </Tabs>

      <Box sx={photoSignBlockStyles.contentWrapper}>
        <Box sx={photoSignBlockStyles.imageBoxWrapper}>
          <ImageBox
            blobData={
              screenFlag === "CARDSCANING"
                ? {
                    photoBlob: state?.photo === "-" ? "" : state?.photo ?? "",
                    signBlob: state?.sign === "-" ? "" : state?.sign ?? "",
                  }
                : {
                    photoBlob:
                      state?.selectedRow?.data?.ACCT_PHOTO === "-"
                        ? ""
                        : state?.selectedRow?.data?.ACCT_PHOTO ?? "",
                    signBlob:
                      state?.selectedRow?.data?.ACCT_SIGN === "-"
                        ? ""
                        : state?.selectedRow?.data?.ACCT_SIGN ?? "",
                  }
            }
            label={state.tabValue === "P" ? "photo" : "sign"}
            updateState={updateState}
          />
        </Box>
        <Box sx={photoSignBlockStyles.buttonsWrapper}>
          <GradientButton
            onClick={handleScan}
            disabled={
              state.formMode === "view" || state?.retrievedData.length === 0
            }
            shortcut="alt"
            eventKey="s"
          >
            {t("scan")}
          </GradientButton>
          <GradientButton
            onClick={() => updateState({ isImportWindowOpen: true })}
            disabled={
              state.formMode === "view" || state?.retrievedData.length === 0
            }
            shortcut="alt"
            eventKey="i"
          >
            {t("Import")}
          </GradientButton>
          {state.tabValue === "P" && (
            <GradientButton
              onClick={() => updateState({ isWebcamWindowOpen: true })}
              disabled={
                state.formMode === "view" || state?.retrievedData.length === 0
              }
            >
              {t("Webcam")}
            </GradientButton>
          )}
          <GradientButton
            onClick={handleReset}
            disabled={
              state.formMode === "view" || state?.retrievedData.length === 0
            }
            shortcut="alt"
            eventKey="r"
          >
            {t("reset")}
          </GradientButton>
          <GradientButton
            onClick={() => updateState({ isMultipleImgCnfgWindowOpen: true })}
            disabled={true}
            sx={{ width: "120px" }}
          >
            {t("multipleAcctPhotoImport")}
          </GradientButton>
        </Box>
      </Box>
    </Box>
  );
};

export default EntryPhotoSign;
