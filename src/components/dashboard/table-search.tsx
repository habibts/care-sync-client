import Form from "next/form";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Search box above a dashboard table. Puts the text in the URL as ?q=... */
export function TableSearch({
  path,
  placeholder,
  query,
  view,
}: {
  path: string;
  placeholder: string;
  query: string;
  view: string;
}) {
  return (
    <Form action={path} replace scroll={false} role="search" className="flex w-full gap-2 md:mb-2.5 md:w-84">
      <input type="hidden" name="view" value={view} />
      <Input
        // The key makes the box follow the URL when Back is pressed
        key={query}
        type="search"
        name="q"
        defaultValue={query}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10"
      />
      <Button type="submit" variant="outline" size="icon-lg" aria-label="Search">
        <Search aria-hidden="true" />
      </Button>
    </Form>
  );
}
