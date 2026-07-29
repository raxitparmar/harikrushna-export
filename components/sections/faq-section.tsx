"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import type { FaqItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";

export function FaqSection({ faqs }: { faqs: FaqItem[] }) {
  const categories = useMemo(() => {
    const s: string[] = [];
    for (const f of faqs) if (!s.includes(f.category)) s.push(f.category);
    return ["All", ...s];
  }, [faqs]);

  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter((f) => {
      const matchCat = category === "All" || f.category === category;
      const matchQuery =
        !q ||
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [faqs, category, query]);

  return (
    <div className="grid gap-10 lg:grid-cols-[300px_1fr] lg:gap-16">
      {/* Sidebar */}
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions…"
            className="pl-10"
            aria-label="Search FAQs"
          />
        </div>
        <div className="mt-5 flex flex-wrap gap-2 lg:flex-col lg:gap-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-xl px-3.5 py-2 text-left text-sm font-medium transition-colors",
                category === cat
                  ? "bg-navy-900 text-white lg:bg-secondary lg:text-primary"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </aside>

      {/* Accordion */}
      <div>
        {filtered.length > 0 ? (
          <Accordion type="single" collapsible className="w-full">
            {filtered.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <p className="font-display text-lg font-semibold">No results found</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Try a different search term or category.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
