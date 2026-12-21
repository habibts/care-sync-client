import type { Metadata } from "next";
import { ArrowUpRight, Clock, Mail, MapPin, Phone, Siren } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact & Support",
  description:
    "Send CareSync a message, open a support ticket, call our hotline, or find emergency numbers and our office on the map.",
};

const helplines = [
  { number: siteConfig.emergencyPhone, label: "Ambulance, fire and police" },
  { number: "16263", label: "Shastho Batayon, government health line" },
];

const { lat, lng } = siteConfig.map;
// OpenStreetMap's embed needs no API key. The box sets how far the map is zoomed in.
const mapBox = [lng - 0.006, lat - 0.003, lng + 0.006, lat + 0.003].map((n) => n.toFixed(4));
const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${mapBox.join(",")}&layer=mapnik&marker=${lat},${lng}`;
const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact & support"
        title="Talk to the CareSync team"
        description="Ask a question, report a problem with a booking or payment, or call us directly."
      />

      <section className="py-16" aria-label="Contact options">
        <div className="container-page grid items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
          <ContactForm />

          <div className="grid gap-5">
            {/* Emergency numbers come first: they matter most */}
            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
              <h2 className="flex items-center gap-2.5 text-lg font-semibold">
                <Siren className="size-5 text-destructive" aria-hidden="true" /> In an emergency
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Don&apos;t wait for a reply from us. Call one of these numbers or go to the nearest
                hospital.
              </p>
              <ul className="mt-4 divide-y divide-destructive/20">
                {helplines.map((line) => (
                  <li key={line.number} className="flex items-center gap-4 py-3 last:pb-0">
                    <a
                      href={`tel:${line.number}`}
                      className="w-20 shrink-0 font-heading text-2xl font-bold text-destructive hover:underline"
                    >
                      {line.number}
                    </a>
                    <span className="text-sm">{line.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border bg-card p-6 shadow-sm">
              <h2 className="text-lg font-semibold">Support hotline</h2>
              <ul className="mt-4 space-y-4 text-sm">
                <li className="flex gap-3">
                  <Phone className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  <a
                    href={`tel:${siteConfig.supportPhone.replace(/[^+\d]/g, "")}`}
                    className="font-medium hover:text-primary hover:underline"
                  >
                    {siteConfig.supportPhone}
                  </a>
                </li>
                <li className="flex gap-3">
                  <Clock className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  {siteConfig.supportHours}
                </li>
                <li className="flex gap-3">
                  <Mail className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  <a
                    href={`mailto:${siteConfig.supportEmail}`}
                    className="font-medium break-all hover:text-primary hover:underline"
                  >
                    {siteConfig.supportEmail}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="office-title">
        <div className="container-page">
          <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
            <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="office-title" className="text-lg font-semibold">
                  Visit our office
                </h2>
                <p className="mt-1 flex items-start gap-2 text-sm text-muted-foreground">
                  <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {siteConfig.address}
                </p>
              </div>
              <Button variant="outline" size="lg" className="shrink-0" asChild>
                <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
                  Get directions <ArrowUpRight />
                </a>
              </Button>
            </div>
            <iframe
              src={mapUrl}
              title={`Map showing the CareSync office at ${siteConfig.address}`}
              loading="lazy"
              className="block h-80 w-full border-t sm:h-96"
            />
          </div>
        </div>
      </section>
    </>
  );
}
