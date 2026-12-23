/** The heading, text and buttons of a page that tells how a payment went. */
export function PaymentMessage({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <div className="animate-enter">
      <h1 className="max-w-2xl text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-5 max-w-xl text-lg text-pretty text-muted-foreground">{text}</p>
      <div className="mt-8 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
