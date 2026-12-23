/** Full names for the short qualification codes doctors list. */
const qualificationNames: Record<string, string> = {
  MBBS: "Bachelor of Medicine, Bachelor of Surgery",
  FCPS: "Fellow of the College of Physicians and Surgeons",
  MD: "Doctor of Medicine",
  MS: "Master of Surgery",
  FACC: "Fellow of the American College of Cardiology",
  DCH: "Diploma in Child Health",
  DDV: "Diploma in Dermatology and Venereology",
  CCD: "Certificate Course on Diabetology",
  FCGP: "Fellow of the College of General Practitioners",
};

/** "MD (Cardiology)" -> "Doctor of Medicine (Cardiology)", or undefined for an unknown code */
export function qualificationFullName(short: string) {
  const [, code, subject] = short.match(/^(\w+)(?:\s*\((.+)\))?$/) ?? [];
  const name = qualificationNames[code ?? ""];
  return name && subject ? `${name} (${subject})` : name;
}
