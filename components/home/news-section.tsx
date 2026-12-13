import Image from "next/image";
import { CalendarDays, Clock } from "lucide-react";

import news from "@/data/news.json";
import type { NewsItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/common/reveal";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { HomeHeading, SECTION_Y, TINT_BG } from "./primitives";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function Meta({ item, className }: { item: NewsItem; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground", className)}>
      <span className="inline-flex items-center gap-1.5">
        <CalendarDays className="size-3.5" />
        <time dateTime={item.date}>{formatDate(item.date)}</time>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Clock className="size-3.5" />
        {item.readTime}
      </span>
    </div>
  );
}

function CategoryTag({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-navy-900 shadow-soft backdrop-blur">
      {children}
    </span>
  );
}

export function NewsSection() {
  const [lead, ...rest] = (news as NewsItem[]).slice(0, 3);

  return (
    <section className={`relative ${TINT_BG} ${SECTION_Y}`}>
      <div className="container-wide">
        <HomeHeading
          layout="split"
          eyebrow="Newsroom"
          title="Insights & company news"
          description="Market intelligence, harvest updates and stories from across our global trade network."
        />

        <div className="mt-12 grid gap-5 lg:mt-14 lg:grid-cols-12">
          {lead && (
            <Reveal variant="up" className="lg:col-span-7">
              <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-border/70 bg-white shadow-soft transition-shadow duration-500 hover:shadow-card">
                <div className="relative aspect-[16/10] overflow-hidden sm:aspect-[2/1] lg:aspect-auto lg:min-h-[17rem] lg:flex-1">
                  <Image
                    src={lead.image}
                    alt={lead.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
                  />
                  <div className="absolute left-4 top-4">
                    <CategoryTag>{lead.category}</CategoryTag>
                  </div>
                </div>
                <div className="flex flex-col p-6 sm:p-8">
                  <Meta item={lead} />
                  <h3 className="mt-4 font-display text-2xl/[1.25] font-semibold tracking-tight text-navy-950 transition-colors group-hover:text-ocean-700 sm:text-[1.75rem]/[1.25]">
                    {lead.title}
                  </h3>
                  <p className="mt-3 max-w-2xl text-[15px]/[1.7] text-muted-foreground">
                    {lead.excerpt}
                  </p>
                </div>
              </article>
            </Reveal>
          )}

          <Stagger className="grid gap-5 lg:col-span-5 lg:grid-rows-2" amount={0.1}>
            {rest.map((item) => (
              <StaggerItem key={item.id} className="h-full">
                <article className="group grid h-full overflow-hidden rounded-[1.5rem] border border-border/70 bg-white shadow-soft transition-shadow duration-500 hover:shadow-card sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                  <div className="relative aspect-[16/10] overflow-hidden sm:aspect-auto sm:min-h-full">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 40vw, 18vw"
                      className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.05]"
                    />
                    <div className="absolute left-3 top-3">
                      <CategoryTag>{item.category}</CategoryTag>
                    </div>
                  </div>
                  <div className="flex flex-col p-5 sm:p-6">
                    <Meta item={item} />
                    <h3 className="mt-3 font-display text-lg/[1.35] font-semibold tracking-tight text-navy-950 transition-colors group-hover:text-ocean-700">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm/[1.65] text-muted-foreground">
                      {item.excerpt}
                    </p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
