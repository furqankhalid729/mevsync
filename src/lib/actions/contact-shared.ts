export type ContactField = "name" | "email" | "company" | "budget" | "message";

export interface ContactState {
  status: "idle" | "error" | "success";
  message?: string;
  errors: Partial<Record<ContactField, string>>;
  /** Echoed back so the form keeps the user's input after a failed submit. */
  values: Record<ContactField, string>;
}

export const BUDGETS = ["Under 25k", "25k to 75k", "75k to 150k", "150k+", "Not sure yet"] as const;

export const emptyValues: ContactState["values"] = { name: "", email: "", company: "", budget: "", message: "" };

export const initialContactState: ContactState = { status: "idle", errors: {}, values: emptyValues };
