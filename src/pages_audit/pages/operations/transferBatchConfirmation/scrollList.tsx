import React, { useCallback, useEffect, useRef } from "react";
import {
  ActionTypes,
  Alert,
  FormWrapper,
  GradientButton,
  GridMetaDataType,
  GridWrapper,
  MetaDataType,
  queryClient,
  usePopupContext,
} from "@acuteinfo/common-base";
import { AppBar, Box, Dialog } from "@mui/material";
import { useMutation } from "react-query";
import { getScrollListData } from "./api";
import { scrollListMetadataData } from "./scrollListGridMetadata";
import { t } from "i18next";
import { transFormMetaData } from "./scrollListFormMetadata";

const ScrollList = ({
  setIsOpenScrollList,
  handleDeletByScroll,
  batchdata,
}) => {
  const [flag, setFlag] = React.useState<any>("C");
  const formRef = useRef<any>(null);
  const myGridRef = useRef<any>(null);
  const { MessageBox } = usePopupContext();

  const actions: ActionTypes[] = [
    // {
    //   actionName: "scrollDelete",
    //   actionLabel: "Scroll Delete",
    //   multiple: false,
    //   rowDoubleClick: false,
    //   alwaysAvailable: false,
    // },
    {
      actionName: "ok",
      actionLabel: "Ok",
      multiple: false,
      rowDoubleClick: true,
      alwaysAvailable: false,
    },
  ];

  const scrollData: any = useMutation("getScrollListData", getScrollListData);

  useEffect(() => {
    scrollData.mutate({
      CONFIRMED: "0",
    });
    return () => {
      queryClient.removeQueries(["getScrollListData"]);
    };
  }, []);

  const setCurrentAction = useCallback(
    (data) => {
      if (data?.name === "scrollDelete") {
        // setIsOpenScrollList(false);
        // let filterData;
        // setTimeout(() => {
        //   handleDeletByScroll(data?.rows?.[0]?.data?.SCROLL1, filterData);
        // }, 1000);
      } else if (data?.name === "ok") {
        batchdata.mutate({
          COMP_CD: data?.rows?.[0]?.data?.ENTERED_COMP_CD,
          BRANCH_CD: data?.rows?.[0]?.data?.ENTERED_BRANCH_CD,
          SCROLL1: data?.rows?.[0]?.data?.SCROLL1,
        });
        setIsOpenScrollList(false);
      }
    },
    [scrollData]
  );

  useEffect(() => {
    const handleKeyDown = async (e) => {
      let formData: any = await formRef?.current?.getFieldData();
      if (e.key === "Enter" && formData?.INPUT_SCROLL?.trim() !== "") {
        formRef?.current?.handleSubmit({ preventDefault: () => {} }, "Save");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <Dialog
      open={true}
      fullWidth={true}
      PaperProps={{
        style: {
          maxWidth: "1000px",
          height: "auto",
        },
      }}
    >
      {scrollData?.isError && (
        <AppBar position="relative" color="primary">
          <Alert
            severity="error"
            errorMsg={scrollData?.error?.error_msg ?? "Unknow Error"}
            errorDetail={scrollData?.error?.error_detail ?? ""}
            color="error"
          />
        </AppBar>
      )}
      <FormWrapper
        key={`trasCnf-searchForm`}
        metaData={transFormMetaData as MetaDataType}
        initialValues={{}}
        enableEnterToFocus={false}
        onSubmitHandler={async (data: any, displayData, endSubmit) => {
          endSubmit(true);
          let result = await myGridRef?.current?.cleanData?.();
          if (Array.isArray(result) && result?.length) {
            const findScroll = result.find(
              (item) => item.SCROLL1 === data?.INPUT_SCROLL
            );

            const isNotBlank = Object.keys(findScroll ?? {}).length > 0;

            if (isNotBlank) {
              setIsOpenScrollList(false);
              batchdata.mutate({
                COMP_CD: findScroll?.ENTERED_COMP_CD,
                BRANCH_CD: findScroll?.ENTERED_BRANCH_CD,
                SCROLL1: findScroll?.SCROLL1,
              });
            } else {
              MessageBox({
                messageTitle: "CheckEnteredScroll",
                message: t("ScrollNotFound", {
                  ScrollNumber: data?.INPUT_SCROLL ?? "",
                }),
                defFocusBtnName: "Ok",
                icon: "ERROR",
              });
            }
          }
        }}
        formStyle={{}}
        ref={formRef}
        onFormButtonClickHandel={(id, dependent) => {
          let inputValue = dependent?.INPUT_SCROLL?.value?.trim() !== "";
          if (id === "Ok" && inputValue) {
            formRef?.current?.handleSubmit(
              { preventDefault: () => {} },
              "Save"
            );
          }
        }}
      >
        {({ isSubmitting, handleSubmit }) => (
          <>
            {flag === "P" ? (
              <GradientButton
                onClick={() => {
                  setFlag("C");
                  scrollData.mutate({
                    CONFIRMED: "0",
                  });
                }}
              >
                {t("viewPending")}
              </GradientButton>
            ) : (
              <GradientButton
                onClick={() => {
                  setFlag("P");
                  scrollData.mutate({
                    CONFIRMED: "Y",
                  });
                }}
                shortcut="alt"
                eventKey="c"
              >
                {t("viewConfirmed")}
              </GradientButton>
            )}

            <GradientButton
              onClick={() => setIsOpenScrollList(false)}
              shortcut="alt"
              eventKey="x"
            >
              {t("Close")}
            </GradientButton>
          </>
        )}
      </FormWrapper>
      <Box sx={{ padding: "10px" }}>
        <GridWrapper
          key={`trancCnf-scrollDetail`}
          finalMetaData={scrollListMetadataData as GridMetaDataType}
          data={scrollData?.data ?? []}
          setData={() => {}}
          loading={scrollData?.isLoading}
          actions={actions}
          hideHeader
          ref={myGridRef}
          setAction={setCurrentAction}
        />
      </Box>
    </Dialog>
  );
};

export default ScrollList;
