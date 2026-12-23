import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingPanel } from "@/components/doctors/booking-panel";
import { DepartmentIcon, departmentHue } from "@/components/shared/department-icon";
import { DoctorPhoto } from "@/components/shared/doctor-photo";
import { Rating, Stars } from "@/components/shared/rating";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { getDoctor, getDoctorReviews, getDoctorSlots } from "@/lib/api";
import { formatDate, formatFee } from "@/lib/format";
import { qualificationFullName } from "@/lib/qualifications";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doctor = await getDoctor((await params).id);
  if (!doctor) return { title: "Doctor not found" };
  return {
    title: `${doctor.name}, ${doctor.specialization}`,
    description: `Book ${doctor.name} (${doctor.specialization}) at ${doctor.clinic.name}, ${doctor.city}. Fee ${formatFee(doctor.consultationFee)}${doctor.reviewCount > 0 ? `, rated ${doctor.avgRating}/5` : ""}.`,
  };
}

export default async function DoctorDetailsPage({ params }: Props) {
  const doctor = await getDoctor((await params).id);
  if (!doctor) notFound(); // shows the 404 page

  const [slots, reviews] = await Promise.all([
    getDoctorSlots(doctor._id),
    getDoctorReviews(doctor._id),
  ]);

  const facts = [
    { label: "Practising for", value: `${doctor.experienceYears} years` },
    {
      label: "Sees patients",
      value: doctor.modes
        .map((mode) => (mode === "online" ? "online" : "in person"))
        .join(" and "),
    },
    { label: "Speaks", value: doctor.languages.join(", ") },
  ];

  return (
    <div className="container-page pt-6 sm:pt-8">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <ol className="flex flex-wrap gap-x-2">
          <li>
            <Link href="/doctors" className="hover:text-foreground hover:underline">
              Find Specialists
            </Link>
          </li>
          <li className="before:mr-2 before:content-['/']">
            <Link
              href={`/doctors?department=${doctor.department.slug}`}
              className="hover:text-foreground hover:underline"
            >
              {doctor.department.name}
            </Link>
          </li>
          <li aria-current="page" className="text-foreground before:mr-2 before:content-['/']">
            {doctor.name}
          </li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-6 lg:gap-7 lg:grid-cols-[minmax(0,1fr)_24rem]">
        {/* Laid out like the top of a prescription pad: name and degrees, then the chamber */}
        <header className="surface animate-enter overflow-hidden">
          <div
            style={departmentHue(doctor.department.slug)}
            className="tint relative h-24 overflow-hidden px-5 pt-4 text-sm font-semibold sm:h-28 sm:px-7 sm:pt-5"
          >
            {doctor.department.name}
            <DepartmentIcon
              slug={doctor.department.slug}
              className="absolute -top-5 right-4 size-36 opacity-15 sm:size-44"
            />
          </div>
          <div className="px-5 sm:flex sm:gap-6 sm:px-7">
            <DoctorPhoto
              src={doctor.image}
              alt={`Portrait of ${doctor.name}`}
              width={128}
              height={128}
              priority
              className="relative -mt-12 size-28 shrink-0 rounded-xl border-4 border-card object-cover sm:-mt-10 sm:size-36"
            />
            <div className="min-w-0 pt-4 sm:pt-5">
              <h1 className="text-3xl sm:text-4xl">
                {doctor.name}{" "}
                {doctor.isVerifiedBadge && (
                  <span className="inline-block align-middle [&_svg]:size-6">
                    <VerifiedBadge />
                  </span>
                )}
              </h1>
              <p className="mt-1 text-lg">{doctor.specialization}</p>
              <p className="text-muted-foreground">{doctor.qualifications.join(", ")}</p>
              <p className="mt-2.5 text-sm">
                <a href="#reviews" className="rounded-sm hover:underline">
                  <Rating value={doctor.avgRating} count={doctor.reviewCount} />
                </a>
              </p>
            </div>
          </div>

          <dl className="mt-6 grid gap-x-8 gap-y-3 border-t bg-muted/60 px-5 py-4 sm:grid-cols-3 sm:px-7">
            {facts.map(({ label, value }) => (
              <div key={label} className="max-sm:flex max-sm:justify-between max-sm:gap-4">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="font-medium first-letter:uppercase">{value}</dd>
              </div>
            ))}
          </dl>
        </header>

        {/* Booking panel: right column on desktop, right after the header on mobile */}
        <aside
          id="book"
          className="min-w-0 scroll-mt-20 lg:col-start-2 lg:row-span-2 lg:row-start-1"
          aria-label="Book an appointment"
        >
          <div className="lg:sticky lg:top-22">
            <BookingPanel
              doctorId={doctor._id}
              doctorName={doctor.name}
              fee={doctor.consultationFee}
              modes={doctor.modes}
              slots={slots}
            />
          </div>
        </aside>

        <div className="surface min-w-0 divide-y px-5 sm:px-7">
          <ProfileSection title="About">
            <p>{doctor.bio}</p>
          </ProfileSection>

          <ProfileSection title="Treats">
            <ul className="flex flex-wrap gap-2">
              {doctor.expertise.map((item) => (
                <li key={item} className="rounded-md bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground">
                  {item}
                </li>
              ))}
            </ul>
          </ProfileSection>

          <ProfileSection title="Qualifications">
            <dl className="space-y-3">
              {doctor.qualifications.map((short) => {
                const fullName = qualificationFullName(short);
                return (
                  <div key={short}>
                    <dt className="font-semibold">{short}</dt>
                    {fullName && <dd className="text-sm text-muted-foreground">{fullName}</dd>}
                  </div>
                );
              })}
            </dl>
          </ProfileSection>

          <ProfileSection title="Clinic">
            <p className="font-semibold">{doctor.clinic.name}</p>
            <p>{doctor.city}, Bangladesh</p>
            <p className="mt-1 text-sm text-muted-foreground">
              The full address is in your booking confirmation.
            </p>
          </ProfileSection>

          <ProfileSection id="reviews" title="Reviews">
            <p className="text-sm text-muted-foreground">
              Only patients with a completed appointment can leave a review.
            </p>
            {reviews.length === 0 && <p className="mt-4">No one has written a review here yet.</p>}
            <ul className="mt-5 space-y-7 empty:hidden">
              {reviews.map((review) => (
                <li key={review._id}>
                  <Stars rating={review.rating} />
                  <p className="mt-2 text-pretty wrap-anywhere">{review.comment}</p>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">{review.patientName}</span>,{" "}
                    {review.mode === "online" ? "online" : "in-person"} consultation,{" "}
                    {formatDate(review.date)}
                  </p>
                </li>
              ))}
            </ul>
          </ProfileSection>
        </div>
      </div>
    </div>
  );
}

/** The heading sits in its own column on wide screens, so the page can be scanned by headings. */
function ProfileSection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="grid scroll-mt-20 gap-x-8 gap-y-3 py-7 md:grid-cols-[9rem_1fr]"
    >
      <h2 className="text-xl">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
