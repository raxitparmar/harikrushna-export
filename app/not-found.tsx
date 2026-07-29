import Link from "next/link";
import { ArrowRight, Home, Package } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/common/logo";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-fade [background-size:44px_44px] opacity-60 [mask-image:radial-gradient(60%_50%_at_50%_40%,black,transparent)]" />
        <div className="absolute left-1/2 top-1/3 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-radial-fade blur-2xl" />
      </div>

      <div className="container-wide flex flex-col items-center text-center">
        <LogoMark className="size-12 rounded-2xl" />
        <p className="mt-8 font-display text-[6rem] font-bold leading-none tracking-tight text-gradient sm:text-[8rem]">
          404
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          This shipment took a wrong turn
        </h1>
        <p className="mt-4 max-w-md text-muted-foreground">
          The page you&apos;re looking for has moved or never existed. Let&apos;s get
          you back on route.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="ocean" size="lg">
            <Link href="/">
              <Home className="size-4" />
              Back to Home
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/products">
              <Package className="size-4" />
              Browse Products
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
