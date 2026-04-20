"use server";

import { revalidatePath } from "next/cache";
import { createServerClient } from "@/lib/supabase/server";
import { deleteListing } from "@/lib/supabase/database/listings";
import { ROUTES } from "@/constants";
import { ERROR_MESSAGES } from "@/constants/copy";

type DeleteListingResult = { error: string } | undefined;

export const deleteListingAction = async (
  listingId: string,
): Promise<DeleteListingResult> => {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: ERROR_MESSAGES.requiresAuth };
  }

  try {
    await deleteListing(listingId, user.id);
  } catch (error) {
    console.error("deleteListingAction failed:", error);
    return { error: ERROR_MESSAGES.deleteListingFailed };
  }

  revalidatePath(ROUTES.HOST_DASHBOARD);
};
