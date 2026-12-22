type PaginationItem = number | "ellipsis";

export function getPaginationItems(
  totalPages: number,
  currentPage: number,
  siblingCount: number,
): PaginationItem[] {
  if (totalPages <= siblingCount * 2 + 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const firstSibling = Math.max(currentPage - siblingCount, 1);
  const lastSibling = Math.min(currentPage + siblingCount, totalPages);
  const showLeftEllipsis = firstSibling > 2;
  const showRightEllipsis = lastSibling < totalPages - 1;

  if (!showLeftEllipsis && showRightEllipsis) {
    const lastVisiblePage = Math.min(totalPages, siblingCount * 2 + 3);
    return [
      ...Array.from({ length: lastVisiblePage }, (_, index) => index + 1),
      "ellipsis",
      totalPages,
    ];
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const firstVisiblePage = Math.max(1, totalPages - (siblingCount * 2 + 2));
    return [
      1,
      "ellipsis",
      ...Array.from(
        { length: totalPages - firstVisiblePage + 1 },
        (_, index) => firstVisiblePage + index,
      ),
    ];
  }

  return [
    1,
    "ellipsis",
    ...Array.from(
      { length: lastSibling - firstSibling + 1 },
      (_, index) => firstSibling + index,
    ),
    "ellipsis",
    totalPages,
  ];
}

export function getExplorePageUrl(query: string, page: number): string {
  const params = new URLSearchParams({ q: query });

  if (page > 1) {
    params.set("page", String(page));
  }

  return `/explore?${params.toString()}`;
}
