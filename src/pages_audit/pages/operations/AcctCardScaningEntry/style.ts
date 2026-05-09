import { Theme, SxProps, Box, Typography } from "@mui/material";
import { makeStyles } from "@mui/styles";
import styled from "styled-components";

export const useTypeStyles = makeStyles((theme: Theme) => ({
  root: {
    paddingLeft: theme.spacing(1.5),
    paddingRight: theme.spacing(1.5),
    background: "var(--theme-color5)",
  },
  title: {
    flex: "1 1 100%",
    color: "var(--white)",
    letterSpacing: "1px",
    fontSize: "1.2rem",
  },
  refreshiconhover: {},
  paper: {
    padding: theme.spacing(1),
    height: "100%",
    borderRadius: "10px",
  },
  tableCell: {
    padding: theme.spacing(0.5),
  },
  boldText: {
    fontWeight: 800,
    color: "var(--theme-color3) !important",
    fontSize: "13px",
  },
  tableRow: {
    "&:last-child td, &:last-child th": { border: 0 },
  },
  printHidden: {
    "@media print": {
      display: "none !important",
    },
  },

  tableContainer: {
    flex: "0 0 25%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    margin: "0 8px",
    height: "90%",
    padding: "0 10px",
    "@media (max-width: 1024px)": {
      flex: "0 0 auto",
      width: "100%",
      margin: "8px 0",
      height: "300px",
    },
  },

  imgSecPaper: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    overflow: "hidden",
    height: "100%",
    padding: "0 10px 10px 10px",
    "@media (max-width: 1024px)": {
      flex: "0 0 auto",
      width: "100%",
      margin: "8px 0",
      height: "370px",
    },
  },

  imgContainer: {
    flex: "1 1 90%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    background: "var(--theme-color4)",
    "@media (max-width: 1024px)": {
      height: "100%",
    },
  },

  img: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
    cursor: "zoom-in",
  },

  imgLabel: {
    textAlign: "center",
    flex: "0 0 10%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  contentContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "97%",
    height: "250px",
    flexDirection: "row",
    "@media (max-width: 1024px)": {
      flexDirection: "column",
      height: "auto",
    },
  },

  rowNumberBox: {
    border: "2px solid var(--theme-color3)",
    height: "20px",
    width: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginRight: "8px",
  },
}));
export const imageBoxStyles = {
  container: (blob?: string | null): SxProps<Theme> => ({
    width: 400,
    height: 250,
    border: "2px dashed #9e9e9e",
    borderRadius: 3,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    bgcolor: blob ? "#fff" : "linear-gradient(135deg, #fafafa, #f5f5f5)",
    boxShadow: 2,
    overflow: "hidden",
    cursor: blob ? "default" : "not-allowed",
    transition: "all 0.3s ease-in-out",
    "&:hover": {
      transform: blob ? "scale(1.02)" : "none",
      boxShadow: blob ? 6 : 2,
    },
  }),

  image: {
    maxWidth: "100%",
    maxHeight: "100%",
    objectFit: "contain",
  } as SxProps<Theme>,

  icon: {
    fontSize: 50,
    color: "secondary",
    mb: 1,
  } as SxProps<Theme>,
};

export const photoSignBlockStyles: any = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    width: "100%",
  } as SxProps<Theme>,

  tabs: {
    borderBottom: 1,
    borderColor: "divider",
  } as SxProps<Theme>,

  contentWrapper: {
    display: "flex",
    flexDirection: "row",
    gap: 2,
    alignItems: "flex-start",
    "@media (max-width:1024px)": {
      flexDirection: "column",
      alignItems: "center",
    },
  } as SxProps<Theme>,

  imageBoxWrapper: {
    // flex: "0 0 40%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    "@media (max-width:1024px)": {
      width: "100%",
    },
  } as SxProps<Theme>,

  buttonsWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: 1.5,
    justifyContent: "flex-start",
    "@media (max-width:1024px)": {
      width: "100%",
      alignItems: "center",
    },
  } as SxProps<Theme>,
};
export const ScrollableContainer = styled(Box)<{ height?: string }>`
  height: ${({ height }) => height || "30vh"};
  overflow-y: auto;
`;

export const FixedContainer = styled.div<{ height: string }>`
  display: flex;
  flex-direction: column;
  height: ${(props) => props.height};
  flex-shrink: 0;
`;
