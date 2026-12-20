import type { GoogleBookDetails } from "@/lib/api/google-books";
import { Badge } from "@/components/ui/badge";

interface BookMetadataProps {
  book: GoogleBookDetails;
}

export function BookMetadata({ book }: BookMetadataProps) {
  const metadata = [
    { label: "Publisher", value: book.publisher },
    { label: "Published", value: book.publishedDate },
    { label: "Pages", value: book.pageCount?.toString() },
    { label: "Language", value: book.language?.toUpperCase() },
    {
      label: "ISBN",
      value: book.industryIdentifiers
        ?.map((identifier) => identifier.identifier)
        .join(", "),
    },
  ].filter((item) => item.value);

  if (!metadata.length && !book.categories?.length) {
    return null;
  }

  return (
    <section aria-labelledby="book-metadata-heading">
      <h2
        id="book-metadata-heading"
        className="text-lg font-semibold text-foreground"
      >
        Book information
      </h2>

      <dl className="mt-4 divide-y divide-border">
        {metadata.map((item) => (
          <div
            key={item.label}
            className="flex flex-wrap justify-between gap-2 py-3 text-sm"
          >
            <dt className="font-medium text-muted">{item.label}</dt>
            <dd className="text-right text-foreground">{item.value}</dd>
          </div>
        ))}
      </dl>

      {book.categories && book.categories.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-foreground">Categories</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {book.categories.map((category) => (
              <li key={category}>
                <Badge variant="outline">{category}</Badge>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
