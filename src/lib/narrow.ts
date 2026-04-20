export const asString = (value: unknown): string | null =>
  typeof value === "string" ? value : null;
