import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// Temporary theme preview. The real home page replaces this in Step 7.

const swatches = [
  { name: "Brand gradient", className: "bg-brand-gradient" },
  { name: "Primary", className: "bg-primary" },
  { name: "Highlight", className: "bg-highlight" },
  { name: "Secondary", className: "bg-secondary" },
  { name: "Success", className: "bg-success" },
  { name: "Warning", className: "bg-warning" },
  { name: "Destructive", className: "bg-destructive" },
  { name: "Muted", className: "bg-muted" },
];

export default function ThemePreviewPage() {
  return (
    <div className="container-page py-12">
      <div>
        <h1 className="text-2xl font-bold">CareSync theme preview</h1>
        <p className="text-sm text-muted-foreground">
          Colors, fonts and dark mode. Use the toggle in the navbar to switch themes.
        </p>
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
            <h3 className="text-3xl font-bold">
              Find the <span className="text-brand-gradient">right specialist</span>
            </h3>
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
              <Badge className="bg-warning/20 text-warning-foreground">Pending</Badge>
              <Badge className="bg-secondary text-secondary-foreground">Confirmed</Badge>
              <Badge className="bg-success/15 text-success-foreground">Completed</Badge>
              <Badge className="bg-destructive/10 text-destructive">Cancelled</Badge>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
