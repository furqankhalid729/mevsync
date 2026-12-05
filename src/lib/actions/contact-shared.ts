/** "I'm interested in" options: MEVSYNC's services, as on mevsync.com. */
export const STARTING_POINTS = [
  "Web Design & Development",
  "Software & App Development",
  "AI & Automation",
  "Branding & Creative Design",
  "Digital Marketing & Growth",
  "Cloud, Security & Infrastructure",
  "eCommerce Development",
  "Not sure yet, let's figure it out",
] as const;

/** Budget ranges in USD, as on mevsync.com. */
export const BUDGETS = ["<10k", "10k-30k", "30k-80k", "80k+", "Not sure yet"] as const;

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
