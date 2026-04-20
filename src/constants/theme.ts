export const WAMODAN_COLORS = {
  SUMI: "oklch(0.13 0.008 60)",
  SUMI_SUB: "oklch(0.22 0.012 60)",
  KINARI: "oklch(0.95 0.012 85)",
  KINARI_SOFT: "oklch(0.97 0.012 85)",
  SHU: "oklch(0.48 0.14 35)",
  SHU_SOFT: "oklch(0.60 0.12 35)",
  KASUMI: "oklch(0.88 0.008 80)",
  KASUMI_SUB: "oklch(0.82 0.010 78)",
} as const;

export const ANIMATION_DURATION_MS = {
  VEIL_MIN_HOLD: 700,
  VEIL_FADE: 1100,
  INKLING_SPREAD: 1200,
  SPLIT_TEXT_STAGGER: 60,
  SPLIT_TEXT_DURATION: 900,
  STAMP_IMPRINT: 800,
} as const;

export const IMAGE_FALLBACK_VARIANT_COUNT = 4;

export const BREAKPOINTS_PX = {
  MD: 768,
} as const;

export const FEATURED_LISTING_COUNT = 4;

export const HERO_IMAGE_SRCS = [
  "/hero.jpg",
  "/kyoto.jpg",
  "/enoshima.jpg",
  "/shibuya.jpg",
  "/shirakawa.jpg",
] as const;

export const HERO_SLIDESHOW_INTERVAL_MS = 6000;

export const STORAGE_KEYS = {
  PAPER_VEIL_DISMISSED: "paperVeilDismissed",
} as const;

export const MIN_NIGHTS = 1;

export const DATE_FORMATS = {
  YEAR_MONTH_DAY: "yyyy年M月d日",
  MONTH_DAY: "M月d日",
  YEAR_MONTH: "yyyy年M月",
  ISO_DATE: "yyyy-MM-dd",
} as const;

export const MAX_IMAGES_PER_LISTING = 5;

export const LISTING_FIELD_LIMITS = {
  PRICE_MIN: 1000,
  PRICE_MAX: 1_000_000,
  PRICE_STEP: 500,
  GUEST_MIN: 1,
  GUEST_MAX: 20,
  ROOM_MIN: 1,
  ROOM_MAX: 20,
  BATHROOM_MIN: 1,
  BATHROOM_MAX: 10,
} as const;
