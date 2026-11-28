import type { LeadType } from "./types";

// Required fields per lead form. Shared by the client form and the server action.
export const REQUIRED: Record<LeadType, string[]> = {
  contact: ["name", "phone", "message"],
  product_quote: ["name", "phone", "city", "quantity"],
  rental: ["name", "phone", "address", "machine", "period"],
  service: ["name", "phone", "address", "serviceType", "message"],
  training: ["name", "phone", "course", "date", "slot"],
  cth: ["name", "phone"],
  distributor: ["name", "business", "phone", "address", "details"],
};

export const LEAD_LABEL: Record<LeadType, string> = {
  contact: "General enquiry",
  product_quote: "Product quote",
  rental: "Machine rental",
  service: "Service & support",
  training: "Barista training",
  cth: "CTH Level 2 sign-up",
  distributor: "Distributor application",
};

export type FormState = { ok: boolean; message?: string; errors?: Record<string, string> };
export const initialFormState: FormState = { ok: false };

export type Field = {
  name: string;
  label: string;
  type?: "text" | "tel" | "email" | "textarea" | "select" | "checks" | "radios" | "date" | "number";
  options?: string[];
  required?: boolean;
  placeholder?: string;
  half?: boolean;
  autoComplete?: string;
};

export const CONTACT_FIELDS: Field[] = [
  { name: "name", label: "Full name", required: true, half: true, autoComplete: "name" },
  { name: "phone", label: "Mobile number", type: "tel", required: true, half: true, placeholder: "01XXXXXXXXX", autoComplete: "tel" },
  { name: "email", label: "Email", type: "email", half: true, autoComplete: "email" },
  { name: "company", label: "Business name", half: true, autoComplete: "organization" },
];

