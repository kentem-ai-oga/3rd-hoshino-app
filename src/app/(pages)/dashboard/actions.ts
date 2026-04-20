"use server";

import { revalidatePath } from "next/cache";
import { createServerClient } from "@/lib/supabase/server";
import { cancelReservation } from "@/lib/supabase/database/reservations";
import { ROUTES } from "@/constants";
import { ERROR_MESSAGES } from "@/constants/copy";

type CancelReservationResult = { error: string } | undefined;

export const cancelReservationAction = async (
  reservationId: string,
): Promise<CancelReservationResult> => {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: ERROR_MESSAGES.requiresAuth };
  }

  try {
    await cancelReservation(reservationId, user.id);
  } catch (error) {
    console.error("cancelReservationAction failed:", error);
    return { error: ERROR_MESSAGES.cancelReservationFailed };
  }

  revalidatePath(ROUTES.DASHBOARD);
};
