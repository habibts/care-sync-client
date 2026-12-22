import Link from "next/link";
import { socialIconMap } from "@/components/icons/social-icons";
import { footerNav, siteConfig, socialLinks } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

const linkClass =
  "rounded-sm text-sm text-board-muted underline-offset-4 outline-none hover:text-board-foreground hover:underline focus-visible:text-board-foreground focus-visible:underline";

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: ReadonlyArray<{ label: string; href: string }>;
}) {
  return (
    <div>
      <h2 className="text-lg">{title}</h2>
      <ul className="mt-3 space-y-2">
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
    <footer className="mt-20 bg-board text-board-foreground sm:mt-24 print:hidden">
      <div className="container-page pt-12 pb-8 sm:pt-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1fr_1fr_1.3fr_1.9fr] lg:gap-x-10">
          <FooterColumn title="Platform" links={footerNav.platform} />
          <FooterColumn title="Company" links={footerNav.company} />

          <div className="col-span-2 sm:col-span-1">
            <h2 className="text-lg">Contact</h2>
            <address className="mt-3 space-y-2 text-sm text-board-muted not-italic">
              <a
                href={`tel:${siteConfig.supportPhone.replace(/[\s-]/g, "")}`}
                className={cn(linkClass, "block w-fit")}
              >
                {siteConfig.supportPhone}
              </a>
              <a href={`mailto:${siteConfig.supportEmail}`} className={cn(linkClass, "block w-fit")}>
                {siteConfig.supportEmail}
              </a>
              <p>{siteConfig.address}</p>
            </address>
          </div>

          {/* Health disclaimer: required by the assignment */}
          <div className="col-span-2 sm:col-span-1">
            <h2 className="text-lg">Health disclaimer</h2>
            <p className="mt-3 text-sm leading-relaxed text-board-muted">
              CareSync connects you with licensed specialists, but it is not an emergency service.
              AI Health Assistant suggestions are for guidance only and do not replace professional
              medical advice, diagnosis or treatment. In an emergency, call{" "}
              <a
                href={`tel:${siteConfig.emergencyPhone}`}
                className="font-semibold text-board-foreground underline underline-offset-4"
              >
                {siteConfig.emergencyPhone}
              </a>{" "}
              or go to the nearest hospital.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-5 border-t border-board-border pt-6 sm:flex-row sm:items-center">
          <Logo className="[&_svg]:text-board-muted" />
          <p className="text-sm text-board-muted sm:mr-auto sm:ml-4">
            © {year} CareSync. All rights reserved.
          </p>
          <ul className="-ml-2.5 flex sm:ml-0" aria-label="CareSync on social media">
            {socialLinks.map((social) => {
              const Icon = socialIconMap[social.icon];
              return (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`CareSync on ${social.label}`}
                    className="grid size-10 place-items-center rounded-md text-board-muted transition-colors outline-none hover:text-board-foreground focus-visible:ring-2 focus-visible:ring-board-foreground"
                  >
                    <Icon className="size-4.5" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </footer>
  );
}
