import { getListings } from "@/lib/supabase/database/listings";
import { getListingImages } from "@/lib/supabase/database/images";
import { FEATURED_LISTING_COUNT } from "@/constants/theme";
import ListingCard from "@/components/listing-card";
import { featuredListings } from "../_data/listings";

type DisplayListing = {
  id: string;
  title: string;
  category: string;
  price: number;
  location_value: string;
  imageUrl: string;
};

const toDisplayFromDummy = (): DisplayListing[] =>
  featuredListings.map((l) => ({
    id: l.id,
    title: l.title,
    category: l.category,
    price: l.price,
    location_value: l.location_value,
    imageUrl: l.listing_images[0]?.url ?? "",
  }));

const loadFeaturedListings = async (): Promise<DisplayListing[]> => {
  try {
    const listings = await getListings();
    const sliced = listings.slice(0, FEATURED_LISTING_COUNT);
    const withImages = await Promise.all(
      sliced.map(async (listing) => {
        let imageUrl = "";
        try {
          const images = await getListingImages(listing.id);
          imageUrl = images[0]?.url ?? "";
        } catch {
          imageUrl = "";
        }
        return {
          id: listing.id,
          title: listing.title,
          category: listing.category,
          price: listing.price,
          location_value: listing.location_value,
          imageUrl,
        };
      }),
    );
    if (withImages.length > 0) {
      return withImages;
    }
  } catch {
    // DB未接続時はダミー
  }
  return toDisplayFromDummy();
};

const FeaturedListings = async () => {
  const displayListings = await loadFeaturedListings();
  return (
    <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
      {displayListings.map((listing) => (
        <ListingCard
          key={listing.id}
          id={listing.id}
          title={listing.title}
          category={listing.category}
          price={listing.price}
          locationValue={listing.location_value}
          imageUrl={listing.imageUrl}
        />
      ))}
    </div>
  );
};

export default FeaturedListings;
