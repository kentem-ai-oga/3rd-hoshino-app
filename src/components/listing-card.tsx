import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { ROUTES } from "@/constants";
import {
  LISTING_BADGE_COPY,
  LISTING_DETAIL_COPY,
  PRICE_PARTS,
} from "@/constants/copy";
import ListingImageFallback from "@/components/listing-image-fallback";

type Props = {
  id: string;
  title: string;
  category: string;
  price: number;
  locationValue: string;
  imageUrl: string;
  isOwnListing?: boolean;
};

const ListingCard = ({
  id,
  title,
  category,
  price,
  locationValue,
  imageUrl,
  isOwnListing = false,
}: Props) => {
  const hasImage = imageUrl.trim().length > 0;
  return (
    <Link href={ROUTES.LISTING_DETAIL(id)} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden border border-border/60 bg-card">
        {hasImage ? (
          <Image
            fill
            src={imageUrl}
            alt={title}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <ListingImageFallback
            locationValue={locationValue}
            listingId={id}
          />
        )}
        {isOwnListing && (
          <span className="absolute left-3 top-3 bg-washi-sumi/90 px-3 py-1 font-body text-[10px] tracking-[0.3em] text-washi-kinari">
            {LISTING_BADGE_COPY.ownListing}
          </span>
        )}
      </div>
      <div className="space-y-2 pt-5">
        <div className="flex items-center justify-between">
          <span className="font-body text-xs tracking-[0.25em] text-muted-foreground uppercase">
            {category}
          </span>
          <div className="flex items-center gap-1 text-muted-foreground">
            <MapPin className="h-3 w-3" />
            <span className="font-body text-xs">{locationValue}</span>
          </div>
        </div>
        <h3 className="font-display text-xl tracking-wide text-foreground transition-colors group-hover:text-primary">
          {title}
        </h3>
        <div className="ink-rule" />
        <p className="font-display text-lg text-foreground">
          {PRICE_PARTS.currency}
          {price.toLocaleString()}
          <span className="font-body text-xs text-muted-foreground">
            {LISTING_DETAIL_COPY.pricePerNight}
          </span>
        </p>
      </div>
    </Link>
  );
};

export default ListingCard;
