"use client";

import { cloneElement, useState } from "react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Enter your name.";
  if (!form.email.trim()) {
    errors.email = "Enter your email.";
  } else if (!EMAIL_PATTERN.test(form.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!form.message.trim()) errors.message = "Write a short message.";
  return errors;
}

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success | error

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((errs) => ({ ...errs, [name]: undefined }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const errors = validate(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setStatus("sending");

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: process.env.NEXT_PUBLIC_WEB3FORMS_KEY,
          name: form.name,
          email: form.email,
          message: form.message,
          subject: `New message from ${form.name} via portfolio`,
          from_name: "Portfolio Contact Form",
        }),
      });

      const data = await res.json();

      if (data.success === true) {
        setForm({ name: "", email: "", message: "" });
        setFieldErrors({});
        setStatus("success");
      } else {
        console.error("Web3Forms submission failed:", data);
        setStatus("error");
      }
    } catch (err) {
      console.error("Web3Forms network error:", err);
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-lg flex-col gap-5">
      <Field name="name" label="Name" error={fieldErrors.name}>
        <input type="text" autoComplete="name" value={form.name} onChange={handleChange} />
      </Field>
      <Field name="email" label="Email" error={fieldErrors.email}>
        <input type="email" autoComplete="email" value={form.email} onChange={handleChange} />
      </Field>
      <Field name="message" label="What do you still do by hand?" error={fieldErrors.message}>
        <textarea rows={6} value={form.message} onChange={handleChange} />
      </Field>

      <button type="submit" disabled={status === "sending"} className="btn">
        {status === "sending" ? "Sending" : "Send message"}
      </button>

      <p role="status" className="min-h-6 font-semibold text-ink">
        {status === "success" && "Message sent. I will get back to you soon."}
        {status === "error" && "The message did not send. Try again, or email me at edunitre24@gmail.com."}
      </p>
    </form>
  );
}

function Field({ name, label, error, children }) {
  const errorId = `${name}-error`;
  return (
    <div>
      <label htmlFor={name} className="font-semibold text-ink">
        {label}
      </label>
      {cloneElement(children, {
        id: name,
        name,
        required: true,
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? errorId : undefined,
        className:
          "mt-2 w-full bg-bg-alt px-4 py-3 text-ink shadow-[inset_0_0_0_2px_var(--line)] focus:shadow-[inset_0_0_0_2px_var(--ink)] focus:outline-none aria-[invalid=true]:shadow-[inset_0_0_0_2px_#c2243f]",
      })}
      {error && (
        <p id={errorId} className="mt-1.5 text-sm font-semibold text-ink">
          {error}
        </p>
      )}
    </div>
  );
}
