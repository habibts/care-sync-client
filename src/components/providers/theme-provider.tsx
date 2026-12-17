"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * Adds the `dark` class to <html> and remembers the user's choice in
 * localStorage, so the selected theme survives page reloads.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
