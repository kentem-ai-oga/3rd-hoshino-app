import { IMAGE_FALLBACK_COPY } from "@/constants/copy";
import { IMAGE_FALLBACK_VARIANT_COUNT } from "@/constants/theme";

type Props = {
  locationValue: string;
  listingId: string;
};

const HASH_PRIME = 31;

const hashString = (input: string) => {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * HASH_PRIME + input.charCodeAt(i)) >>> 0;
  }
  return h;
};

const VARIANT_PATHS = [
  "M150,100 C200,80 250,120 280,170 C310,220 280,260 220,270 C160,280 110,250 120,190 C125,140 120,115 150,100 Z",
  "M120,130 C170,95 240,100 270,150 C300,200 275,260 210,265 C145,270 95,235 100,180 C105,145 95,150 120,130 Z",
  "M140,115 C210,85 265,115 280,165 C295,215 250,265 190,270 C130,275 95,240 110,185 C120,140 115,135 140,115 Z",
  "M155,90 C220,95 275,135 270,190 C265,245 210,275 155,265 C100,255 85,205 95,160 C105,115 130,85 155,90 Z",
] as const;

const pickInitial = (locationValue: string) => {
  const trimmed = locationValue.trim();
  if (trimmed.length === 0) {
    return IMAGE_FALLBACK_COPY.placeholderLetter;
  }
  return Array.from(trimmed)[0];
};

const ListingImageFallback = ({ locationValue, listingId }: Props) => {
  const initial = pickInitial(locationValue);
  const variantIndex = hashString(listingId) % IMAGE_FALLBACK_VARIANT_COUNT;
  const path = VARIANT_PATHS[variantIndex];
  const secondIndex =
    (hashString(listingId + initial) >>> 1) % IMAGE_FALLBACK_VARIANT_COUNT;
  const secondPath = VARIANT_PATHS[secondIndex];

  return (
    <svg
      viewBox="0 0 400 300"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${locationValue}${IMAGE_FALLBACK_COPY.altSuffix}`}
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
    >
      <rect width="400" height="300" fill="var(--washi-kinari-soft)" />
      <rect
        width="400"
        height="300"
        fill="var(--washi-kasumi-sub)"
        opacity="0.32"
      />
      <path d={path} fill="var(--washi-sumi)" opacity="0.16" />
      <path
        d={secondPath}
        fill="var(--washi-sumi)"
        opacity="0.08"
        transform="translate(-30 20) scale(1.2)"
      />
      <text
        x="50%"
        y="54%"
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="var(--font-shippori), serif"
        fontSize="180"
        fontWeight="700"
        fill="var(--washi-sumi)"
        opacity="0.8"
      >
        {initial}
      </text>
    </svg>
  );
};

export default ListingImageFallback;
