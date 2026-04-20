import { MAX_IMAGES_PER_LISTING } from "@/constants/theme";

export const IMAGE_MIME_WHITELIST = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedImageMime = (typeof IMAGE_MIME_WHITELIST)[number];

export const IMAGE_MAX_SIZE_BYTES = 5 * 1024 * 1024;

export const IMAGE_MAGIC_NUMBER_HEADER_BYTES = 12;

export const IMAGE_VALIDATION_MESSAGES = {
  invalidType: "対応していない形式の画像です。JPEG / PNG / WebP のみアップロードできます。",
  tooLarge: "画像サイズが大きすぎます。1 枚あたり 5MB 以下にしてください。",
  tooMany: `画像は最大 ${MAX_IMAGES_PER_LISTING} 枚までです。`,
  corrupted: "画像ファイルを読み取れませんでした。別のファイルをお試しください。",
} as const;

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff] as const;
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;
const WEBP_RIFF_SIGNATURE = [0x52, 0x49, 0x46, 0x46] as const;
const WEBP_WEBP_SIGNATURE = [0x57, 0x45, 0x42, 0x50] as const;
const WEBP_WEBP_OFFSET = 8;

const bytesMatch = (
  bytes: Uint8Array,
  signature: readonly number[],
  offset = 0,
): boolean => signature.every((byte, index) => bytes[offset + index] === byte);

const detectMimeByMagicNumber = (bytes: Uint8Array): AllowedImageMime | null => {
  if (bytesMatch(bytes, JPEG_SIGNATURE)) {
    return "image/jpeg";
  }
  if (bytesMatch(bytes, PNG_SIGNATURE)) {
    return "image/png";
  }
  if (
    bytesMatch(bytes, WEBP_RIFF_SIGNATURE) &&
    bytesMatch(bytes, WEBP_WEBP_SIGNATURE, WEBP_WEBP_OFFSET)
  ) {
    return "image/webp";
  }
  return null;
};

const isAllowedMime = (mime: string): boolean =>
  IMAGE_MIME_WHITELIST.some((allowed) => allowed === mime);

export const validateImageFile = async (file: File): Promise<string | null> => {
  if (!isAllowedMime(file.type)) {
    return IMAGE_VALIDATION_MESSAGES.invalidType;
  }

  if (file.size > IMAGE_MAX_SIZE_BYTES) {
    return IMAGE_VALIDATION_MESSAGES.tooLarge;
  }

  const headerBuffer = await file
    .slice(0, IMAGE_MAGIC_NUMBER_HEADER_BYTES)
    .arrayBuffer();
  const detectedMime = detectMimeByMagicNumber(new Uint8Array(headerBuffer));

  if (detectedMime === null || detectedMime !== file.type) {
    return IMAGE_VALIDATION_MESSAGES.corrupted;
  }

  return null;
};

export const validateImageFiles = async (
  files: File[],
): Promise<string | null> => {
  if (files.length > MAX_IMAGES_PER_LISTING) {
    return IMAGE_VALIDATION_MESSAGES.tooMany;
  }
  for (const file of files) {
    const error = await validateImageFile(file);
    if (error) {
      return error;
    }
  }
  return null;
};
