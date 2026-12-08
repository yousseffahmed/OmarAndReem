"use client";

import { createContext } from "react";

export const KeepsakeNavigation = createContext({
  visit: () => {},
  returnToInvitation: () => {},
});
