"use server";

import { createServerClient } from "../server";
import { Tables, TablesInsert, TablesUpdate } from "../types/database.types";

type NewListing = TablesInsert<"listings">;
type UpdateListing = TablesUpdate<"listings">;
type Listing = Tables<"listings">;
type ListingImage = Tables<"listing_images">;

type GetListingsParams = {
  userId?: string;
  category?: string;
  location?: string;
  minBathrooms?: number;
  minRooms?: number;
  minGuests?: number;
  maxPrice?: number;
};

export const getListings = async (
  params?: GetListingsParams,
): Promise<Listing[]> => {
  const supabase = await createServerClient();

  let query = supabase
    .from("listings")
    .select("*")
    .order("created_at", { ascending: false });

  if (params) {
    if (params.userId !== undefined) {
      query = query.eq("user_id", params.userId);
    }
    if (params.category !== undefined) {
      query = query.eq("category", params.category);
    }
    if (params.location !== undefined) {
      query = query.eq("location_value", params.location);
    }
    if (params.minBathrooms !== undefined) {
      query = query.gte("bathroom_count", params.minBathrooms);
    }
    if (params.minRooms !== undefined) {
      query = query.gte("room_count", params.minRooms);
    }
    if (params.minGuests !== undefined) {
      query = query.gte("guest_count", params.minGuests);
    }
    if (params.maxPrice !== undefined) {
      query = query.lte("price", params.maxPrice);
    }
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching listings:", error);
    throw new Error(`Error fetching listings: ${error.message}`);
  }

  return data ?? [];
};

export type HostListingWithDetails = Listing & {
  listing_images: ListingImage[];
  reservations: Tables<"reservations">[];
};

export const getHostListingsWithDetails = async (
  userId: string,
): Promise<HostListingWithDetails[]> => {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("listings")
    .select("*, listing_images(*), reservations(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching host listings with details:", error);
    throw new Error(
      `Error fetching host listings with details: ${error.message}`,
    );
  }

  return (data ?? []).map((item) => ({
    ...item,
    listing_images: item.listing_images ?? [],
    reservations: item.reservations ?? [],
  }));
};

export const getListingById = async (
  listingId: string,
): Promise<{ listing: Listing; images: ListingImage[] }> => {
  const supabase = await createServerClient();

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .select("*")
    .eq("id", listingId)
    .single();

  if (listingError) {
    console.error("Error fetching listing:", listingError);
    throw new Error(`Error fetching listing: ${listingError.message}`);
  }

  const { data: images, error: imagesError } = await supabase
    .from("listing_images")
    .select("*")
    .eq("listing_id", listingId)
    .order("order", { ascending: true });

  if (imagesError) {
    console.error("Error fetching listing images:", imagesError);
    throw new Error(`Error fetching listing images: ${imagesError.message}`);
  }

  return {
    listing,
    images: images ?? [],
  };
};

export const createListing = async (
  listing: NewListing,
  images?: { url: string; order: number }[],
): Promise<Listing> => {
  const supabase = await createServerClient();

  const { data: newListing, error: listingError } = await supabase
    .from("listings")
    .insert(listing)
    .select()
    .single();

  if (listingError) {
    console.error("Error creating listing:", listingError);
    throw new Error(`Error creating listing: ${listingError.message}`);
  }

  if (images && images.length > 0) {
    const listingImages = images.map((image) => ({
      listing_id: newListing.id,
      url: image.url,
      order: image.order,
    }));

    const { error: imagesError } = await supabase
      .from("listing_images")
      .insert(listingImages);

    if (imagesError) {
      console.error("Error adding listing images:", imagesError);
      throw new Error(`Error adding listing images: ${imagesError.message}`);
    }
  }

  return newListing;
};

export const updateListing = async (
  listingId: string,
  ownerId: string,
  updates: UpdateListing,
): Promise<Listing> => {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("listings")
    .update(updates)
    .eq("id", listingId)
    .eq("user_id", ownerId)
    .select()
    .single();

  if (error) {
    console.error("Error updating listing:", error);
    throw new Error(`Error updating listing: ${error.message}`);
  }

  return data;
};

export const deleteListing = async (
  listingId: string,
  ownerId: string,
): Promise<void> => {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("listings")
    .delete()
    .eq("id", listingId)
    .eq("user_id", ownerId)
    .select("id");

  if (error) {
    console.error("Error deleting listing:", error);
    throw new Error(`Error deleting listing: ${error.message}`);
  }

  if ((data ?? []).length === 0) {
    throw new Error("Listing not found or not owned by user");
  }
};
