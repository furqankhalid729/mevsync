/*
 * Contact form, matching the form on mevsync.com: the same fields, options
 * and required rules. Submissions go to the main site's /api/contact.
 */

/** "I'm interested in" options: MEVSYNC's services. */
export const INTERESTS = [
  "Web Design & Development",
  "Software & App Development",
  "AI & Automation",
  "Branding & Creative Design",
  "Digital Marketing & Growth",
  "Cloud, Security & Infrastructure",
  "eCommerce Development",
] as const;

/** Budget ranges in USD. */
export const BUDGETS = ["<10k", "10k-30k", "30k-80k", "80k+"] as const;

export type ContactField = "name" | "company" | "email" | "phone" | "message";

export interface ContactValues {
  name: string;
  company: string;
  email: string;
  phone: string;
  interests: string[];
  budget: string;
  message: string;
}

export interface ContactState {
  status: "idle" | "error" | "success";
  message?: string;
  errors: Partial<Record<ContactField, string>>;
  /** Echoed back so the form keeps the user's input after a failed submit. */
  values: ContactValues;
}

export const emptyValues: ContactValues = {
  name: "",
  company: "",
  email: "",
  phone: "",
  interests: [],
  budget: "",
  message: "",
};

export const initialContactState: ContactState = { status: "idle", errors: {}, values: emptyValues };
