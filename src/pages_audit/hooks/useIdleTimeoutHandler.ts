import { useEffect, useState } from "react";

export const useIdleTimeoutHandler = (idleTimer: any) => {
  const [countdownMessage, setCountdownMessage] = useState("");
  const [blinker, setBlinker] = useState(0);
  const [openTimeoutDlg, setOpenTimeoutDlg] = useState(false);

  useEffect(() => {
    if (!idleTimer) return;
    const updateCountdown = () => {
      const remainingTime = idleTimer.getRemainingTime();
      const remainingSeconds = Math.floor(remainingTime / 1000);
      if (remainingSeconds <= 30 && remainingSeconds > 0) {
        setCountdownMessage(
          `Your session will time out in ${remainingSeconds} seconds`
        );
        setBlinker((prev) => prev + 1);
        setOpenTimeoutDlg(true);
      } else {
        setCountdownMessage("");
        setBlinker(0);
        setOpenTimeoutDlg(false);
      }
    };
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [idleTimer]);

  return { countdownMessage, blinker, openTimeoutDlg };
};
