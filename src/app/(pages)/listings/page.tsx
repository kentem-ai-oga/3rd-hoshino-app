import { getListings } from "@/lib/supabase/database/listings";
import { getListingImages } from "@/lib/supabase/database/images";
import { createServerClient } from "@/lib/supabase/server";
import ListingCard from "@/components/listing-card";
import SplitText from "@/components/split-text";
import { LISTINGS_PAGE_COPY, SECTION_LABELS } from "@/constants/copy";
import FilterBar from "./_components/filter-bar";

type Props = {
  searchParams: Promise<{
    category?: string;
    location?: string;
    maxPrice?: string;
    minGuests?: string;
  }>;
};

const parsePositiveInt = (value: string | undefined) => {
  if (!value) {
    return undefined;
  }
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

const ListingsPage = async ({ searchParams }: Props) => {
  const params = await searchParams;
  const filters = {
    category: params.category,
    location: params.location,
    maxPrice: parsePositiveInt(params.maxPrice),
    minGuests: parsePositiveInt(params.minGuests),
  };

  let listings: Awaited<ReturnType<typeof getListings>> = [];
  try {
    listings = await getListings(filters);
  } catch {
    listings = [];
  }

  const listingsWithImages = await Promise.all(
    listings.map(async (listing) => {
      let imageUrl = "";
      try {
        const images = await getListingImages(listing.id);
        imageUrl = images[0]?.url ?? "";
      } catch {
        imageUrl = "";
      }
      return { ...listing, imageUrl };
    }),
  );

  const resultCount = listingsWithImages.length;

  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const currentUserId = user?.id ?? null;

  return (
    <div>
      <section className="border-b border-border/50 washi-texture py-24 md:py-32">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-16 grid items-start gap-10 md:grid-cols-[auto_1fr] md:gap-20">
            <span className="font-display text-7xl leading-none text-primary md:text-[9rem]">
              {SECTION_LABELS.MA}
            </span>
            <div className="max-w-2xl space-y-6 md:pt-4">
              <h1 className="font-display text-4xl leading-[1.2] tracking-[0.08em] md:text-5xl">
                <SplitText delaySeconds={0.2}>
                  {LISTINGS_PAGE_COPY.headline}
                </SplitText>
              </h1>
              <div className="ink-rule w-32" />
              <p className="font-body text-base leading-relaxed text-muted-foreground">
                {LISTINGS_PAGE_COPY.body}
              </p>
            </div>
          </div>

          <div className="space-y-5 border-t border-border/50 pt-10">
            <h2 className="font-body text-[11px] uppercase tracking-[0.5em] text-muted-foreground">
              {LISTINGS_PAGE_COPY.filterHeading}
            </h2>
            <FilterBar
              defaultCategory={filters.category ?? ""}
              defaultLocation={filters.location ?? ""}
              defaultMaxPrice={filters.maxPrice?.toString() ?? ""}
              defaultMinGuests={filters.minGuests?.toString() ?? ""}
            />
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4 md:px-6">
          <p className="mb-12 font-body text-xs tracking-[0.3em] text-muted-foreground uppercase">
            {resultCount}
            {LISTINGS_PAGE_COPY.resultsLabel}
          </p>
          {resultCount === 0 ? (
            <div className="mx-auto max-w-xl space-y-6 py-24 text-center">
              <span className="block font-display text-6xl leading-none text-washi-shu/60 md:text-7xl">
                無
              </span>
              <div className="shu-rule mx-auto w-16" />
              <h2 className="font-display text-2xl tracking-[0.1em]">
                {LISTINGS_PAGE_COPY.emptyTitle}
              </h2>
              <p className="font-body text-sm leading-relaxed text-muted-foreground">
                {LISTINGS_PAGE_COPY.emptyBody}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-3">
              {listingsWithImages.map((listing) => (
                <ListingCard
                  key={listing.id}
                  id={listing.id}
                  title={listing.title}
                  category={listing.category}
                  price={listing.price}
                  locationValue={listing.location_value}
                  imageUrl={listing.imageUrl}
                  isOwnListing={listing.user_id === currentUserId}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default ListingsPage;
