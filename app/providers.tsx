"use client";

import type { ReactNode } from "react";
import ReduxProvider from "./store/provider";

export function Providers({ children }: Readonly<{ children: ReactNode }>) {
  return <ReduxProvider>{children}</ReduxProvider>;
}
