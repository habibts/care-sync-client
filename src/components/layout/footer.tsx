import Link from "next/link";
import { Mail, MapPin, Phone, ShieldAlert, Siren } from "lucide-react";
import { socialIconMap } from "@/components/icons/social-icons";
import { footerNav, siteConfig, socialLinks } from "@/lib/constants";
import { Logo } from "./logo";

const linkClass =
  "text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground";

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: ReadonlyArray<{ label: string; href: string }>;
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-4 space-y-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Site-wide footer: brand, quick links, contact, health disclaimer and copyright */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="print:hidden mt-24 border-t bg-muted/40">
      <div className="container-page py-14">
        {/* Health disclaimer: required by the assignment */}
        <div className="flex gap-3 rounded-2xl border border-warning/40 bg-warning/10 p-4 sm:items-center sm:p-5">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warning-foreground sm:mt-0" />
          <p className="text-sm leading-relaxed text-foreground/85">
            <span className="font-semibold text-foreground">Health disclaimer: </span>
            CareSync connects you with licensed specialists, but it is not an emergency service.
            AI Health Assistant suggestions are for guidance only and do not replace professional
            medical advice, diagnosis or treatment. In an emergency, call{" "}
            <a
              href={`tel:${siteConfig.emergencyPhone}`}
              className="font-semibold text-destructive underline-offset-4 hover:underline"
            >
              {siteConfig.emergencyPhone}
            </a>{" "}
            or go to the nearest hospital.
          </p>
        </div>

        {/* Small screens: brand and contact full width, the two link columns side by side */}
        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Verified specialists, guaranteed consultation slots and secure payments — in person
              or online, across Bangladesh.
            </p>
            <ul className="mt-6 flex gap-2" aria-label="CareSync on social media">
              {socialLinks.map((social) => {
                const Icon = socialIconMap[social.icon];
                return (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`CareSync on ${social.label}`}
                      className="grid size-9 place-items-center rounded-lg border bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                    >
                      <Icon className="size-4" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <FooterColumn title="Platform" links={footerNav.platform} />
          <FooterColumn title="Company" links={footerNav.company} />

          {/* Contact */}
          <div className="col-span-2 lg:col-span-1">
            <h3 className="text-sm font-semibold">Get in touch</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li>
                <a href={`tel:${siteConfig.supportPhone.replace(/[\s-]/g, "")}`} className="flex items-center gap-2.5 hover:text-foreground">
                  <Phone className="size-4 shrink-0 text-primary" />
                  {siteConfig.supportPhone}
                </a>
              </li>
              <li>
                <a href={`mailto:${siteConfig.supportEmail}`} className="flex items-center gap-2.5 hover:text-foreground">
                  <Mail className="size-4 shrink-0 text-primary" />
                  {siteConfig.supportEmail}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                {siteConfig.address}
              </li>
              <li>
                <a
                  href={`tel:${siteConfig.emergencyPhone}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-destructive/35 bg-background px-3 py-2 font-semibold text-destructive transition-colors hover:border-destructive/60"
                >
                  <Siren className="size-4" />
                  Emergency: {siteConfig.emergencyPhone}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} CareSync. All rights reserved.</p>
          <p>Made for patients and doctors across Bangladesh.</p>
        </div>
      </div>
    </footer>
  );
}
