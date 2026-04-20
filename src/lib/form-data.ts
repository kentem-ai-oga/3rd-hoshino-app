export const getString = (formData: FormData, key: string): string => {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
};

export const getNumber = (formData: FormData, key: string): number | null => {
  const value = formData.get(key);
  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

export const getIntegerInRange = (
  formData: FormData,
  key: string,
  min: number,
  max: number,
): number | null => {
  const parsed = getNumber(formData, key);
  if (parsed === null) return null;
  if (!Number.isInteger(parsed)) return null;
  if (parsed < min || parsed > max) return null;
  return parsed;
};
