import { notFound } from "next/navigation";
import Image from "next/image";
import { Bath, Bed, MapPin, Users } from "lucide-react";
import { getListingById } from "@/lib/supabase/database/listings";
import { createServerClient } from "@/lib/supabase/server";
import { LISTING_DETAIL_COPY } from "@/constants/copy";
import ListingImageFallback from "@/components/listing-image-fallback";
import SplitText from "@/components/split-text";
import ReservationForm from "./_components/reservation-form";
import HostListingActions from "./_components/host-listing-actions";

type Props = {
  params: Promise<{ id: string }>;
};

const fetchListing = async (id: string) => {
  try {
    return await getListingById(id);
  } catch {
    return null;
  }
};

const ListingDetailPage = async ({ params }: Props) => {
  const { id } = await params;
  const result = await fetchListing(id);
  if (!result || !result.listing) {
    notFound();
  }

  const { listing, images } = result;
  const mainImageUrl = images[0]?.url ?? "";
  const extraImages = images.slice(1);

  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isOwnListing = user?.id === listing.user_id;

  return (
    <div className="washi-texture">
      <section className="relative">
        <div className="relative aspect-[16/9] w-full overflow-hidden md:aspect-[21/9]">
          {mainImageUrl.length > 0 ? (
            <Image
              fill
              src={mainImageUrl}
              alt={listing.title}
              sizes="100vw"
              priority
              className="object-cover"
            />
          ) : (
            <ListingImageFallback
              locationValue={listing.location_value}
              listingId={listing.id}
            />
          )}
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-16 max-w-3xl space-y-6">
            <span className="block font-body text-[11px] uppercase tracking-[0.5em] text-primary">
              {listing.category}
            </span>
            <h1 className="font-display text-3xl leading-[1.2] tracking-[0.05em] text-foreground md:text-5xl">
              <SplitText delaySeconds={0.2}>{listing.title}</SplitText>
            </h1>
            <div className="ink-rule w-24" />
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span className="font-body text-sm tracking-[0.15em]">
                {listing.location_value}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-14 lg:grid-cols-3 lg:gap-16">
            <div className="space-y-16 lg:col-span-2">
              <div className="grid grid-cols-3 gap-px bg-border/40">
                <div className="flex items-center gap-3 bg-card px-5 py-6">
                  <Users className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-body text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                      {LISTING_DETAIL_COPY.specGuestsLabel}
                    </p>
                    <p className="font-display text-lg text-foreground">
                      {listing.guest_count}
                      <span className="ml-1 font-body text-xs text-muted-foreground">
                        {LISTING_DETAIL_COPY.specGuestsUnit}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-card px-5 py-6">
                  <Bed className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-body text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                      {LISTING_DETAIL_COPY.specRoomsLabel}
                    </p>
                    <p className="font-display text-lg text-foreground">
                      {listing.room_count}
                      <span className="ml-1 font-body text-xs text-muted-foreground">
                        {LISTING_DETAIL_COPY.specRoomsUnit}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-card px-5 py-6">
                  <Bath className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-body text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                      {LISTING_DETAIL_COPY.specBathsLabel}
                    </p>
                    <p className="font-display text-lg text-foreground">
                      {listing.bathroom_count}
                      <span className="ml-1 font-body text-xs text-muted-foreground">
                        {LISTING_DETAIL_COPY.specBathsUnit}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-baseline gap-8">
                  <h2 className="font-display text-xl tracking-[0.25em] text-foreground">
                    {LISTING_DETAIL_COPY.descriptionLabel}
                  </h2>
                  <div className="ink-rule flex-1" />
                </div>
                <p className="whitespace-pre-wrap font-body text-base leading-[2] text-foreground/85">
                  {listing.description}
                </p>
              </div>

              {extraImages.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-baseline gap-8">
                    <h2 className="font-display text-xl tracking-[0.25em] text-foreground">
                      {LISTING_DETAIL_COPY.galleryLabel}
                    </h2>
                    <div className="ink-rule flex-1" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    {extraImages.map((image) => (
                      <div
                        key={image.id}
                        className="relative aspect-[4/3] overflow-hidden border border-border/60 bg-card"
                      >
                        {image.url.length > 0 ? (
                          <Image
                            fill
                            src={image.url}
                            alt={listing.title}
                            sizes="(max-width: 1024px) 50vw, 25vw"
                            className="object-cover"
                          />
                        ) : (
                          <ListingImageFallback
                            locationValue={listing.location_value}
                            listingId={`${listing.id}-${image.id}`}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-1">
              <div className="lg:sticky lg:top-24">
                {isOwnListing ? (
                  <HostListingActions listingId={listing.id} />
                ) : (
                  <ReservationForm
                    listingId={listing.id}
                    pricePerNight={listing.price}
                    maxGuests={listing.guest_count}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ListingDetailPage;
