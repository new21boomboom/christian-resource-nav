"use client";

import { createContext, useContext } from "react";
import { defaultLocale, type Locale } from "./locales";
import { publicText } from "./messages";

const LocaleContext = createContext<Locale>(defaultLocale);
export const LocaleProvider = LocaleContext.Provider;

export function useLocale() {
  return useContext(LocaleContext);
}

export function usePublicText() {
  return publicText(useLocale());
}
