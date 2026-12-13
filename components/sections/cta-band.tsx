import { FinalCta } from "@/components/home/final-cta";

/**
 * Closing call-to-action on the inner pages — the same panel the landing page ends with,
 * so every page signs off identically. Props are passed straight through.
 */
export function CtaBand(props: Parameters<typeof FinalCta>[0]) {
  return <FinalCta {...props} />;
}
