import type { Metadata } from "next";
import { Geist, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { PreviewNavbar } from "@/components/layout/preview-navbar";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

// Body text: Geist (clean, readable). Headings: Plus Jakarta Sans (friendly, modern).
const bodyFont = Geist({ variable: "--font-body", subsets: ["latin"] });
const displayFont = Plus_Jakarta_Sans({ variable: "--font-display", subsets: ["latin"] });
const monoFont = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "CareSync — Next-Gen Telehealth & Specialist Care",
    template: "%s | CareSync",
  },
  description:
    "Find verified specialists, book guaranteed consultation slots, pay securely, and get AI-guided health triage — in person or online.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: next-themes sets the `dark` class before React loads.
    // The font variables sit on <html> because globals.css applies the font there
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bodyFont.variable} ${displayFont.variable} ${monoFont.variable}`}
    >
      <body className="flex min-h-dvh flex-col antialiased">
        <ThemeProvider>
          <TooltipProvider>
            {/* TODO (auth step): use <Navbar> with the user from the Better Auth session */}
            <PreviewNavbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <Toaster richColors position="top-center" />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
