"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface ListingDetailsErrorProps {
  error: Error & { digest?: string };
  retry: () => void;
}

export default function ListingDetailsError({
  error,
  retry,
}: ListingDetailsErrorProps) {
  useEffect(() => {
    console.error("Listing details page error:", error);
  }, [error]);

  return (
    <main className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertCircle aria-hidden="true" className="size-7" />
      </div>

      <h1 className="text-2xl font-bold text-foreground">
        Unable to load this listing
      </h1>

      <p className="mt-3 max-w-md text-sm leading-6 text-muted">
        Something went wrong while loading this book offer. Please try again.
      </p>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button onClick={retry}>
          <RefreshCw aria-hidden="true" className="size-4" />
          Try again
        </Button>

        <Link
          href="/explore"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "rounded-button",
          )}
        >
          Back to marketplace
        </Link>
      </div>
    </main>
  );
}
