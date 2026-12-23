import type { ReactNode } from "react";
import { Suspense } from "react";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { CartProvider } from "@/features/cart/hooks";

interface StoreLayoutProps {
  children: ReactNode;
}

export default function StoreLayout({ children }: StoreLayoutProps) {
  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <Header />

        <main className="min-w-0 flex-1 pb-20 md:pb-0">{children}</main>

        <Footer />

        <Suspense
          fallback={
            <div
              aria-hidden="true"
              className="fixed inset-x-0 bottom-0 z-50 h-16 md:hidden"
            />
          }
        >
          <MobileNavigation />
        </Suspense>
      </div>
    </CartProvider>
  );
}
