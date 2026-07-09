const ABSOLUTE_URL_PATTERN = /^https?:\/\//i;

export function isDisplayableImageUrl(value: string | null | undefined): value is string {
  if (typeof value !== "string") {
    return false;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return false;
  }

  if (trimmed.startsWith("/uploads/")) {
    return true;
  }

  if (ABSOLUTE_URL_PATTERN.test(trimmed)) {
    return true;
  }

  if (trimmed.startsWith("blob:")) {
    return true;
  }

  return false;
}

export function getImageUrl(value: string | null | undefined, fallback: string): string {
  return isDisplayableImageUrl(value) ? value : fallback;
}

export function filterImageUrls(values: Array<string | null | undefined> | null | undefined): string[] {
  if (!Array.isArray(values)) {
    return [];
  }

  return values.filter(isDisplayableImageUrl);
}