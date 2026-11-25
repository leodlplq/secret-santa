"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      theme="light"
      position="top-center"
      toastOptions={{
        style: {
          background: "#ffffff",
          border: "1px solid #e2dad0",
          color: "#14231b",
          fontFamily: "var(--font-sans)",
        },
      }}
    />
  );
}
