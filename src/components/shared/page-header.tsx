/** Title at the top of an inner page, with its introduction beside it on wide screens. */
export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  /** Actions, shown under the description. */
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-10 border-b bg-secondary/55 sm:mb-14">
      <div className="container-page grid gap-x-12 gap-y-4 py-10 sm:py-14 lg:grid-cols-[1.35fr_1fr] lg:items-end">
      <h1 className="max-w-2xl animate-enter text-3xl sm:text-4xl lg:text-5xl">{title}</h1>
      <div className="max-w-xl animate-enter [animation-delay:90ms]">
        <p className="text-pretty text-muted-foreground sm:text-lg">{description}</p>
        {children && <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">{children}</div>}
      </div>
      </div>
    </header>
  );
}
