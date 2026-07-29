import Image from "next/image";
import { CalendarDays, Clock } from "lucide-react";

import type { NewsItem } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/common/section-heading";
import { Stagger, StaggerItem } from "@/components/common/stagger";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function LatestNews({ news }: { news: NewsItem[] }) {
  const list = news.slice(0, 3);
  return (
    <section className="section-padding">
      <div className="container-wide">
        <SectionHeading
          eyebrow="Newsroom"
          title="Insights & company news"
          description="Market intelligence, harvest updates and stories from across our global trade network."
          className="mb-14"
        />

        <Stagger className="grid gap-6 md:grid-cols-3" amount={0.1}>
          {list.map((item) => (
            <StaggerItem key={item.id} className="h-full">
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-card">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
                  />
                  <Badge
                    variant="default"
                    className="absolute left-3 top-3 bg-background/85 text-foreground backdrop-blur"
                  >
                    {item.category}
                  </Badge>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="size-3.5" />
                      {formatDate(item.date)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-3.5" />
                      {item.readTime}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold leading-snug tracking-tight transition-colors group-hover:text-ocean">
                    {item.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {item.excerpt}
                  </p>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
