"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LISTING_CATEGORIES, ROUTES } from "@/constants";
import { FILTER_SENTINEL, LISTINGS_PAGE_COPY } from "@/constants/copy";

type Props = {
  defaultCategory: string;
  defaultLocation: string;
  defaultMaxPrice: string;
  defaultMinGuests: string;
};

const FilterBar = ({
  defaultCategory,
  defaultLocation,
  defaultMaxPrice,
  defaultMinGuests,
}: Props) => {
  const router = useRouter();
  const [category, setCategory] = useState(
    defaultCategory === "" ? FILTER_SENTINEL.anyCategory : defaultCategory,
  );
  const [location, setLocation] = useState(defaultLocation);
  const [maxPrice, setMaxPrice] = useState(defaultMaxPrice);
  const [minGuests, setMinGuests] = useState(defaultMinGuests);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (category && category !== FILTER_SENTINEL.anyCategory) {
      params.set("category", category);
    }
    if (location) {
      params.set("location", location);
    }
    if (maxPrice) {
      params.set("maxPrice", maxPrice);
    }
    if (minGuests) {
      params.set("minGuests", minGuests);
    }
    const qs = params.toString();
    router.push(qs ? `${ROUTES.LISTINGS}?${qs}` : ROUTES.LISTINGS);
  };

  const handleClear = () => {
    setCategory(FILTER_SENTINEL.anyCategory);
    setLocation("");
    setMaxPrice("");
    setMinGuests("");
    router.push(ROUTES.LISTINGS);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-5 md:grid-cols-4 md:gap-6"
    >
      <div className="space-y-2">
        <Label
          htmlFor="filter-category"
          className="font-body text-xs uppercase tracking-[0.25em] text-muted-foreground"
        >
          {LISTINGS_PAGE_COPY.categoryLabel}
        </Label>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger
            id="filter-category"
            className="w-full rounded-none border-border bg-transparent"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={FILTER_SENTINEL.anyCategory}>
              {LISTINGS_PAGE_COPY.anyCategoryOption}
            </SelectItem>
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
          htmlFor="filter-location"
          className="font-body text-xs uppercase tracking-[0.25em] text-muted-foreground"
        >
          {LISTINGS_PAGE_COPY.locationLabel}
        </Label>
        <Input
          id="filter-location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="rounded-none border-border bg-transparent"
        />
      </div>

      <div className="space-y-2">
        <Label
          htmlFor="filter-max-price"
          className="font-body text-xs uppercase tracking-[0.25em] text-muted-foreground"
        >
          {LISTINGS_PAGE_COPY.priceMaxLabel}
        </Label>
        <Input
          id="filter-max-price"
          type="number"
          inputMode="numeric"
          min="0"
          step="500"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="rounded-none border-border bg-transparent"
        />
      </div>

      <div className="space-y-2">
        <Label
          htmlFor="filter-min-guests"
          className="font-body text-xs uppercase tracking-[0.25em] text-muted-foreground"
        >
          {LISTINGS_PAGE_COPY.guestCountLabel}
        </Label>
        <Input
          id="filter-min-guests"
          type="number"
          inputMode="numeric"
          min="1"
          value={minGuests}
          onChange={(e) => setMinGuests(e.target.value)}
          className="rounded-none border-border bg-transparent"
        />
      </div>

      <div className="flex gap-3 md:col-span-4">
        <Button
          type="submit"
          className="rounded-none bg-primary px-8 py-5 font-body tracking-[0.25em] text-primary-foreground hover:bg-primary/90"
        >
          {LISTINGS_PAGE_COPY.applyCta}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleClear}
          className="rounded-none border-border px-8 py-5 font-body tracking-[0.25em]"
        >
          {LISTINGS_PAGE_COPY.clearCta}
        </Button>
      </div>
    </form>
  );
};

export default FilterBar;
