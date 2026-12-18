import Link from "next/link";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ExploreTabsProps {
  activeTab?: "all" | "listings" | "discover";
}

const tabs = [
  { label: "All books", value: "all" },
  { label: "For sale", value: "listings" },
  { label: "Discover", value: "discover" },
] as const;

export function ExploreTabs({ activeTab = "all" }: ExploreTabsProps) {
  return (
    <Tabs defaultValue={activeTab}>
      <TabsList
        aria-label="Explore categories"
        className="h-auto max-w-full justify-start overflow-x-auto"
      >
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="shrink-0"
            asChild
          >
            <Link
              href={`/explore?tab=${tab.value}`}
              aria-current={activeTab === tab.value ? "page" : undefined}
            >
              {tab.label}
            </Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
