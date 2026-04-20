"use client";

import { useState } from "react";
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
import { HOST_FORM_COPY } from "@/constants/copy";
import { LISTING_FIELD_LIMITS } from "@/constants/theme";
import { type Tables } from "@/lib/supabase/types/database.types";
import InkBrushLoader from "@/components/ink-brush-loader";
import { updateListingAction } from "../actions";

type Props = {
  listing: Tables<"listings">;
};

const EditListingForm = ({ listing }: Props) => {
  const [category, setCategory] = useState(listing.category);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    formData.set("category", category);
    const result = await updateListingAction(listing.id, formData);
    if (result?.error) {
      setErrorMessage(result.error);
      setIsSubmitting(false);
    }
  };

  return (
    <form action={handleSubmit}>
      <div className="space-y-8 border border-border/60 bg-card p-8">
        <div className="space-y-2">
          <Label
            htmlFor="edit-title"
            className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
          >
            {HOST_FORM_COPY.fieldTitleLabel}
          </Label>
          <Input
            id="edit-title"
            name="title"
            defaultValue={listing.title}
            required
            className="rounded-none border-border bg-transparent"
          />
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="edit-description"
            className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
          >
            {HOST_FORM_COPY.fieldDescriptionLabel}
          </Label>
          <Textarea
            id="edit-description"
            name="description"
            defaultValue={listing.description}
            rows={5}
            required
            className="rounded-none border-border bg-transparent"
          />
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="edit-category"
            className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
          >
            {HOST_FORM_COPY.fieldCategoryLabel}
          </Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger
              id="edit-category"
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
            htmlFor="edit-location"
            className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
          >
            {HOST_FORM_COPY.fieldLocationLabel}
          </Label>
          <Input
            id="edit-location"
            name="location_value"
            defaultValue={listing.location_value}
            required
            className="rounded-none border-border bg-transparent"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label
              htmlFor="edit-price"
              className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
            >
              {HOST_FORM_COPY.fieldPriceLabel}
            </Label>
            <Input
              id="edit-price"
              name="price"
              type="number"
              inputMode="numeric"
              min={LISTING_FIELD_LIMITS.PRICE_MIN}
              max={LISTING_FIELD_LIMITS.PRICE_MAX}
              step={LISTING_FIELD_LIMITS.PRICE_STEP}
              defaultValue={listing.price}
              required
              className="rounded-none border-border bg-transparent"
            />
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="edit-guests"
              className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
            >
              {HOST_FORM_COPY.fieldGuestsLabel}
            </Label>
            <Input
              id="edit-guests"
              name="guest_count"
              type="number"
              inputMode="numeric"
              min={LISTING_FIELD_LIMITS.GUEST_MIN}
              max={LISTING_FIELD_LIMITS.GUEST_MAX}
              defaultValue={listing.guest_count}
              required
              className="rounded-none border-border bg-transparent"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label
              htmlFor="edit-rooms"
              className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
            >
              {HOST_FORM_COPY.fieldRoomsLabel}
            </Label>
            <Input
              id="edit-rooms"
              name="room_count"
              type="number"
              inputMode="numeric"
              min={LISTING_FIELD_LIMITS.ROOM_MIN}
              max={LISTING_FIELD_LIMITS.ROOM_MAX}
              defaultValue={listing.room_count}
              required
              className="rounded-none border-border bg-transparent"
            />
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="edit-baths"
              className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground"
            >
              {HOST_FORM_COPY.fieldBathroomsLabel}
            </Label>
            <Input
              id="edit-baths"
              name="bathroom_count"
              type="number"
              inputMode="numeric"
              min={LISTING_FIELD_LIMITS.BATHROOM_MIN}
              max={LISTING_FIELD_LIMITS.BATHROOM_MAX}
              defaultValue={listing.bathroom_count}
              required
              className="rounded-none border-border bg-transparent"
            />
          </div>
        </div>

        {errorMessage && (
          <p className="text-center font-body text-xs text-destructive">
            {errorMessage}
          </p>
        )}

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-none bg-primary py-6 font-body text-base tracking-[0.25em] text-primary-foreground hover:bg-primary/90"
        >
          {isSubmitting && (
            <InkBrushLoader className="mr-3 text-primary-foreground/80" />
          )}
          {isSubmitting
            ? HOST_FORM_COPY.savingLabel
            : HOST_FORM_COPY.submitEditCta}
        </Button>
      </div>
    </form>
  );
};

export default EditListingForm;
