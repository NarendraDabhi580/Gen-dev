import { GradientButton } from "@acuteinfo/common-base";
import { t } from "i18next";

const HeaderButtonGroup = ({ buttons }: { buttons: any[] }) => {
  if (!buttons || buttons.length === 0) return null;

  return (
    <>
      {buttons.map((btn, index) => {
        if (btn && btn.hide) return null;
        const { hide, label, ...rest } = btn || {};
        return (
          <GradientButton
            key={index}
            {...rest}
            onClick={btn?.onClick}
            disabled={btn?.disabled}
            shortcut={btn?.shortcut}
            eventKey={btn?.eventKey}
          >
            {t(label)}
          </GradientButton>
        );
      })}
    </>
  );
};

export default HeaderButtonGroup;
