"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LISTING_CATEGORIES } from "@/constants";
import { ERROR_MESSAGES, HOST_FORM_COPY } from "@/constants/copy";
import {
  LISTING_FIELD_LIMITS,
  MAX_IMAGES_PER_LISTING,
} from "@/constants/theme";
import { validateImageFiles } from "@/lib/validation/image";
import InkBrushLoader from "@/components/ink-brush-loader";
import { createListingAction } from "../actions";
import { IMAGE_URLS_FORM_KEY } from "../form-keys";

const UPLOAD_ENDPOINT = "/api/host/listings/upload";
const UPLOAD_FILES_FORM_KEY = "files";

const readErrorMessage = (payload: unknown): string | null => {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof payload.error === "string"
  ) {
    return payload.error;
  }
  return null;
};

const readUrls = (payload: unknown): string[] | null => {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "urls" in payload &&
    Array.isArray(payload.urls)
  ) {
    return payload.urls.filter(
      (url): url is string => typeof url === "string",
    );
  }
  return null;
};

const uploadImagesViaServer = async (files: File[]): Promise<string[]> => {
  const body = new FormData();
  files.forEach((file) => body.append(UPLOAD_FILES_FORM_KEY, file));

  const response = await fetch(UPLOAD_ENDPOINT, {
    method: "POST",
    body,
  });

  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    throw new Error(
      readErrorMessage(payload) ?? ERROR_MESSAGES.uploadImageFailed,
    );
  }

  const payload: unknown = await response.json();
  const urls = readUrls(payload);
  if (!urls) {
    throw new Error(ERROR_MESSAGES.uploadImageFailed);
  }
  return urls;
};

const NewListingForm = () => {
  const [category, setCategory] = useState("");
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createdPreviewsRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      createdPreviewsRef.current.forEach((url) => URL.revokeObjectURL(url));
      createdPreviewsRef.current = [];
    };
  }, []);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) {
      return;
    }
    const remaining = MAX_IMAGES_PER_LISTING - imageFiles.length;
    const nextFiles = Array.from(files).slice(0, remaining);
    const nextPreviews = nextFiles.map((file) => URL.createObjectURL(file));
    createdPreviewsRef.current.push(...nextPreviews);
    setImageFiles((prev) => [...prev, ...nextFiles]);
    setImagePreviews((prev) => [...prev, ...nextPreviews]);
    setErrorMessage(null);
  };

  const removeImage = (index: number) => {
    URL.revokeObjectURL(imagePreviews[index]);
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (formData: FormData) => {
    setErrorMessage(null);

    const validationError = await validateImageFiles(imageFiles);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    formData.set("category", category);

    setIsUploading(true);
    let uploadedUrls: string[] = [];
    try {
      uploadedUrls = await uploadImagesViaServer(imageFiles);
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : ERROR_MESSAGES.uploadImageFailed;
      setErrorMessage(message);
      setIsUploading(false);
      return;
    }
    setIsUploading(false);

    uploadedUrls.forEach((url) => formData.append(IMAGE_URLS_FORM_KEY, url));

    setIsSubmitting(true);
    const result = await createListingAction(formData);
    if (result?.error) {
      setErrorMessage(result.error);
      setIsSubmitting(false);
    }
  };

  const submitLabel = isUploading
    ? HOST_FORM_COPY.uploadingLabel
    : isSubmitting
      ? HOST_FORM_COPY.savingLabel
      : HOST_FORM_COPY.submitNewCta;

  return (
    <form action={handleSubmit}>
      <div className="space-y-8 border border-border/60 bg-card p-8">
        <div className="space-y-2">
          <Label
            htmlFor="title"
            className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
          >
            {HOST_FORM_COPY.fieldTitleLabel}
          </Label>
          <Input
            id="title"
            name="title"
            placeholder={HOST_FORM_COPY.fieldTitlePlaceholder}
            required
            className="rounded-none border-border bg-transparent"
          />
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="description"
            className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
          >
            {HOST_FORM_COPY.fieldDescriptionLabel}
          </Label>
          <Textarea
            id="description"
            name="description"
            placeholder={HOST_FORM_COPY.fieldDescriptionPlaceholder}
            rows={5}
            required
            className="rounded-none border-border bg-transparent"
          />
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="new-listing-category"
            className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
          >
            {HOST_FORM_COPY.fieldCategoryLabel}
          </Label>
          <Select value={category} onValueChange={setCategory} required>
            <SelectTrigger
              id="new-listing-category"
              className="w-full rounded-none border-border bg-transparent"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LISTING_CATEGORIES.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="location_value"
            className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
          >
            {HOST_FORM_COPY.fieldLocationLabel}
          </Label>
          <Input
            id="location_value"
            name="location_value"
            placeholder={HOST_FORM_COPY.fieldLocationPlaceholder}
            required
            className="rounded-none border-border bg-transparent"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label
              htmlFor="price"
              className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
            >
              {HOST_FORM_COPY.fieldPriceLabel}
            </Label>
            <Input
              id="price"
              name="price"
              type="number"
              inputMode="numeric"
              min={LISTING_FIELD_LIMITS.PRICE_MIN}
              max={LISTING_FIELD_LIMITS.PRICE_MAX}
              step={LISTING_FIELD_LIMITS.PRICE_STEP}
              required
              className="rounded-none border-border bg-transparent"
            />
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="guest_count"
              className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
            >
              {HOST_FORM_COPY.fieldGuestsLabel}
            </Label>
            <Input
              id="guest_count"
              name="guest_count"
              type="number"
              inputMode="numeric"
              min={LISTING_FIELD_LIMITS.GUEST_MIN}
              max={LISTING_FIELD_LIMITS.GUEST_MAX}
              required
              className="rounded-none border-border bg-transparent"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label
              htmlFor="room_count"
              className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
            >
              {HOST_FORM_COPY.fieldRoomsLabel}
            </Label>
            <Input
              id="room_count"
              name="room_count"
              type="number"
              inputMode="numeric"
              min={LISTING_FIELD_LIMITS.ROOM_MIN}
              max={LISTING_FIELD_LIMITS.ROOM_MAX}
              required
              className="rounded-none border-border bg-transparent"
            />
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="bathroom_count"
              className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
            >
              {HOST_FORM_COPY.fieldBathroomsLabel}
            </Label>
            <Input
              id="bathroom_count"
              name="bathroom_count"
              type="number"
              inputMode="numeric"
              min={LISTING_FIELD_LIMITS.BATHROOM_MIN}
              max={LISTING_FIELD_LIMITS.BATHROOM_MAX}
              required
              className="rounded-none border-border bg-transparent"
            />
          </div>
        </div>

        <div className="space-y-3">
          <Label className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground">
            {HOST_FORM_COPY.fieldImagesLabel}
          </Label>
          <p className="font-body text-xs text-muted-foreground">
            {HOST_FORM_COPY.fieldImagesHint}
          </p>
          <div className="grid grid-cols-3 gap-3">
            {imagePreviews.map((preview, index) => (
              <div
                key={preview}
                className="relative aspect-[4/3] overflow-hidden border border-border/40 bg-background"
              >
                <Image
                  src={preview}
                  alt={`${HOST_FORM_COPY.imagePreviewAltPrefix}${index + 1}`}
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="(max-width: 768px) 33vw, 16vw"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  aria-label={HOST_FORM_COPY.imageRemoveLabel}
                  className="absolute right-2 top-2 bg-washi-sumi/80 p-1 text-washi-kinari"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {imageFiles.length < MAX_IMAGES_PER_LISTING && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex aspect-[4/3] flex-col items-center justify-center gap-2 border border-dashed border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <ImagePlus className="h-6 w-6" />
                <span className="font-body text-xs tracking-[0.2em]">
                  {HOST_FORM_COPY.addImageCta}
                </span>
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleImageChange}
            className="hidden"
          />
        </div>

        {errorMessage && (
          <p className="text-center font-body text-xs text-destructive">
            {errorMessage}
          </p>
        )}

        <Button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="w-full rounded-none bg-primary py-6 font-body text-base tracking-[0.25em] text-primary-foreground hover:bg-primary/90"
        >
          {(isSubmitting || isUploading) && (
            <InkBrushLoader className="mr-3 text-primary-foreground/80" />
          )}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
};

export default NewListingForm;
