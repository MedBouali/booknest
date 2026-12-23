"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

interface BookErrorProps {
  retry: () => void;
}

export default function BookError({ retry }: BookErrorProps) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
      <AlertCircle className="size-12 text-danger" />

      <h2 className="mt-5 text-xl font-semibold text-foreground">
        Unable to load this book
      </h2>

      <p className="mt-2 max-w-md text-sm text-muted">
        Something went wrong while retrieving this book. Please try again.
      </p>

      <Button onClick={retry} className="mt-6">
        <RefreshCw className="mr-2 size-4" />
        Try again
      </Button>
    </div>
  );
}
