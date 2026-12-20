import Link from "next/link";
import { BookX } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export default function BookNotFound() {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center px-4 text-center">
      <BookX className="size-14 text-muted" />

      <h1 className="mt-5 text-2xl font-bold text-foreground">
        Book not found
      </h1>

      <p className="mt-2 max-w-md text-sm text-muted">
        We couldn&apos;t find the book you&apos;re looking for. It may have been removed
        or is no longer available.
      </p>

      <Link
        href="/explore"
        className={cn(buttonVariants(), "mt-6 rounded-button")}
      >
        Explore books
      </Link>
    </div>
  );
}
