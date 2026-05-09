import * as Icons from "@mui/icons-material";

interface CustomTabLabelProps {
  IconName: string;
  isSidebarExpanded: boolean;
  tabLabel: string;
  subtext: string;
}

const CustomTabLabel = ({
  IconName,
  isSidebarExpanded,
  tabLabel,
  subtext,
}: CustomTabLabelProps) => {
  const ApiIcon = Icons[IconName] ?? Icons["HowToReg"];
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        textTransform: "capitalize",
      }}
    >
      <div className="toggle_icon_container">
        <ApiIcon fontSize="large" />
      </div>
      <div
        className="toggle_text_container"
        style={{
          display: isSidebarExpanded ? "block" : "none",
          transition: "width 0.4s, display 0.4s",
          transitionDelay: "0.5s",
        }}
      >
        <h4 style={{ margin: 0 }}>{tabLabel}</h4>
        {subtext.length > 0 && <p style={{ margin: 0 }}>{subtext}</p>}
      </div>
    </div>
  );
};

export default CustomTabLabel;
