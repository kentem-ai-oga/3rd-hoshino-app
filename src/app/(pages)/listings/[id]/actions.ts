"use server";

import { differenceInDays } from "date-fns";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { createReservation } from "@/lib/supabase/database/reservations";
import { getString, getIntegerInRange } from "@/lib/form-data";
import { ROUTES } from "@/constants";
import { ERROR_MESSAGES } from "@/constants/copy";
import { LISTING_FIELD_LIMITS, MIN_NIGHTS } from "@/constants/theme";

export type CreateReservationResultCode = "AUTH_REQUIRED" | "GENERIC";

type CreateReservationResult =
  | { error: string; code: CreateReservationResultCode }
  | undefined;

const parseIsoDate = (value: string): Date | null => {
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) ? parsed : null;
};

export const createReservationAction = async (
  formData: FormData,
): Promise<CreateReservationResult> => {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: ERROR_MESSAGES.requiresAuth, code: "AUTH_REQUIRED" };
  }

  const listingId = getString(formData, "listing_id");
  const startDateStr = getString(formData, "start_date");
  const endDateStr = getString(formData, "end_date");
  const guestCount = getIntegerInRange(
    formData,
    "guest_count",
    LISTING_FIELD_LIMITS.GUEST_MIN,
    LISTING_FIELD_LIMITS.GUEST_MAX,
  );

  if (!listingId || !startDateStr || !endDateStr || guestCount === null) {
    return { error: ERROR_MESSAGES.invalidInput, code: "GENERIC" };
  }

  const startDate = parseIsoDate(startDateStr);
  const endDate = parseIsoDate(endDateStr);
  if (!startDate || !endDate) {
    return { error: ERROR_MESSAGES.invalidInput, code: "GENERIC" };
  }

  const nights = differenceInDays(endDate, startDate);
  if (nights < MIN_NIGHTS) {
    return { error: ERROR_MESSAGES.invalidInput, code: "GENERIC" };
  }

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .select("price, guest_count")
    .eq("id", listingId)
    .single();

  if (listingError || !listing) {
    return { error: ERROR_MESSAGES.listingNotFound, code: "GENERIC" };
  }

  if (guestCount > listing.guest_count) {
    return { error: ERROR_MESSAGES.invalidInput, code: "GENERIC" };
  }

  const totalPrice = nights * listing.price;

  try {
    await createReservation({
      listing_id: listingId,
      user_id: user.id,
      guest_count: guestCount,
      total_price: totalPrice,
      start_date: startDateStr,
      end_date: endDateStr,
    });
  } catch (error) {
    console.error("createReservationAction failed:", error);
    return { error: ERROR_MESSAGES.createReservationFailed, code: "GENERIC" };
  }

  redirect(`${ROUTES.DASHBOARD}?celebrated=1`);
};
