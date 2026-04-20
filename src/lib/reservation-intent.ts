const STORAGE_KEY_PREFIX = "pendingReservation:";
const INTENT_TTL_MS = 10 * 60 * 1000;

export type ReservationIntentPayload = {
  listingId: string;
  startDate: string;
  endDate: string;
  guestCount: string;
};

export type ReservationIntent = ReservationIntentPayload & {
  expiresAt: number;
};

const buildStorageKey = (listingId: string): string =>
  `${STORAGE_KEY_PREFIX}${listingId}`;

const isValidIntent = (value: unknown): value is ReservationIntent => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  if (!("listingId" in value) || typeof value.listingId !== "string") {
    return false;
  }
  if (!("startDate" in value) || typeof value.startDate !== "string") {
    return false;
  }
  if (!("endDate" in value) || typeof value.endDate !== "string") {
    return false;
  }
  if (!("guestCount" in value) || typeof value.guestCount !== "string") {
    return false;
  }
  if (!("expiresAt" in value) || typeof value.expiresAt !== "number") {
    return false;
  }
  return true;
};

export const saveReservationIntent = (
  payload: ReservationIntentPayload,
): void => {
  if (typeof window === "undefined") {
    return;
  }
  const record: ReservationIntent = {
    ...payload,
    expiresAt: Date.now() + INTENT_TTL_MS,
  };
  window.localStorage.setItem(
    buildStorageKey(payload.listingId),
    JSON.stringify(record),
  );
};

export const loadReservationIntent = (
  listingId: string,
): ReservationIntent | null => {
  if (typeof window === "undefined") {
    return null;
  }
  const raw = window.localStorage.getItem(buildStorageKey(listingId));
  if (!raw) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    window.localStorage.removeItem(buildStorageKey(listingId));
    return null;
  }

  if (!isValidIntent(parsed) || parsed.listingId !== listingId) {
    window.localStorage.removeItem(buildStorageKey(listingId));
    return null;
  }

  if (parsed.expiresAt < Date.now()) {
    window.localStorage.removeItem(buildStorageKey(listingId));
    return null;
  }

  return parsed;
};

export const clearReservationIntent = (listingId: string): void => {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(buildStorageKey(listingId));
};
