import { SiInstagram, SiFacebook, SiX } from "@icons-pack/react-simple-icons";

interface FooterBottomProps {
  currentYear: number;
}

export function FooterBottom({ currentYear }: FooterBottomProps) {
  return (
    <div className="border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-sm text-muted sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <p>© {currentYear} BookNest. All rights reserved.</p>

        <div className="flex items-center gap-4">
          <span>Made for book lovers</span>
          <div className="flex items-center gap-3">
            <span aria-label="Social media links" className="sr-only">
              Social media
            </span>
            <SiInstagram className="size-4" aria-hidden="true" />
            <SiFacebook className="size-4" aria-hidden="true" />
            <SiX className="size-4" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
