import { useState } from "react";
import CloseScreen from "../appBar/closeScreen";
import AcctEnqwrapper from "../components/AccEnqWrapper";
import { QuickView } from "../appBar/quickView";
import { NotificationApp } from "../appBar/notification/notification";
import MoreMenu from "../components/MoreMenu";
import { useMediaQuery } from "@mui/system";

export const useAppbarOptionalComponents = ({
  location,
  setIsOpenAcctInq,
  setLogoutOpen,
}) => {
  const above1300 = useMediaQuery("(min-width:1300px)");
  const [acctInq, setAcctInq] = useState(false);

  return above1300
    ? [
        {
          Component:
            location.pathname.includes("dashboard") ||
            location.pathname.includes("all-screens")
              ? () => null
              : CloseScreen,
        },
        {
          Component: AcctEnqwrapper,
          props: {
            open: acctInq,
            setAcctInq,
          },
        },
        { Component: QuickView },
        { Component: NotificationApp },
      ]
    : [
        {
          Component: MoreMenu,
          props: {
            setIsOpenAcctInq,
            setLogoutOpen,
          },
        },
      ];
};
