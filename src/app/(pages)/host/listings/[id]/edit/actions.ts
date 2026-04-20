"use server";

import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { updateListing } from "@/lib/supabase/database/listings";
import { parseListingFormFields } from "@/lib/listing-form";
import { ROUTES } from "@/constants";
import { ERROR_MESSAGES } from "@/constants/copy";

type UpdateListingResult = { error: string } | undefined;

export const updateListingAction = async (
  listingId: string,
  formData: FormData,
): Promise<UpdateListingResult> => {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: ERROR_MESSAGES.requiresAuth };
  }

  const fields = parseListingFormFields(formData);
  if (!fields) {
    return { error: ERROR_MESSAGES.invalidInput };
  }

  try {
    await updateListing(listingId, user.id, {
      title: fields.title,
      description: fields.description,
      category: fields.category,
      location_value: fields.locationValue,
      price: fields.price,
      guest_count: fields.guestCount,
      room_count: fields.roomCount,
      bathroom_count: fields.bathroomCount,
    });
  } catch (error) {
    console.error("updateListingAction failed:", error);
    return { error: ERROR_MESSAGES.updateListingFailed };
  }

  redirect(ROUTES.HOST_DASHBOARD);
};
