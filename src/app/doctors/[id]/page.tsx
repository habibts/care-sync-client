import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Award,
  BadgeCheck,
  Building2,
  ChevronRight,
  GraduationCap,
  Hospital,
  Languages,
  MapPin,
  Star,
  Stethoscope,
  Video,
} from "lucide-react";
import { BookingPanel } from "@/components/doctors/booking-panel";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  getDoctorProfile,
  getDoctorReviews,
  getSlotDays,
} from "@/data/sample-doctor-profile";
import { formatFee, getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doctor = getDoctorProfile((await params).id);
  if (!doctor) return { title: "Doctor not found" };
  return {
    title: `${doctor.name}, ${doctor.specialization}`,
    description: `Book ${doctor.name} (${doctor.specialization}) at ${doctor.clinic.name}, ${doctor.city}. Fee ${formatFee(doctor.consultationFee)}, rated ${doctor.avgRating}/5.`,
  };
}

export default async function DoctorDetailsPage({ params }: Props) {
  const doctor = getDoctorProfile((await params).id);
  if (!doctor) notFound(); // shows the 404 page

  const slotDays = getSlotDays(doctor);
  const reviews = getDoctorReviews(doctor);

  const facts = [
    { icon: Award, label: "Experience", value: `${doctor.experienceYears} years` },
    { icon: Star, label: "Rating", value: `${doctor.avgRating.toFixed(1)} (${doctor.reviewCount})` },
    { icon: MapPin, label: "City", value: doctor.city },
    {
      icon: doctor.modes.includes("online") ? Video : Hospital,
      label: "Consults",
      value: doctor.modes.map((m) => (m === "online" ? "Online" : "In-person")).join(" & "),
    },
  ];

  return (
    <>
      {/* Header */}
      <section className="border-b bg-muted/40">
        <div className="container-page py-8 sm:py-10">
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li className="flex items-center gap-1.5">
                <Link href="/" className="hover:text-foreground">
                  Home
                </Link>
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </li>
              <li className="flex items-center gap-1.5">
                <Link href="/doctors" className="hover:text-foreground">
                  Find Specialists
                </Link>
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </li>
              <li aria-current="page" className="font-medium text-foreground">
                {doctor.name}
              </li>
            </ol>
          </nav>

          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
            <Image
              src={doctor.image}
              alt={`Portrait of ${doctor.name}`}
              width={128}
              height={128}
              priority
              className="size-28 rounded-3xl object-cover shadow-lg ring-4 ring-background sm:size-32"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-3xl font-bold sm:text-4xl">{doctor.name}</h1>
                {doctor.isVerifiedBadge && (
                  <Badge className="gap-1 bg-success/15 text-success-foreground">
                    <BadgeCheck className="size-3.5" aria-hidden="true" /> Verified
                  </Badge>
                )}
              </div>
              <p className="mt-1.5 text-lg text-muted-foreground">{doctor.specialization}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <Link
                  href={`/doctors?department=${doctor.department.slug}`}
                  className="rounded-full bg-secondary px-2.5 py-0.5 font-medium text-secondary-foreground hover:underline"
                >
                  {doctor.department.name}
                </Link>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Building2 className="size-4" aria-hidden="true" /> {doctor.clinic.name}
                </span>
              </div>
            </div>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-2.5 rounded-xl border bg-card p-3 sm:gap-3 sm:p-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary sm:size-10">
                  <Icon className="size-4.5 sm:size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  {/* Wraps instead of cutting off long values like "Chattogram" on small screens */}
                  <dd className="text-sm leading-snug font-semibold break-words sm:text-base">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="container-page grid gap-8 py-10 lg:grid-cols-[1fr_24rem]">
        {/* Booking panel: right column on desktop, right after the header on mobile */}
        <aside id="book" className="scroll-mt-24 lg:order-2" aria-label="Book an appointment">
          <div className="lg:sticky lg:top-24">
            <BookingPanel
              doctorId={doctor._id}
              doctorName={doctor.name}
              fee={doctor.consultationFee}
              modes={doctor.modes}
              days={slotDays}
            />
          </div>
        </aside>

        <div className="min-w-0 space-y-6 lg:order-1">
          <ProfileSection title="About">
            <p className="leading-relaxed text-muted-foreground">{doctor.bio}</p>
            <p className="mt-4 flex items-center gap-2 text-sm">
              <Languages className="size-4 text-primary" aria-hidden="true" />
              <span className="text-muted-foreground">Speaks</span>
              <span className="font-medium">{doctor.languages.join(", ")}</span>
            </p>
          </ProfileSection>

          <ProfileSection title="Qualifications">
            <ul className="space-y-3">
              {doctor.qualificationDetails.map((q) => (
                <li key={q.short} className="flex gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                    <GraduationCap className="size-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold">{q.short}</p>
                    {q.full !== q.short && <p className="text-sm text-muted-foreground">{q.full}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </ProfileSection>

          <ProfileSection title="Areas of expertise">
            <ul className="flex flex-wrap gap-2">
              {doctor.expertise.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-1.5 rounded-full border bg-background px-3 py-1 text-sm"
                >
                  <Stethoscope className="size-3.5 text-primary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </ProfileSection>

          <ProfileSection title="Clinic">
            <p className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                <Building2 className="size-4.5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-semibold">{doctor.clinic.name}</span>
                <span className="text-sm text-muted-foreground">
                  {doctor.city}, Bangladesh · Full address is included in your booking confirmation
                </span>
              </span>
            </p>
          </ProfileSection>

          <ProfileSection
            title="Patient reviews"
            aside={
              <span className="flex items-center gap-1.5 text-sm">
                <Star className="size-4 fill-warning text-warning" aria-hidden="true" />
                <span className="font-semibold">{doctor.avgRating.toFixed(1)}</span>
                <span className="text-muted-foreground">from {doctor.reviewCount} reviews</span>
              </span>
            }
          >
            <ul className="divide-y">
              {reviews.map((review) => (
                <li key={review._id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-10">
                      <AvatarFallback className="bg-secondary text-sm font-semibold text-secondary-foreground">
                        {getInitials(review.patientName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{review.patientName}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(`${review.date}T12:00:00+06:00`).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          timeZone: "Asia/Dhaka",
                        })}{" "}
                        · {review.mode === "online" ? "Online" : "In-person"} consultation
                      </p>
                    </div>
                    <Stars rating={review.rating} />
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-foreground/90">{review.comment}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs text-muted-foreground">
              Only patients with a completed appointment can leave a review.
            </p>
          </ProfileSection>
        </div>
      </div>
    </>
  );
}

function ProfileSection({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex shrink-0 gap-0.5" role="img" aria-label={`Rated ${rating} out of 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={cn(
            "size-3.5",
            index < rating ? "fill-warning text-warning" : "fill-muted text-muted-foreground/30",
          )}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
