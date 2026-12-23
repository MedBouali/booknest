export default function ListingDetailsLoading() {
  return (
    <main className="container mx-auto animate-pulse px-4 py-10 sm:px-6 lg:py-16">
      <div className="mb-8 h-8 w-40 rounded-lg bg-muted/20" />

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="mx-auto aspect-[3/4] w-full max-w-[320px] rounded-card bg-muted/20" />

        <div className="space-y-6">
          <div className="h-6 w-32 rounded bg-muted/20" />
          <div className="h-10 w-3/4 rounded bg-muted/20" />
          <div className="h-5 w-1/2 rounded bg-muted/20" />
          <div className="h-10 w-40 rounded bg-muted/20" />
          <div className="h-48 rounded-card bg-muted/20" />
          <div className="h-24 rounded-card bg-muted/20" />
        </div>
      </div>
    </main>
  );
}
