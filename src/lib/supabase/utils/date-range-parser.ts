import { parseISO } from "date-fns";

const DATERANGE_PATTERN = /^[[(]"?([^",]+)"?,\s*"?([^")\]]+)"?[)\]]$/;

export const parseDateRange = (
  durationStr: string | null,
): { startDate: Date | null; endDate: Date | null } => {
  if (!durationStr) return { startDate: null, endDate: null };

  const matches = durationStr.match(DATERANGE_PATTERN);

  if (!matches || matches.length < 3) {
    console.warn(`Invalid duration format: ${durationStr}`);
    return { startDate: null, endDate: null };
  }

  try {
    return {
      startDate: parseISO(matches[1].trim()),
      endDate: parseISO(matches[2].trim()),
    };
  } catch (error) {
    console.error("Error parsing date range:", error);
    return { startDate: null, endDate: null };
  }
};
