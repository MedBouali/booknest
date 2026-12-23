import Image from "next/image";
import { UserRound } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PublicSellerProfile } from "@/types/seller";

interface SellerCardProps {
  profile: PublicSellerProfile | null;
}

export function SellerCard({ profile }: SellerCardProps) {
  const sellerName = profile?.displayName?.trim() || "BookNest seller";

  return (
    <Card className="mt-5">
      <CardHeader>
        <CardTitle className="text-lg">Seller</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="flex items-center gap-3">
          {profile?.photoURL ? (
            <Image
              src={profile.photoURL}
              alt=""
              width={44}
              height={44}
              className="size-11 rounded-full object-cover"
              unoptimized
            />
          ) : (
            <div className="flex size-11 items-center justify-center rounded-full bg-muted/10 text-muted">
              <UserRound aria-hidden="true" className="size-5" />
            </div>
          )}

          <div>
            <p className="font-medium text-foreground">{sellerName}</p>
            <p className="text-xs text-muted">BookNest seller</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
