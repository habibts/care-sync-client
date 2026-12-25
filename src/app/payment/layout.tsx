import type { Metadata } from "next";
import { PageContent } from "@/components/layout/page-content";

// Stripe sends patients back to these pages. They are private, so search engines stay out.
export const metadata: Metadata = { robots: { index: false } };
export const dynamic = "force-dynamic";

export default function PaymentLayout({ children }: { children: React.ReactNode }) {
  return (
    <section className="container-page pt-12 sm:pt-20">
      <PageContent>{children}</PageContent>
    </section>
  );
}
