"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

import products from "@/data/products.json";
import { siteConfig } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Status = "idle" | "loading" | "success" | "error";

export function ContactForm({
  defaultProduct,
  defaultType,
}: {
  defaultProduct?: string;
  defaultType?: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
  const isQuote = defaultType === "quote";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    const formData = new FormData(e.currentTarget);
    formData.append("access_key", accessKey ?? "");
    formData.append("from_name", siteConfig.shortName);
    formData.append(
      "subject",
      `${isQuote ? "Quote request" : "Website enquiry"} — ${siteConfig.shortName}`,
    );

    try {
      if (accessKey && accessKey !== "YOUR_WEB3FORMS_ACCESS_KEY") {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        setStatus(data.success ? "success" : "error");
      } else {
        // Demo mode — no access key configured yet.
        await new Promise((r) => setTimeout(r, 900));
        setStatus("success");
      }
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-emerald/30 bg-emerald/5 p-10 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-emerald/15 text-emerald">
          <CheckCircle2 className="size-8" />
        </span>
        <h3 className="mt-6 font-display text-2xl font-semibold">
          Thank you — we&apos;ve got your message
        </h3>
        <p className="mt-2 max-w-md text-muted-foreground">
          Our export desk will get back to you within one business day. For urgent
          enquiries, reach us directly on WhatsApp.
        </p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => setStatus("idle")}
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
    >
      {/* Honeypot */}
      <input
        type="checkbox"
        name="botcheck"
        className="hidden"
        style={{ display: "none" }}
        tabIndex={-1}
        autoComplete="off"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="name">
          <Input id="name" name="name" required placeholder="Jane Doe" />
        </Field>
        <Field label="Work email" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            required
            placeholder="jane@company.com"
          />
        </Field>
        <Field label="Company" htmlFor="company">
          <Input id="company" name="company" placeholder="Company Ltd." />
        </Field>
        <Field label="Country" htmlFor="country">
          <Input id="country" name="country" placeholder="United Arab Emirates" />
        </Field>
        <Field label="Phone / WhatsApp" htmlFor="phone">
          <Input id="phone" name="phone" placeholder="+00 000 000 0000" />
        </Field>
        <Field label="Product of interest" htmlFor="product">
          <select
            id="product"
            name="product"
            defaultValue={defaultProduct ?? ""}
            className="flex h-12 w-full rounded-xl border border-input bg-background px-4 py-2 text-sm shadow-sm transition-colors focus-visible:border-ocean/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean/25"
          >
            <option value="">Select a product…</option>
            {products.map((p) => (
              <option key={p.id} value={p.slug}>
                {p.name}
              </option>
            ))}
            <option value="other">Other / Multiple</option>
          </select>
        </Field>
      </div>

      <div className="mt-5">
        <Field label="Message" htmlFor="message">
          <Textarea
            id="message"
            name="message"
            required
            placeholder={
              isQuote
                ? "Tell us the product, quantity (MT / containers), destination port and target timeline…"
                : "How can we help you?"
            }
          />
        </Field>
      </div>

      {status === "error" && (
        <p className="mt-4 text-sm text-destructive">
          Something went wrong. Please try again or email us directly.
        </p>
      )}

      <Button
        type="submit"
        variant="ocean"
        size="lg"
        disabled={status === "loading"}
        className="mt-6 w-full sm:w-auto"
      >
        {status === "loading" ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Send className="size-4" />
        )}
        {isQuote ? "Request Quote" : "Send Message"}
      </Button>
      <p className="mt-3 text-xs text-muted-foreground">
        We respect your privacy. Your details are only used to respond to your
        enquiry.
      </p>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}
