/** Tinted header used at the top of every inner page. Children go below the description. */
export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="border-b bg-muted/40">
      <div className="container-page py-12 sm:py-16">
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-bold text-balance sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground sm:text-lg">
          {description}
        </p>
        {children && <div className="mt-7">{children}</div>}
      </div>
    </section>
  );
}
