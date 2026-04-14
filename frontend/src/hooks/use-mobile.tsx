import * as React from "react";

// Used by the sidebar to decide between “fixed sidebar” vs “sheet overlay”.
// In the Lovable preview pane, widths can be narrower than 768px even on desktop,
// which causes an overlay sidebar and makes the layout look like it's overlapping.
// 640px keeps true phones in the “mobile” experience while avoiding overlap in preview/tablet widths.
const MOBILE_BREAKPOINT = 640;

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return !!isMobile;
}
