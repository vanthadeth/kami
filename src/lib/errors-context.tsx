"use client";

import { createContext, useContext } from "react";
import { ERRORS_EN, localizeError, type ErrorStrings } from "./errors";

const Ctx = createContext<{ lang: string; table: ErrorStrings }>({ lang: "en", table: ERRORS_EN });

export function ErrorsContext({ lang, table, children }: { lang: string; table: ErrorStrings; children: React.ReactNode }) {
  return <Ctx.Provider value={{ lang, table }}>{children}</Ctx.Provider>;
}

// const localize = useLocalizeError();  ...  setErr(localize(result.error));
export function useLocalizeError() {
  const { lang, table } = useContext(Ctx);
  return (message: string) => localizeError(message, lang, table);
}
