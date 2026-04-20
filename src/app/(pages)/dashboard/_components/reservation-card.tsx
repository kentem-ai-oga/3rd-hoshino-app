"use client";

import { useState } from "react";
import { Calendar, Users, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants";
import { type UserReservationDetails } from "@/lib/supabase/database/reservations";
import { parseDateRange } from "@/lib/supabase/utils/date-range-parser";
import { asString } from "@/lib/narrow";
import { cancelReservationAction } from "../actions";
import {
  DASHBOARD_COPY,
  PRICE_PARTS,
  RESERVATION_CANCEL_COPY,
} from "@/constants/copy";
import { DATE_FORMATS } from "@/constants/theme";
import ListingImageFallback from "@/components/listing-image-fallback";
import InkStamp from "@/components/ink-stamp";

type Props = {
  reservation: UserReservationDetails;
  type: "upcoming" | "past";
};

const DISSOLVE_DURATION_MS = 600;

const ReservationCard = ({ reservation, type }: Props) => {
  const isPast = type === "past";
  const {
    listings,
    total_price,
    guest_count,
    listing_id,
    id: reservationId,
  } = reservation;
  const { title, location_value, listing_images } = listings;
  const imageUrl = listing_images?.[0]?.url ?? "";

  const duration = asString(reservation.duration);
  const { startDate, endDate } = parseDateRange(duration);
  const dateDisplay =
    startDate && endDate
      ? `${format(startDate, DATE_FORMATS.YEAR_MONTH_DAY, { locale: ja })} 〜 ${format(
          endDate,
          DATE_FORMATS.YEAR_MONTH_DAY,
          { locale: ja },
        )}`
      : "";

  const totalPrice = total_price ?? 0;
  const guestsLabel = `${guest_count ?? 0}${DASHBOARD_COPY.reservationGuests}`;

  const [isDissolving, setIsDissolving] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const handleCancel = async () => {
    if (isDissolving) {
      return;
    }
    setCancelError(null);
    const result = await cancelReservationAction(reservationId);
    if (result?.error) {
      setCancelError(result.error);
      return;
    }
    setIsDissolving(true);
    await new Promise<void>((resolve) =>
      window.setTimeout(resolve, DISSOLVE_DURATION_MS),
    );
  };

  return (
    <article
      className={`relative grid gap-6 border border-border/60 bg-card p-4 md:grid-cols-[260px_1fr] md:p-6 ${isDissolving ? "animate-card-dissolve" : ""}`}
    >
      {isDissolving && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-1 animate-solve-float">
          <InkStamp label={RESERVATION_CANCEL_COPY.stampLabel} />
        </div>
      )}
      <div className="relative aspect-[4/3] overflow-hidden border border-border/40 bg-background">
        {imageUrl.length > 0 ? (
          <Image
            src={imageUrl}
            alt={title ?? ""}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 260px"
          />
        ) : (
          <ListingImageFallback
            locationValue={location_value ?? ""}
            listingId={listing_id}
          />
        )}
      </div>

      <div className="flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <h3 className="font-display text-2xl tracking-[0.05em] text-foreground">
            {title}
          </h3>
          <div className="ink-rule" />
          <div className="grid gap-3 font-body text-xs tracking-[0.15em] text-muted-foreground md:grid-cols-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              <span>{dateDisplay}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <span>{guestsLabel}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              <span>{location_value}</span>
            </div>
          </div>
        </div>

        {cancelError && (
          <p className="font-body text-xs text-destructive">{cancelError}</p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/40 pt-4">
          <p className="font-display text-lg text-foreground">
            {PRICE_PARTS.currency}
            {totalPrice.toLocaleString()}
          </p>
          <div className="flex gap-2">
            <Button
              asChild
              variant="outline"
              className="rounded-none border-border font-body tracking-[0.2em]"
            >
              <Link href={ROUTES.LISTING_DETAIL(listing_id)}>
                {DASHBOARD_COPY.detailCta}
              </Link>
            </Button>
            {!isPast && (
              <Button
                type="button"
                onClick={handleCancel}
                disabled={isDissolving}
                variant="outline"
                className="rounded-none border-destructive/60 font-body tracking-[0.2em] text-destructive"
              >
                {DASHBOARD_COPY.cancelCta}
              </Button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export default ReservationCard;
