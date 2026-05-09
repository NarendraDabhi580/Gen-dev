import { useContext, useEffect, useState } from "react";
import { useTheme } from "./ThemeProvider";
import { makeStyles } from "@mui/styles";
import { Theme, useMediaQuery } from "@mui/material";

// Existing Icons
import theme1Icon from "./svg/svg1.svg";
import theme2Icon from "./svg/svg2.svg";
import theme3Icon from "./svg/svg3.svg";
import theme4Icon from "./svg/svg4.svg";
import theme5Icon from "./svg/svg5.svg";
// New Icons
import theme6Icon from "./svg/image.png";
import theme7Icon from "./svg/image1.png";
import theme8Icon from "./svg/slate.jpg";
import theme9Icon from "./svg/forest.jpg";
import theme10Icon from "./svg/burgudy.jpg";

const useStyles = makeStyles((theme: Theme) => ({
  circleContainer: {
    display: "flex",
    // Responsive direction: vertical on small, horizontal on medium+
    flexDirection: "row",
    alignItems: "center",
    gap: "8px",
    padding: "4px",
    // Standard MUI breakpoint for small screens
    // ["@media (max-width:780px)"]: {
    //   flexDirection: "column",
    //   padding: "10px 4px",
    // },
  },
  circle: {
    borderRadius: "50%",
    border: "2px solid transparent",
    width: "30px",
    height: "30px",
    cursor: "pointer",
    transition: "transform 0.2s, border-color 0.2s",
    flexShrink: 0, // Prevents circles from squishing
    "&:hover": {
      transform: "scale(1.1)",
    },
  },
  selectedCircle: {
    border: "2px dashed #000",
    padding: "2px",
  },
}));

const DynamicTheme = () => {
  const { setTheme } = useTheme();
  const [selectedTheme, setSelectedTheme] = useState<string | null>(
    () => localStorage.getItem("selectedTheme") || "theme1"
  );
  const classes = useStyles();

  const themeList = [
    { id: "theme1", icon: theme1Icon, label: "Blue" },
    { id: "theme2", icon: theme2Icon, label: "Green" },
    { id: "theme3", icon: theme3Icon, label: "Pink" },
    { id: "theme4", icon: theme4Icon, label: "Azure" },
    { id: "theme5", icon: theme5Icon, label: "Gray" },
    { id: "theme6", icon: theme6Icon, label: "Amber" },
    { id: "theme7", icon: theme7Icon, label: "Purple" },
    { id: "theme8", icon: theme8Icon, label: "Slate" },
    { id: "theme9", icon: theme9Icon, label: "Forest" },
    { id: "theme10", icon: theme10Icon, label: "Burgundy" },
  ];

  useEffect(() => {
    if (selectedTheme) {
      setTheme(selectedTheme);
    }
  }, [selectedTheme, setTheme]);

  const handleThemeChange = (theme: string) => {
    setTheme(theme);
    setSelectedTheme(theme);
    localStorage.setItem("selectedTheme", theme);
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        flexDirection: "column",
      }}
    >
      <div className={classes.circleContainer}>
        {themeList.map((theme) => (
          <div
            key={theme.id}
            className={`${classes.circle} ${
              selectedTheme === theme.id ? classes.selectedCircle : ""
            }`}
            onClick={() => handleThemeChange(theme.id)}
            title={theme.label}
          >
            <img
              src={theme.icon}
              alt={theme.label}
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                objectFit: "cover", // Ensures images don't stretch
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default DynamicTheme;
