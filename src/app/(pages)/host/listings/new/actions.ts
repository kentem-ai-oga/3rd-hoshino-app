"use server";

import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { createListing } from "@/lib/supabase/database/listings";
import { LISTING_IMAGES_BUCKET } from "@/lib/supabase/storage-constants";
import { parseListingFormFields } from "@/lib/listing-form";
import { ROUTES } from "@/constants";
import { ERROR_MESSAGES } from "@/constants/copy";
import { MAX_IMAGES_PER_LISTING } from "@/constants/theme";
import { IMAGE_URLS_FORM_KEY } from "./form-keys";

const buildAllowedImageUrlPrefix = (userId: string): string => {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return `${base}/storage/v1/object/public/${LISTING_IMAGES_BUCKET}/${userId}/`;
};

const collectImageUrls = (formData: FormData, userId: string): string[] => {
  const allowedPrefix = buildAllowedImageUrlPrefix(userId);
  return formData
    .getAll(IMAGE_URLS_FORM_KEY)
    .filter((value): value is string => typeof value === "string")
    .filter((url) => url.startsWith(allowedPrefix))
    .slice(0, MAX_IMAGES_PER_LISTING);
};

type CreateListingResult = { error: string } | undefined;

export const createListingAction = async (
  formData: FormData,
): Promise<CreateListingResult> => {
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

  const imageUrls = collectImageUrls(formData, user.id);
  const images = imageUrls.map((url, index) => ({ url, order: index }));

  try {
    await createListing(
      {
        user_id: user.id,
        title: fields.title,
        description: fields.description,
        category: fields.category,
        location_value: fields.locationValue,
        price: fields.price,
        guest_count: fields.guestCount,
        room_count: fields.roomCount,
        bathroom_count: fields.bathroomCount,
      },
      images,
    );
  } catch (error) {
    console.error("createListingAction failed:", error);
    return { error: ERROR_MESSAGES.createListingFailed };
  }

  redirect(ROUTES.HOST_DASHBOARD);
};
