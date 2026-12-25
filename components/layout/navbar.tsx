"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";

import { mainNav, type NavItem } from "@/lib/site";
import { cn } from "@/lib/utils";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/common/icon";
import { Logo } from "@/components/common/logo";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const openWith = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(label);
  };
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(null), 120);
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // Solid once scrolled (or with the phone menu open). While transparent, the `on-photo:`
  // variant restyles everything for the dark photo banner that inner pages open on.
  const solid = scrolled || mobileOpen;

  return (
    <header
      data-nav-solid={solid ? "true" : "false"}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        solid
          ? "border-b border-border/70 backdrop-blur-xl backdrop-saturate-150 shadow-[0_1px_0_0_hsl(var(--border))]"
          : "border-b border-transparent bg-transparent",
        // the open phone menu is an opaque white sheet — match it rather than frosting the photo
        solid && (mobileOpen ? "bg-background" : "bg-background/80"),
      )}
    >
      {/* Tall with a big logo at the top of the page; slims down (logo too) once scrolled. */}
      <nav
        className={cn(
          "container-wide flex items-center justify-between gap-4 transition-[height] duration-300 ease-out",
          solid ? "h-16 lg:h-20" : "h-20 lg:h-28",
        )}
      >
        <Logo
          height={76}
          imgClassName={cn(
            "transition-[height] duration-300 ease-out",
            solid ? "h-11 lg:h-[54px]" : "h-[54px] lg:h-[76px]",
          )}
        />

        <div className="flex items-center gap-2 lg:gap-6">
          {/* Desktop nav */}
          <ul className="hidden items-center gap-0.5 lg:flex">
            {mainNav.map((item) => (
              <li
                key={item.label}
                className="relative"
                onMouseEnter={() => item.children && openWith(item.label)}
                onMouseLeave={scheduleClose}
              >
                {item.children ? (
                  <>
                    <button
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-[15px] py-2.5 text-[15.5px] font-medium transition-colors",
                        openMenu === item.label || isActive(item.href)
                          ? "text-foreground on-photo:text-white"
                          : "text-foreground/70 hover:text-foreground on-photo:text-white/80 on-photo:hover:text-white",
                      )}
                      aria-expanded={openMenu === item.label}
                    >
                      {item.label}
                      <ChevronDown
                        className={cn(
                          "size-3.5 transition-transform duration-300",
                          openMenu === item.label && "rotate-180",
                        )}
                      />
                    </button>
                    <MegaMenu
                      item={item}
                      open={openMenu === item.label}
                      onEnter={() => openWith(item.label)}
                      onLeave={scheduleClose}
                    />
                  </>
                ) : (
                  <Link
                    href={item.href}
                    className={cn(
                      "relative inline-flex items-center rounded-full px-[15px] py-2.5 text-[15.5px] font-medium transition-colors",
                      isActive(item.href)
                        ? "text-foreground on-photo:text-white"
                        : "text-foreground/70 hover:text-foreground on-photo:text-white/80 on-photo:hover:text-white",
                    )}
                  >
                    {item.label}
                    {isActive(item.href) && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-ocean on-photo:bg-emerald-400"
                      />
                    )}
                  </Link>
                )}
              </li>
            ))}
          </ul>

          <Button
            asChild
            variant="default"
            size="sm"
            className="hidden md:inline-flex on-photo:bg-white on-photo:text-navy-950 on-photo:shadow-none on-photo:hover:bg-white/90"
          >
            <Link href="/contact?type=quote">
              Get a Quote
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
          <button
            className="grid size-10 place-items-center rounded-full border border-border bg-background/60 text-foreground backdrop-blur lg:hidden on-photo:border-white/25 on-photo:bg-white/10 on-photo:text-white"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}

function MegaMenu({
  item,
  open,
  onEnter,
  onLeave,
}: {
  item: NavItem;
  open: boolean;
  onEnter: () => void;
  onLeave: () => void;
}) {
  return (
    <AnimatePresence>
      {open && item.children && (
        <motion.div
          // centred under its menu item via x: "-50%" — a Tailwind translate class would be
          // overwritten by the transform framer-motion writes for y/scale
          initial={{ opacity: 0, x: "-50%", y: 10, scale: 0.98 }}
          animate={{ opacity: 1, x: "-50%", y: 0, scale: 1 }}
          exit={{ opacity: 0, x: "-50%", y: 8, scale: 0.98 }}
          transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
          onMouseEnter={onEnter}
          onMouseLeave={onLeave}
          className="absolute left-1/2 top-full z-50 w-[34rem] pt-3"
        >
          <div className="overflow-hidden rounded-2xl border border-border bg-popover p-2 shadow-elevated">
            <div className="grid grid-cols-2 gap-1">
              {item.children.map((child) => (
                <Link
                  key={child.href}
                  href={child.href}
                  className="group/item flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-secondary"
                >
                  <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-ocean/10 text-ocean transition-colors group-hover/item:bg-ocean group-hover/item:text-white">
                    <Icon name={child.icon} className="size-4.5" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-sm font-semibold text-foreground">
                      {child.label}
                    </span>
                    <span className="mt-0.5 text-xs leading-snug text-muted-foreground">
                      {child.description}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function MobileMenu({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-x-0 top-16 z-40 h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-background lg:hidden"
        >
          <div className="container-wide flex flex-col gap-1 py-6">
            {mainNav.map((item) => (
              <div key={item.label} className="border-b border-border/60">
                {item.children ? (
                  <>
                    <button
                      onClick={() =>
                        setExpanded((v) => (v === item.label ? null : item.label))
                      }
                      className="flex w-full items-center justify-between py-4 text-left font-display text-lg font-semibold"
                    >
                      {item.label}
                      <ChevronDown
                        className={cn(
                          "size-5 text-muted-foreground transition-transform",
                          expanded === item.label && "rotate-180",
                        )}
                      />
                    </button>
                    <AnimatePresence>
                      {expanded === item.label && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                          className="overflow-hidden"
                        >
                          <div className="flex flex-col gap-1 pb-3 pl-1">
                            {item.children.map((child) => (
                              <Link
                                key={child.href}
                                href={child.href}
                                onClick={onClose}
                                className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-secondary"
                              >
                                <span className="grid size-8 place-items-center rounded-lg bg-ocean/10 text-ocean">
                                  <Icon name={child.icon} className="size-4" />
                                </span>
                                <span className="text-sm font-medium">
                                  {child.label}
                                </span>
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                ) : (
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className="block py-4 font-display text-lg font-semibold"
                  >
                    {item.label}
                  </Link>
                )}
              </div>
            ))}

            <div className="mt-6 flex items-center gap-3">
              <Button asChild variant="ocean" size="lg" className="flex-1">
                <Link href="/contact?type=quote" onClick={onClose}>
                  Get a Quote
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
