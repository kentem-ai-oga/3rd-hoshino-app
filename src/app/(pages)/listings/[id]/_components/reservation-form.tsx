"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { format, differenceInDays } from "date-fns";
import { ja } from "date-fns/locale";
import { type DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROUTES } from "@/constants";
import { DATE_FORMATS, MIN_NIGHTS } from "@/constants/theme";
import {
  LISTING_DETAIL_COPY,
  PRICE_PARTS,
  RESERVATION_MESSAGES,
} from "@/constants/copy";
import {
  clearReservationIntent,
  loadReservationIntent,
  saveReservationIntent,
  type ReservationIntentPayload,
} from "@/lib/reservation-intent";
import InkBrushLoader from "@/components/ink-brush-loader";
import { createReservationAction } from "../actions";

type Props = {
  listingId: string;
  pricePerNight: number;
  maxGuests: number;
};

const submitReservation = async (payload: ReservationIntentPayload) => {
  const formData = new FormData();
  formData.append("listing_id", payload.listingId);
  formData.append("guest_count", payload.guestCount);
  formData.append("start_date", payload.startDate);
  formData.append("end_date", payload.endDate);
  return createReservationAction(formData);
};

const ReservationForm = ({ listingId, pricePerNight, maxGuests }: Props) => {
  const router = useRouter();
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [guestCount, setGuestCount] = useState("1");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [wasResumed, setWasResumed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nights =
    dateRange?.from && dateRange?.to
      ? differenceInDays(dateRange.to, dateRange.from)
      : 0;
  const totalPrice = nights * pricePerNight;
  const guestOptions = Array.from({ length: maxGuests }, (_, i) => i + 1);

  useEffect(() => {
    const intent = loadReservationIntent(listingId);
    if (!intent) {
      return;
    }

    setDateRange({
      from: new Date(intent.startDate),
      to: new Date(intent.endDate),
    });
    setGuestCount(intent.guestCount);
    setWasResumed(true);
    setError(null);
    clearReservationIntent(listingId);
  }, [listingId]);

  const handleSubmit = async () => {
    if (!dateRange?.from || !dateRange?.to) {
      setError(RESERVATION_MESSAGES.errorDatesRequired);
      return;
    }
    if (nights < MIN_NIGHTS) {
      setError(
        `${RESERVATION_MESSAGES.errorMinNightsPrefix}${MIN_NIGHTS}${RESERVATION_MESSAGES.errorMinNightsSuffix}`,
      );
      return;
    }

    const payload: ReservationIntentPayload = {
      listingId,
      startDate: format(dateRange.from, DATE_FORMATS.ISO_DATE),
      endDate: format(dateRange.to, DATE_FORMATS.ISO_DATE),
      guestCount,
    };

    setIsSubmitting(true);
    setError(null);
    setWasResumed(false);

    let leavingPage = false;
    try {
      const result = await submitReservation(payload);
      if (!result) {
        return;
      }

      if (result.code === "AUTH_REQUIRED") {
        saveReservationIntent(payload);
        const nextParam = encodeURIComponent(ROUTES.LISTING_DETAIL(listingId));
        router.push(`${ROUTES.LOGIN}?next=${nextParam}`);
        leavingPage = true;
        return;
      }

      setError(result.error);
    } finally {
      if (!leavingPage) {
        setIsSubmitting(false);
      }
    }
  };

  const submitLabel = isSubmitting
    ? RESERVATION_MESSAGES.inProgress
    : LISTING_DETAIL_COPY.reserveCta;

  return (
    <Card className="rounded-none border-border/60 bg-card">
      <CardContent className="space-y-6 py-6">
        <div className="flex items-baseline justify-between border-b border-border/50 pb-4">
          <div>
            <p className="font-display text-3xl text-foreground">
              {PRICE_PARTS.currency}
              {pricePerNight.toLocaleString()}
            </p>
            <span className="font-body text-xs tracking-[0.25em] text-muted-foreground">
              {PRICE_PARTS.perNightShort}
            </span>
          </div>
        </div>

        {wasResumed && (
          <div className="space-y-1 border border-primary/40 bg-primary/5 px-4 py-3 text-center font-body">
            <p className="text-xs tracking-[0.15em] text-foreground">
              {RESERVATION_MESSAGES.resumeTitle}
            </p>
            <p className="text-[11px] tracking-[0.1em] text-muted-foreground">
              {RESERVATION_MESSAGES.resumeBody}
            </p>
          </div>
        )}

        <div className="space-y-3">
          <Label className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground">
            {LISTING_DETAIL_COPY.reserveDurationLabel}
          </Label>
          <div className="flex justify-center">
            <Calendar
              mode="range"
              selected={dateRange}
              onSelect={setDateRange}
              locale={ja}
              disabled={{ before: new Date() }}
              numberOfMonths={1}
            />
          </div>
          {dateRange?.from && dateRange?.to && (
            <p className="text-center font-body text-xs tracking-[0.15em] text-muted-foreground">
              {format(dateRange.from, DATE_FORMATS.MONTH_DAY, { locale: ja })}
              {" 〜 "}
              {format(dateRange.to, DATE_FORMATS.MONTH_DAY, { locale: ja })}
              {"（"}
              {nights}
              {PRICE_PARTS.nightsUnit}
              {"）"}
            </p>
          )}
        </div>

        <div className="space-y-3">
          <Label
            htmlFor="reservation-guest-count"
            className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
          >
            {LISTING_DETAIL_COPY.reserveGuestCount}
          </Label>
          <Select value={guestCount} onValueChange={setGuestCount}>
            <SelectTrigger
              id="reservation-guest-count"
              className="w-full rounded-none border-border bg-transparent"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {guestOptions.map((count) => (
                <SelectItem key={count} value={String(count)}>
                  {count}
                  {LISTING_DETAIL_COPY.reserveGuestUnit}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {nights > 0 && (
          <div className="space-y-2 border-t border-border/50 pt-4 font-body text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>
                {PRICE_PARTS.currency}
                {pricePerNight.toLocaleString()} × {nights}
                {PRICE_PARTS.nightsUnit}
              </span>
              <span>
                {PRICE_PARTS.currency}
                {totalPrice.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between border-t border-border/50 pt-3 font-display text-base text-foreground">
              <span>{LISTING_DETAIL_COPY.reserveTotalLabel}</span>
              <span>
                {PRICE_PARTS.currency}
                {totalPrice.toLocaleString()}
              </span>
            </div>
          </div>
        )}

        {error && (
          <p className="text-center font-body text-xs text-destructive">
            {error}
          </p>
        )}

        <Button
          onClick={handleSubmit}
          disabled={isSubmitting || nights < MIN_NIGHTS}
          className="w-full rounded-none bg-primary py-6 font-body text-base tracking-[0.25em] text-primary-foreground hover:bg-primary/90"
        >
          {isSubmitting && (
            <InkBrushLoader className="mr-3 text-primary-foreground/80" />
          )}
          {submitLabel}
        </Button>
      </CardContent>
    </Card>
  );
};

export default ReservationForm;
