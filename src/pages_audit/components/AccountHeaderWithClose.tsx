import { GradientButton } from "@acuteinfo/common-base";
import { t } from "i18next";

const AccountHeaderWithClose = ({ onClose, label }) => (
  <div
    className="AcctTab"
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      zIndex: "-1",
    }}
  >
    {label}
    <GradientButton onClick={onClose} color="primary">
      {t("close")}
    </GradientButton>
  </div>
);

export default AccountHeaderWithClose;
