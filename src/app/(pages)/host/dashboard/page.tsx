import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Plus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createServerClient } from "@/lib/supabase/server";
import { getHostListingsWithDetails } from "@/lib/supabase/database/listings";
import { ROUTES } from "@/constants";
import { HOST_DASHBOARD_COPY, PRICE_PARTS } from "@/constants/copy";
import ListingImageFallback from "@/components/listing-image-fallback";
import SplitText from "@/components/split-text";
import DeleteListingButton from "./_components/delete-listing-button";

const HostDashboardPage = async () => {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(ROUTES.LOGIN);
  }

  let listings: Awaited<ReturnType<typeof getHostListingsWithDetails>> = [];
  try {
    listings = await getHostListingsWithDetails(user.id);
  } catch {
    listings = [];
  }

  return (
    <div>
      <section className="border-b border-border/50 washi-texture py-24 md:py-32">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid gap-10 md:grid-cols-[auto_1fr_auto] md:items-end md:gap-20">
            <span className="font-display text-7xl leading-none text-primary md:text-[9rem]">
              {HOST_DASHBOARD_COPY.sectionLabel}
            </span>
            <div className="max-w-2xl space-y-6 md:pb-2">
              <h1 className="font-display text-4xl leading-[1.2] tracking-[0.08em] md:text-5xl">
                <SplitText delaySeconds={0.2}>
                  {HOST_DASHBOARD_COPY.headline}
                </SplitText>
              </h1>
              <div className="ink-rule w-24" />
              <p className="font-body text-base leading-relaxed text-muted-foreground">
                {HOST_DASHBOARD_COPY.body}
              </p>
            </div>
            <Button
              asChild
              className="self-start rounded-none bg-primary px-7 py-6 font-body tracking-[0.25em] text-primary-foreground hover:bg-primary/90 md:self-end"
            >
              <Link href={ROUTES.HOST_LISTING_NEW}>
                <Plus className="mr-2 h-4 w-4" />
                {HOST_DASHBOARD_COPY.newListingCta}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4 md:px-6">
          {listings.length === 0 ? (
            <div className="mx-auto max-w-xl space-y-6 py-16 text-center">
              <span className="block font-display text-6xl leading-none text-washi-shu/60 md:text-7xl">
                無
              </span>
              <div className="shu-rule mx-auto w-16" />
              <h2 className="font-display text-2xl tracking-[0.1em]">
                {HOST_DASHBOARD_COPY.emptyTitle}
              </h2>
              <p className="font-body text-sm leading-relaxed text-muted-foreground">
                {HOST_DASHBOARD_COPY.emptyBody}
              </p>
              <Button
                asChild
                className="rounded-none bg-primary px-7 py-6 font-body tracking-[0.25em] text-primary-foreground hover:bg-primary/90"
              >
                <Link href={ROUTES.HOST_LISTING_NEW}>
                  {HOST_DASHBOARD_COPY.newListingCta}
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-10">
              <div className="flex items-baseline gap-8">
                <h2 className="font-display text-xl tracking-[0.25em]">
                  {HOST_DASHBOARD_COPY.listingsHeadline}
                </h2>
                <div className="ink-rule flex-1" />
              </div>
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {listings.map((listing) => {
                  const imageUrl = listing.listing_images[0]?.url ?? "";
                  const imagesCount = listing.listing_images.length;
                  const reservationsCount = listing.reservations.length;

                  return (
                    <article
                      key={listing.id}
                      className="group border border-border/60 bg-card"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden border-b border-border/60">
                        {imageUrl.length > 0 ? (
                          <Image
                            fill
                            src={imageUrl}
                            alt={listing.title}
                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                          />
                        ) : (
                          <ListingImageFallback
                            locationValue={listing.location_value}
                            listingId={listing.id}
                          />
                        )}
                      </div>
                      <div className="space-y-4 p-5">
                        <div className="space-y-1">
                          <span className="font-body text-[10px] uppercase tracking-[0.3em] text-primary">
                            {listing.category}
                          </span>
                          <h3 className="font-display text-lg tracking-[0.05em]">
                            {listing.title}
                          </h3>
                          <p className="font-body text-xs text-muted-foreground">
                            {listing.location_value}
                          </p>
                        </div>
                        <div className="flex items-center justify-between font-body text-xs">
                          <span className="text-foreground">
                            {PRICE_PARTS.currency}
                            {listing.price.toLocaleString()}
                            {PRICE_PARTS.perNightShort}
                          </span>
                          <span className="text-muted-foreground">
                            {reservationsCount}
                            {HOST_DASHBOARD_COPY.reservationsCountLabel} · {imagesCount}
                            {HOST_DASHBOARD_COPY.imagesCountLabel}
                          </span>
                        </div>
                        <div className="flex gap-2 border-t border-border/40 pt-4">
                          <Button
                            asChild
                            variant="outline"
                            className="flex-1 rounded-none border-border font-body tracking-[0.2em]"
                          >
                            <Link href={ROUTES.HOST_LISTING_EDIT(listing.id)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              {HOST_DASHBOARD_COPY.editCta}
                            </Link>
                          </Button>
                          <DeleteListingButton listingId={listing.id} />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HostDashboardPage;
