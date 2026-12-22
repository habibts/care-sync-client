import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/contact-form";
import { PageHeader } from "@/components/shared/page-header";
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
        title="Contact and support"
        description="Ask a question, report a problem with a booking or payment, or call us directly."
      />

      <section
        className="container-page grid items-start gap-6 lg:grid-cols-[1.7fr_1fr]"
        aria-label="Contact options"
      >
        <div className="surface animate-enter p-5 sm:p-8">
          <ContactForm />
        </div>

        <div className="grid animate-enter gap-6 [animation-delay:120ms] sm:grid-cols-2 lg:grid-cols-1">
          {/* Emergency numbers come first: they matter most */}
          <div className="rounded-xl border border-destructive/25 bg-destructive/8 p-5 sm:p-6">
            <h2 className="text-xl text-destructive">In an emergency</h2>
            <p className="mt-1.5 text-sm text-pretty">
              Don&apos;t wait for a reply from us. Call one of these numbers or go to the nearest
              hospital.
            </p>
            <ul className="mt-4 space-y-2.5">
              {helplines.map((line) => (
                <li key={line.number} className="flex items-baseline gap-4">
                  <a
                    href={`tel:${line.number}`}
                    className="w-20 shrink-0 rounded-sm font-heading text-2xl font-semibold text-destructive tabular-nums outline-none hover:underline focus-visible:ring-2 focus-visible:ring-destructive"
                  >
                    {line.number}
                  </a>
                  <span className="text-sm">{line.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface p-5 sm:p-6">
            <h2 className="text-xl">Support hotline</h2>
            <p className="mt-1.5">
              <a
                href={`tel:${siteConfig.supportPhone.replace(/[^+\d]/g, "")}`}
                className="rounded-sm font-heading text-2xl font-semibold tabular-nums outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                {siteConfig.supportPhone}
              </a>
            </p>
            <p className="text-muted-foreground">{siteConfig.supportHours}</p>
            <p className="mt-3">
              <a href={`mailto:${siteConfig.supportEmail}`} className="text-link break-all">
                {siteConfig.supportEmail}
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className="container-page mt-16 sm:mt-24" aria-labelledby="office-title">
        <div className="flex flex-col gap-2 border-t pt-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="office-title" className="text-2xl">
              Our office
            </h2>
            <p className="mt-1">{siteConfig.address}</p>
          </div>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link w-fit shrink-0"
          >
            Get directions
          </a>
        </div>
        <iframe
          src={mapUrl}
          title={`Map showing the CareSync office at ${siteConfig.address}`}
          loading="lazy"
          className="mt-6 block h-80 w-full rounded-xl border shadow-card sm:h-96"
        />
      </section>
    </>
  );
}
