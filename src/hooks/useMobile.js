// hooks/useMobile.js
// Returns true when the viewport is 768px or narrower.
// Components use this to switch between the two-column desktop layout
// and the single-column slide-between-views mobile layout.

import { useState, useEffect } from "react";

export function useMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  return isMobile;
}
