export const LISTING_CATEGORIES = [
  { value: "一軒家", label: "一軒家" },
  { value: "マンション", label: "マンション" },
  { value: "個室", label: "個室" },
  { value: "シェアルーム", label: "シェアルーム" },
] as const;

export const LISTING_CATEGORY_VALUES = LISTING_CATEGORIES.map((c) => c.value);

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  LISTINGS: "/listings",
  LISTING_DETAIL: (id: string) => `/listings/${id}`,
  DASHBOARD: "/dashboard",
  HOST_DASHBOARD: "/host/dashboard",
  HOST_LISTING_NEW: "/host/listings/new",
  HOST_LISTING_EDIT: (id: string) => `/host/listings/${id}/edit`,
} as const;
