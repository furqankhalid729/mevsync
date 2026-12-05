"use server";

import { BUDGETS, STARTING_POINTS, emptyValues, type ContactState } from "./contact-shared";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function text(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
}

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: real people never see or fill this field.
  if (text(formData, "website")) {
    return { status: "success", message: "Thanks! Your message is in.", errors: {}, values: emptyValues };
  }

  const values: ContactState["values"] = {
    starting: formData
      .getAll("starting")
      .filter((v): v is string => typeof v === "string")
      .filter((v) => (STARTING_POINTS as readonly string[]).includes(v)),
    message: text(formData, "message"),
    investment: text(formData, "investment"),
    name: text(formData, "name"),
    surname: text(formData, "surname"),
    email: text(formData, "email"),
    company: text(formData, "company"),
    newsletter: formData.get("newsletter") === "on",
  };
  const errors: ContactState["errors"] = {};

  if (values.starting.length === 0) errors.starting = "Pick at least one service.";

  if (values.message.length < 10) errors.message = "Tell us a little more (at least 10 characters).";
  else if (values.message.length > 3000) errors.message = "Please keep it under 3000 characters.";

  if (values.investment && !(BUDGETS as readonly string[]).includes(values.investment)) {
    errors.investment = "Please pick a budget range.";
  }

  if (values.name.length < 2) errors.name = "Please enter your name.";
  else if (values.name.length > 100) errors.name = "Name must be 100 characters or fewer.";

  if (values.surname.length > 100) errors.surname = "Surname must be 100 characters or fewer.";

  if (!values.email) errors.email = "Please enter your email.";
  else if (!EMAIL_RE.test(values.email) || values.email.length > 200) errors.email = "Please enter a valid email address.";

  if (values.company.length > 100) errors.company = "Company must be 100 characters or fewer.";

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Please check the highlighted fields.", errors, values };
  }

  // Placeholder: no email provider wired up yet. Log only what's needed to
  // see the action fired, not the visitor's personal details.
  console.log("[contact] new enquiry", { starting: values.starting, newsletter: values.newsletter });

  return {
    status: "success",
    message: "Thanks! Your message is in. Someone from our team will reply within two working days.",
    errors: {},
    values: emptyValues,
  };
}
