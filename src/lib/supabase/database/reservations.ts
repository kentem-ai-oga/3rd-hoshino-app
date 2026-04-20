"use server";

import { createServerClient } from "../server";
import { Tables, TablesInsert } from "../types/database.types";

type Reservation = Tables<"reservations">;
type Listing = Tables<"listings">;
type ListingImage = Tables<"listing_images">;
type NewReservation = TablesInsert<"reservations">;

export type UserReservationDetails = Reservation & {
  listings: Pick<
    Listing,
    "id" | "title" | "price" | "location_value" | "user_id"
  > & {
    listing_images: Pick<ListingImage, "url">[];
  };
};

export const getUserReservations = async (
  userId: string,
): Promise<UserReservationDetails[]> => {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("reservations")
    .select(
      `
      *,
      listings (
        id,
        title,
        price,
        location_value,
        user_id,
        listing_images ( url )
      )
    `,
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching user reservations:", error);
    throw new Error(`Error fetching user reservations: ${error.message}`);
  }

  return (data ?? []).filter(
    (res): res is UserReservationDetails =>
      res.listings !== null && Array.isArray(res.listings.listing_images),
  );
};

export const checkListingAvailability = async (
  listingId: string,
  startDate: Date,
  endDate: Date,
): Promise<boolean> => {
  const supabase = await createServerClient();

  const dateRange = `[${startDate.toISOString()}, ${endDate.toISOString()})`;

  const { data, error } = await supabase
    .from("reservations")
    .select("id")
    .eq("listing_id", listingId)
    .overlaps("duration", dateRange);

  if (error) {
    console.error("Error checking listing availability:", error);
    throw new Error(`Error checking listing availability: ${error.message}`);
  }

  return (data ?? []).length === 0;
};

export type PostReservationParams = Omit<NewReservation, "duration"> & {
  start_date: string;
  end_date: string;
};

export const createReservation = async (
  reservation: PostReservationParams,
): Promise<Reservation> => {
  const supabase = await createServerClient();

  const { start_date, end_date, ...otherData } = reservation;

  const isAvailable = await checkListingAvailability(
    reservation.listing_id,
    new Date(start_date),
    new Date(end_date),
  );

  if (!isAvailable) {
    throw new Error("The listing is not available for the selected dates");
  }

  const newReservation: NewReservation = {
    ...otherData,
    duration: `[${start_date}, ${end_date})`,
  };

  const { data, error } = await supabase
    .from("reservations")
    .insert(newReservation)
    .select()
    .single();

  if (error) {
    console.error("Error creating reservation:", error);
    throw new Error(`Error creating reservation: ${error.message}`);
  }

  return data;
};

export const cancelReservation = async (
  reservationId: string,
  ownerId: string,
): Promise<void> => {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("reservations")
    .delete()
    .eq("id", reservationId)
    .eq("user_id", ownerId)
    .select("id");

  if (error) {
    console.error("Error canceling reservation:", error);
    throw new Error(`Error canceling reservation: ${error.message}`);
  }

  if ((data ?? []).length === 0) {
    throw new Error("Reservation not found or not owned by user");
  }
};
