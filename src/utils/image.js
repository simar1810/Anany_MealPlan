import { S3_BASE_URL, STORAGE_KEYS } from '../config';

/**
 * Get S3 base URL from localStorage or config
 */
export const getS3BaseUrl = () => {
  const stored = localStorage.getItem(STORAGE_KEYS.S3_BASE_URL);
  return stored || S3_BASE_URL;
};

/**
 * Construct full image URL
 * - If image.url (pre-signed) is present, use that
 * - Otherwise fall back to base URL + image.s3Key
 */
export const getImageUrl = (image) => {
  if (!image) return null;
  if (image.url) return image.url;
  if (!image.s3Key) return null;

  const baseUrl = getS3BaseUrl();
  const cleanBase = baseUrl.replace(/\/$/, '');
  const cleanKey = image.s3Key.replace(/^\//, '');
  return `${cleanBase}/${cleanKey}`;
};

/**
 * Generate a unique ID for a meal (for tracking review status)
 */
export const generateMealId = (meal, index) => {
  // Use dish_name + source + index as unique identifier
  return `${meal.dish_name}_${meal.source}_${index}`.replace(/[^a-zA-Z0-9_]/g, '_');
};

