// Configuration for S3 image URLs
// Default comes from a Vite env var, and can be overridden in the UI.
// IMPORTANT: This must be a PUBLIC base URL only (no secrets, no signed URLs).
// Example: https://wellnessz-bucket-01.s3.ap-south-1.amazonaws.com
export const S3_BASE_URL = import.meta.env.VITE_S3_BASE_URL || '';

// LocalStorage keys
export const STORAGE_KEYS = {
  REVIEW_STATUS: 'meal_review_status',
  S3_BASE_URL: 'meal_s3_base_url'
};

