import { useEffect, useRef, useState } from "react";
import { useQuery } from "react-query";
import { getImageData } from "../auth/api";
import { isBase64 } from "components/utilFunction/function";
import { utilFunction } from "@acuteinfo/common-base";

export const useDashboardLogo = () => {
  const [dashboardLogoURL, setDashboardLogoURL] = useState<any | null>(null);
  const urlObj = useRef<any>(null);
  const { data: imageData, isLoading } = useQuery<any, any>(
    ["getLoginImageData"],
    () => getImageData()
  );

  useEffect(() => {
    if (imageData && !isLoading) {
      const logoUrl = imageData?.[0]?.DASHBOARD_APP_LOGO;
      if (isBase64(logoUrl)) {
        let blob = utilFunction.base64toBlob(logoUrl);
        urlObj.current =
          typeof blob === "object" && Boolean(blob)
            ? URL.createObjectURL(blob)
            : "";
        setDashboardLogoURL(urlObj.current);
      } else {
        setDashboardLogoURL(logoUrl);
      }
    }
  }, [imageData, isLoading]);

  return dashboardLogoURL;
};
