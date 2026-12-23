import { ChoiceCards } from "@/components/shared/choice-cards";
import { FormField } from "@/components/shared/form-field";
import { OptionSelect } from "@/components/shared/option-select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { useFormFields } from "@/hooks/use-form-fields";
import { cityOptions } from "@/lib/constants";
import { BIO_LIMIT, type PracticeFields, type VisitChoice } from "@/lib/practice";

const visitChoices: { value: VisitChoice; label: string }[] = [
  { value: "both", label: "Both" },
  { value: "in-person", label: "In person" },
  { value: "online", label: "Online" },
];

/** What useFormFields returns, for a form that has at least these fields */
type Form = Pick<
  ReturnType<typeof useFormFields<PracticeFields>>,
  "fields" | "setField" | "bind" | "controlProps" | "fieldProps"
>;

/** Clinic, city, fee and kind of visits. Put it in a grid with two columns. */
export function VisitFields({ fields, setField, bind, controlProps, fieldProps }: Form) {
  return (
    <>
      <FormField {...fieldProps("clinicName")} label="Clinic or hospital">
        <Input {...bind("clinicName")} maxLength={100} className="h-11" />
      </FormField>
      <FormField {...fieldProps("city")} label="City">
        <OptionSelect
          {...controlProps("city")}
          options={cityOptions}
          value={fields.city}
          onChange={(value) => setField("city", value)}
        />
      </FormField>
      <FormField {...fieldProps("consultationFee")} label="Consultation fee (৳)">
        <Input
          {...bind("consultationFee")}
          type="number"
          inputMode="numeric"
          min={100}
          className="h-11"
        />
      </FormField>
      <div className="grid content-start gap-2">
        <p aria-hidden="true" className="text-sm leading-none font-medium">
          Consultation type
        </p>
        <ChoiceCards
          legend="Consultation type"
          name="visits"
          options={visitChoices}
          value={fields.visits as VisitChoice}
          onChange={(value) => setField("visits", value)}
          className="sm:grid-cols-3"
        />
      </div>
    </>
  );
}

/** The introduction, conditions and languages on the public page. Needs two columns too. */
export function AboutFields({ bind, fieldProps }: Form) {
  return (
    <>
      <FormField {...fieldProps("bio")} label="About you" className="sm:col-span-2">
        <Textarea {...bind("bio")} maxLength={BIO_LIMIT} className="min-h-32" />
      </FormField>
      <FormField {...fieldProps("expertise")} label="Conditions you treat">
        <Input {...bind("expertise")} placeholder="Hypertension, Chest pain" className="h-11" />
      </FormField>
      <FormField {...fieldProps("languages")} label="Languages">
        <Input {...bind("languages")} placeholder="Bangla, English" className="h-11" />
      </FormField>
    </>
  );
}
