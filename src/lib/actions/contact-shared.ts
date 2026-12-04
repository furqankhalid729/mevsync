export const STARTING_POINTS = [
  "Launch something new",
  "Automation & AI",
  "Evolve an existing brand",
  "Improve an existing experience",
  "Redesign a website",
  "Looking for a strategic partner",
  "Build a digital product",
  "Not sure yet, let's figure it out",
] as const;

export type ContactField = "starting" | "message" | "investment" | "name" | "surname" | "email" | "company";

export interface ContactValues {
  starting: string[];
  message: string;
  investment: string;
  name: string;
  surname: string;
  email: string;
  company: string;
  newsletter: boolean;
}

export interface ContactState {
  status: "idle" | "error" | "success";
  message?: string;
  errors: Partial<Record<ContactField, string>>;
  /** Echoed back so the form keeps the user's input after a failed submit. */
  values: ContactValues;
}

export const emptyValues: ContactValues = {
  starting: [],
  message: "",
  investment: "",
  name: "",
  surname: "",
  email: "",
  company: "",
  newsletter: true,
};

export const initialContactState: ContactState = { status: "idle", errors: {}, values: emptyValues };
