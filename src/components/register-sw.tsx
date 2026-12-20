"use client";

import { useEffect } from "react";

// Registers the app-shell service worker (production only, so dev reloads are never cached).
export function RegisterSw() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => { /* app works without it */ });
  }, []);
  return null;
}
