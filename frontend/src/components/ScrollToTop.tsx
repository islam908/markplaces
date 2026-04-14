import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

export const ScrollToTop = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    // Only scroll to top on PUSH (new navigation), not on POP (back/forward)
    if (navigationType === "PUSH") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
    // On POP: let browser restore previous scroll position automatically
  }, [pathname, navigationType]);

  return null;
};
