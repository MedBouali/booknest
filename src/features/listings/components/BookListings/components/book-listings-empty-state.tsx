import Link from "next/link";
import { BookOpen } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

export function BookListingsEmptyState() {
  return (
    <Card className="mt-4 mb-8 border-dashed px-6 text-center">
      <CardHeader className="items-center gap-0">
        <BookOpen aria-hidden="true" className="size-10 text-muted" />

        <CardTitle className="mt-4">No copies available yet</CardTitle>

        <CardDescription className="mt-2">
          Be the first to list this book on BookNest.
        </CardDescription>
      </CardHeader>

      <CardFooter className="justify-center pt-5">
        <Link
          href="/account/listings/new"
          className={cn(buttonVariants(), "rounded-button")}
        >
          List this book
        </Link>
      </CardFooter>
    </Card>
  );
}

export function BookListingsNoMatches({ onClear }: { onClear: () => void }) {
  return (
    <Card className="mt-3 mb-8 border-dashed p-10 text-center">
      <CardHeader className="items-center">
        <CardTitle>No matching offers</CardTitle>
        <CardDescription>
          Try selecting another book condition.
        </CardDescription>
      </CardHeader>
      <CardFooter className="justify-center">
        <Button
          variant="ghost"
          size="sm"
          className="text-primary"
          onClick={onClear}
        >
          Clear filters
        </Button>
      </CardFooter>
    </Card>
  );
}
