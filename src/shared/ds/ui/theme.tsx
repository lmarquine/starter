"use client";
import { type CSSProperties, createContext, type ReactNode, useContext, useState } from "react";
export type ThemeProps = {
  brand?: string;
  mode?: "light" | "dark" | "system";
  density?: "compact" | "comfortable" | "spacious";
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
};
const PortalContext = createContext<HTMLElement | null>(null);
export const usePortalContainer = () => useContext(PortalContext);
export function ThemeRoot({
  brand = "web2view",
  mode = "light",
  density = "comfortable",
  children,
  className,
  style,
}: ThemeProps) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <div
      ref={setContainer}
      className={["w2v-theme", className].filter(Boolean).join(" ")}
      data-brand={brand}
      data-theme={mode}
      data-density={density}
      style={style}
    >
      <PortalContext.Provider value={container}>{children}</PortalContext.Provider>
    </div>
  );
}
