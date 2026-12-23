import { useState } from "react";

/**
 * Keeps a form's values and error messages together.
 * `prefix` makes the input ids unique, e.g. "login" gives "login-email".
 */
export function useFormFields<T extends Record<string, string>>(prefix: string, initial: T) {
  type Name = keyof T & string;
  type Errors = Partial<Record<Name, string>>;

  const [fields, setFields] = useState<T>(initial);
  const [errors, setErrors] = useState<Errors>({});

  const fieldId = (name: Name) => `${prefix}-${name}`;

  function setField(name: Name, value: string) {
    setFields((current) => ({ ...current, [name]: value }));
    // Remove the error as soon as the person starts fixing the field.
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  /** Shows the errors and moves the cursor to the first one. Returns true if there are none. */
  function showErrors(found: Errors) {
    setErrors(found);
    // Object keys keep the order they were added, which is the order on screen.
    const firstInvalid = Object.keys(found)[0] as Name | undefined;
    if (firstInvalid) document.getElementById(fieldId(firstInvalid))?.focus();
    return !firstInvalid;
  }

  /** Links any control to its id and error text. */
  const controlProps = (name: Name) => ({
    id: fieldId(name),
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${fieldId(name)}-error` : undefined,
  });

  /** Everything a text input or textarea needs. */
  const bind = (name: Name) => ({
    ...controlProps(name),
    name: name as string, // so a form with more fields fits where fewer are needed
    value: fields[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setField(name, event.target.value),
  });

  /** The matching props for <FormField>. */
  const fieldProps = (name: Name) => ({ id: fieldId(name), error: errors[name] });

  return {
    fields,
    setField,
    showErrors,
    clearErrors: () => setErrors({}),
    /** Puts every field back to the values the form started with. */
    reset: () => {
      setFields(initial);
      setErrors({});
    },
    bind,
    controlProps,
    fieldProps,
  };
}
