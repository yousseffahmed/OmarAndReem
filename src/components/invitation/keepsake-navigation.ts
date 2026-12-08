"use client";

import { createContext } from "react";

export const KeepsakeNavigation = createContext<{ visit: (origin: { x: number; y: number }) => void; returnToInvitation: () => void }>({
  visit: () => {},
  returnToInvitation: () => {},
});
