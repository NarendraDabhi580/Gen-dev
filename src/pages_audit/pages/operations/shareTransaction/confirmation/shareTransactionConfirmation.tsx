import { CUSTOM_SCREEN_FLAG } from "components/utilFunction/constant";
import ConfirmationGridWrapper from "pages_audit/pages/confirmations";
import React from "react";

const ShareTransactionConfirmation = () => {
  return (
    <>
      <ConfirmationGridWrapper
        screenFlag={CUSTOM_SCREEN_FLAG.SHARE_TRANSACTION}
      />
    </>
  );
};

export default ShareTransactionConfirmation;
