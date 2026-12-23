import Image from "next/image";
import { imageHosts } from "@/lib/image-hosts";

/** A doctor's photo. Doctors can link to a picture on any website, and those load as they are. */
export function DoctorPhoto({
  src,
  alt,
  ...props
}: React.ComponentProps<typeof Image> & { src: string }) {
  const isKnownHost = imageHosts.some((host) => src.startsWith(`https://${host}/`));
  return <Image {...props} src={src} alt={alt} unoptimized={!isKnownHost} />;
}
