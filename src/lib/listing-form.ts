import { LISTING_CATEGORIES } from "@/constants";
import { LISTING_FIELD_LIMITS } from "@/constants/theme";
import { getString, getIntegerInRange } from "@/lib/form-data";

export type ListingFormFields = {
  title: string;
  description: string;
  category: string;
  locationValue: string;
  price: number;
  guestCount: number;
  roomCount: number;
  bathroomCount: number;
};

const isAllowedCategory = (value: string): boolean =>
  LISTING_CATEGORIES.some((category) => category.value === value);

export const parseListingFormFields = (
  formData: FormData,
): ListingFormFields | null => {
  const title = getString(formData, "title");
  const description = getString(formData, "description");
  const category = getString(formData, "category");
  const locationValue = getString(formData, "location_value");
  const price = getIntegerInRange(
    formData,
    "price",
    LISTING_FIELD_LIMITS.PRICE_MIN,
    LISTING_FIELD_LIMITS.PRICE_MAX,
  );
  const guestCount = getIntegerInRange(
    formData,
    "guest_count",
    LISTING_FIELD_LIMITS.GUEST_MIN,
    LISTING_FIELD_LIMITS.GUEST_MAX,
  );
  const roomCount = getIntegerInRange(
    formData,
    "room_count",
    LISTING_FIELD_LIMITS.ROOM_MIN,
    LISTING_FIELD_LIMITS.ROOM_MAX,
  );
  const bathroomCount = getIntegerInRange(
    formData,
    "bathroom_count",
    LISTING_FIELD_LIMITS.BATHROOM_MIN,
    LISTING_FIELD_LIMITS.BATHROOM_MAX,
  );

  if (
    !title ||
    !description ||
    !locationValue ||
    !isAllowedCategory(category) ||
    price === null ||
    guestCount === null ||
    roomCount === null ||
    bathroomCount === null
  ) {
    return null;
  }

  return {
    title,
    description,
    category,
    locationValue,
    price,
    guestCount,
    roomCount,
    bathroomCount,
  };
};
