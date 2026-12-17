import { HeartPulse } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// Temporary theme preview. The real home page replaces this in Step 7.

const swatches = [
  { name: "Primary", className: "bg-primary" },
  { name: "Secondary", className: "bg-secondary" },
  { name: "Highlight", className: "bg-highlight" },
  { name: "Success", className: "bg-success" },
  { name: "Warning", className: "bg-warning" },
  { name: "Destructive", className: "bg-destructive" },
  { name: "Muted", className: "bg-muted" },
  { name: "Card", className: "bg-card" },
];

export default function ThemePreviewPage() {
  return (
    <div className="container-page py-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground">
            <HeartPulse className="size-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold">CareSync theme preview</h1>
            <p className="text-sm text-muted-foreground">
              Colors, fonts and dark mode. Use the toggle to switch themes.
            </p>
          </div>
        </div>
        <ThemeToggle />
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Color palette</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {swatches.map((swatch) => (
            <div key={swatch.name} className="overflow-hidden rounded-xl border">
              <div className={`h-16 ${swatch.className}`} />
              <p className="px-3 py-2 text-sm font-medium">{swatch.name}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Typography</CardTitle>
            <CardDescription>Headings use Plus Jakarta Sans, body text uses Geist.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <h3 className="text-3xl font-bold">Find the right specialist</h3>
            <p className="text-muted-foreground">
              Book verified cardiologists, neurologists and pediatricians with guaranteed
              consultation slots and transparent fees.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Buttons & badges</CardTitle>
            <CardDescription>Appointment status badges and action buttons.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button size="lg">Book appointment</Button>
              <Button size="lg" variant="outline">
                View profile
              </Button>
              <Button size="lg" variant="secondary">
                Save specialist
              </Button>
              <Button size="lg" variant="destructive">
                Cancel
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-warning/15 text-warning">Pending</Badge>
              <Badge className="bg-primary/15 text-primary">Confirmed</Badge>
              <Badge className="bg-success/15 text-success">Completed</Badge>
              <Badge className="bg-destructive/15 text-destructive">Cancelled</Badge>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
