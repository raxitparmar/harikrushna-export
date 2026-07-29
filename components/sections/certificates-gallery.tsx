"use client";

import Image from "next/image";
import { BadgeCheck, Maximize2, ShieldCheck } from "lucide-react";

import type { Certificate } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Stagger, StaggerItem } from "@/components/common/stagger";

export function CertificatesGallery({
  certificates,
}: {
  certificates: Certificate[];
}) {
  return (
    <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" amount={0.06}>
      {certificates.map((cert) => (
        <StaggerItem key={cert.id} className="h-full">
          <Dialog>
            <DialogTrigger asChild>
              <button className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-left shadow-soft transition-all duration-500 hover:-translate-y-1 hover:border-ocean/40 hover:shadow-card">
                {/* Certificate scan preview */}
                <div className="relative aspect-[4/3] overflow-hidden bg-secondary/50">
                  {cert.image ? (
                    <Image
                      src={cert.image}
                      alt={`${cert.title} certificate`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-contain object-top p-3 transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-ocean">
                      <BadgeCheck className="size-12" />
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-end justify-end bg-gradient-to-t from-navy-950/50 via-transparent to-transparent opacity-0 transition-opacity duration-400 group-hover:opacity-100">
                    <span className="m-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-navy-900 backdrop-blur">
                      <Maximize2 className="size-3.5" />
                      View
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-ocean/10 text-ocean">
                      <BadgeCheck className="size-5" />
                    </span>
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                      {cert.year}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold leading-tight tracking-tight">
                    {cert.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-ocean">{cert.issuer}</p>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {cert.description}
                  </p>
                </div>
              </button>
            </DialogTrigger>

            <DialogContent className="max-w-2xl overflow-hidden p-0">
              <DialogTitle className="sr-only">{cert.title}</DialogTitle>
              <div className="grid gap-0 sm:grid-cols-[1.3fr_1fr]">
                <div className="relative aspect-[3/4] bg-secondary sm:aspect-auto">
                  {cert.image ? (
                    <Image
                      src={cert.image}
                      alt={`${cert.title} — issued by ${cert.issuer}`}
                      fill
                      sizes="(max-width: 640px) 100vw, 400px"
                      className="object-contain p-2"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-ocean">
                      <ShieldCheck className="size-16" />
                    </div>
                  )}
                </div>
                <div className="flex flex-col justify-center p-6">
                  <span className="grid size-12 place-items-center rounded-xl bg-navy-900 text-emerald">
                    <BadgeCheck className="size-6" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold tracking-tight">
                    {cert.title}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-ocean">{cert.issuer}</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {cert.description}
                  </p>
                  <p className="mt-4 text-xs uppercase tracking-widest text-muted-foreground">
                    Obtained {cert.year}
                  </p>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
