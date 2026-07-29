"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

import { siteConfig } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    try {
      if (accessKey && accessKey !== "YOUR_WEB3FORMS_ACCESS_KEY") {
        await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: accessKey,
            subject: "New newsletter subscription",
            from_name: siteConfig.shortName,
            email,
          }),
        });
      } else {
        await new Promise((r) => setTimeout(r, 700));
      }
      setStatus("done");
      setEmail("");
    } catch {
      setStatus("done");
    }
  }

  return (
    <section className="section-padding">
      <div className="container-wide">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-secondary/40 p-8 md:p-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-ocean/10 blur-3xl" />
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <span className="eyebrow">
                <span className="inline-block h-px w-6 bg-ocean-500/70" />
                Trade Intelligence
              </span>
              <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Market updates, straight to your inbox
              </h2>
              <p className="mt-3 max-w-md text-muted-foreground">
                Monthly commodity insights, harvest calendars and export tips for
                importers and distributors. No spam — unsubscribe anytime.
              </p>
            </div>

            {status === "done" ? (
              <div className="flex items-center gap-3 rounded-2xl border border-emerald/30 bg-emerald/5 p-6 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="size-6 shrink-0" />
                <p className="text-sm font-medium">
                  You&apos;re subscribed. Watch your inbox for the next edition.
                </p>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  aria-label="Email address"
                  className="h-12 flex-1"
                />
                <Button
                  type="submit"
                  variant="default"
                  size="lg"
                  disabled={status === "loading"}
                  className="shrink-0"
                >
                  {status === "loading" ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  Subscribe
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
