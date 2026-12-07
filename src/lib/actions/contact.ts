"use server";

import { BUDGETS, INTERESTS, emptyValues, type ContactState } from "./contact-shared";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** The main site's enquiry endpoint; mevsync.com's own form posts here too. */
const ENDPOINT = process.env.CONTACT_ENDPOINT ?? "https://mevsync.com/api/contact";

function text(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
}

const SUCCESS = "Thank you for filling out the form! We will contact you ASAP.";

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: real people never see or fill this field.
  if (text(formData, "website")) {
    return { status: "success", message: SUCCESS, errors: {}, values: emptyValues };
  }

  const values: ContactState["values"] = {
    name: text(formData, "name"),
    company: text(formData, "company"),
    email: text(formData, "email"),
    phone: text(formData, "phone"),
    interests: formData
      .getAll("interests")
      .filter((v): v is string => typeof v === "string")
      .filter((v) => (INTERESTS as readonly string[]).includes(v)),
    budget: (BUDGETS as readonly string[]).includes(text(formData, "budget")) ? text(formData, "budget") : "",
    message: text(formData, "message"),
  };
  const errors: ContactState["errors"] = {};

  if (!values.name) errors.name = "Please enter your name.";
  else if (values.name.length > 100) errors.name = "Name must be 100 characters or fewer.";

  if (!values.email) errors.email = "Please enter your email.";
  else if (!EMAIL_RE.test(values.email) || values.email.length > 200) errors.email = "Please enter a valid email address.";

  if (!values.phone) errors.phone = "Please enter your phone number.";
  else if (!/^[+\d][\d\s().-]{5,24}$/.test(values.phone)) errors.phone = "Please enter a valid phone number.";

  if (values.company.length > 100) errors.company = "Company must be 100 characters or fewer.";
  if (values.message.length > 3000) errors.message = "Please keep it under 3000 characters.";

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Please check the highlighted fields.", errors, values };
  }

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...values, page: "/contact" }),
    });
    const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (!res.ok || !json?.ok) {
      console.error("[contact] endpoint refused the enquiry", res.status);
      return {
        status: "error",
        message: json?.error ?? "Could not send. Please try again, or email info@mevsync.com.",
        errors: {},
        values,
      };
    }
  } catch (err) {
    console.error("[contact] endpoint unreachable", err);
    return {
      status: "error",
      message: "Could not send. Please try again, or email info@mevsync.com.",
      errors: {},
      values,
    };
  }

  return { status: "success", message: SUCCESS, errors: {}, values: emptyValues };
}
