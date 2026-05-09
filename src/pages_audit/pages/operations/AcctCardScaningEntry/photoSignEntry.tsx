import { useContext, useEffect, useRef, useState } from "react";
import CardScanningHeader from "./cardScanningHeader";
import { AuthContext } from "pages_audit/auth";
import DailyTransTabs from "../DailyTransaction/TRNHeaderTabs";
import { ResponseParametersFormWrapper } from "./responseParaForm";
import EntryPhotoSign from "./entryPhotoSign";
import FullImageViewer from "./FullImageViewer";
import UploadImageDialogue from "../positivePayEntry/form/uploadImage";
import { PreviewScan, useScan } from "components/common/custom/scan/useScan";
import WebCamImage from "./WebCamImage";
import {
  ClearCacheProvider,
  usePopupContext,
  utilFunction,
} from "@acuteinfo/common-base";
import { useLocation } from "react-router-dom";
import { getdocCD } from "components/utilFunction/function";
import { MultiscanSignGrid } from "./multiscanSignGrid";
import { Box, Divider } from "@mui/material";
import { MultipleImgImportCnfg } from "./multipleImgImportCnfg";
import { t } from "i18next";
import { FixedContainer, ScrollableContainer } from "./style";
import { isEqual } from "lodash";

export type FormState = {
  formMode: "view" | "edit";
  isRetrivalFormOpen: boolean;
  accountDetails: any[];
  retrievedData: any[];
  editableGridData: any[];
  tabValue: string;
  selectedImageUrl: string | null;
  isImgPhotoOpen: boolean;
  photo: any;
  sign: any;
  isImportWindowOpen: boolean;
  isWebcamWindowOpen: boolean;
  isMultipleImgCnfgWindowOpen: boolean;
  photoSize: string;
  signSize: string;
  screenFlag: string;
  maxSize: string;
  selectedRow: any;
  isReset: boolean;
};

const PhotoSignEntry = ({ screenFlag }) => {
  const { authState } = useContext(AuthContext);
  const gridRef = useRef<any>(null);
  const { previewScan, handleScan, setPreviewScan, thumbnails } = useScan();
  let currentPath = useLocation().pathname;
  const { MessageBox } = usePopupContext();
  const docCD = getdocCD(currentPath, authState?.menulistdata);
  const [state, setState] = useState<FormState>({
    formMode: "view",
    isRetrivalFormOpen: true,
    accountDetails: [],
    retrievedData: [],
    editableGridData: [],
    tabValue: "P",
    selectedImageUrl: null,
    isImgPhotoOpen: false,
    isImportWindowOpen: false,
    isWebcamWindowOpen: false,
    isMultipleImgCnfgWindowOpen: false,
    photo: "",
    sign: "",
    photoSize: "",
    signSize: "",
    maxSize: "",
    screenFlag: screenFlag,
    selectedRow: {},
    isReset: false,
  });

  const updateState = (updates: Partial<FormState>) => {
    setState((prev) => ({
      ...prev,
      ...updates,
    }));
  };

  const selectedDatas = (
    photoSignData: any,
    acctData: any,
    reqPara: any,
    maxSize
  ) => {
    const maxImgSize =
      screenFlag === "MULTISCANPHOTO" ? maxSize : photoSignData[0]?.MAX_SIZE_KB;
    const data =
      screenFlag === "MULTISCANPHOTO" ? { data: photoSignData[0] } : null;

    updateState({
      retrievedData: photoSignData,
      accountDetails: [acctData, reqPara],
      photo: photoSignData?.[0]?.ACCT_PHOTO ?? "",
      sign: photoSignData?.[0]?.ACCT_SIGN ?? "",
      formMode: "view",
      maxSize: maxImgSize,
      selectedRow: data,
    });
  };

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    updateState({ tabValue: newValue });
  };
  console.log(state, "state");
  useEffect(() => {
    const firstRecord = state.retrievedData?.[0];
    const isPhotoTab = state.tabValue === "P";
    const base64Data = isPhotoTab ? state.photo : state.sign;

    const blobSizeData = isPhotoTab ? state.photoSize : state.signSize;

    if (base64Data && base64Data !== "-" && blobSizeData && !state?.isReset) {
      const blob = utilFunction.base64toBlob(base64Data);

      const sizeInKB = Math.round(blob.size / 1024);
      const sizeString = `${sizeInKB} kb`;

      if (isPhotoTab) {
        updateState({ photoSize: sizeString, isReset: false });
      } else {
        updateState({ signSize: sizeString, isReset: false });
      }
    } else if (firstRecord && !state?.isReset) {
      updateState({
        photoSize: firstRecord?.PHOTO_SIZE || "0 kb",
        signSize: firstRecord?.SIGN_SIZE || "0 kb",
        isReset: false,
      });
    }
  }, [
    state.photo,
    state.sign,
    state.tabValue,
    state.retrievedData,
    state.photoSize,
    state.signSize,
  ]);
  const handleImageUpload = (imgBlob, closeWindowKey) => {
    if (!imgBlob) return;

    const isSignatureTab = state?.tabValue === "S";
    const key = isSignatureTab ? "sign" : "photo";

    // const sizeStr = isSignatureTab ? state?.signSize : state?.photoSize;
    const blob = utilFunction.base64toBlob(imgBlob);
    const sizeInKB = Math.round(blob.size / 1024);
    const sizeString = `${sizeInKB} kb`;

    const currentSize = Number.parseFloat(sizeString) || 0;

    const maxSize = Number.parseFloat(state?.maxSize) || 0;

    if (currentSize > maxSize) {
      MessageBox({
        messageTitle: t("ValidationFailed"),
        message: t("imgUploadRestrictMsg", {
          imgSize: currentSize,
          maxSize: state?.maxSize ?? "",
        }),
        icon: "ERROR",
      });
      return;
    }

    updateState({ [key]: imgBlob, [closeWindowKey]: false });
    if (screenFlag === "MULTISCANPHOTO") handleMultiSignPhoto(imgBlob);
  };
  const handleMultiSignPhoto = (newBlob) => {
    if (!state.selectedRow) return;

    const isPhotoTab = state.tabValue === "P";
    const key = isPhotoTab ? "ACCT_PHOTO" : "ACCT_SIGN";
    const sizeKey = isPhotoTab ? "PHOTO_SIZE" : "SIGN_SIZE";
    const sizeValue = isPhotoTab ? state.photoSize : state.signSize;
    const selectedId = state.selectedRow.data?.INDEX;

    const updatedRow = {
      ...state.selectedRow,
      data: { ...state.selectedRow.data, [key]: newBlob, [sizeKey]: sizeValue },
    };

    const updatedData = state.retrievedData.map((item) => {
      if (item?.INDEX === selectedId) {
        const isPhotoChanged = isEqual(newBlob, item?.ACCT_PHOTO);
        const isSignChanged = isEqual(newBlob, item?.ACCT_SIGN);

        return {
          ...item,
          [key]: newBlob,
          [sizeKey]: sizeValue,
          SCAN_SIGN: !isSignChanged && state.tabValue === "S" ? "Y" : "N",
          SCAN_IMG: !isPhotoChanged && state.tabValue === "P" ? "Y" : "N",
          _rowColor: "#b6cdff",
        };
      } else {
        return {
          ...item,
          _rowColor: "",
        };
      }
    });

    updateState({ selectedRow: updatedRow, retrievedData: updatedData });
  };

  return (
    <div style={{ position: "relative" }}>
      {/* <FixedContainer height="7vh"> */}
      <CardScanningHeader
        authState={authState}
        state={state}
        updateState={updateState}
        gridRef={gridRef}
        screenFlag={screenFlag}
        docCD={docCD}
      />
      {/* </FixedContainer> */}
      <ScrollableContainer
        style={{ height: screenFlag === "MULTISCANPHOTO" ? "30vh" : "40vh" }}
      >
        <Box
          sx={{
            "& #dailyTabs": { display: "none" }, // dailyTabs id should not be changed in DailyTransTabs component
          }}
        >
          <DailyTransTabs
            heading=""
            tabsData={[]}
            cardsData={state.accountDetails?.[0] ?? []}
            reqData={[]}
            occupiedHeight={{ min: "580px", max: "580px" }}
            hideCust360Btn
          />
        </Box>
      </ScrollableContainer>
      <Divider aria-hidden="true" />

      {screenFlag === "MULTISCANPHOTO" && (
        <ScrollableContainer style={{ height: "15vh" }}>
          <MultiscanSignGrid
            state={state}
            gridRef={gridRef}
            updateState={updateState}
          />
        </ScrollableContainer>
      )}
      <Divider aria-hidden="true" />

      <FixedContainer height="30vh">
        <EntryPhotoSign
          handleChange={handleChange}
          state={state}
          updateState={updateState}
          handleScan={handleScan}
          screenFlag={screenFlag}
        />
      </FixedContainer>

      {state?.isRetrivalFormOpen && (
        <ResponseParametersFormWrapper
          closeDialog={() => updateState({ isRetrivalFormOpen: false })}
          retrievalParaValues={selectedDatas}
          screenFlag={screenFlag}
        />
      )}
      {previewScan && (
        <PreviewScan
          previewScan={previewScan}
          imageData={thumbnails}
          setPreviewScan={setPreviewScan}
          setScanImage={(imgBlob) => {
            handleImageUpload(imgBlob, "previewScan");
          }}
        />
      )}
      {state?.selectedImageUrl && (
        <FullImageViewer
          open={state?.isImgPhotoOpen}
          imageUrl={state?.selectedImageUrl}
          state={state}
          onClose={() => updateState({ isImgPhotoOpen: false })}
        />
      )}
      {state?.isWebcamWindowOpen && (
        <WebCamImage
          isOpen={state?.isWebcamWindowOpen}
          onActionNo={() => {
            updateState({ isWebcamWindowOpen: false });
          }}
          onSaveImage={(image) => {
            handleImageUpload(image.split(",")[1], "isWebcamWindowOpen");
          }}
        />
      )}
      {state?.isImportWindowOpen && (
        <UploadImageDialogue
          onClose={() => {
            updateState({ isImportWindowOpen: false });
          }}
          onUpload={(data) => {
            handleImageUpload(data[0]?.blob, "isImportWindowOpen");
          }}
        />
      )}
      {state?.isMultipleImgCnfgWindowOpen && (
        <MultipleImgImportCnfg
          open={state?.isMultipleImgCnfgWindowOpen}
          close={() => {
            updateState({ isMultipleImgCnfgWindowOpen: false });
          }}
          updateState={updateState}
          docCD={docCD}
        />
      )}
    </div>
  );
};
export const CardScaningEntryMain = ({ screenFlag }) => {
  return (
    <ClearCacheProvider>
      <PhotoSignEntry key={screenFlag} screenFlag={screenFlag} />
    </ClearCacheProvider>
  );
};
