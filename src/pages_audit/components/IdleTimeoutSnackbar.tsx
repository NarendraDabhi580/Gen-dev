import { Snackbar, Alert, Typography } from "@mui/material";

export const IdleTimeoutSnackbar = ({ open, blinker, countdownMessage }) => {
  if (!open) return null;

  return (
    <Snackbar
      open={open}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
    >
      <Alert
        severity="warning"
        sx={{
          fontWeight: "500",
          fontSize: "0.9rem",
          minWidth: "320px",
        }}
      >
        <Typography
          key={blinker}
          sx={{
            animation: "blink 1s step-start infinite",
            "@keyframes blink": { "50%": { opacity: 0.3 } },
          }}
        >
          {countdownMessage}
        </Typography>
      </Alert>
    </Snackbar>
  );
};
