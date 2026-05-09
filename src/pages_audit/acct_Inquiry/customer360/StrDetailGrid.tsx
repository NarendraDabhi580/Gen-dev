import { Dialog } from "@mui/material";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  ActionTypes,
  GridMetaDataType,
  GridWrapper,
} from "@acuteinfo/common-base";
import { AuthContext } from "pages_audit/auth";
import { StrDetailGridMetaData } from "./StrDetailGridMetaData";
import { getStrDetailGrid } from "../api";
import { useMutation } from "react-query";

export const StrDetailGrid = ({ open, data, onClose }) => {
  const actions: ActionTypes[] = [
    {
      actionName: "close",
      actionLabel: "Close",
      multiple: undefined,
      rowDoubleClick: false,
      alwaysAvailable: true,
    },
  ];
  const [girdData, setGridData] = useState<any>();

  const myGridRef = useRef<any>(null);
  const { authState } = useContext(AuthContext);

  const strDetailMutation = useMutation(getStrDetailGrid, {
    onSuccess(data, variables, context) {
      setGridData(data ?? []);
    },
  });

  useEffect(() => {
    if (open && data?.CUSTOMER_ID) {
      strDetailMutation.mutate({
        CUSTOMER_ID: data?.CUSTOMER_ID,
        COMP_CD: authState?.companyID,
      });
    }
  }, [data?.CUSTOMER_ID]);

  const setCurrentAction = useCallback((data) => {
    if (data.name === "close") {
      onClose();
    }
  }, []);

  return (
    <Dialog
      open={open}
      fullWidth
      maxWidth="xl"
      PaperProps={{
        style: { width: "100%", padding: "7px" },
      }}
    >
      <GridWrapper
        key={"parameterdata"}
        finalMetaData={StrDetailGridMetaData as GridMetaDataType}
        data={girdData ?? []}
        setData={setGridData}
        actions={actions}
        setAction={setCurrentAction}
        ref={myGridRef}
      />
    </Dialog>
  );
};
