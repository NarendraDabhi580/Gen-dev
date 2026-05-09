import { makeStyles } from "@mui/styles";

export const useStyles = makeStyles((theme: any) => ({
  heading_user_img: {
    width: "40px",
    height: "40px",
    // cursor: "pointer",
  },
  heading_user_img_border: {
    border: "2px dashed var(--theme-color3)",
    borderRadius: "50%",
    padding: "4px",
  },
  logo: {
    height: "38px",
  },
}));
