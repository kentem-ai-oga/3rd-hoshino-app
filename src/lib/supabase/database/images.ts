"use server";

import { createServerClient } from "../server";
import { deleteListingImage as deleteImageFromStorage } from "../storage";
import { Tables, TablesInsert, TablesUpdate } from "../types/database.types";

type ListingImage = Tables<"listing_images">;
type NewListingImage = TablesInsert<"listing_images">;
type UpdateListingImage = TablesUpdate<"listing_images">;

export const getListingImages = async (
  listingId: string,
): Promise<ListingImage[]> => {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("listing_images")
    .select("*")
    .eq("listing_id", listingId)
    .order("order", { ascending: true });

  if (error) {
    console.error("Error fetching listing images:", error);
    throw new Error(`Error fetching listing images: ${error.message}`);
  }

  return data ?? [];
};

export const addListingImage = async (
  image: NewListingImage,
): Promise<ListingImage> => {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("listing_images")
    .insert(image)
    .select()
    .single();

  if (error) {
    console.error("Error adding listing image:", error);
    throw new Error(`Error adding listing image: ${error.message}`);
  }

  return data;
};

export const addMultipleListingImages = async (
  listingId: string,
  imageUrls: string[],
): Promise<ListingImage[]> => {
  const supabase = await createServerClient();

  const images = imageUrls.map((url, index) => ({
    listing_id: listingId,
    url,
    order: index,
  }));

  const { data, error } = await supabase
    .from("listing_images")
    .insert(images)
    .select();

  if (error) {
    console.error("Error adding multiple listing images:", error);
    throw new Error(`Error adding multiple listing images: ${error.message}`);
  }

  return data ?? [];
};

export const updateListingImage = async (
  imageId: string,
  updates: UpdateListingImage,
): Promise<ListingImage> => {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("listing_images")
    .update(updates)
    .eq("id", imageId)
    .select()
    .single();

  if (error) {
    console.error("Error updating listing image:", error);
    throw new Error(`Error updating listing image: ${error.message}`);
  }

  return data;
};

export const deleteListingImageRecord = async (
  imageId: string,
): Promise<void> => {
  const supabase = await createServerClient();

  const { data: image, error: fetchError } = await supabase
    .from("listing_images")
    .select("url")
    .eq("id", imageId)
    .single();

  if (fetchError) {
    console.error("Error fetching image for deletion:", fetchError);
    throw new Error(`Error fetching image for deletion: ${fetchError.message}`);
  }

  try {
    await deleteImageFromStorage(image.url);
  } catch (storageError) {
    console.error("Error deleting image from storage:", storageError);
  }

  const { error: deleteError } = await supabase
    .from("listing_images")
    .delete()
    .eq("id", imageId);

  if (deleteError) {
    console.error("Error deleting image from database:", deleteError);
    throw new Error(
      `Error deleting image from database: ${deleteError.message}`,
    );
  }
};

export const updateImageOrders = async (
  imageUpdates: { id: string; order: number }[],
): Promise<ListingImage[]> => {
  const supabase = await createServerClient();

  const results: ListingImage[] = [];

  for (const { id, order } of imageUpdates) {
    const { data, error } = await supabase
      .from("listing_images")
      .update({ order })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error(`Error updating image order for id ${id}:`, error);
      throw new Error(`Error updating image order: ${error.message}`);
    }

    results.push(data);
  }

  return results;
};
