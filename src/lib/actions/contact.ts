"use server";

import { BUDGETS, emptyValues, type ContactField, type ContactState } from "./contact-shared";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function read(formData: FormData, key: ContactField): string {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
}

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values: ContactState["values"] = {
    name: read(formData, "name"),
    email: read(formData, "email"),
    company: read(formData, "company"),
    budget: read(formData, "budget"),
    message: read(formData, "message"),
  };
  const errors: ContactState["errors"] = {};

  if (values.name.length < 2) errors.name = "Please enter your name.";
  else if (values.name.length > 100) errors.name = "Name must be 100 characters or fewer.";

  if (!values.email) errors.email = "Please enter your email.";
  else if (!EMAIL_RE.test(values.email) || values.email.length > 200) errors.email = "Please enter a valid email address.";

  if (values.company.length > 100) errors.company = "Company must be 100 characters or fewer.";

  if (!values.budget) errors.budget = "Please choose a budget range.";
  else if (!(BUDGETS as readonly string[]).includes(values.budget)) errors.budget = "Please choose one of the listed options.";

  if (values.message.length < 10) errors.message = "Tell us a little more (at least 10 characters).";
  else if (values.message.length > 3000) errors.message = "Message must be 3000 characters or fewer.";

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Please fix the highlighted fields.", errors, values };
  }

  // Placeholder: no email provider wired up yet.
  console.log("[contact] new enquiry", values);

  return {
    status: "success",
    message: "Thanks! Your message is in. We will reply within two working days.",
    errors: {},
    values: emptyValues,
  };
}
