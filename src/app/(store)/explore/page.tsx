import { ExploreHeader } from "@/features/explore/components/ExploreHeader";
import { ExploreTabs } from "@/features/explore/components/ExploreTabs";
import { ExploreFilters } from "@/features/explore/components/ExploreFilters";
import { ExploreResults } from "@/features/explore/components/ExploreResults";
import { Card } from "@/components/ui/card";

export default function ExplorePage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <ExploreHeader />

        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          <ExploreFilters />

          <Card className="min-w-0">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-semibold text-foreground">
                Browse books
              </h2>

              <ExploreTabs />
            </div>

            <ExploreResults />
          </Card>
        </div>
      </div>
    </div>
  );
}
