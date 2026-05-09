import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const RedirectComponent = ({ isValidURL }) => {
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    if (location.pathname === "/EnfinityCore") {
      navigate("/EnfinityCore/dashboard");
      // } else if (!isValidURL) {
      //   navigate("/error");
    } else {
      navigate(location.pathname);
    }
  }, [navigate, location.pathname]);
  return null;
};

export default RedirectComponent;
