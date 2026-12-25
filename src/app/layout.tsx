import { Suspense } from "react";
import type { Metadata } from "next";
import { Anek_Bangla, Source_Sans_3 } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { PageContent } from "@/components/layout/page-content";
import { PageProgress } from "@/components/layout/page-progress";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

// Body text: Source Sans 3, easy to read in long passages, forms and tables.
// Headings: Anek Bangla, drawn for Bangla and Latin together, so ৳ matches the numbers beside it.
const bodyFont = Source_Sans_3({ variable: "--font-body", subsets: ["latin"] });
const displayFont = Anek_Bangla({ variable: "--font-display", subsets: ["latin", "bengali"] });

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
      className={`${bodyFont.variable} ${displayFont.variable}`}
    >
      <body className="flex min-h-dvh flex-col antialiased">
        <ThemeProvider>
          <TooltipProvider>
            {/* It reads the address, which pages built in advance only know in the browser */}
            <Suspense>
              <PageProgress />
            </Suspense>
            <Navbar />
            <main className="flex-1">
              <PageContent>{children}</PageContent>
            </main>
            <Footer />
            <Toaster position="top-center" />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
