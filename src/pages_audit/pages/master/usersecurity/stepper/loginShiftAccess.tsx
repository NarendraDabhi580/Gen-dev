import { Fragment, forwardRef, useContext, useRef, useEffect } from "react";
import { editloginShift, loginShift } from "./metaData/metaDataForm";
import { SecurityContext } from "../context/SecuityForm";
import { AuthContext } from "pages_audit/auth";
import { useQuery } from "react-query";
import * as API from "./api/api";
import { LinearProgress } from "@mui/material";
import {
  usePopupContext,
  SubmitFnType,
  extractMetaData,
  utilFunction,
  FormWrapper,
  MetaDataType,
  Alert,
} from "@acuteinfo/common-base";
import { t } from "i18next";

const LoginShift = forwardRef<any, any>(
  ({ username, flag, Modes, setModes, byPass }, ref) => {
    const byPassRef = useRef(false);
    const { MessageBox } = usePopupContext();
    const Usernames = username?.USER_NAME;
    const { authState } = useContext(AuthContext);
    const { userState, setActiveStep, dispatchCommon } =
      useContext(SecurityContext);
    const Username = userState.formData?.USER_NAME;
    const {
      data: APIData,
      isLoading,
      isFetching,
      isError,
      error,
      refetch,
    } = useQuery<any, any>(["getLoginShiftAccess", Username], () => {
      if (flag === "editMode") {
        return API.getLoginShiftAccess({
          userid: Usernames,
          comp_cd: authState?.companyID,
        });
      }
    });

    useEffect(() => {
      byPassRef.current = byPass;
    }, [byPass]);

    const onSubmitHandler: SubmitFnType = (
      data: any,
      displayData,
      endSubmit,
      setFieldError,
      actionFlag
    ) => {
      endSubmit(true);
      if (flag === "addMode") {
        const updatedData = {
          DETAILS_DATA: {
            isNewRow:
              Array.isArray(data?.LOGINSHIFT) && data.LOGINSHIFT.length > 0
                ? data.LOGINSHIFT?.map((item) => ({
                    USER_NAME: Username,
                    COMP_CD: authState?.companyID,
                    SHIFT_TRAN_CD: item?.SHIFT_TRAN_CD,
                    START_TIME: item?.START_TIME,
                    END_TIME: item?.END_TIME,
                    ACTIVE: item?.ACTIVE ? "Y" : "N",
                  }))
                : [],
            isUpdatedRow: [],
            isDeleteRow: [],
          },
        };
        dispatchCommon("commonType", {
          grid4: updatedData,
        });
      } else if (flag === "editMode") {
        let newData = data?.EDITLOGINSHIFT ?? [];
        dispatchCommon("commonType", {
          oldData4: newData,
        });
        const newDatafilter = Array?.isArray(data?.EDITLOGINSHIFT)
          ? data?.EDITLOGINSHIFT?.map((item) => ({
              USER_NAME: Usernames ?? "",
              COMP_CD: authState?.companyID ?? "",
              SHIFT_TRAN_CD: item?.SHIFT_TRAN_CD ?? "",
              SR_CD: String(item?.DATA) ?? "",
              DESCRIPTION: item?.DESCRIPTION ?? "",
              ACTIVE: item?.ACTIVE === true || item?.ACTIVE === "Y" ? "Y" : "N",
            }))
          : [];
        const oldData = Array.isArray(APIData)
          ? APIData.map((item) => ({
              USER_NAME: item.USER_NAME ?? "",
              COMP_CD: item.COMP_CD ?? "",
              SHIFT_TRAN_CD: item.SHIFT_TRAN_CD ?? "",
              SR_CD: item.SR_CD ?? "",
              DESCRIPTION: item.DESCRIPTION ?? "",
              ACTIVE: item?.ACTIVE === true || item?.ACTIVE === "Y" ? "Y" : "N",
            }))
          : [];
        const upd = utilFunction.transformDetailDataForDML(
          oldData ?? [],
          newDatafilter ?? [],
          ["SR_CD"]
        );
        dispatchCommon("commonType", {
          grid4: upd,
        });
      }
      if (!byPassRef.current) {
        setActiveStep(actionFlag);
      }
    };
    let metaData = flag === "addMode" ? loginShift : editloginShift;
    const combinedData =
      flag === "editMode" && userState?.oldData4?.length > 0
        ? userState?.oldData4?.map((item) => ({
            ...item,
            ACTIVE:
              item?.ACTIVE === "Y"
                ? true
                : item?.ACTIVE === "N"
                ? false
                : item?.ACTIVE ?? "",
          }))
        : APIData;
    const MainData =
      flag === "addMode" && userState?.grid4?.DETAILS_DATA?.isNewRow?.length > 0
        ? [...userState?.grid4?.DETAILS_DATA?.isNewRow]
        : [];
    return (
      <Fragment>
        {isLoading && <LinearProgress color="secondary" />}
        {isError && (
          <Alert
            severity="error"
            errorMsg={error?.error_msg ?? t("Somethingwenttowrong")}
            errorDetail={error?.error_detail}
            color="error"
          />
        )}
        <FormWrapper
          key={"LoginShift" + combinedData + MainData + Modes}
          metaData={extractMetaData(metaData, Modes) as MetaDataType}
          displayMode={Modes}
          initialValues={
            flag === "editMode"
              ? { EDITLOGINSHIFT: combinedData }
              : { LOGINSHIFT: MainData }
          }
          onSubmitHandler={onSubmitHandler}
          formStyle={{ minHeight: "calc(-322px + 100vh)" }}
          formState={{ MessageBox: MessageBox, flag: flag }}
          ref={ref}
        ></FormWrapper>
      </Fragment>
    );
  }
);

export default LoginShift;
