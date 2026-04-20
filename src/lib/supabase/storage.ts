import { createServerClient } from "./server";
import {
  LISTING_IMAGES_BUCKET,
  STORAGE_CACHE_CONTROL_SECONDS,
} from "./storage-constants";

const PUBLIC_URL_MARKER = `/storage/v1/object/public/${LISTING_IMAGES_BUCKET}/`;

const extractStoragePath = (publicUrl: string): string | null => {
  try {
    const parsed = new URL(publicUrl);
    const markerIndex = parsed.pathname.indexOf(PUBLIC_URL_MARKER);
    if (markerIndex === -1) {
      return null;
    }
    const encodedPath = parsed.pathname.slice(
      markerIndex + PUBLIC_URL_MARKER.length,
    );
    if (!encodedPath) {
      return null;
    }
    return decodeURIComponent(encodedPath);
  } catch {
    return null;
  }
};

export const uploadListingImage = async (
  file: File,
  userId: string,
): Promise<string> => {
  const supabase = await createServerClient();

  const fileExt = file.name.split(".").pop() ?? "";
  const fileName = fileExt ? `${crypto.randomUUID()}.${fileExt}` : crypto.randomUUID();
  const filePath = `${userId}/${fileName}`;

  const { error } = await supabase.storage
    .from(LISTING_IMAGES_BUCKET)
    .upload(filePath, file, {
      cacheControl: STORAGE_CACHE_CONTROL_SECONDS,
      upsert: false,
      contentType: file.type,
    });

  if (error) {
    console.error("Error uploading image:", error);
    throw new Error(`Error uploading image: ${error.message}`);
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(LISTING_IMAGES_BUCKET).getPublicUrl(filePath);

  return publicUrl;
};

export const uploadMultipleListingImages = async (
  files: File[],
  userId: string,
): Promise<string[]> =>
  Promise.all(files.map((file) => uploadListingImage(file, userId)));

export const deleteListingImage = async (url: string): Promise<void> => {
  const supabase = await createServerClient();

  const filePath = extractStoragePath(url);
  if (!filePath) {
    throw new Error(`Unrecognized storage URL shape: ${url}`);
  }

  const { error } = await supabase.storage
    .from(LISTING_IMAGES_BUCKET)
    .remove([filePath]);

  if (error) {
    console.error("Error deleting image:", error);
    throw new Error(`Error deleting image: ${error.message}`);
  }
};
