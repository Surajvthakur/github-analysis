// Use a fixed locale to prevent hydration mismatch between server and client
export const formatNumber = (num: number | null | undefined): string => {
  const safe = typeof num === "number" && Number.isFinite(num) ? num : 0;
  return new Intl.NumberFormat("en-US").format(safe);
};

// Format bytes to human readable
export const formatBytes = (bytes: number | null | undefined): string => {
  const safe = typeof bytes === "number" && Number.isFinite(bytes) ? bytes : 0;
  if (safe >= 1_000_000_000) {
    return `${(safe / 1_000_000_000).toFixed(1)}B`;
  }
  if (safe >= 1_000_000) {
    return `${(safe / 1_000_000).toFixed(1)}M`;
  }
  if (safe >= 1_000) {
    return `${(safe / 1_000).toFixed(1)}K`;
  }
  return safe.toString();
};

// Format dates deterministically in UTC to avoid SSR/client hydration mismatches
export const formatDateUTC = (
  value: string | number | Date | null | undefined,
  options: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: "numeric",
  }
): string => {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
};

export const formatDateTimeUTC = (
  value: string | number | Date | null | undefined
): string => {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", { timeZone: "UTC" }) + " UTC";
};
