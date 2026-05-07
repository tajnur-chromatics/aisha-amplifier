import * as React from "react";

const DRAWER_MODE_BREAKPOINT = 1600;

export function useIsDrawerMode() {
  const [isDrawerMode, setIsDrawerMode] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${DRAWER_MODE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsDrawerMode(window.innerWidth < DRAWER_MODE_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    setIsDrawerMode(window.innerWidth < DRAWER_MODE_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return !!isDrawerMode;
}
