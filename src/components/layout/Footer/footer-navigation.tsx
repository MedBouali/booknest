import Link from "next/link";

import { FOOTER_GROUPS } from "./constants";

export function FooterNavigation() {
  return (
    <>
      {FOOTER_GROUPS.map((group) => (
        <nav key={group.title} aria-label={group.title}>
          <h2 className="mb-4 text-sm font-semibold text-foreground">
            {group.title}
          </h2>

          <ul className="space-y-3">
            {group.links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </>
  );
}
