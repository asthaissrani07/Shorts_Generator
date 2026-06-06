"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";

const lightTheme = {
  variables: {
    colorPrimary: "#7c3aed",
    colorBackground: "#ffffff",
    colorInputBackground: "#f4f4f5",
    colorInputText: "#18181b",
    colorText: "#18181b",
  },
};

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider appearance={lightTheme}>
      {children}
      <Toaster theme="light" position="top-right" richColors />
    </ClerkProvider>
  );
}
